# Test cases and evidence

Deterministic PHPUnit cases mock third-party HTTP and use bundled actual assets. Browser/live API tests are separate. Verify against your own machine and record actual results.

| ID | Procedure | Expected |
|---|---|---|
| T01 | Visit three chapters forced offline; bad chapter/page | Six bundled assets each; invalid route/page 404 |
| T02 | API fetch, repeat request, expire cache and simulate 503 | Live -> cache -> stale; no repeated HTTP while fresh |
| T03 | Request page 2 | skip=6, limit=6, fields projection |
| T04 | API fails before cache | Bundled data, no fake next page |
| T05 | Missing title/artist/date/image | Fallback text, no broken URL |
| T06 | Register, logout, incorrect then correct password | Hash stored; invalid login rejected; authenticated after valid login |
| T07 | Invalid registration | Validation errors, no user |
| T08 | Guest accesses all CRUD routes | Login redirect |
| T09 | Owner create/read/update/delete, submit forged metadata/owner | Trusted snapshot/owner; valid update/delete |
| T10 | Blank/overlong note, unknown ID, duplicate, empty update | Rejected; previous data retained |
| T11 | User B tries to read/edit/delete User A's record | B sees own entries; 404 for A's IDs; B can save same art |
| T12 | Saved artwork removed from API | Snapshot persists, no live HTTP required to view |
| B01 | Desktop Chrome 1365x900, all chapters | Cards rendered, Inertia does not reload window |
| B02 | Real UI register + CRUD + logout/login | Auth and CRUD succeed; guest redirect |
| B03 | Mobile 390px, responsive nav | No horizontal overflow and hamburger works |
| P01 | Three baseline/cold/warm samples | Valid source labels and recorded median timings |

For demo: add “The use of contrast guides my eyes to the subject.” Update to “The brushwork and balance of forms are striking.” Remove with confirmation. For isolation use a second browser profile/incognito account.

Run php artisan test (SQLite) or separate artline_test PostgreSQL DB as README describes. Browser evidence goes in docs/evidence. For repeatability, run the same cases on the presentation machine.
