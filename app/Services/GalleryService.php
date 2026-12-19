<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;
use Throwable;

/**
 * All third-party requests and normalization live here.
 * Fresh data is used for one hour; an independent stale copy survives for 30 days.
 */
class GalleryService
{
    public function chapters(): array
    {
        return config('gallery.chapters');
    }

    public function getPage(string $chapter, int $page = 1, string $mode = 'optimized'): array
    {
        $chapterInfo = $this->chapters()[$chapter] ?? throw new RuntimeException('Unknown chapter.');
        $pageSize = $mode === 'baseline' ? 24 : (int) config('gallery.page_size');
        $key = "gallery:v1:{$chapter}:{$page}:{$pageSize}";

        if (config('gallery.offline')) {
            return $this->offline($chapter, $page, 'offline-forced');
        }

        if ($mode === 'optimized' && ($cached = Cache::get($key.':fresh')) !== null) {
            return [...$cached, 'source' => 'cache'];
        }

        if ($mode !== 'optimized' || !Cache::has('gallery:short-outage')) {
            try {
                $params = [
                    'type' => 'Painting', 'cc0' => 1, 'has_image' => 1,
                    'created_after' => $chapterInfo['from'],
                    'created_before' => $chapterInfo['to'],
                    'orderby' => 'date_sortable asc, accession_number_sortable asc',
                    'limit' => $pageSize, 'skip' => ($page - 1) * $pageSize,
                ];
                // Optimization: request only the fields this UI needs.
                if ($mode !== 'baseline') {
                    $params['fields'] = 'id,title,creation_date,creators,technique,images,url,share_license_status,culture';
                }
                $response = Http::acceptJson()->connectTimeout(8)->timeout(15)
                    ->get(config('gallery.endpoint'), $params)->throw()->json();

                if (!is_array($response['data'] ?? null) || !is_numeric(data_get($response, 'info.total'))) {
                    throw new RuntimeException('Unexpected museum response.');
                }

                $rows = collect($response['data'])->filter(fn ($item) =>
                    is_array($item) && is_numeric($item['id'] ?? null)
                    && ($item['share_license_status'] ?? '') === 'CC0'
                )->map(fn ($item) => $this->normalize($item))->values()->all();

                if (count($response['data']) > 0 && count($rows) === 0) {
                    throw new RuntimeException('Museum response contained no usable CC0 records.');
                }
                $data = [
                    'artworks' => $rows, 'page' => $page, 'perPage' => $pageSize,
                    'total' => (int) data_get($response, 'info.total'),
                    'hasNext' => $page * $pageSize < (int) data_get($response, 'info.total') && count($rows) > 0,
                    'fetchedAt' => now()->toIso8601String(),
                ];
                if ($mode !== 'baseline') {
                    Cache::put($key.':fresh', $data, now()->addMinutes((int) config('gallery.cache_minutes')));
                    Cache::put($key.':stale', $data, now()->addDays((int) config('gallery.stale_days')));
                    Cache::forget('gallery:short-outage');
                }
                return [...$data, 'source' => 'live'];
            } catch (Throwable $e) {
                Log::warning('Museum API unavailable; using fallback.', ['exception' => $e::class]);
                if ($mode === 'optimized') {
                    Cache::put('gallery:short-outage', true, now()->addSeconds(60));
                }
            }
        }

        if ($mode !== 'baseline' && ($stale = Cache::get($key.':stale')) !== null) {
            return [...$stale, 'source' => 'stale'];
        }

        return $this->offline($chapter, $page, 'offline');
    }

    private function offline(string $chapter, int $page, string $source): array
    {
        $data = json_decode(file_get_contents(resource_path('data/offline-artworks.json')), true, flags: JSON_THROW_ON_ERROR);
        $items = $data[$chapter] ?? [];
        $size = (int) config('gallery.page_size');

        return [
            'artworks' => $page === 1 ? array_map(fn ($row) => $this->normalize($row), $items) : [],
            'page' => $page, 'perPage' => $size, 'total' => count($items), 'hasNext' => false,
            'fetchedAt' => '2026-12-19T00:00:00+08:00', 'source' => $source,
        ];
    }

    public function normalize(array $item): array
    {
        $id = (int) $item['id'];
        $artists = collect(is_array($item['creators'] ?? null) ? $item['creators'] : [])
            ->map(fn ($creator) => data_get($creator, 'description') ?: data_get($creator, 'name'))
            ->filter(fn ($name) => is_string($name) && trim($name) !== '')->unique()->implode('; ');
        $culture = collect(is_array($item['culture'] ?? null) ? $item['culture'] : [])->filter(fn ($v) => is_string($v))->implode('; ');
        $image = data_get($item, 'images.web.url');
        // Permit only the museum CDN. Never accept external image URLs from user input.
        if (!is_string($image) || !preg_match('~^https://openaccess-cdn\.clevelandart\.org/~i', $image)) {
            $image = null;
        }
        if (is_file(public_path("artworks/{$id}.jpg"))) {
            $image = "/artworks/{$id}.jpg";
        }
        $accession = $item['accession_number'] ?? '';
        $sourceUrl = 'https://www.clevelandart.org/art/'.rawurlencode((string) $accession);

        return [
            'id' => $id,
            'title' => $this->cleanText($item['title'] ?? null, 'Untitled artwork'),
            'artist' => $this->cleanText($artists, $culture ?: 'Artist not recorded'),
            'date' => $this->cleanText($item['creation_date'] ?? null, 'Date not recorded'),
            'medium' => $this->cleanText($item['technique'] ?? null, 'Medium not recorded'),
            'image' => $image,
            'url' => $sourceUrl,
        ];
    }

    private function cleanText(mixed $text, string $fallback): string
    {
        return is_string($text) && trim($text) !== '' ? trim(strip_tags($text)) : $fallback;
    }
}
