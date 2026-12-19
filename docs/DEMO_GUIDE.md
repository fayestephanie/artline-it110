# Artline — 10-minute live presentation + 5-minute Q&A

Group roles:
- Faye Stephanie Bihag: Project Lead/QA & Technical Lead (Backend)
- Pauline Alvez: Technical Lead (Frontend)
- Mary Jane Quisto: Documentation & Styling Lead; shared QA

## Before entering
Start PostgreSQL, verify .env, run migrations if needed. Use PHP 8.4 and run npm run build (or npm.cmd run build in PowerShell), then php artisan serve. Turn GALLERY_BENCHMARK off. Warm pages with php artisan gallery:warm. Open browser at 127.0.0.1:8000 with DevTools ready. Prepare evidence and a demo email/password. If internet breaks, use automatic fallback; GALLERY_OFFLINE=true, config:clear and server restart force a repeatable offline rehearsal.

| Time | Speaker | What to say/show |
|---|---|---|
| 0:00–1:00 | Faye | “Artline turns raw museum data into a guided collection, helping viewers compare paintings through time and write their own observations.” Introduce stack and API. |
| 1:00–2:30 | Pauline | Home, three chronological chapters, contexts, transitions, responsive cards and pagination. Click Chapters 2 & 3 without a full reload. |
| 2:30–3:30 | Faye | Register a demo account. Show navbar change; explain hashed password, session ID cookie, database-backed session and CSRF. |
| 3:30–5:15 | Pauline | CREATE: click Journal, type “The arrangement of shapes directs my eye toward the center.” READ: view journal. UPDATE: “The contrast between background and subject stands out.” DELETE: Remove and confirm. |
| 5:15–6:15 | Faye | Sign out, manually open /journal, demonstrate login redirect. Sign in. Explain scoped authorization and unique pair. |
| 6:15–7:30 | Faye | Show GalleryService, 60-min fresh cache, stale/offline; journal migration and relationship. Explain snapshots. |
| 7:30–8:30 | Mary Jane | Desktop/mobile width; explain responsive layout, contrast, imagery, context prompts and tests. |
| 8:30–9:15 | Mary Jane | Actual performance comparisons; pagination/cache/lazy loading; repo and AI disclosure. |
| 9:15–10:00 | All | Actual contributions and challenge/solution. Conclude with offline capability. |

## Panel Q&A: understand, rather than memorize

**Why this API?** It provides CC0 artwork images and metadata with date filters for a chronological visual narrative. No API key is required.

**How does the SPA work if Laravel handles routes?** Inertia bridges React and Laravel: React Link/useForm sends requests; Laravel returns component name and props; Inertia swaps the page without a traditional document reload. Initial request returns the Blade root HTML.

**Where is PostgreSQL used?** Users, sessions and journal entries. Eloquent models map to database tables; migrations create schema.

**Where is CRUD?** POST /journal creates; GET /journal reads; PATCH /journal/{id} updates the note; DELETE /journal/{id} removes. Controller validates and uses Eloquent; frontend displays errors/success.

**How do we stop another user's edit?** Controller starts with request->user()->journalEntries(), then findOrFail(id). Another user's ID is not in the scoped relationship and returns 404. Journal routes also use auth middleware.

**Cookies vs sessions?** Browser holds a session ID cookie, not a password. Server retrieves session state from sessions table. Laravel regenerates ID after login and invalidates on logout. XSRF-TOKEN helps protect state-changing requests.

**Why store artwork details instead of only ID?** External data can disappear/change. The snapshot preserves user records and avoids API dependency when reading notes. UI labels it as saved, not live.

**What if API fails?** Try fresh cache, then HTTP; on failure use stale cache, then local data/images. Source label is explicit. Forced offline is a rehearsal option.

**Why one-hour cache?** Museum data rarely changes minute to minute; balance freshness with speed and request reduction. Thirty-day stale copy used only on failure.

**Why pagination/lazy loading?** Only six projected records per page for active chapter. Images outside initial viewport load on demand. Inertia navigates next page. Avoid loading thousands of works.

**How measure performance?** Controlled baseline (24 full records, no server cache, eager cards) versus cold optimization (six projected records) and warm cache. Use actual valid medians. Network/image conditions affect results.

**Why approximate dates?** Museum uses a sortable creation date plus human-readable estimate. Date labels can cross chapter boundaries.

**Limitations?** Only bundled first pages fully offline without prior cache; other images may need internet. Localhost implementation, not production deployment. No password recovery/email verification (not requested).

**Code quality and AI?** Describe genuine commits/review. ChatGPT assisted scaffolding/implementation/documentation. Everyone should explain actual work.

**Challenge solved?** Stable date filtering, cache and offline fallback; per-user data protection without trusting user-supplied owner or artwork metadata.
