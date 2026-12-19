<?php

use App\Services\GalleryService;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Cache;

Artisan::command('gallery:warm', function (GalleryService $gallery) {
    foreach (array_keys($gallery->chapters()) as $chapter) {
        $result = $gallery->getPage($chapter);
        $this->info($chapter.': '.$result['source'].' ('.count($result['artworks']).' works)');
    }
})->purpose('Warm each first gallery page for the demo');

Artisan::command('gallery:clear', function (GalleryService $gallery) {
    // Clear only known first-page museum cache keys, not authentication/rate-limit data.
    foreach (array_keys($gallery->chapters()) as $chapter) {
        foreach (['fresh', 'stale'] as $kind) {
            Cache::forget("gallery:v1:{$chapter}:1:".config('gallery.page_size').":{$kind}");
        }
    }
    Cache::forget('gallery:short-outage');
    $this->info('First-page gallery cache cleared.');
})->purpose('Clear first-page cache for a controlled demonstration');
