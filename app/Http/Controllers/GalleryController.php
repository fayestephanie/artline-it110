<?php

namespace App\Http\Controllers;

use App\Services\GalleryService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class GalleryController extends Controller
{
    public function __invoke(Request $request, GalleryService $gallery, string $chapter = 'tradition'): Response
    {
        $chapters = $gallery->chapters();
        abort_unless(isset($chapters[$chapter]), 404);
        $page = filter_var($request->query('page', 1), FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 1000]]);
        abort_if($page === false, 404);
        $mode = 'optimized';
        if (app()->environment('local') && config('gallery.benchmark') && in_array($request->query('mode'), ['baseline', 'cold'], true)) {
            $mode = $request->query('mode');
        }

        return Inertia::render('Gallery', [
            'chapters' => $chapters,
            'chapterKey' => $chapter,
            'gallery' => $gallery->getPage($chapter, $page, $mode),
            'savedIds' => $request->user()?->journalEntries()->pluck('artwork_id')->map(fn ($id) => (int) $id)->all() ?? [],
            'mode' => $mode,
        ]);
    }
}
