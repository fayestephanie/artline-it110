# Artline — Art across the ages

IT 110: Web Systems and Technologies | Final Project

Artline is a narrative-driven virtual painting gallery powered by the Cleveland Museum of Art's Open Access API. Visitors explore three chronological chapters and register for a private artwork journal. Journal entries retain a museum metadata snapshot and a personal observation, so they survive external data changes.

Group: Faye Stephanie Bihag, Pauline Alvez, Mary Jane Quisto. Section BRGW1 (confirm before submission).  
Repository: add the actual GitHub URL here and in the final report after pushing.

## 1. Technology

- PHP 8.2+ and Laravel 12; Composer 2; PostgreSQL (local server)
- React 19, Inertia.js 2, Vite 7 and Tailwind CSS 4
- Node.js 20.19+ or 22.12+ (prefer a supported LTS release)
- Lucide React icons; PHPUnit tests; optional Playwright browser tests and timings
- Data: [Cleveland Museum of Art Open Access API](https://www.clevelandart.org/open-access-api), no API key needed

The included Laravel 12 skeleton is already initialized. You do **not** need to run laravel new or install another starter kit. Authentication is equivalent custom Laravel session-based auth, not a starter-kit UI.

## 2. Windows setup (VS Code / PowerShell)

### A. Check installed tools

Extract the ZIP completely. Open the **Artline** folder in VS Code (the folder containing artisan, composer.json and package.json). Open Terminal > New Terminal.

~~~powershell
php -v
composer --version
node -v
npm -v
php --ini
php -m
~~~

If PHP is not recognized, reopen the terminal after adding your PHP folder to PATH. For PostgreSQL, PHP must list **pdo_pgsql**. Enable extension=pdo_pgsql and extension=pgsql in the loaded php.ini (remove a leading semicolon), check extension_dir points to PHP's ext directory, and enable required extensions such as mbstring, openssl, fileinfo, curl and zip if not already loaded. Reopen PowerShell and check php -m again. The PostgreSQL Windows service must be running.

### B. Create the PostgreSQL database

Open pgAdmin 4, connect to your local PostgreSQL server using the password set at installation. Under Databases, right-click > Create > Database, name it **artline**. Owner: your PostgreSQL user (usually postgres). Save.

Alternatively, run in the PostgreSQL Query Tool connected to an existing database such as postgres (outside an explicit transaction):

~~~sql
CREATE DATABASE artline;
~~~

PostgreSQL's default port is 5432. If you installed it on a different port, use that port below. Migrations create all application tables, so do not create them manually.

### C. Prepare the project

Run inside the Artline folder:

~~~powershell
Copy-Item .env.example .env
composer install
php artisan key:generate
~~~

Open **.env** in VS Code, then enter the real credentials from your PostgreSQL installation:

~~~dotenv
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=artline
DB_USERNAME=postgres
DB_PASSWORD="YOUR_POSTGRESQL_PASSWORD"
~~~

Replace the placeholder; it is not a preset password. Use quotes for spaces or special characters, and never commit or share .env. Leave APP_URL as http://127.0.0.1:8000 for local presentation.

~~~powershell
php artisan config:clear
php artisan migrate
npm ci
npm run build
php artisan gallery:warm
php artisan serve --host=127.0.0.1 --port=8000 --no-reload
~~~

Open **http://127.0.0.1:8000** in Chrome or Edge. Keep this terminal running. Register your demo account from the website; use a made-up email such as artline.demo@example.test and a unique demonstration password.

For development instead of the production build, leave php artisan serve in terminal 1 and run npm run dev in terminal 2. For presentation, stop Vite, run npm run build, keep only Artisan serving. If stale public/hot remains after an interrupted Vite process, delete ONLY that file before running the build.

### D. Offline presentation

The source includes 18 real museum records and local CC0 images, six per chapter. The UI labels live/cache/stale/offline status.

1. Set GALLERY_OFFLINE=true in .env.
2. Run php artisan config:clear and restart php artisan serve.
3. Visit all three chapters and create/edit/remove a note. First-page data/images, CSS and JS are local.
4. Set GALLERY_OFFLINE=false and clear config/restart to return to live API mode.

Automatic fallback: a successful response is cached for 60 minutes, with an independent stale copy for 30 days. If live requests fail, stale data is used when available; otherwise the bundled first page appears. Subsequent pages require live or cached responses; if unavailable, the UI directs visitors back to page 1. A 60-second circuit breaker avoids repeated long failed requests. Images on non-bundled cached pages may require internet, with a placeholder if unavailable.

### E. Troubleshooting

| Symptom | Fix |
|---|---|
| could not find driver | Enable PHP pdo_pgsql; verify php --ini and php -m. |
| password authentication failed | Confirm DB_USERNAME/DB_PASSWORD with pgAdmin; run config:clear. |
| connection refused | Start PostgreSQL service; confirm port 5432 or actual port. |
| database artline does not exist | Create artline before migration. |
| APP_KEY / encryption error | Run php artisan key:generate after copying .env. |
| Vite manifest not found | Run npm ci then npm run build. |
| PowerShell blocks npm.ps1 | Use npm.cmd ci and npm.cmd run build instead. |
| Composer platform requirement | Check PHP version and extensions; update PHP/ext, don't ignore platform requirements. |
| Port 8000 already in use | Stop other server or use --port=8001 and update APP_URL. |
| API unreachable | Check source label and internet; automatic fallback works. |
| 419 session expired | Use same host (127.0.0.1), refresh, then retry. Don't disable CSRF. |

## 3. Story and functionality

1. **Tradition & symbolism (1400–1799):** cultural meanings, composition and representation.
2. **A changing eye (1800–1889):** places, portraits, and observation.
3. **New possibilities (1890–1925):** individual approaches to brushwork, color and form.

The chapter ranges group by the museum API's sortable creation date. Approximate labels can span multiple years or chapter boundaries. This is a thematic guide, not a claim that every culture evolved identically. Each chapter has a description, reflection prompt, ordered cards and transition to the next.

**CRUD:** sign in, select Journal on an artwork, enter a note, view the private journal, edit and save the note, then remove the entry with confirmation. One save per artwork per account. Guest browsing is allowed; all journal routes are protected. Notes are required (max 1000 characters).

## 4. Architecture

~~~text
Browser: React + Tailwind
           | Inertia Link / useForm (XHR, page props)
       Laravel routes and session/CSRF middleware
       |                                    |
GalleryController -> GalleryService       AuthController / JournalController
       |                |                   |
   fresh/stale cache   HTTP client          Eloquent models
       |                |                   |
 offline JSON + JPGs   CMA Open API       PostgreSQL
~~~

- routes/web.php: chapter, session auth, authenticated journal endpoints.
- app/Services/GalleryService.php: HTTP integration, filtering, caching, normalization, fallback.
- app/Http/Controllers: validation, responses, authentication and journal actions.
- app/Models/User.php, JournalEntry.php: one-to-many Eloquent relationship.
- database/migrations: users, sessions, journal, standard cache/jobs tables.
- resources/js/Pages: Gallery, Auth, Journal; components for layout, image/card and dialog.
- resources/data/offline-artworks.json and public/artworks/: bundled real museum snapshot.
- tests/Feature/ArtlineTest.php: automated functional and security-oriented tests.
- docs/: evidence, benchmark scripts, submission checklist, presentation script and report source.

### API

GET https://openaccess-api.clevelandart.org/api/artworks/ with type=Painting, cc0=1, has_image=1, created_after, created_before, stable date/accession sorting, limit=6, skip=(page-1)*6, and fields projection. Laravel's HTTP client makes the server-side request. It checks response shape, CC0 status and safe image origin. Museum data maps to a consistent record. Missing fields get readable fallbacks.

One hour reduces redundant calls while preserving useful refresh frequency for a slowly changing collection. Stale records and offline assets guarantee first-page rehearsal. Six cards per page and native image lazy loading reduce initial work. A hero artwork from the museum is bundled locally. API and museum sources are credited.

### Authentication, cookies, requests

Registration validates inputs and hashes the password; login uses Laravel Auth::attempt. A Laravel session ID is held in an HTTP-only cookie, and session state is stored in PostgreSQL's sessions table. The XSRF-TOKEN cookie supports CSRF protection on Inertia requests; the session ID is regenerated on registration/login. Logout invalidates the session and regenerates the CSRF token. Auth forms are rate-limited. Local HTTP uses SameSite=Lax and no Secure flag; actual deployment needs HTTPS, Secure cookies, APP_DEBUG=false and production configuration.

React Link and useForm submit GET/POST/PATCH/DELETE via Inertia with server redirects, validation errors and page props. No separate REST API is necessary between browser and Laravel.

### Database design

~~~text
users (id PK, name, email UNIQUE, password, timestamps)
     1  ----------------------------<  M
journal_entries (id PK, user_id FK -> users.id ON DELETE CASCADE,
    artwork_id, chapter, title, artist, artwork_date, medium,
    image_url NULL, source_url, note, created_at, updated_at,
    UNIQUE(user_id, artwork_id), INDEX(user_id, updated_at))
sessions (id PK, user_id nullable/indexed, ip_address, user_agent,
          payload, last_activity)
~~~

The journal stores a server-verified artwork snapshot, not user-supplied metadata or a foreign key into a remote collection. All read/update/delete operations start with the authenticated user's relationship. Journal entries remain valid if the museum changes or removes a work. The UI labels saved snapshots and links to the museum record without claiming live freshness.

| Verb and route | Purpose | Access |
|---|---|---|
| GET /, /gallery/{chapter}?page=N | Browse story | Public |
| GET /register, POST /register | Form and register | Guest |
| GET /login, POST /login | Form and authenticate | Guest |
| POST /logout | Terminate session | Authenticated |
| GET /journal | Read own entries | Authenticated |
| POST /journal | Create entry | Authenticated |
| PATCH /journal/{entry} | Update own note | Owner only |
| DELETE /journal/{entry} | Remove own entry | Owner only |

## 5. Test and performance evidence (re-run on presentation machine)

~~~powershell
php artisan test
~~~

The default automated test config uses temporary **in-memory SQLite** for speed (enable pdo_sqlite if needed). To test PostgreSQL as deployed, create a separate database artline_test in pgAdmin, and run:

~~~powershell
$env:DB_CONNECTION = "pgsql"
$env:DB_DATABASE = "artline_test"
php artisan test
Remove-Item Env:DB_CONNECTION
Remove-Item Env:DB_DATABASE
~~~

**Never run RefreshDatabase tests against the demo database**; the tests reset tables. Verify the test DB name first. Capture test output. Deterministic tests fake API responses and use real bundled snapshots; check actual live data in a browser separately.

### Browser UI and timings

Optional automated browser setup (internet needed once):
~~~powershell
npx playwright install chromium
~~~

Run php artisan serve in one terminal; in another, run:
~~~powershell
node docs/smoke.mjs
~~~

This smoke test creates a disposable local demo account, visits all chapters, registers, demonstrates CRUD, tests logout/login and mobile navigation. Output/screenshots go in docs/evidence. The test account remains in the local DB, but can be ignored.

For timings set GALLERY_BENCHMARK=true and GALLERY_OFFLINE=false in .env, clear config and restart Artisan. Run:

~~~powershell
npm run benchmark
~~~

The script measures three samples each: baseline (24 full records/no cache/eager cards); optimized cold (six projected records/lazy cards); optimized warm (same page from one-hour server cache). Fresh browser contexts record TTFB, DOMContentLoaded, window load and first card ready. Output to docs/evidence/benchmark-results.json. Only live baseline/cold and actual cached warm results count; offline/invalid runs are marked. Report valid medians, device, browser and date. This is a controlled baseline implementation, not a historical version. Disable benchmark mode after measurement.

Manual fallback: Chrome DevTools > Network > disable cache, open /gallery/tradition?mode=baseline, record DOMContentLoaded and Load; repeat 3 times. Repeat /gallery/tradition?mode=cold; then /gallery/tradition for cache. Record source labels and report medians. Capture screenshots. See docs/TEST_CASES.md.

## 6. GitHub and submission

The archive includes initial AI-assisted source history if the .git directory is extracted. Each member must make their own genuine contributions/commits. Do not claim scaffold commits were written by members. No remote repo has been created.

1. On github.com, sign in, choose New repository, name it artline-it110 and choose the visibility your instructor requires. Create it WITHOUT README, license, or .gitignore.
2. In Artline terminal, verify git status and git log --oneline. If .git was not extracted, run git init -b main then commit source.
3. Configure your real name/email, stage legitimate changes and commit:

~~~powershell
git config user.name "Your Name"
git config user.email "your-github-email"
git add .
git status
git commit -m "Review setup, test application and personalize documentation"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/artline-it110.git
git push -u origin main
~~~

Replace YOUR-USERNAME. If origin exists, use git remote set-url origin with the real URL. Sign in via Git Credential Manager if prompted. Check .env, vendor, node_modules, secrets, logs and database files are NOT staged. Invite groupmates/instructor if private. Verify main is online, copy real URL into README and report, save and push updates.

- Push final codebase to main/master **one day before** scheduled presentation.
- Submit completed PDF using [Last_Names-Section]_FinalProject.pdf.
- Rehearse live local demo (10 minutes max + 5 minutes Q&A).
- Confirm section, actual roles/contributions, real GitHub link, and measured performance on your machine. Do not submit placeholders.

## 7. Sources and AI disclosure

- Cleveland Museum of Art: [Open access](https://www.clevelandart.org/open-access) and [API](https://openaccess-api.clevelandart.org/). Bundled data/images retrieved Dec 19, 2026, limited to CC0 records. API record IDs and URLs retained.
- [Laravel 12 skeleton](https://github.com/laravel/laravel/tree/12.x) (MIT): repository framework structure; [Laravel docs](https://laravel.com/docs/12.x); [Inertia docs](https://inertiajs.com/).
- React, Tailwind CSS, Vite, Lucide, Playwright: open-source dependencies.
- **AI disclosure:** ChatGPT used to plan the concept, scaffold and implement code, generate tests/documentation and assist verification. Review, understand, personalize, rehearse and document actual contributions. No individual work claims are fabricated.

See docs/SUBMISSION_CHECKLIST.md for rubric, docs/DEMO_GUIDE.md for ten-minute demo and Q&A, docs/TEST_CASES.md for verification, and docs/CREDITS.md for asset credits.
