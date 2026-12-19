<?php

namespace App\Http\Controllers;

use App\Services\GalleryService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class JournalController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('Journal', [
            'entries' => $request->user()->journalEntries()->latest('updated_at')->orderByDesc('id')->paginate(9)->withQueryString(),
            'chapters' => config('gallery.chapters'),
        ]);
    }

    public function store(Request $request, GalleryService $gallery): RedirectResponse
    {
        $data = $request->validate([
            'artwork_id' => ['required', 'integer', 'min:1'],
            'chapter' => ['required', Rule::in(array_keys($gallery->chapters()))],
            'page' => ['required', 'integer', 'min:1', 'max:1000'],
            'note' => ['required', 'string', 'max:1000'],
        ]);
        $entries = $request->user()->journalEntries();
        if ($entries->where('artwork_id', $data['artwork_id'])->exists()) {
            throw ValidationException::withMessages(['artwork_id' => 'This artwork is already in your journal. Edit its note instead.']);
        }

        // Resolve the ID on the server, not from untrusted title/image/artist form fields.
        $artwork = collect($gallery->getPage($data['chapter'], (int) $data['page'])['artworks'])
            ->first(fn ($item) => $item['id'] === (int) $data['artwork_id']);
        if (!$artwork) {
            throw ValidationException::withMessages(['artwork_id' => 'This artwork is no longer on the available page. Refresh the gallery and try again.']);
        }

        // firstOrCreate + UNIQUE constraint also protects against duplicate concurrent requests.
        $entry = $entries->firstOrCreate(['artwork_id' => $artwork['id']], [
            'chapter' => $data['chapter'],
            'title' => $artwork['title'], 'artist' => $artwork['artist'],
            'artwork_date' => $artwork['date'], 'medium' => $artwork['medium'],
            'image_url' => $artwork['image'], 'source_url' => $artwork['url'],
            'note' => $data['note'],
        ]);
        if (!$entry->wasRecentlyCreated) {
            throw ValidationException::withMessages(['artwork_id' => 'This artwork is already in your journal.']);
        }

        return redirect()->route('journal.index')->with('success', 'Artwork added to your journal.');
    }

    public function update(Request $request, int $entry): RedirectResponse
    {
        // The relationship-scoped lookup returns 404 for every other user's record.
        $record = $request->user()->journalEntries()->findOrFail($entry);
        $data = $request->validate(['note' => ['required', 'string', 'max:1000']]);
        $record->update(['note' => $data['note']]);
        return back()->with('success', 'Journal note updated.');
    }

    public function destroy(Request $request, int $entry): RedirectResponse
    {
        $request->user()->journalEntries()->findOrFail($entry)->delete();
        return redirect()->route('journal.index')->with('success', 'Artwork removed from your journal.');
    }
}
