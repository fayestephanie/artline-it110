<?php

namespace Tests\Feature;

use App\Models\JournalEntry;
use App\Models\User;
use App\Services\GalleryService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ArtlineTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['gallery.offline' => true, 'gallery.benchmark' => false]);
        $this->withoutVite();
    }

    private function sample(string $note = 'The brushwork makes this scene feel calm.'): array
    {
        return ['artwork_id' => 94612, 'chapter' => 'tradition', 'page' => 1, 'note' => $note];
    }

    private function payload(): array
    {
        $rows = json_decode(file_get_contents(resource_path('data/offline-artworks.json')), true)['tradition'];
        return ['data' => $rows, 'info' => ['total' => 2352]];
    }

    public function test_all_three_offline_chapters_have_real_bundled_artwork(): void
    {
        foreach (['tradition', 'observation', 'experiment'] as $chapter) {
            $this->get('/gallery/'.$chapter)->assertOk()->assertInertia(fn (Assert $page) =>
                $page->component('Gallery')->where('chapterKey', $chapter)
                    ->where('gallery.source', 'offline-forced')->has('gallery.artworks', 6)
            );
            foreach (app(GalleryService::class)->getPage($chapter)['artworks'] as $artwork) {
                $this->assertFileExists(public_path(ltrim($artwork['image'], '/')));
            }
        }
        $this->get('/gallery/not-a-chapter')->assertNotFound();
        $this->get('/gallery/tradition?page=0')->assertNotFound();
    }

    public function test_live_api_is_normalized_cached_then_stale_on_failure(): void
    {
        config(['gallery.offline' => false]);
        Http::fake(['openaccess-api.clevelandart.org/*' => Http::sequence()->push($this->payload())->pushStatus(503)]);
        $service = app(GalleryService::class);
        $first = $service->getPage('tradition');
        $this->assertSame('live', $first['source']);
        $this->assertCount(6, $first['artworks']);
        $this->assertSame('Ducks under Reeds', $first['artworks'][0]['title']);
        $this->assertSame('cache', $service->getPage('tradition')['source']);
        Http::assertSentCount(1);
        Cache::forget('gallery:v1:tradition:1:6:fresh');
        $this->assertSame('stale', $service->getPage('tradition')['source']);
        Http::assertSentCount(2);
    }

    public function test_api_pagination_uses_skip_limit_and_fields(): void
    {
        config(['gallery.offline' => false]);
        Http::fake(['openaccess-api.clevelandart.org/*' => Http::response($this->payload())]);
        $gallery = app(GalleryService::class)->getPage('tradition', 2);
        $this->assertSame(2, $gallery['page']);
        $this->assertTrue($gallery['hasNext']);
        Http::assertSent(fn ($request) =>
            str_contains($request->url(), 'skip=6') && str_contains($request->url(), 'limit=6') && str_contains($request->url(), 'fields=')
        );
    }

    public function test_api_failure_uses_offline_seed_and_honest_page_limits(): void
    {
        config(['gallery.offline' => false]);
        Http::fake(['openaccess-api.clevelandart.org/*' => Http::response(['error' => 'unavailable'], 503)]);
        $service = app(GalleryService::class);
        $one = $service->getPage('tradition');
        $this->assertSame('offline', $one['source']);
        $this->assertCount(6, $one['artworks']);
        $this->assertFalse($one['hasNext']);
        $this->assertSame([], $service->getPage('tradition', 2)['artworks']);
    }

    public function test_missing_api_fields_are_normalized_without_crashing(): void
    {
        $art = app(GalleryService::class)->normalize(['id' => 10, 'title' => null, 'creators' => null]);
        $this->assertSame('Untitled artwork', $art['title']);
        $this->assertSame('Artist not recorded', $art['artist']);
        $this->assertSame('Date not recorded', $art['date']);
        $this->assertNull($art['image']);
    }

    public function test_registration_hashes_password_and_login_logout_work(): void
    {
        $this->post('/register', ['name' => 'Student', 'email' => 'STUDENT@example.test', 'password' => 'TestPass123!', 'password_confirmation' => 'TestPass123!'])->assertRedirect('/');
        $user = User::where('email', 'student@example.test')->firstOrFail();
        $this->assertAuthenticatedAs($user);
        $this->assertNotSame('TestPass123!', $user->password);
        $this->assertTrue(Hash::check('TestPass123!', $user->password));
        $this->post('/logout')->assertRedirect('/');
        $this->assertGuest();
        $this->post('/login', ['email' => 'student@example.test', 'password' => 'wrong'])->assertSessionHasErrors('email');
        $this->assertGuest();
        $this->post('/login', ['email' => 'student@example.test', 'password' => 'TestPass123!'])->assertRedirect('/');
        $this->assertAuthenticatedAs($user);
    }

    public function test_invalid_registration_is_rejected(): void
    {
        $this->post('/register', ['name' => '', 'email' => 'invalid', 'password' => 'short', 'password_confirmation' => 'wrong'])
            ->assertSessionHasErrors(['name', 'email', 'password']);
        $this->assertDatabaseCount('users', 0);
    }

    public function test_every_crud_route_requires_authentication(): void
    {
        $this->get('/journal')->assertRedirect('/login');
        $this->post('/journal', $this->sample())->assertRedirect('/login');
        $this->patch('/journal/1', ['note' => 'Changed'])->assertRedirect('/login');
        $this->delete('/journal/1')->assertRedirect('/login');
    }

    public function test_journal_create_read_update_delete_and_server_snapshot(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user)->post('/journal', [...$this->sample(), 'title' => 'Forged title', 'user_id' => 99])->assertRedirect('/journal');
        $entry = JournalEntry::firstOrFail();
        $this->assertEquals($user->id, $entry->user_id);
        $this->assertSame('Ducks under Reeds', $entry->title);
        $this->get('/journal')->assertOk()->assertInertia(fn (Assert $p) =>
            $p->component('Journal')->has('entries.data', 1)->where('entries.data.0.note', $this->sample()['note'])
        );
        $this->patch('/journal/'.$entry->id, ['note' => 'A revised personal observation.'])->assertRedirect();
        $this->assertDatabaseHas('journal_entries', ['id' => $entry->id, 'note' => 'A revised personal observation.']);
        $this->delete('/journal/'.$entry->id)->assertRedirect('/journal');
        $this->assertDatabaseMissing('journal_entries', ['id' => $entry->id]);
    }

    public function test_duplicate_empty_overlong_and_unavailable_artwork_are_rejected(): void
    {
        $this->actingAs(User::factory()->create());
        $this->post('/journal', $this->sample(''))->assertSessionHasErrors('note');
        $this->post('/journal', $this->sample(str_repeat('a', 1001)))->assertSessionHasErrors('note');
        $this->post('/journal', [...$this->sample(), 'artwork_id' => 99999999])->assertSessionHasErrors('artwork_id');
        $this->post('/journal', $this->sample())->assertRedirect('/journal');
        $this->post('/journal', $this->sample())->assertSessionHasErrors('artwork_id');
        $entry = JournalEntry::firstOrFail();
        $this->patch('/journal/'.$entry->id, ['note' => ''])->assertSessionHasErrors('note');
        $this->assertDatabaseCount('journal_entries', 1);
    }

    public function test_users_cannot_see_edit_or_delete_other_users_records(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();
        $this->actingAs($owner)->post('/journal', $this->sample());
        $entry = JournalEntry::firstOrFail();
        $this->actingAs($other)->get('/journal')->assertInertia(fn (Assert $p) => $p->has('entries.data', 0));
        $this->patch('/journal/'.$entry->id, ['note' => 'Attempted theft'])->assertNotFound();
        $this->delete('/journal/'.$entry->id)->assertNotFound();
        $this->assertDatabaseHas('journal_entries', ['id' => $entry->id, 'note' => $this->sample()['note']]);
        $this->post('/journal', $this->sample())->assertRedirect('/journal');
        $this->assertDatabaseCount('journal_entries', 2);
    }

    public function test_saved_snapshot_survives_api_removal_or_unavailability(): void
    {
        $this->actingAs(User::factory()->create())->post('/journal', $this->sample());
        config(['gallery.offline' => false]);
        Http::fake(['openaccess-api.clevelandart.org/*' => Http::response(['data' => [], 'info' => ['total' => 0]])]);
        $this->get('/journal')->assertInertia(fn (Assert $p) => $p->has('entries.data', 1)->where('entries.data.0.title', 'Ducks under Reeds'));
        Http::assertNothingSent();
    }
}
