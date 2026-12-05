# 99ile: implementation (implement)

Branch-by-branch work for the features in `docs/feature.md`, in the order of `docs/plan.md`.
Each entry is small enough for one pull request. The owner commits and pushes; each entry gives the branch and the commit message.
Last updated 3 Dec 2026 (4n-3 to 4n-10, the response-sheet tool). Before that, 2 Dec 2026 (4n-1, after CAT 2026). Before that, 24 Oct 2026 (content, sidebar navigation and You page updates; step 3 re-planned).

**Every branch, before it is called done:**
- `npm run typecheck`, `npm test`, `npm run build`, `npm run size` (and `npm run catalog` after content changes).
- Server branches also: `cd server && go vet ./... && go test ./...` (integration tests with `TEST_DATABASE_URL` once B1 lands).
- Playwright check at 412 and 1440 wide, light and dark, no console errors, no sideways scroll.
- Design rules: no text under 14px, no monospace, no all-caps labels, sentence case, tone not borders, one filled button per screen, highlighter only for what matters most, 44px tap targets, animations stop under reduced motion.
- New records: an `id`, an `updatedAt`, read through `normalize()` (old backups load with an empty list), included in backup and restore, and counted in `activityDays` when they are study.
- Tick the tasks here and add a "Built" line to `docs/plan.md` Part 3.

**Entry template**
```
### <id>. <name>  (feature F<n>)
Branch · Commit message
Why: one line.
Data: new or changed records.
Files: new and changed.
Tasks: [ ] …
Tests: …
Done when: …
```

---

## Step 2f: mock analysis and the weekly review

### 2f-1. Mock analysis wizard (F12, with the F43 record)
`feat/mock-review` · `feat: guided mock analysis with where the marks went`

**Why.** Turn a mock score into at most three actions with evidence.

**Data** (`src/lib/state.ts`):
```ts
/** What happened to the student on a question they missed. Shared by the mock review and, from 2g, the Error log. */
export type Cause = "misread" | "qualifier" | "beyond" | "trap" | "method" | "slip" | "guess" | "select" | "time";
export interface MockQ {
  st: "unmarked" | "right" | "wrong" | "skip" | "unseen";
  type: string;                 // "rc" or a VA kind ("ps", "pj", "oso", "si"); DILR and Quant add theirs
  slow?: boolean;               // right, but too slow
  cause?: Cause;                // wrong answers
  could?: boolean;              // skipped or not reached: could I have got it?
  solved?: boolean;             // doable skip, re-solved untimed after the mock
  secs?: number;                // known for in-app sectionals
}
export interface MockReview {
  id: string; d: string; updatedAt: number;
  mock: string;                 // the Mock row it explains (mocks chart stays the one place for scores)
  sec: string;                  // "VARC"
  from: "manual" | "sectional"; att?: string;  // sectional id when from the app
  name: string;
  layout: { rc: number[]; va: string[] };     // e.g. rc [4,4,4,4], va ["ps","ps","si","si","oso","oso","pj","pj"]
  planned?: number;             // attempts planned before the mock
  qs: MockQ[];
  recs: string[];               // recommendation ids kept at the last step
}
export interface Recommendation {
  id: string; d: string; updatedAt: number;
  from: "mock" | "week" | "next"; src?: string;    // the review it came from
  sec: string;
  skill: { kind: "type" | "trap" | "cause" | "pace" | "redo"; key: string };
  text: string;                 // "Drill 6 para jumbles this week"
  to?: string;                  // where to do it, e.g. "/practice/va?type=pj&n=6"
  why: string;                  // "3 of 4 para jumbles wrong, 2 of them marked careless"
  status: "open" | "done" | "dismissed";
  before?: { c: number; n: number };          // accuracy on the skill when made
  after?: { c: number; n: number; d: string }; // filled by 2g (F43)
}
```
`AppState` gets `mockReviews: MockReview[]` and `recs: Recommendation[]`. `CAUSES` labels go in `src/data/traps.ts` next to `TRAPS`:
misread the passage, missed a qualifier, read too much into it, fell for the trap, ran out of time, guessed, did not know the method, careless slip.

**Files**
- New `src/practice/mockreview.ts`, pure:
  - `defaultLayout(sec)`: VARC 4 × 4 RC and 8 VA (2 of each kind; the student can change any cell's type).
  - `fromSectional(att, content)`: a filled `MockReview` from a `SectionalAttempt` (status, type and seconds per question).
  - `marksLost(review)`: lost marks per cause and per type, careless marks (wrong + knew), skips worth trying (skip + time), not reached.
  - `proposeActions(review, history)`: up to 3 `Recommendation` drafts, each needing at least 2 questions of the kind; ranked by marks lost. Uses `before` from the report's accuracy functions.
  - `toErrors(review)`: Error log entries for wrong questions, source "Mock: <name>, Q<n>".
- New `src/pages/tracker/MockReview.tsx`: the 5-step wizard (basics, grid, where the marks went, actions, save). Route `/progress/mock-review` and `/progress/mock-review/:id` (read-only view of a saved one) in `App.tsx` and `TITLES`.
  - Grid: `PaletteCell` from `pages/practice/common.tsx`; tapping a cell opens a bottom sheet (phone) or popover (laptop) with status, cause and "Could I have got it?" chips.
  - Draft in `lib/draft.ts` under `mockreview:new`.
- Entry points: "Analyse a mock" in Progress → Mocks and target (one secondary button); "Analyse this sectional" on the sectional review page; after logging a mock in Log, a text link "Analyse it".
- `src/pages/tracker/Mocks.tsx`: list of past reviews under the chart (name, date, careless marks, actions kept).

**Tasks**
- [x] Types, `normalize()` for `mockReviews` and `recs`, `CAUSES`.
- [x] `mockreview.ts` with tests.
- [x] Wizard page, draft, routes, titles, search index entry.
- [x] Entry points (Mocks tab, sectional review, Log).
- [x] Saving writes the Mock row (or links the existing one), the review, the kept recommendations, and optional Error log entries in one `update`.
- [x] `activityDays` counts a review day.

**Tests**
- `marksLost` covers every lost question once; 3 × right − wrong MCQ equals the mock's score; TITA wrong costs nothing.
- `proposeActions` returns nothing for a kind with 1 question; at most 3; ranked by marks.
- `fromSectional` matches the sectional's own scoring (`scorePaper`).
- Old backups load with empty `mockReviews` and `recs`.

**Built 21 Oct 2026** on `feat/mock-review`: `practice/mockreview.ts` (13 tests), `pages/tracker/MockReview.tsx` (wizard and saved view), `pages/tracker/MockReviews.tsx` (Mocks tab section), links from Log and the sectional review. Playwright: the full flow at 412 and 1440 in both themes, and from an in-app sectional. Differences from the plan: step 3 "Re-solve" added from research; the grid uses an editor card under the palette, not a sheet; a manual review also writes practice rows by type; unreached questions count as time, without "could you have got it?".

**Done when** a VARC mock with 6 wrong and 3 skipped can be reviewed on a phone in under 3 minutes of tapping, the actions show their evidence, and the review appears under the mocks chart.

**Follow-up (24 Oct 2026).** Manual questions start as `unmarked`, with no outcome chip selected; an unmarked question counts as skipped in findings and scoring. Sectional analysis links the current question to its full saved review, preselects that question there, and offers a return link to the analysis draft.

### 2f-2. Weekly review (F13, with the light-week check F19)
`feat/weekly-review` · `feat: weekly review with one focus for next week`

**Data:**
```ts
export interface WeekReview {
  id: string;                   // the Monday of the week reviewed, "2026-10-19"
  d: string; updatedAt: number;
  focus?: string;               // recommendation id, or undefined for "No focus this week"
  light?: boolean;              // the student chose a lighter week
  closed: boolean;              // card dismissed
}
```
`AppState.weekReviews: WeekReview[]`.

**Files**
- New `src/practice/week.ts`, pure:
  - `weekStart(d)` (Monday), `weekFacts(state, monday)`: days studied, minutes done vs planned (`doneMinutes`, `budgetFor`), questions and accuracy (from `practice` rows, the same rows the report uses), improved and slipped types (10+ points, 6+ questions both weeks), top trap, redo cleared and due, last focus's questions and accuracy change.
  - `suggestFocus(state, monday)`: the weakest skill with enough evidence, else an open mock action, else none; plus two alternatives.
  - `needsLightWeek(facts)`: minutes fell by half or more, or 3 missed days in a row.
- New `src/pages/Review.tsx` at `/review` (and `/review/:monday` for past weeks): week in numbers, improved and slipped, top trap, redo, last focus, light-week note, focus picker (one filled button: "Set this focus").
- Card "Your week in review" on Today and in Home's today panel, Saturday 18:00 to Monday 23:59, until closed.
- `src/planner/engine.ts`: when an open focus recommendation exists for the current week, add a 15-minute `focus` block on the first three study days of the week, taking minutes from the last optional block. Links:
  - VA kind → `/practice/va?type=<kind>&n=6`; CR type → `/practice/cr?type=<type>&n=6`;
  - RC question type → the type guide and the next untried set with 2 or more questions of that type (a drill of RC questions by type does not exist yet; see 2g-5);
  - redo → `/practice/redo`; pace → `/practice/speed`.
- `src/data/roadmap.ts`: regroup by outcome (complete the learning loop, complete the three sections, the coach, sync and community) and move 2f items to "Just shipped" (A8).

**Tests**
- `weekFacts` equals the report card's numbers for the same dates.
- A week with no practice gives "no practice" facts and `needsLightWeek` true after a busy week.
- The focus block appears on exactly three days, never pushes the day over its budget, and disappears when the focus is "No focus" or dismissed.

**Built 21 Oct 2026**: `practice/week.ts` (10 tests), `practice/weekopen.ts` (the two helpers Home needs, kept apart so the main script stays small), `pages/Review.tsx` at `/review` and `/review/:monday`, the card and the "Focus of the week" row on Today, a line on Home, "Weekly review" in the menu, footer and search. Playwright with the clock set to Sunday and Tuesday: card, review, focus, save, focus row, mark done, at 390 and 1440 in both themes. Differences from the plan: the focus is a row on Today until done three times, not a block inside the planner engine (same effect, no risk to the timetable); the light-week check links to Plan rather than changing minutes itself; the review follows the exam-wrapper order from research and ends with an optional "what will you do differently?" line. Midweek the page opens on "this week so far" (numbers only, plus this week's focus and days done); the focus for next week is picked from Saturday 18:00, when the week is complete, and minutes are compared only for a full week.

**Done when** on a Sunday the card appears, the review fits two phone screens, and choosing a focus changes the next three study days.

---

## Step 2g: the learning loop

**Built 21 Oct 2026, one branch `feat/learning-loop`** (all five parts; they share `state.ts`, `record.ts` and the players). Research in `docs/research/step-2g.md` changed: "fixed" needs 12 questions after and a rise of 15 points (was 8 and 10); patterns rank trap labels from the content above causes the student picked; the next step shows one suggestion with "Something else", never a list.
Files: `practice/types.ts` (`contentHash`, `rcVersion`, `vaVersion`, `v` in the catalog), `practice/versions.ts`, `practice/record.ts` and `sectional.ts` (store `v`, `unsure`, `lucky`), `practice/report.ts` (`patterns`, `luckyGuesses`, `drillForType`, stale attempts skipped by kind), `practice/recs.ts`, `practice/next.ts`, `pages/practice/common.tsx` (`NotSure`, `ErrorCause`), the RC, VA and CR players, `pages/Errors.tsx` (patterns, edit trap and cause), `pages/tracker/Fixing.tsx` (three answers, weak spots you are fixing), `pages/Today.tsx` (Start here), `pages/Settings.tsx` (Practice: show or hide "Not sure"). Tests: `versions`, `notsure`, `patterns`, `recs`, `next` (27 new). Not done from the plan: cause chips are under logged wrong answers in RC, VA and CR reviews, not in the sectional or redo reviews; the next step is on Today only, not Home (keeps the main script small); an RC drill by question type (2g-5 optional) is still to do.

Five small branches, any order after 2f, except 2g-4 needs 2f-1's `Recommendation`.

### 2g-1. Content versions on attempts (F46)
`feat/content-versions` · `feat: remember which version of a set each attempt answered`
- `scripts/catalog.ts`: a short hash (first 8 hex of SHA-256 over questions, options and answers) per RC set, VA paragraph and CR item, written to the catalog as `v`.
- Attempts get an optional `v` (RC: one per attempt; VA and CR: one per item). Recording functions in `practice/record.ts` and the sectional store it.
- Review pages: if the stored `v` differs from the catalog, show the score and "This set was rewritten after you took it" instead of the old answers.
- `practice/report.ts`: by-type and by-kind rows skip mismatched attempts; totals keep them.
- Tests: changing one option changes only that hash; attempts without `v` count as matching.

### 2g-2. Error causes and patterns (F42)
`feat/error-patterns` · `feat: error causes, corrections and patterns`
- `ErrorEntry` gets `cause?: Cause`, `trapWas?`, `causeWas?` (kept when the student corrects one).
- Review screens (RC, VA, CR, sectional, redo): one row of cause chips under each wrong answer; a suggestion is pre-selected when the data shows one (answered in under 20 seconds → careless slip; flagged "Not sure" (2g-5) → guessed); the student can change it.
- `src/pages/Errors.tsx`: edit an entry's trap and cause.
- `practice/report.ts`: `patterns(errors, practice, days=30)`: top type × trap and type × cause pairs with counts, minimum 4 errors and 6 questions of the type, and a sentence for each.
- Patterns block at the top of the Error log and in the report card, each with a one-tap drill (same links as the focus block).
- Tests: thresholds; a correction moves the count at once; old entries without cause still count by trap.

### 2g-3. Next step (F41)
`feat/next-step` · `feat: one next step on Today and Home`
- New `src/practice/next.ts`: `nextStep(state, today, drafts)` returns `{ title, mins, to, why? }` from the ranked rules in F41.
- A "Start here" row at the top of Today and in Home's today panel; it is the screen's one filled button (other buttons there become secondary).
- When followed, a `Recommendation` with `from: "next"` is recorded only if a weakness drove it (not for plain plan blocks), so history stays small.
- Tests: one test per rule, the order, and "never something already done today".

### 2g-4. Fixing and the three questions in Progress (F43, F44)
`feat/progress-fixing` · `feat: show which weak spots are getting fixed`
- `practice/recs.ts`: `measure(rec, state)` fills `after` from the next 12 questions of that skill or 14 days; `fixedState(rec)` → working on it, fixed (+10 points, 8+ questions after), not yet.
- Progress opens on three answers (improving, fixing, exam ready) above the existing tabs.
- Tests: `before` and `after` use `accuracy()` from the report; nothing "fixed" on fewer than 8 questions.

### 2g-5. Not sure (F45), and RC drill by question type
`feat/not-sure` · `feat: mark answers you were not sure of`
- A quiet "Not sure" toggle beside each question in the RC, VA and CR players and the sectional; stored per question in the attempt (`unsure?: number[]`, question indexes).
- Right and not sure → into the redo queue once (`queueMiss`). The report shows lucky guesses by type.
- Setting to turn it off (`lib/prefs.ts`).
- Optional in the same branch, or its own (`feat/rc-type-drill`): an RC drill that serves questions of one type across sets, each with its passage, so focus drills for RC types have a real target.

---

## Step 3: backend v1 (re-planned 21 Oct 2026)

Research: `docs/research/step-3.md`. Spec: `docs/feature.md` step 3 (F50, F33/F47, F39, privacy page). Design: `docs/architecture.md` §5, §6, §9, §10.
Decisions this plan assumes (owner to confirm, `docs/analyze.md` §5): **D8** server order with `baseRev`, **D9** Google first, **D10** Supabase with Neon as fallback, and **D11** the server host (later changed to Render and Singapore, see B1).

**Order and target dates.** Each line is one pull request. Students see nothing of sync until B5 is merged: until then the Sync section is behind `VITE_API_ENABLED`, which is off in production.

| # | Branch | What | Target |
|---|---|---|---|
| S5 | `feat/sync-ledger` | Records, merge rules, ledger, longer ids, F50 (keep data safe) | 22–28 Oct |
| B1 | `feat/server-foundation` | Config, errors, database, migrations, CI, deploy | 29 Oct–5 Nov |
| B2 | `feat/sync-rc-slice` | Identity + RC attempts synced end to end (dev only) | 6–14 Nov |
| B3 | `feat/sync-all-records` | Every kind, first sync, restore-merge, delete choice | 15–22 Nov |
| B4 | `feat/device-link` | Recovery code, link a device, device list | 23–29 Nov |
| B5 | `feat/data-export-delete` | Export, delete everywhere, privacy page; **sync on for students** | 30 Nov–4 Dec |
| B6 | `feat/feedback-inbox` | Report a problem to the server | 5–7 Dec |
| B7 | `feat/google-sign-in` | Google sign-in, "save this device's progress" | 8–18 Dec, or after DILR if DILR slips (`docs/analyze.md`, R1) |

**Every server branch** also runs `cd server && go vet ./... && go test ./...`, and from B1 the integration tests against the compose Postgres (`TEST_DATABASE_URL`, never a real database).

---

### S5. Sync ledger and keeping data safe (prep, F50)
**Built 21 Oct 2026** on `feat/sync-ledger`. Files: `src/lib/sync/records.ts` (`toRecords`, `fromRecords`, `mergeRecord`, `applyRecords` with this device's deletions, `mergeBackup`, `parseKey`), `src/lib/sync/ledger.ts` (`track`, `dirty`, `records`, `receive`, hybrid clock `stamp`/`saw`, own key `cat-prep-sync`), `src/lib/sync/background.ts` (loaded through `whenIdle` from `store.tsx` after saves: updates the ledger 1.5 s after the last change, asks for persistent storage once there is progress), `src/lib/keep.ts`, `src/lib/backup.ts` (`downloadBackup`, `hasProgress`), `src/components/KeepHint.tsx` (on every score card and in Settings), `src/lib/date.ts` (`uid` with 10 crypto characters), Settings (size line from 2 MB, warning from 4 MB; Install card says the Home Screen app starts empty). Tests: `src/lib/sync/sync.test.ts`, 53 (40 seeded two-device runs of three rounds each with clock skew up to a day; mutation-checked: dropping local deletions or the block merge fails them). Main script 132.4 KB (+0.2). Differences from the plan: device time is a **hybrid clock** instead of a clamp (the clamp still let a fast clock win); the Home Screen advice includes moving progress, because iPhone keeps the app's data apart from Safari (research finding 16). The ledger runs even with sync off, so settings and days carry real change times when a device first links; deletions are kept only while sync is on.
`feat/sync-ledger` · `feat: track changes for sync and keep progress safe on this device`
**Why.** Sync needs every row as a record with a last-seen `rev`, merge rules, and deletions kept as tombstones, without changing every reader of `AppState` (A5). F50 helps every student now, server or not.
**Data.** No change to `AppState` (stays version 4). New localStorage key `cat-prep-sync` (ledger), not part of backups.
**Files.**
- New `src/lib/sync/records.ts`: `toRecords(state)` → `{ kind, id, data }[]` for every kind in `docs/architecture.md` §6.1; `applyRecords(state, records)` merging by kind (newest stamp wins; `redo` by tries; `day` field by field; tombstones remove).
- New `src/lib/sync/ledger.ts`: `{ on, cursor, hi, rows: { "<kind>:<id>": [hash, stamp, rev, serverHash] } }`, stamps from a hybrid clock (`hi`). `diff(state, ledger)` → dirty rows (new or changed hash → `updatedAt = now`) and tombstones (missing). Rows that carry their own `updatedAt` (sectionals, summaries, mock reviews, recommendations, week reviews) use it.
- `src/lib/sync/restore.ts`: `mergeBackup(state, backup)` = `applyRecords(state, toRecords(normalize(backup)))`, used by Settings restore when sync is on (B3 wires the choice).
- `src/lib/date.ts`: `uid()` random part 10 characters from `crypto.getRandomValues` (old ids untouched).
- `src/lib/storage.ts` (or in `pwa.ts`): `persistOnce()` after the first finished practice; `isIosSafariTab()`; `stateBytes()`.
- `src/pages/Settings.tsx`: the iPhone line (dismissible, pref `iosHint`), size line above 2 MB, warning with "Download backup" above 4 MB.
- No network code. Nothing in the main script that the first page does not need: the sync files load with Settings or after idle (`lib/idle.ts`).
**Tasks.** [ ] records and merge [ ] ledger and diff [ ] backup merge [ ] uid [ ] persist + iPhone line + size warning [ ] tests
**Tests.**
- Round trip: `applyRecords(blank, toRecords(s))` equals `normalize(s)` for a seeded big state.
- Two-device property test (fast-check style, hand-rolled if no dependency is wanted): random edits on two copies, exchange records both ways in random order, both end equal, and no ticked block or attempt is lost.
- Clock skew: a device whose clock is a day ahead edits a row; the other device pulls it, edits later with a normal clock, and its edit wins (hybrid clock `hi` in the ledger).
- A deleted row becomes one tombstone; restoring an old backup through `mergeBackup` deletes nothing.
- `uid()` 100k calls, no repeats; old 6-character-random ids still load.
**Done when** the tests pass, Settings shows the iPhone line only in iOS Safari (Playwright with an iPhone user agent), and `npm run size` is within budget.

### B1. Server foundation and deploy
**Re-planned 21 Oct 2026 (owner): local first.** Development runs on the Mac: Postgres 17 in Docker (same major version as Supabase) on port **5433** (5432 belongs to the local-llm-gateway project), the Go server with `go run`. Supabase and the server host (Render, see below) are for the live site and come at the end of B1, once the accounts exist (D10, D11); nothing in the code depends on them. Versions checked that day: Go 1.27, `pgx` v5.11.0, `goose` v3.29.0, `postgres:17-alpine`, `gcr.io/distroless/static-debian12:nonroot`. `sqlc` waits for B2, the first branch with queries. The skeleton (`GET /healthz`) is the first commit on this branch.
**Local part built 21 Oct 2026** on `feat/server-foundation`: `internal/config` (every problem reported at once; prod needs an https origin), `internal/httpx` (error shape, router with JSON 404/405, request id, access log without query strings, recover, 64 KB body limit, same-origin check), `internal/store` (pgx pool of 5, retry at start, goose with a Postgres lock), `migrations/00001_baseline.sql`, `GET /readyz`, `-migrate` flag, `docker-compose.yml` (Postgres 17, port 5433, `cat` and `cat_test`), `Makefile`, `Dockerfile` (distroless, 21 MB, no shell, non-root), CI job `server` (vet, race tests, integration on Postgres 17, image build). Tests: 21 Go tests incl. 3 integration; checked by hand: every route, readyz 503 while Postgres is stopped and 200 when back, the image against the local database. **Changed 21 Oct 2026 (owner's review):** the API no longer migrates at start. `cmd/migrate` applies migrations with the owner's connection (`MIGRATE_DATABASE_URL`) as a separate step; the API runs as `cat_app` (`DATABASE_URL`) and `/readyz` answers 503 when the schema is behind. Migration `00002_roles_and_schema.sql` (roles without passwords, schema `app`, default privileges, `touch_updated_at`) moved from B2 into B1. The timestamp rule is written down in `docs/database.md` §1.1. **Supabase set up 21 Oct 2026:** project `99ile` in Singapore (`ap-southeast-1`, next to the server on Render, which has no India region), Postgres 17, Data API off; migrations 00001–00003 applied as `postgres` through the session pooler; `cat_app` and `cat_readonly` passwords set by hand; security advisor clean after `00003_pin_function_search_path.sql`. **Render live 21 Oct 2026:** `https://nine9ile-api.onrender.com` (Singapore, Docker, free, auto-deploy off); `/healthz` and `/readyz` answer 200. **Keep-awake (decided 21 Oct 2026):** Render spins a free service down after 15 minutes without inbound requests and bills hours while it runs, not per request, so the ping count costs nothing; one service awake all month is about 744 of the 750 free hours. cron-job.org (free, any interval, 30 s timeout, start times can drift by seconds, a job is switched off after more than 25 failures in a row): job 1 `GET /healthz` every 5 minutes, which never touches the database, so a database outage cannot switch the keep-awake off, and it still holds if two pings in a row are lost; job 2 `GET /readyz` every hour, which keeps Supabase from its 7-day idle pause and emails on failure. Not chosen: 14-minute pings (one late or lost ping and it sleeps), UptimeRobot (free plan personal and non-commercial only since Oct 2024, 5-minute minimum), GitHub Actions cron (runs late or is skipped under load), self-ping from the server (cannot wake itself once asleep). **Deploy workflow built 21 Oct 2026:** `.github/workflows/deploy-api.yml` (see `docs/database.md` §2); `/healthz` now also reports `commit`. Needs repository secrets `MIGRATE_DATABASE_URL` and `RENDER_DEPLOY_HOOK`. **First automatic deploy 22 Oct 2026:** commit `79d4fce` live, `/readyz` ready. Docs moved from Cloud Run and Mumbai to Render and Singapore. **B1 done.**
`feat/server-foundation` · `feat: server config, database, migrations and deploy`
**Why.** Everything after needs config, errors, a database and a deploy that runs on every merge.
**Files.**
- `server/go.mod`: `go 1.27`. Dependencies: `github.com/jackc/pgx/v5`, `github.com/pressly/goose/v3`, `golang.org/x/time/rate`. `sqlc` as a dev tool (`sqlc.yaml`, generated code committed).
- `internal/config`: `PORT`, `DATABASE_URL`, `ALLOWED_ORIGIN`, `LOG_LEVEL`, `ENV`; fail at start with a clear message when one is missing.
- `internal/httpx`: router on `http.ServeMux`, middleware (request id, recover, access log without bodies or cookies, body limit 64 KB, origin check on unsafe methods), `writeJSON`, `writeError(code, message)` with the `{ error: { code, message } }` shape.
- `internal/store`: pgx pool (session pooler URL in production), `Tx` helper; `migrations/` embedded with `//go:embed`, run by goose at start behind a Postgres advisory lock (two instances starting together).
- `cmd/api/main.go`: keep the existing graceful shutdown; add `GET /readyz` (pings the database with a 2 s timeout).
- `docker-compose.yml` (Postgres 16 on 5432, a `cat_test` database), `Makefile` (`run`, `test`, `test-int`, `migrate`, `sqlc`), `Dockerfile` (multi-stage, `golang:1.27` builder, distroless static, non-root).
- `.github/workflows/ci.yml`: a `server` job (setup-go from `go.mod`, `go vet`, `go test`, integration with a `postgres:16` service).
- Deploy (as built): `.github/workflows/deploy-api.yml` after CI passes on `main` and only when `server/` changed since the live commit; migrate with the owner's link, then Render's deploy hook for that commit, then wait for `/healthz` to report it. Secrets: GitHub repository secrets and Render environment variables. Database: Supabase in Singapore (D10).
- `server/README.md`: run, test, migrate, deploy.
**Tests.** Config errors; error shape; request id echoed and logged; body over the cap → 413 with the JSON error; unsafe method from another origin → 403; `readyz` 200 with the database and 503 without.
**Done when** the deployed `/readyz` answers from the production database, and a pull request touching `server/` runs the Go checks.

### B2. One vertical slice: RC attempts synced end to end
`feat/sync-rc-slice` · `feat: sync RC attempts between devices`
**Why.** Prove the whole path (browser → proxy → Go → Postgres → other browser) on one kind before doing all of them.
**Server.**
- Migrations `00004_account`, `00005_sync`, `00006_audit` (`docs/database.md` §5, §9): `account.identities`, `account.devices`, `sync.heads`, sequence `sync.rev`, `sync.records` with the pull index, `audit.events`. Every push locks the identity's `sync.heads` row first (§5.3).
- `internal/identity`: `POST /v1/identity` (Turnstile check, rate limit 5 an hour per IP) creates identity + device, sets the `__Host-dev` cookie (`httpOnly; Secure; SameSite=Lax; Path=/`, 1 year, renewed on use). Middleware resolves the cookie to `(identity, device)`; a revoked or unknown cookie → 401.
- `internal/sync`: `POST /v1/sync/pull`, `POST /v1/sync/push` as in `docs/architecture.md` §6.2, accepting only kind `rc` for now (others → 400 `unknown_kind`). Compare-and-set in one statement; identical data gets no new `rev`.
- Dev-only `POST /v1/dev/join {identityId}` (only when `ENV=dev`) so a second browser can join by hand; removed in B4.
**Proxy.** `functions/api/[[path]].ts`: forwards `/api/*` to `API_ORIGIN` (Pages env var), passes cookies and `X-Request-Id`, strips hop-by-hop headers, 10 s timeout → 503 JSON.
**Browser.**
- `src/lib/api.ts`: `fetch` wrapper for `/api/v1`, JSON errors to typed results, never throws into React.
- `src/lib/sync/client.ts`: the round from §6.2 (pull → merge → push → stale), triggers (load, 30 s after a change, online, hidden with `keepalive`, focus after 5 min), backoff; state in the ledger.
- `src/pages/settings/Sync.tsx` (lazy): turn on (dev), "Synced just now"; only when `VITE_API_ENABLED` is set.
**Tests.** Go integration: push twice → one row and one `rev`; stale `baseRev` → row in `stale`; pull after a cursor returns only newer rows; another identity sees nothing; a revoked device gets 401. Browser: client against a fake server (offline, 401, 503, stale) with Vitest.
**Done when** an RC set done offline in one browser appears in a second browser joined by hand, and the server down leaves every page working.

**Built 22 Oct 2026** on `feat/sync-rc-slice`. Server: migrations `00004_account`, `00005_sync`, `00006_audit` (plus `app.lock_out_api_roles()`); `internal/account` (turn on, `__Host-dev` cookie, `Require`, dev join), `internal/syncapi` (pull, push, head lock, limits 20,000 rows and 8 MB per identity, 120 calls a minute per device), `internal/audit`, `internal/reqinfo` (`/v1` gate: `PROXY_SECRET`, `X-Client-Ip`, HMAC of the address with `IP_HASH_KEY`), `internal/ids` (uuid v7), `internal/limit`. In prod `/v1` answers 503 until `PROXY_SECRET` and `IP_HASH_KEY` are set on Render, so merging changes nothing for students. Proxy: `functions/api/[[path]].ts` forwards only `/api/v1/*`, drops any client-sent `X-Proxy-Secret`/`X-Client-Ip`, adds the secret and `CF-Connecting-IP`, 10 s timeout → 503 JSON (Pages variables `API_ORIGIN`, `PROXY_SECRET`). Browser: `lib/api.ts`, `lib/sync/client.ts` (round, turn on, dev join, `canon` so Postgres's key order never looks like a change), `lib/sync/runner.ts` (triggers, backoff 1/5/15/60 min, status), `components/SyncRunner.tsx` (merges through the store's new `transform`, reads state only once committed), `components/SyncCard.tsx` in Settings; `.env.development` sets `VITE_API_ENABLED=1`, production builds contain no sync code. **Moved to B5:** the Turnstile check (it needs the widget on the page, which ships when sync opens to students) and the Settings header line "Nothing is sent to a server", which must change then. **Tests:** Go end to end as `cat_app` (turn on twice, push twice = one rev, stale base, pull after cursor, other identity, revoked → 401, bad pushes audited, per-identity limit, concurrent pushes never hide a row: fails 4 of 8 runs without the head lock); Vitest client against a fake server that reorders JSON keys (10, two caught by deliberate mutations) and the proxy (3); by hand with two Chrome profiles: attempts travel both ways, server down leaves every page working.

### B3. All records
`feat/sync-all-records` · `feat: sync all progress`
- Server accepts every kind in `docs/architecture.md` §6.1 (an allow-list; `data` capped at 16 KB a row).
- Browser: first sync (pull all, merge, push all in batches of 200), paging with `more`, progress text "Copying your progress… 340 of 1,200".
- Settings, sync on: restoring a backup merges (`mergeBackup` from S5) and says so; "Delete all my data" asks this device only or everywhere (everywhere needs B5's endpoint; until then only "this device").
- Settings header copy changes only when sync is on: "Saved in this browser and synced to your other devices." (A10).
**Tests.** End to end with two browser contexts in Playwright against the local server: each kind created on one appears on the other; two offline devices tick blocks on the same day and both ticks survive; a redo item practised on both keeps the higher tries.
**Done when** the checks in `docs/plan.md` Verification pass for every kind.

**Built 22 Oct 2026** on `feat/sync-all-records`. Every kind syncs: `SyncKinds` in `server/cmd/api/main.go` and `SYNC_KINDS` (= `KINDS`) in `lib/sync/client.ts`, kept equal by a Go test that reads `records.ts`. The push loop sends batches of 200 until nothing is dirty (stops if the server takes nothing from a batch) and reports "Copying your progress… 340 of 1,200" when there are more than 200 rows. Settings with sync on: the header says "Saved in this browser and synced to your other devices."; restore asks "Add this backup to your progress?" and merges with `mergeBackup` through the store's `transform`; "Delete all my data" becomes "Delete from this device", which turns sync off first so the wipe never travels (everywhere waits for B5). Settings imports the ledger and runner only behind `API_ENABLED`, so production builds still contain no sync code. **Tests:** Vitest with the fake server: errors, words, ticks and profile travel; two offline devices ticking the same day keep both blocks; redo keeps the higher tries; unticking travels; a 450-row first sync goes in batches with progress; a wipe with sync off sends no deletions (fails if sync is not turned off first). By hand with two Chrome profiles: RC, error, word, tick and a shared day all reach both sides; a restored backup adds an attempt and removes nothing; wiping one device leaves the other and the server untouched.

**Negative and ACID tests, 22 Oct 2026.** Server (`cmd/api/v1_negative_int_test.go`, real Postgres as `cat_app`): one student's head lock never delays another; an abandoned push leaves no rows, no open transaction and no lock; two writers on one record from one base: exactly one wins, 20 rounds; heads equal the sums of their rows after 180 random concurrent writes from three devices; a pull never sees half a push; malformed, oversized, cross-site and forged-cookie requests refused with the error shape; suspended → 403, deleted identity → 401 with nothing left. They found three ways to get stuck, now fixed: a record just under 16 KB failed the jsonb size check with 500 (migration `00007`); one bad record failed the whole push forever; a full identity refused even deletions (both now refused per row). Browser (`client.test.ts`, `runner.test.ts`): a round that throws left the runner "syncing" forever (now caught, the next round runs); a refused row was resent every round (now skipped until changed); another device writing the same record during every push made 1,001 calls in one round (now stops after three stale-only pushes); malformed answers crashed (now validated); two tabs could run rounds at once (now one at a time with the Web Locks API). Each fix was checked by undoing it and watching its test fail.

### B4. Recovery code and linking devices (F47)
`feat/device-link` · `feat: link devices with a code and get progress back with a recovery code`
- Migration: `recovery_codes`, `link_codes`. Codes: Crockford base32 from `crypto/rand` (recovery 16 characters = 80 bits; link 8 characters, 10 minutes, once); SHA-256 stored, compared in constant time.
- Endpoints: `POST /v1/identity/recovery-code`, `POST /v1/identity/link-codes`, `POST /v1/identity/link`, `POST /v1/identity/recover`, `GET /v1/devices`, `DELETE /v1/devices/{id}`, `DELETE /v1/devices/me`. Rate limits: 10 link or recover tries an hour per IP, 5 failures in a row lock that IP for an hour. Audit events for each.
- Browser: the turn-on flow with the recovery code screen (copy, download, "I've saved it"); "Link a device" with the QR (SVG from `uqr`, lazy) and the 8-character code under it at every width, "New code" when it expires; "Scan the code" (`src/pages/settings/LinkScan.tsx`, lazy: rear camera through `getUserMedia`, `BarcodeDetector` when present, else `jsqr` loaded on open; accepts only `https://<site>/link#<CODE>`; camera refused → type the code); a `/link` route that reads the code from the fragment and warns iPhone Safari users who study from the Home Screen app; `public/_headers` `camera=(self)`; "I use 99ile on another device" with code entry, "Use a recovery code instead", and "Add this device's progress?"; device list with remove; "Turn off sync on this device" with keep or clear. Remove the dev join endpoint.
**Tests.** Codes are single use and expire; an old recovery code fails after a new one is made; brute force hits the limit; a removed device gets 401 and keeps its copy; the scanner's parser accepts only our link format; Playwright: link phone and laptop contexts by typed code and by a fake camera stream showing the QR (`--use-file-for-fake-video-capture`), both see each other's sets; neither QR library appears in the main script (`npm run size`).
**Done when** a fresh browser gets everything back from the recovery code, and the flows read well at 390 and 1440 wide in both themes.

**Built 22 Oct 2026** on `feat/sync-all-records` (with B3). Server: migration `00008_link_and_recovery` (`account.recovery_codes`, `account.link_codes`, hashes hidden from `cat_readonly`); `internal/codes` (Crockford base32, forgiving input, SHA-256); turning on returns the recovery code once; `POST /v1/identity/recovery-code`, `/link-codes` (10 minutes, at most 5 open), `/link` (single use in one `UPDATE … RETURNING`, so two browsers racing for one code cannot both get in), `/recover`, `GET /v1/devices`, `DELETE /v1/devices/{id}` and `/me`; 10 tries an hour per address and 5 wrong codes in a row lock it for an hour; linking a browser that synced as another identity revokes its old device; the dev join is gone. Found on the way: `httpx.Router` called handlers directly, so `r.PathValue` was always empty (now served through the mux, with a test). Browser: `lib/sync/codes.ts` (same rules, `parseLink` accepts only `https://<site>/link#CODE`), `link()`/`leave()` in the client (a wrong code changes nothing; "start fresh" clears this device only after the code worked and sends no deletions), `components/sync/` (JoinForm with add-or-start-fresh and a backup offer, LinkPanel with the QR from `uqr`, LinkScan with `BarcodeDetector` or `jsqr`, RecoveryPanel with copy and download, DeviceList), `pages/Link.tsx` at `/link` (API builds only), `camera=(self)`. Neither QR library nor any sync code is in the production build. **Tests:** Go: single use, expiry, the race for one code, recovery and replacement, brute force cut-off, removal, switching identity, open-code cap; Vitest: recovery code returned and never stored, start fresh deletes nothing, a wrong code changes nothing, recovery to a fresh browser, the scan parser. By hand in Chrome: turn on → recovery code → link a phone by typed code, by `/link#CODE`, and by a fake camera showing the QR (both `BarcodeDetector` and `jsqr`); remove a device (it turns sync off and keeps its copy); a wrong then right recovery code on a fresh browser.

**Two tabs (22 Oct 2026, `lib/tabs.ts`).** Saving works like booking a seat: each save writes a version next to the state and checks, in the same synchronous step, that the stored version is still the one this tab last saw (compare-and-set). If another tab saved in between, the two copies are merged record by record against that base (a three-way merge with the sync merge rules), so both tabs' edits are kept; the same merge runs when the other tab's save arrives while this tab has an unsaved edit. Web Locks were left out: localStorage may be cached per process, so a lock would not make the check stronger. Tests: six two-tab cases including 40 interleaved saves; four fail when the version check is removed.

### B5. Export, delete and the privacy page
`feat/data-export-delete` · `feat: export or delete synced data and a privacy page`
- `GET /v1/me/export`: every record as JSON in the same shape as the local backup (so it restores with the existing import). `DELETE /v1/me`: deletes the identity (cascade), logs an audit event without the id's records, clears the cookie.
- `/privacy` page (lazy) and a footer link; Settings "Delete everywhere" wired; the recovery screen links the privacy page.
- Request logs (IPs) kept 7 days: Render's Hobby plan keeps logs 7 days.
- **Switch sync on for students:** `VITE_API_ENABLED=true` in the Pages build; Roadmap entry moves to shipped.
**Tests.** Export restores into a blank browser and equals the synced state; after delete, no rows remain for the identity and its devices get 401.
**Done when** export and delete work for a linked pair and the privacy page says what the code does.

**Built 22 Oct 2026** on `feat/data-export-delete`. Server: `GET /v1/me/export` (identity, devices, live records; audit `data.exported`), `DELETE /v1/me` (audit `identity.deleted` written first with the id as `target_id`, then one cascading delete; cookie cleared); Turnstile on `POST /v1/identity` (`internal/turnstile`, fails closed, `TURNSTILE_SECRET` now a third prod requirement for `/v1`); `cmd/cleanup` and `.github/workflows/cleanup.yml` (daily: link codes a day after expiry, devices 90 days after removal, audit events after 400 days), so the privacy page's retention is what the code does. Browser: `lib/turnstile.ts` (script loads on the tap, `interaction-only`, test keys in dev), "Download what the server has" (a backup file that Restore reads, plus a `server` part), "Delete all my data" offers Only this device / Everywhere (the device clears only after the server confirmed), `/privacy` (DPDP notice: data and purposes, where, how long, rights, grievance contact 99ile.team@gmail.com, the Data Protection Board; sync for 18 and over, stated next to "Turn on sync"), footer and search links, CSP allows `challenges.cloudflare.com`, Roadmap moves sync to shipped only in builds with `VITE_API_ENABLED`. **Open legal point:** DPDP Rules 2025, Rule 8(3), from 13 May 2027, may require keeping processing logs for a year; the audit log keeps 400 days, request logs 7 days (Render). Check before May 2027. **Tests:** Go: export contents, delete everywhere leaves no rows and logs the event, both devices get 401, the recovery code dies, Turnstile pass/fail/unreachable against a stand-in, clean-up keeps recent rows; Vitest: export restores to the same progress, delete clears only after the server confirmed. By hand: Turnstile through Cloudflare with its always-pass test keys, export download, delete everywhere with a linked device (it stops syncing and keeps its copy), the privacy page.

**To switch sync on for students** (owner):
1. Cloudflare dashboard → Turnstile → add a widget for `99ile.in` (managed; the widget started on `99ile.pages.dev`, and the hostnames list holds every address the site is served from) → copy the site key and the secret key.
2. Render → environment: `PROXY_SECRET` and `IP_HASH_KEY` (`openssl rand -hex 32` each), `TURNSTILE_SECRET`.
3. Cloudflare Pages → Settings → Variables (production): `API_ORIGIN=https://nine9ile-api.onrender.com`, `PROXY_SECRET` (same value), `VITE_API_ENABLED=1`, `VITE_TURNSTILE_SITE_KEY`.
4. Redeploy Pages; check `/settings#sync` on a phone and a laptop.

**Sync UX polish, 22 Oct 2026** (`feat/sync-ux`). Sync comes up where students look and when it helps, never as a popup: a "Sync devices" row with its status ("Not set up", "Synced 2 minutes ago", a green or amber dot) under Search in the sidebar and at the top of the phone menu (`components/SyncNav.tsx`, reading `lib/sync/status.ts`, a tiny store in the main script that reads the ledger at start, so the row is right before the sync code loads); on Today and Home, an empty device is asked once "Already studying on another device?" (→ `/link`), and a device with 5 or more attempts that does not sync is asked once "Study on a phone and a laptop?" (→ `/settings#sync`), each with "Not now" remembered (`components/SyncPrompt.tsx`, `promptKind` tested); the iPhone install guide and Settings' iOS steps point to linking instead of a backup when sync is on; the sidebar's last line says progress syncs when it does. No permanent header icon: the phone header is full at 390 px, a chain icon reads as "copy link", and most students use one device. Main script with sync on: 135.9 KB.

**Sidebar account navigation, 24 Oct 2026.** Keep one account entry in the desktop sidebar: remove the sync row beneath Search and use the bottom user icon for the existing `SyncNavRow` destination logic (`/signin` when sign-in is available and sync is off; `/you` when signed in; otherwise `/you#sync`). The icon stays at the bottom beside theme and install controls, with the existing sync status dot and accessible title.

**You page responsive redesign, 24 Oct 2026.** `pages/You.tsx`: a responsive account hero with clear sign-in/sync status and a direct sign-in action; CAT settings and study totals side by side on wide screens and stacked on phones; study totals grouped into readable tiles. Keep all existing profile fields, sync state, and links.

### Next, after sync (planned 22 Oct 2026): F52, then F51
| Branch | Builds | Notes |
|---|---|---|
| `feat/error-links` (**core built 22 Oct 2026**: `q`/`att` on new entries, old entries matched from their text, "See the question" opening the RC/VA/CR review at that question (`?q=`, `useStartQuestion`, scrolled into view after the layout's own scroll), "Try it again" (`/practice/redo?k=`, `redoNow` puts it back in the queue due today), "Last time, <date>, you noted: <cause>" plus what was chosen after every redo answer; tests on real content; checked on a phone. filters and the Progress cross-links **built 23 Oct 2026**: `practice/errorfilter.ts` (URL filters), `statuses` in `practice/errorlink.ts`, Error log filters and status badges, "Try these again", links from patterns, report rows and weak spots) | F52: `q`/`att` on new entries; match old RC/VA/CR entries by title and date (at display time, nothing rewritten); "See the question" (review opened at that question: `#q<n>` anchors in RC, VA, CR and sectional reviews); "Try it again" (`/practice/redo?k=<key>`, one question, answer hidden); Error log filters; Report card rows link to filtered entries | Tests: each builder writes `q`/`att`; old entries match; links resolve for every kind; a deleted attempt falls back to the set without review |
| `feat/history` (**built 24 Oct 2026**: `practice/history.ts` + tests, `pages/History.tsx`, route and menu, "Done today" on Today, "Your practice" and sync actions in search, word forms in search ("syncing"), Log shows 10 sets with a link, `?tab=` on Progress) | F51: `practice/history.ts` (pure: days from state, newest first, per month), `pages/History.tsx` (lazy), the 12-week strip, filters, "Done today" on Today, search entries for passage titles | Tests: every kind of item appears on its day with its link; minutes match Today; a year of data builds in under 50 ms |

### B6. Feedback inbox (F39) — built 23 Oct 2026
**As built:** migration `00009_feedback.sql` (schema `support`; `handled_by` waits for staff accounts in B7; cat_app may only insert; the note is hidden from cat_readonly), `internal/feedback`, `account.Optional` (a known device is attached, no cookie is fine), `components/ReportForm.tsx` loaded on first open. Tests: `internal/feedback/feedback_test.go` (clean, refuse, the 11th in an hour, store failure), `cmd/api/v1_feedback_int_test.go` (with and without sync, identity deletion keeps the report).
`feat/feedback-inbox` · `feat: send problem reports to the server`
- Migration: `feedback(id, at, page, item_id, kind, note, identity_id null)`. `POST /v1/feedback` (rate limit 10 an hour per IP, note ≤ 1,000 characters). No admin page: a saved SQL query in `server/README.md`.
- "Report a problem" in `pages/practice/common.tsx` posts when the API is on, else opens the GitHub issue as today.
**Tests.** Rate limit; long note refused; works without sync turned on.

### B6b. Daily digest of problem reports (F39) — built 23 Oct 2026
`feat/feedback-digest` · `feat: email the owner a daily digest of problem reports`
- `internal/digest`: `Pending` (new reports grouped by question and kind), `Markdown` (no notes: the repository is public), `MarkSeen`, and a small GitHub client: make sure the `problem-reports` label exists, find the open issue with it, else open one, then add the digest as a comment.
- `cmd/digest` (owner's connection, `MIGRATE_DATABASE_URL`; `GITHUB_TOKEN`, `GITHUB_REPOSITORY`; `-dry` prints without posting or marking). Posts first, then marks `seen`, so a failure repeats a report rather than losing it.
- `.github/workflows/digest.yml`: daily at 09:00 in India, `issues: write`. `make digest-prod` prints today's digest locally (dry run).
**Tests.** Markdown has no note and groups by question; the GitHub client against a fake server (label exists or not, issue exists or not, an error stops before marking); `Pending` and `MarkSeen` on the test database.

### B6c. Email the digest with notes (F39) — built 23 Oct 2026
`feat/digest-email` · `feat: email the daily problem report digest with the students' notes`
- `internal/digest`: `Load` also reads each report's note (only for reports already in the digest); `Email` (plain text, notes indented, link to the issue); `SMTP.Send` (STARTTLS required except to `localhost`, Gmail app password, quoted-printable UTF-8); `Deliver` (issue, then email; marked seen if either worked; the run fails if either failed).
- `cmd/digest`: either channel may be missing (`DIGEST_SMTP_USER`, `DIGEST_SMTP_PASSWORD`, `DIGEST_TO`), at least one needed; `-dry` prints both texts.
- Workflow: `DIGEST_SMTP_USER: 99ile.team@gmail.com`, secret `DIGEST_SMTP_PASSWORD`.
- Clean-up: closed reports deleted a year after closing. Privacy page: a "Problem reports" section, Google and GitHub under "Where it is kept", how long, and what "Delete all my data" does to reports.
**Tests.** The email has the notes and the issue does not; `Deliver` in all four outcomes; `SMTP.Send` against a fake server on localhost (message readable, Hindi survives, failed login reported, no TLS refused); notes loaded on the test database; the clean-up rule.

### B7. Google sign-in, with "save this device's progress" (F47, level 3) — built 24 Oct 2026
**As built:** `00010_accounts.sql`; `internal/auth` (OIDC provider, discovery on first use and retried); `internal/account/signin.go` (start, callback, ticket, complete; adopt in the callback; a fresh cookie whenever a device's reach changes); `GET /v1/identity` returns `account`; clean-up rules for tickets and quiet anonymous identities (D29); `SIGNIN_ENABLED` and `components/sync/SignInStep.tsx`; Privacy "Signing in with Google"; `/signin` page, `AccountButton` in both headers opening `AccountMenu` (lazy; popover or bottom sheet; sign-out confirm shared with Settings in `sync/TurnOff.tsx`), the sync row and the Today nudge pointing at it, and the account kept in the ledger (`who.account`) and status for the first paint. The start link returns to the page with `?signin=unavailable` when the server has no Google client. Coming back from Google, the installed app on a phone sometimes laid the page out at desktop width until a reload: `repairViewport` (`lib/pwa.ts`, run at start) sets the viewport tag again, and if the page is still wider than the screen, reloads once (never twice within a minute). Tests: every row of §5.2 with a fake provider (and two deliberate breaks caught), the OIDC client against a fake issuer (signature, audience, nonce, PKCE), config, clean-up, and the browser's keep, fresh and expired-ticket paths.
`feat/google-sign-in` · `feat: sign in with Google and save your progress to your account`
- Migration `00010_accounts.sql`: `account.users`, `account.oauth_accounts`, `account.signin_tickets` (`docs/database.md` §6).
- `internal/auth`: a `Provider` (Google through `go-oidc` and `x/oauth2`; a fake in tests), `GET /v1/auth/google/start`, `GET /v1/auth/google/callback` (adopt or finish at once, else a ticket), `POST /v1/auth/ticket` (what to ask: new or existing account, another account on this device), `POST /v1/auth/complete` (`{ticket, keep}`; points this device at the account's identity and sets a new cookie). Sign out is the existing `DELETE /v1/devices/me`. `GET /v1/identity` adds `account: {email, name}`; `DELETE /v1/me` deletes the user first. Settings: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; the redirect is `ALLOWED_ORIGIN` + `/api/v1/auth/google/callback`.
- Clean-up: tickets a day after expiry; anonymous identities with no account and no device for 30 days (D29).
- Browser: "Sign in with Google" in the Sync section (only when `VITE_GOOGLE_SIGNIN=1`); "Signed in as …"; the question for a ticket, reusing `link()`'s keep-or-clear steps, so no new merge code; sign-out asks keep or clear.
- Privacy page gains the account section (email stored, why, how to delete).
**Tests.** Each row of the §5.2 table end to end with a fake OIDC provider; a merge where both devices edited the same day keeps both blocks; "No" offers the backup file before switching.
**Email sign-in** (password with argon2id, verify and reset through Resend) is a later branch, `feat/email-sign-in`, when students ask (D9).

### B8. Admin page (F79), after B7
`feat/admin` · `feat: add an admin page to read and close problem reports`
Branch `feat/admin-and-you` also carries F81 part 1. Message: `feat: an admin page for problem reports, and a You page`.
- Migration `00011_access.sql`: schema `access` (roles, permissions, role_permissions, grants as in `docs/database.md` §4) seeded with `admin` and `moderator`; `support.feedback.handled_by` FK to `account.users`; cat_app gets `select` on `access.*` and on all of `support.feedback`, and `update (status, handled_by, handled_at, updated_at)`.
- `internal/admin`: permission keys as constants (a test checks them against the seed); `Staff` middleware (device cookie, then account, then active grants; anything missing is 404); `GET /v1/admin/me`, `GET /v1/admin/reports?state=open|closed`, `POST /v1/admin/reports/status` (ids and status, D32), `GET /v1/admin/overview`.
- `cmd/grant` and `make grant-prod EMAIL=… [ROLE=admin] [REVOKE=1]`.
- `GET /v1/identity` adds the account's `createdAt` for "Member since".
- Browser: `/admin` (lazy), reports grouped by question, the overview; "Admin" in the account menu for staff (D33). `/you` (F81 part 1) with the sync card moved from Settings (D35); `about` in the profile record.
**Tests.** Non-staff (no sync, sync without an account, an account without a grant, a revoked grant) get 404 on every admin route; a status change writes `handled_by`, `handled_at` and one audit event per report; the overview has no student data; profile `about` merges and survives a round trip.

---

## Later steps
Full entries are written here when a step comes within two steps of being built: AI v1 (3b: F35, F36), DILR with the one daily budget (4: F21–F23, F27), Quant (5: F24–F26), step 6 items, AI v2 and the coach (7: F34, F48).

### 4a. Logical reasoning first (D37)
**4a.1 LR set format and content, built 24 Oct 2026** on `feat/lr-sets`: `LrSet` and `LR_TYPE` in `practice/types.ts`; `content/lr/<type>.json` (one file per type) joined in `practice/lr/index.ts`; `loadLrFile` in `bank.ts`; `Need.lr` and `Content.lrSets` in `content.ts`; `LR_CATALOG` and `LR_FILE` from `npm run catalog`; `titaMatches` and `lrRight` in `practice/lrcheck.ts`. Tests: every set's shape and answers (`content.test.ts`), file and catalog agreement, the import guard, typed-answer matching. One original example set (`arr-round-table`).

### 4n-3 to 4n-10. The CAT 2026 response-sheet tool (features F112 to F118, D121 to D125), planned 3 Dec 2026
One branch each; later branches add to the earlier ones and each can ship alone. Upload and score ship first: the peak is 3–5 Dec.

**4n-3. Docs and this week's dates**, built 3 Dec 2026 · `docs/response-sheet` (or with 4n-4) · `docs: plan the CAT 2026 response sheet tool and add this week's exam dates`
Files: `docs/research/response-sheet.md`; `analyze.md` (A207 to A219, D121 to D125), `feature.md` (F112 to F118; §5, the 2 Dec preamble and F107 narrowed to D121), `plan.md` (step 4n), this entry, `architecture.md` (the sheet flow); `CLAUDE.md` (the audience line); `src/data/updates.ts` (`CHECKED` 3 Dec: the key and objection dates, after-CAT steps, IIFT, the December exams; "2.44 lakh appeared" removed, A219).
Done when: no doc says nothing is built for this year's takers without naming D121; `/updates` shows the new items.

**4n-4. Parser and scoring**, built 3 Dec 2026 · `feat/sheet-parser` · `feat: parse and score CAT response sheets on the device`
Files: `src/sheet/types.ts` (`Sheet`, `SheetQ`, no name fields), `tokens.ts` (HTML to text lines and markers, scripts dropped, entities decoded), `mhtml.ts` (quoted-printable and base64 parts; images as data the page can show), `parse.ts` (`parseHtml`, `parseMhtml`, `parsePdfText`, warnings), `keys.ts` (versioned keys by option ID; the slot from question IDs; empty until the official key is entered), `score.ts` (`scoreSheet`, `leftOnTable`, `withinReach`, `rescoreDiff`; TITA through `titaMatches`); synthetic fixtures built in `src/sheet/fixtures.ts`.
Tests (`src/sheet/*.test.ts`): section counts and the arithmetic (a wrong TITA scores 0); **the parsed JSON never holds the fake name, application number, centre or date**; answered-and-marked counts as answered; TITA with spaces, decimals, ranges, lists and `NA`; a missing tick; 67 questions; a page that is not a sheet; MHTML decoding; a PDF without a key scores TITA only; MCQs with no ticks give "key unreadable" and no MCQ score; the slot found from IDs; the re-score diff.
Done when: the checks pass. **Before promoting the tool:** the owner runs one real sheet through the parser locally (a script outside the repo) and checks the counts and ticks; the sheet is never committed.

**4n-5. Percentile tables and minimums** · `content/pct-tables` · `feat: add DILR, QA and overall percentile tables and the IIMs' published minimums`
Files: `src/data/percentiles.ts` (DILR, QA, overall for 2023–25 from results-based tables, copied as printed), `src/data/cutoffs.ts` (minimums with status, source and date). Tests: tables rise, sources present, `estimate()` gives a range.

**4n-6. The page** (4 Dec, upload first) · `feat/sheet-page` · `feat: add the CAT 2026 response sheet page`
Files: `src/pages/sheet/Landing.tsx`, `Result.tsx` (lazy); `src/sheet/store.ts` (`cat-prep-sheet`, outside `State`), `toReview.ts`; `src/lib/state.ts` (`MockReview.from` gains `"response-sheet"`, A212); `pages/tracker/MockReview.tsx`, `Log.tsx`; `src/lib/sheetPrefill.ts`, `pages/Setup.tsx` (`?from=sheet`); `public/_headers` (`img-src https://cdn.digialm.com` in `/*` and both `/panel` rules, A216); `lib/usage.ts` (`cat-2026/response-sheet`; `sheet:*` features); `lib/seo.ts`, `App.tsx` (routes, titles); `pages/Privacy.tsx` (a response-sheet section).
Tests: `toReview` through `sanitize`; `pageName`; the import guard; main script under 155 KB. By hand: 390 and 1440, both themes, reduced motion; localStorage holds no name or "digialm".

**4n-7. The link fetch** (4 Dec) · `feat/sheet-fetch` · `feat: fetch a response sheet from its link without keeping it`
Files: `server/internal/sheet` (URL rules, a dial guard against private addresses, one on-host redirect, 7 s, 4 MB, per-address and global limits, 6 in flight, a breaker, logs without the URL, A214), `internal/config` (`SHEET_FETCH`), `cmd/api/main.go`.
Tests: `httptest.NewTLSServer` with a test dialer: happy path; wrong host, scheme, port, userinfo, path; off-host redirect; private addresses refused; over 4 MB; timeout; not a sheet; 429, 503, breaker; the captured log never holds the path. `v1_sheet_int_test.go`.

**4n-8. Anonymous answer counts** (5 Dec) · `feat/sheet-crowd` · `feat: count how students answered each question, with no ids`
Data: migration `00021_crowd.sql`, `crowd.answers(exam, qid, band, answer, n)`. Files: `server/internal/crowd`, the client. Tests: cleaning; two posts add up; no column could identify a sender; thresholds. **Deploy:** `make migrate-prod` first.

**4n-9. Re-solve and share** (5–6 Dec) · `feat/sheet-resolve-share` · `feat: re-solve the questions you missed and share the marks within reach`
Tests: the arithmetic; the card painter's input type has no name.

**4n-10. Objection helper** (by 8 Dec 12:00) · `feat/sheet-objections` · `feat: flag questions worth an objection from the anonymous counts`
Tests: the rule table at its minimums.

### 4n-2. Usage counts (feature F49, D5), built 2 Dec 2026
`feat/usage-counts` (or with `chore/after-cat-2026`) · `feat: count how the site is used as daily totals with no ids, and show them on the admin page`
Why: the owner decided D5; F108, F109 and every metric in the research need counts (A205).
Data: migration `00020_usage.sql`: schema `usage`, `usage.counts` (day, kind, name, n) and `usage.set_times` (day, set, version, minute, attempts, correct, questions); cat_app may select, insert and update, cat_readonly select. Nothing in the browser's progress changes.
Files: `server/internal/usage/usage.go` (`POST /v1/usage`, `Clean`, `Postgres`), `report.go` (`GET /v1/admin/usage`, `Median`), `server/cmd/api/main.go` (routes); `src/lib/usage.ts` (queue, `pageName`, `refName`, `countPage`, `countFeature`, `countSet`), `src/App.tsx` (`usePageCount`, after idle), RC, LR, Arena, VA and CR players and `pages/Setup.tsx` (counts), `src/lib/admin.ts` and `src/pages/admin/UsageView.tsx` (the Usage tab), `src/pages/Privacy.tsx` (a section on counting).
Tests: `server/internal/usage/usage_test.go` (cleaning, caps, IST days, median, handler and limit), `server/cmd/api/v1_usage_int_test.go` (two batches add up; no column could hold a sender), `src/lib/usage.test.ts` (page and referrer names, merging, fresh days).
Done when: the checks pass; a browser on the dev server sends a batch on leaving and `usage.counts` holds page names without ids (done 2 Dec 2026, headless Chrome without the automation flag); the admin Usage tab reads at 390 and 1440 in both themes (with mocked answers).
**Deploy:** run `cd server && make migrate-prod` before merging: the API's readiness check wants this build's schema (version 20), so Render keeps the old API until the database has it. If the site goes out first, `/v1/usage` simply fails and browsers keep their counts for up to a week. Grant nothing new: staff with `stats.read` see the tab.

### 4n-1. After CAT 2026: news, papers and guides brought up to date (feature F104, D118, D120), built 2 Dec 2026
`chore/after-cat-2026` · `chore: bring CAT news, papers and guides up to date after CAT 2026, and re-plan December to June`
Why: on 2 Dec the site still counted down to CAT 2026, and the four newest papers had no link (A194 to A197).
Data: none. `Update.status` gains `"reported"` (content type only, nothing stored).
Files:
- `src/data/updates.ts`: `CHECKED` 2 Dec, the `reported` status, the exam-week items replaced by four for CAT 2027 starters; SNAP and XAT checked on their official sites.
- `src/pages/Updates.tsx`, `src/pages/home/More.tsx`: the Reported label and ", reported" on the date line.
- `src/data/guides.ts`, `src/pages/Guides.tsx`: the last-25-days guide year-free; the CAT 2026 feature and countdown removed.
- `src/data/papers.ts` (`sectionPage`, `SECTION_PAGES_LIST`), `src/sections/varc/plan.ts`, `src/sections/dilr/plan.ts`, `src/pages/practice/VarcPractice.tsx`, `src/pages/practice/DilrPractice.tsx`: CAT 2024 Slot 3 and CAT 2025 link 2IIM's section pages.
- `src/sections/varc/resources.ts`: notes that said the 2026 papers were coming.
- Docs: `feature.md` (F104 to F111), `plan.md` (step 4n), `analyze.md` (A194 to A206, D117 to D120, D5 written up), `architecture.md` (asset caching rule), `content/varc-type-guides.md`, `content/dilr-writing-brief.md`.
Tests: `src/data/papers.test.ts` (section page links; every paper before 2026 has a PDF or a page).
Done when: no page counts down to a past exam; the checks pass. **By hand:** `/updates` shows "Reported" on the three CAT 2026 items; `/guides` has no countdown; a plan paper task on CAT 2024 Slot 3 or a CAT 2025 slot links the 2IIM section page.
**Next in 4n:** re-check iimcat.ac.in when the response sheets are out; then F106 and F105 if the cloze is confirmed; D5.

### 4b-1. A first paint without the script (feature F97, D115), built 19 Nov 2026 (main script 128.5 KB; first contentful paint 1.8 s on the slow phone; `src/lib/firstpaint.test.ts`)
`feat/first-paint` · `feat: paint the site's frame before any script runs and take the plan and content catalog out of the first download`
**Why.** First readable content at 3.6 s on a slow phone, and the main script within 0.8 KB of its budget (A184, A185). Design: `docs/design/first-paint.md`.
**Data.** None.
**Files.**
- `sections/varc/index.ts`, `sections/dilr/index.ts`, `sections/types.ts`: `template` leaves `SectionDef`; new `planner/templates.ts` (section id to template), read by `planner/engine.ts`.
- `components/Sidebar.tsx`: the ring's planned minutes from a lazy module after `whenIdle`; the empty ring at the same size until then.
- `components/Layout.tsx`, `pages/panel/PanelLayout.tsx`: `AutoTicker` and `RedoSeeder` as one lazy module after `whenIdle`.
- `pages/Home.tsx`, `pages/home/More.tsx`: `LatestUpdates` and `data/updates` lazy. `main.tsx`: `takeReminderVisit` after idle.
- `index.html`: the frame inside `#root` and its inline `<style>`; the inline theme and page-shape script. `public/_headers`: the script's `sha256-…` in `script-src`.
**Tasks.** [ ] templates map [ ] sidebar minutes lazy [ ] background helpers lazy [ ] Home updates lazy [ ] frame and inline style [ ] theme script and CSP hash [ ] tests [ ] measure again.
**Tests.** `practice/catalog.test.ts`: `sections/*`, `Layout`, `Sidebar`, `SiteHeader` and `Home` import neither `catalog.gen`, `daily`, `planner/engine` nor `planner/auto`. A new test: the sha256 of the inline script in `index.html` is in `public/_headers`.
**Done when** `npm run size` shows the main script under 135 KB; on the slow phone (slow 4G, CPU 6x) the frame shows before the script on `/`, `/today` and `/practice` with no layout shift; a stored dark theme on a light system never flashes light; screenshots at 390 and 1440 in both themes.

### 4b-2. A plan that fits you, part 1 (feature F82, D116), built 19 Nov 2026 (`planner/fit.ts` with 9 tests, `pages/Setup.tsx`, Home, Today, Plan and You; the first download 128.8 KB)
`feat/plan-that-fits` · `feat: a one-minute setup whose answers set each section's minutes and the first step of the plan`
**Why.** Every student gets the same minutes; the answers on You are read by nothing (A187). Research: `docs/research/personal-plan.md`; design: `docs/design/personal-plan.md`.
**Data.** `About` gains `work: "both"`, `level`, `weak`, `setup` (`lib/state.ts`, checked in `normalize`), carried by the existing `profile` sync record; no server change.
**Files.**
- `planner/fit.ts` (new, pure): answers to per-section weekday and weekend minutes and the first step.
- `pages/Setup.tsx` (new, lazy route `/setup`): the four questions, the live plan panel, "Use this plan", "Keep the standard plan"; the year through `components/YearSwitch.tsx`.
- `pages/Home.tsx` (first visit: "Make my plan"), `pages/Today.tsx` (first open card, the one-line note), `pages/Plan.tsx` (first line: from your answers, change), `pages/You.tsx` (Your plan), `App.tsx` (route, title).
**Tasks.** [ ] state fields [ ] fit rules with tests [ ] setup page [ ] Home and Today entry points [ ] Plan and You lines [ ] screenshots.
**Tests.** `planner/fit.test.ts`: each default; the hardest section gains 10 points (15 for a repeater); every live section at least 15 (30 at weekends); minutes add up to the time chosen; skipping changes nothing; old saves load unchanged.
**Done when** two different sets of answers give different, explained plans; changing an answer changes tomorrow's plan; skipping keeps today's plan exactly; `/setup`, Today and Plan checked at 390 and 1440 in both themes.

### 3b-10. "Add to RC set" beside a selection (feature F53, D112), built 18 Nov 2026
Same branch as 3b-9. `extension/src/select.ts` (the button), `background.ts` (parts per tab, the click opens the panel, the switch registers the script on every site), `panel.ts` and `static/panel.html` (the switch bar, start over), `build.mjs` (`optional_host_permissions`, the inlined logo); site: `lib/panel.ts` (`parts`, `clear-parts`), `PanelArticle.tsx` (parts, Start over), `PanelHome.tsx` (the guide shows the button), `Extension.tsx`, `Privacy.tsx`; `extension/listing/listing.md`. Checked with a real mouse click on Chrome 157: the side panel opened and two parts arrived as one passage.

### 3b-9. The extension store-ready (feature F53, D111), built 18 Nov 2026
`feat/extension-store-ready` · `feat: get the extension ready for the Chrome Web Store: a guiding panel home, links from the site, a privacy section and the listing kit`.
- Site: `pages/panel/PanelHome.tsx` (guide, then recent sets, words, sets left), `lib/ai.ts` (`useAiStatus`, `articlesLeft`), links in `VarcPractice.tsx`, `ArticleNew.tsx`, `Library.tsx`, `components/Sidebar.tsx` (`IconPanel` in `Icons.tsx`), `pages/Extension.tsx` (install-aware, Add to Chrome), `pages/Privacy.tsx` (AI features, the extension), `public/_redirects` (`/chrome`).
- Server: `articlesLeft` in `GET /v1/ai` (`service.go`, `article.go`), checked in `TestArticleSets`.
- Extension: `ext:store` (no `key`, zipped), the welcome opens with `?from=install`, highlight retried once and closing marks taken; `extension/listing/` (listing text and images).

### 3b-8. The extension's side panel (feature F53, D110), built 18 Nov 2026
Plan: `docs/design/article-to-rc.md`, "Shape" and "The extension". Step 0 (does a framed site keep its cookie and store?) was tested on Chrome 157 and passed with host access (A158).
1. `feat/extension-panel-route` · `feat: a slim panel route of the article page, questions and words for the extension's side panel`.
   - `App.tsx`: `panel/*` routes outside `<Layout>`: `panel/article` (ArticleNew in panel mode), `panel/article/:id` (ArticlePractice, questions only with "Show passage"), `panel/words`.
   - `lib/extension.ts`: messages from the pinned extension ids only; shape and size checked; fills the editor with `origin: "extension"`; asks the extension to highlight a deciding line.
   - `pages/Extension.tsx` (`/extension`): welcome at install, the three ways to start, privacy summary, sign-in.
   - `public/_headers`: `frame-ancestors` relaxed to the extension's id on `/panel/*` only.
   - Design pass first; screenshots of the panel at 360 and 500 px in both themes, `/extension` at 390 and 1440.
   - Tests: the message filter (wrong origin, wrong shape, too long), panel routes render without the sidebar.
2. `feat/chrome-extension` · `feat: a Chrome extension that opens 99ile beside any article and makes an RC set from it`.
   - `extension/` (TypeScript bundled by esbuild, `npm run ext:build`): manifest (`activeTab`, `scripting`, `contextMenus`, `sidePanel`, `storage`; host `https://99ile.in/*`; Alt+Shift+R; pinned `key`), background (install welcome, icon, right-click, shortcut, open the panel then read the tab), reader (selection, else Readability; highlight), side panel page (frames `/panel/article`, posts the article in, relays highlights).
   - Tests: the reader on saved article pages (paragraphs, title, site); load unpacked and run the whole flow by hand.
3. Words came in with steps 1 and 2: `pages/panel/PanelWords.tsx` and the extension's right-click entry.
   Built and checked 18 Nov 2026: the panel at 360 and 500 px in both themes against a mock API; the real extension build on a cluttered article page (Readability kept the article and the site's clean-up dropped the ad lines; the set opened in the panel; "Show me in the article" marked the deciding sentence on the page).
4. Store listing: developer account (US$5, once), privacy fields, screenshots; the privacy page gains an extension section.

### 3b-7. Article to RC, part 2: the site (feature F34, D104, D107), 14 Nov 2026
Same branch as 3b-6 · `feat: practise any article as a CAT RC set: paste or upload, a good-read check, and the RC player`.
- `practice/articleText.ts` (clean-up of pasted text, the "good CAT read" check, the 600 to 900 word window), `practice/pdfText.ts` (PDFs read on the device with `pdfjs-dist`, loaded only there), `practice/articleSet.ts` (an article set as an RC set, the device text store until R2, `withArticles` for lookups), `pages/practice/ArticleNew.tsx` (`/practice/article`: Paste, upload, fields, what will be used, Make my set, the queue, Your articles), `pages/practice/ArticlePractice.tsx` (`/practice/article/:id` in the RC player), `lib/ai.ts` (`startArticle`, `articleJob`), `lib/state.ts` and `lib/sync/records.ts` (`articles`, kind `article`; the text never syncs), server `SyncKinds`, `practice/history.ts`, `pages/Progress.tsx`, `pages/tracker/Report.tsx` (article sets in history, the skill map and question kinds), `practice/record.ts` (article sets stay out of the redo queue for now), `RcPlayer.tsx` (`Player` exported; "your article" above the title; the summary second opinion hidden on article sets), `VarcPractice.tsx` (the way in).
- Tests: `practice/articleText.test.ts`.
- Not yet: R2 for the text (owner's bucket), the stronger writer prompt and the real-model article eval, the extension (planned in 3b-8).

### 3b-6. Article to RC, part 1: the server (feature F34, D104), 14 Nov 2026
`feat/article-to-rc` · `feat: make CAT-style RC sets from a student's article in background jobs, checked by a blind second model`.
- Server: `internal/ai/article.go` (limits, the writer prompt and its check: four CAT question types, four options, our trap names, sentence references, a model summary whose claim, qualifier and tone cue are exact quotes; the blind checker; jobs run one at a time and wait out provider limits; cache by the text's hash for 30 days; two new sets a student a day; a failed set charges nothing), `POST /v1/ai/article`, `GET /v1/ai/article/{job}`, migration `00017_ai_articles.sql` (`ai.jobs`, `ai.article_daily`), `guard.go` (12,000 tokens reserved for an article), `router.go` (`article_write`, `article_check` tasks, optional; `Has`), `models.json` (writer 120b first, checker 20b first), `cleanup` (failed jobs after a day, finished after 30 days), `main.go` (the job runner, bounded by the server's context).
- Tests: `article_test.go` (limits, cache key, the writer check refusing nine kinds of bad set, the checker dropping misses and seeing no keys), `v1_ai_int_test.go` (`TestArticleSets`: a set made with one question dropped, the text gone after the job, the cache across students, the daily cap, a set that cannot be made fair fails and gives the day back, bad bodies refused).
- Next, part 2: the site's paste page, fit check, preview, polling, and practice in the RC player.

### 3b-5. "Explain my mistake" removed (D105), 13 Nov 2026
`fix/remove-explain-mistake` · `refactor: remove the AI "Explain my mistake" button and endpoint, and stop publishing answer keys in /ai/rc.json`.
- Site: `pages/practice/RcPlayer.tsx` (no `ExplainMine`, no `explain` prop), `lib/ai.ts`, `pages/admin/AiView.tsx`, `practice/aipack.ts` and its test (passages and model summaries only), `scripts/aipack.ts`.
- Server: `internal/ai/explain.go` removed; its shared parts moved to `service.go` (service, cache, generate, refusals, on switch, status, flags); `content.go` (no questions), `router.go` and `models.json` (no explain task), `config` (no `AI_EXPLAIN`), route removed.
- Tests: `ai_test.go` (explain tests removed; the router and catalog tests use the summary task), `v1_ai_int_test.go` (`TestAICacheCapAndFlags` and the gate tests now go through `/v1/ai/summary`; the explain route answers 404).
- By hand: a wrong RC answer's review shows the option notes and traps and no "Why did I pick this?"; `/ai/rc.json` after a build has no `questions`.

### 3b-1. Explain my mistake (feature F35, D100), built 13 Nov 2026
`feat/explain-mistake` · `feat: explain a wrong RC answer with AI, from ids and published content, checked by code and cached per mistake`.
- Site: `practice/aipack.ts` and `scripts/aipack.ts` (`dist/ai/rc.json` at build: sentences, notes, traps, deciding lines as references), `lib/ai.ts`, `pages/practice/RcPlayer.tsx` (`ExplainMine` in the review, wrong answers only, when the server says AI is on and the browser syncs), `public/robots.txt` (`/ai/` out of search).
- Server: `internal/ai` (`content.go` reads `/ai/rc.json` hourly and keeps the last good copy; `client.go` one OpenAI-compatible client with strict structured output; `explain.go` prompt, check, cache, caps, `GET /v1/ai`, `POST /v1/ai/explain`, `POST /v1/ai/flag`), migration `00016_ai.sql`, `config` (`AI_*`), `cleanup` (old daily counts), routes.
- Tests: `internal/ai/ai_test.go` (prompt, check, key, client), `cmd/api/v1_ai_int_test.go` (cache across students, refusals that never reach the model, a refused reply falls back, the cap counts new ones only, the daily budget, three flags remake, off by default, signed-out refused).
- By hand: with Ollama (`gpt-oss:20b`) or a Groq key and `AI_CONTENT_URL` at a preview build, answer an RC question wrong, open the review, "Why did I pick this?".

### 3b-2. Summary feedback and the AI gate (feature F36, D101), built 13 Nov 2026
Same branch and commit as 3b-1.
- Server: `internal/ai/guard.go` (Google account, per-address limit, atomic student seat on `ai.daily`, budget reserved on `ai.usage` row `all` and settled), `internal/ai/summary.go` (`POST /v1/ai/summary`: limits, prompt with the text fenced as data, strict schema, quotes checked against the text, cache by normalised text), `explain.go` (`generate`, `refuse`, status with `signedIn`), `config` (`AI_SUMMARY_MODEL`, `AI_PER_ADDRESS`), `main.go`.
- Site: `lib/ai.ts` (`useAi`, `checkSummary`, `flagAi`), `RcPlayer.tsx` (`SecondOpinion` in the summary step, `SignInForAi`), `lib/state.ts` (`SummaryEntry.ai`, normalised), `practice/summary.ts` (saves the verdicts; habits count them), `practice/aipack.ts` (the model summary in the pack).
- Tests: `ai_test.go` (summary prompt, quote check, key), `v1_ai_int_test.go` (`TestAIGateHoldsAgainstAbuse`: no account, 20 parallel requests stop at the cap, the budget reservation settles, one address across accounts; `TestSummaryFeedback`: limits, replay from cache, a made-up quote refused, an instruction inside a summary), `summary.test.ts` (habits prefer AI, verdicts survive save and restore).
- By hand: signed in with Google, finish an RC set with a summary, compare, tick, "Get a second opinion"; signed out, the same spot says "Sign in with Google".

### 3b-4. Tone, revise and the smallest fix (feature F36b, D103), built 13 Nov 2026
`feat/summary-tone-revise-fix` · `feat: explain a wrong tone from the passage, let students revise their summary once, and show the smallest AI fix of their own words`.
- Content: `summary.toneCue` (an exact passage phrase) and `summary.toneWhy` on all 55 RC sets; `practice/tone.ts` (what each tone means, the close-call pairs, `toneVerdict`).
- Site: `components/Summary.tsx` (`ToneNote` in the comparison), `pages/practice/RcPlayer.tsx` (`Verdicts`, `Revise`, `SmallestFix`; the review shows the revision), `practice/wordDiff.ts`, `lib/ai.ts` (`fixSummary`), `lib/state.ts` and `practice/summary.ts` (`SummaryEntry.revised`; habits keep the first verdicts).
- Server: `internal/ai/fix.go` (`POST /v1/ai/summary/fix`: prompt, word edit distance, "too far" when the edit is large or nearer the model summary than the student's), `summary.go` (`summaryRequest` shared), `explain.go` (`taskOf`: fixes use the summary models), route.
- Tests: `practice/tone.test.ts` (every cue is in its passage, reasons are short), `practice/wordDiff.test.ts`, `summary.test.ts` (the revision is saved), `ai_test.go` (edit or too far), `v1_ai_int_test.go` (`TestTheSmallestFix`).
- By hand: pick Neutral on an analytical set, compare: the tone note says close call with the passage line. Get a second opinion, Revise yours, Check again; while a check is still missed, Show the smallest fix.

### 3b-3. Models and keys (D102), built 13 Nov 2026
Same branch and commit as 3b-1.
- Server: `internal/ai/models.json` (catalog), `router.go` (load and check the catalog, order per task, fallback on 429 / 5xx / 404 / refused replies, keys that rest after 401/403, `Status`), `client.go` (one call, classified), `admin.go` (`ai.model_usage`, `GET /v1/admin/ai`), migration 16 (`ai.model_usage`), `config` (`AI_CATALOG`, `AI_EXPLAIN`, `AI_SUMMARY`; `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL`, `AI_SUMMARY_MODEL` gone), `main.go` (a bad catalog stops the start).
- Site: `pages/admin/AiView.tsx` (Admin → AI), `lib/admin.ts`, `pages/Admin.tsx` (the tab; four tabs fit one row on a phone).
- Tests: `ai_test.go` (the built-in catalog loads, overrides and bad settings, a model's own settings reach the request, 429 falls to the next model for Retry-After, a refused key falls to the next key, keys never in the status, avoid), `v1_ai_int_test.go` (`TestAIPanel`, per-model counts).
- By hand: Admin → AI with `AI_ENABLED=1` and `GROQ_API_KEYS` set; set `AI_EXPLAIN=qwen3.8-27b` and see the order change after the restart.

### 14. Prove it from the passage (feature F103, D99), built 13 Nov 2026
`feat/prove-it` · `feat: let students prove an RC answer by tapping the line that settles it, with deciding lines for 203 questions`.
- `practice/sentences.ts` (`sentences`, `findLine`, `lineVerdict`), `practice/types.ts` (`RcQuestion.lines`), `lib/state.ts` (`RcAttempt.lines`, normalised), `practice/record.ts` (`recordRc` keeps the marked lines), `pages/practice/RcPlayer.tsx` (the Prove it control, the line-aware passage, the review verdict, the summary count).
- `content/rc/*.json`: `lines` on 203 of 251 questions. Two blind markers per question (scratchpad worksheets cut by the same sentence rule): 186 agreed exactly, 15 shared a line (kept), 43 both none; of 7 disagreements, two were given two lines on reading, five stayed none (a main idea or "least likely" with no single settling line).
- Tests: `practice/sentences.test.ts` (the rule, no text lost, every key line is one sentence of its passage, coverage, the verdicts).
- By hand: open an RC set, answer a question, Prove it, tap a line, submit, Skip to the answers: the summary counts lines, each question says That's the line / Right paragraph / That line doesn't settle it, and the passage marks the deciding line. On a phone the passage pane opens for the tap and closes after it.

### 4d-2. Six harder DI sets (feature F90, D95), built 11 Nov 2026
`feat/replay-clips-and-di-sets` · `feat: add six harder DI sets, with blank totals, line charts below zero and pies that fit a phone`
Why: DI had six sets; the plan asks for 12 by December, at CAT level.
Data: three sets in `content/lr/di-chart.json`, three in `content/lr/di-table.json`; no new record.
Files: `src/practice/di/checks.ts` (a check per set; `fills` takes blank totals and facts with cells), `src/components/DiChart.tsx` (axis min, line labels, pie legend, bar spacing, wide-table line), `src/practice/types.ts` (axis `min`), `src/practice/skills.test.ts` (growth counts), `docs/content/lr-format.md`.
Tasks: [x] recompute the owner's keys · [x] convert and check by code · [x] two blind solvers · [x] screens at 390 and 1440, both themes.
Done when: as in F90; every check and both solvers agree.

### 4r. Replay clips (feature F101, D94)
`feat/replay-clips` · `feat: turn a DILR replay into a shareable video or picture, drawn and encoded in the browser`
Why: the Replay's falling count, as a 9:16 clip for Instagram and for students to send (`docs/design/replay-clips.md`).
Data: none (nothing saved or synced).
Files: new `src/lib/mp4.ts` (MP4 writer), `src/practice/clip.ts` (timeline, layout, drawing), `src/components/ReplayClip.tsx` (panel, encoder, lazy); changed `src/pages/practice/ReplayPlayer.tsx` (the button).
Tasks: [x] MP4 writer with tests · [x] timeline with tests · [x] frame drawing · [x] WebCodecs encoder with `MediaRecorder` fallback and picture · [x] panel and button · [x] end-to-end check in Chrome (every set plays, right length and size) · [x] 390 and 1440, both themes.
Tests: `mp4.test.ts` reads the boxes back (sizes, sample table, offsets); `clip.test.ts` checks scene lengths, the two endings and the state at chosen times for every replay set.
Done when: as in F101.

### 2x. AI and technology RC content, built 24 Oct 2026
`feat/rc-ai-technology` · `feat: add five AI and technology RC sets`
- Add five original sets to `content/rc/ai&technology.json`; join them in `practice/rc/index.ts` so the catalog and RC dropdown include all 50 sets. Add a dedicated `technology` genre, displayed as "AI and technology". Teach `scripts/size.mjs` to count the Vite-sanitized `ai_technology` chunk.
- Set `since` to 25 Oct 2026; each set joins the daily rotation in its first cycle starting on or after that date.
- Run `npm run catalog`; tests check set shape, answer keys, content-file mapping and generated catalog consistency.

**4a.2 LR set player and post-mortem, built 24 Oct 2026** (arrangement sets first; owner asked to do one category at a time):
- Content: five owner sets in `content/lr/arrangement.json` (row of 6, circle of 7, desk movement over three evenings, row of 6 with three attributes, circle with an empty chair and ratings) plus the example; every answer, "must be true" option, case count and final picture checked by a brute-force solver.
- `LrDiagram` in `practice/types.ts` (`solution.diagram`: row or circle, frames per step); test: one frame per step, right shape.
- `LrAttempt` and `LrPostMortem` in `lib/state.ts`; sync kind `lr` (browser `KINDS`, server `SyncKinds`), merged newest-wins because the post-mortem is written later. `practice/lrattempt.ts`: `scoreLr`, `recordLr` (also a DILR practice row), `saveLrPostMortem`, `lrError`. History rows with the key clue.
- UI: `pages/practice/LrPlayer.tsx` (attempt, review, post-mortem), `components/LrDiagram.tsx` (walkthrough and scratch pad; a one-row picture becomes a list on a phone), `components/LrSetList.tsx` on the DILR Practice tab.
- Tests: `practice/lrattempt.test.ts`, the LR checks in `content.test.ts`, the Go kinds test.
- **Ship in two steps:** the server change (`lr` in `SyncKinds`) first, then the rest once Render has deployed it.

**Practice by section (D39), built 24 Oct 2026:** `pages/practice/Hub.tsx` is one page for `/:sec/practice` with section dividers (what is waiting in each; the highlighter on the current one when something is due) and `/practice` opening the last section used (pref `practiceSec`). Sections: `VarcPractice.tsx` (the old hub), `DilrPractice.tsx` (next untried set, sets by type, papers), Quant "from January". Shared `rows.tsx` (`Rows`, `Row`, `PaperRow`). Navigation: `SiteNavLink` with `match` (`PRACTICE_PATH`) keeps Practice current on every practice address, and section items are exact. Section-specific links now go to `/varc/practice` or `/dilr/practice`. Test: `components/nav.test.ts`.

**4a.3a Games and tournaments, built 28 Oct 2026:**
- Content: the owner's five sets in `content/lr/tournament.json` (45-player knockout with byes, damaged round-robin table, qualification scenarios, three-round archery, 16-player knockout with a re-made draw). All 25 answers checked by brute force; sets 2 to 5 each have exactly one solution.
- Pictures: `LrDiagram` gains `grid` (a results table, crossed-out cells for a team against itself, `mirror` so W across writes L down on the scratch pad) and `bracket` (one column per round, winner ticked, loser struck through, upsets noted). Set 1 has no picture; its questions are separate scenarios.
- Player (D40): the scratch pad moved from under the clues to above the question, with a notes box under it (every set has one; a set with no picture gets notes only). A question that needs no clue says the table settles it.
- Tests: the diagram checks in `content.test.ts` cover grids and brackets; `components/LrDiagram.test.ts` covers the mirror.

**Motion and 3D, priority 1 (D41), built 28 Oct 2026:** `gsap` 3.15.0 and `three` 0.186.1 pinned. `lib/motion.ts` (`loadGsap`, `calm`, `useGsap`). `ScoreCard` counts its score up and staggers its parts (every player's result). `LrWalkthrough` pops in the cells each step fills, in reading order, and ticks won matches. `components/LrTable3D.tsx`: the 3D round table (HTML labels projected onto the scene and kept inside the box, drag to turn, flat view saved as pref `lrFlat`, flat picture while it loads or without WebGL). Main script unchanged.
**Home page v2 (D42), built 28 Oct 2026:** plan in `docs/design/home-v2.md`. `pages/home/curve.ts` (dot-plot curve, percentile, ordinals; tested), `pages/home/PercentileField.tsx` (three.js hero: the dots fall in, lean to the pointer, and the student's dot climbs to the 99th percentile as the page scrolls; flat SVG `CurveDrawing` before it loads and for Data Saver, 2G or no WebGL), `pages/home/More.tsx` (lazy: `Showcase` with the real passage, a grid demo, the redo schedule and the real VARC timetable; `Numbers` counting up; `Closing` with a scroll-driven highlighter), `pages/home/Passage.tsx` (today's passage, moved). Sections are rows, and DILR shows as open. Returning students get Today right after the hero. three.js is now one shared chunk (130 KB gzipped) for the home hero and the LR table; the main script is unchanged.
**Home page v3 (D42), built 28 Oct 2026:** after Stripe, Linear, Vercel and Poolside (`docs/design/home-v2.md`, "Version 3"). Schibsted Grotesk now up to weight 900 (same file). `pages/home/Head.tsx` (two-tone section headings), `Road.tsx` (days left and the five phases to scale with month marks, today's pin and the exam flag, drawn on arrival; vertical on a phone; phases gained `focus` in `data/exam.ts`), `TodayLine.tsx` (the day's blocks as a timeline with a minutes ring and the week as bars; replaces the old Today panel), `More.tsx` (bento of four working tiles with a pointer light, numbers, a read-along About statement, the closing line and a striped 99ile wordmark). The hero field breathes, the top 1% glow, the student's dot has a halo, and the field turns as the dot climbs. Main script 134.7 KB (Today moved out of it).
**Next, motion priority 2 (rest):** GSAP page entrances (one moment per page, not every card) and a three.js Progress view; priority 3, 3D cubes with the first cube and dice sets.

**4a.3b Reasoning DI and caselets, built 28 Oct 2026:** the owner's five sets in `content/lr/caselet.json` (new LR type `caselet`): a table rebuilt from totals (11 tables fit), mango crates sold in order (2 cases), a test-or-ship cost decision, rounded survey shares (N = 47), and a chip game solved backwards (6 orders). All 25 answers and every explanation checked by a solver; no errors found. Each set's picture is a grid the walkthrough fills (ranges and formulas while unknown), and the same grid is the scratch pad. The DILR practice list folds by type (D43). LR kicker keeps capitals ("reasoning DI").

**4a.3c Routes, set theory, Venn and syllogism, built 28 Oct 2026** (same branch as 4a.3b): the owner's last three files, 15 sets in `content/lr/routes.json`, `setmax.json` (new type `setmax`) and `venn.json`, all 75 answers and explanations checked by solvers (`docs/content/lr-format.md`). Two new pictures in `LrDiagram`: `network` (towns, roads with labels, the route drawn bold and drawn in step by step; lines in measured pixels so widths stay even) and `venn` (two or three circles, region shapes shaded when empty and highlighted when a step fills them). Question stems keep line breaks for syllogisms. **DILR now has all six LR types, 31 sets.**

**Mock analysis flow (D44), built 28 Oct 2026:** fix: saving an analysis of a logged mock no longer rewrites its score (it rewrote it from the grid, and unmarked questions lowered it); `gridResult` and `loggedAfter` in `practice/mockreview.ts` with tests; the last step shows the logged score beside the analysis total with an opt-in update, blocked while questions have no result. Sectional review: "Go beyond the score" card with "Analyse performance", and the saved analysis's short version in its place. Wizard: "Your sectional analysis" with a link back to the same question, Basics skipped for sectionals, "Tag your mistakes" with a "Need you / All" filter, a named step rail, GSAP between steps, a score bar (scored, within reach, out of), kept actions outlined. Mocks tab: "Score logged, not analysed yet" and "Analysed".

**Whole mocks and the marking desk (D45), built 28 Oct 2026:** "All three sections" for a whole paper (not when analysing a logged section row), `MockReview.group` (kept by `normalize`, tested), parts per section in the wizard, whole-paper score, per-section actions and own-action section, one logged row per section on save, a section switch on saved grouped analyses. The Questions step rebuilt as a marking desk with keys, auto-advance and "mark the rest right"; question navigation shared as `QuestionNav` in the sectional, RC and LR reviews.

**4a.4 LR in the redo queue, built 29 Oct 2026:** keys `lr:<set>:<i>` (`lrRedoKey`); `recordLr` queues wrong, blank and unsure questions; `lrError` carries its key, and old Error log rows ("LR: title, Qn") are matched, so "Try it again" and "See the question" work for LR. The redo page shows an LR question with its whole set (set and question panes on a phone), checks MCQ and typed answers, then the explanation with the clues that settle it and a link to the walkthrough; questions of one set come together (`groupBySet`); a session loads only its own content (`redoNeed`) instead of everything. Redo answers count in their own section (DILR for LR). Sets taken before this get their misses once (`lrRedoSeeded`, `seedLrRedo`). DILR practice shows its LR queue; the DILR divider says how many are due; VARC's due count no longer includes LR.

**4a.5 LR type guides, built 29 Oct 2026 (F21, D46):** `sections/dilr/guides.ts` has one guide for each LR type with sets (arrangement, tournament, caselet, routes, set theory, Venn): what it looks like, what to draw, where to start, method, traps, a worked example from our own sets and three checked links (`guides.test.ts` checks every type with sets has one, its example set exists and has that type, and every link is a checked resource). `GuideExplorer` replaces the old collapsible guides on both Learn tabs; `LrGuideBody` adds the picture to draw, the walkthrough on request and "Practise the N sets", which opens that group in DILR practice. `LrThumb` holds the type glyphs. Links to the guide: after a set's walkthrough, under each DILR practice group, on an LR redo result. Guides for the types still without sets come with their sets.

**4a.6 LR drills, built 29 Oct 2026 (F83 to F85, D47)**, same branch as 4a.5: `practice/lrlogic.ts` reads clues as code (positions, sides, gaps, between, and/or/not/either/if) and solves seating sets by search; `content/lrdrill/models.json` models four arrangement sets, and a test checks each solves to the set's own case count and final table (1, 1, 2 and 3). **Clue translator** (`/practice/clues`): 80 clues in `content/lrdrill/clues.json`, ten or more of each of the eight kinds in research §3.1; two-part rules are marked on four case tiles, seating clues on a row or table board; the answer and each misreading's answer are worked out by code, and a wrong answer that matches a misreading is named. **Must, could, cannot** (`/practice/must-could`): five drills in `mcc.json`, each a modelled set with clues left out to leave 2 or 3 seatings, shown side by side; bins come from the cases. **First move** (`/practice/first-move`): three moves on a modelled set; each move shows how many ways every clue would leave open (`openCases`, capped at 5,000), and any clue with the fewest is a best move. Runs are `AppState.lrDrills` (sync kind `lrDrill`, write-once; the server lists it), shown in History and in the DILR report card ("How you read clues": accuracy per kind and the commonest misreading). DILR practice has a Drills section. Clue ids start with their kind's prefix, so the report needs no content. Tests: `lrlogic.test.ts`, `lrdrill.test.ts`.

**4a.6b LR drills explained and linked to the sets, built 29 Oct 2026 (D48, `docs/design/lr-drills.md`):** `DrillHow` (how it works, one worked example, open until the first run, pref `drillHow:<drill>`) on all three drills. Must, could, cannot shows the set's story and clues with the left-out clue struck through, draws a people-only round table as two tables, marks who moves (`movers`), explains each statement (`binWhy`) and names the seating the left-out clue keeps (`keptBy`). First move says why a clue leaves what it does (`moveReason`). The LR review's post-mortem leads to a drill (`LrNextDrill`): the opening clue against the best start, a misread clue to translator practice of its kind (`kindOfExpr`, `?kind=`), a missed case to must-could on the set; every drill takes `?back=` (only an LR set page, `backTo`) and returns there. Progress links each kind of clue, and the weakest, to a run of that kind. **D49:** opened from the drills page, must-could-cannot and first move pick a set already solved (`nextDrill`), and ask before giving away an unsolved one (`SolveFirst`: "Solve the set first" or "Show me anyway"); never when opened from the set's review.

**4a.7 Binary logic, directions, scheduling, distribution and selection (D50), 29 Oct 2026** on `feat/lr-binary-scheduling`: the owner's two files, ten sets, 50 questions (19 MCQ, 31 TITA), all checked by brute force. New type `directions`; files `binary.json`, `directions.json`, `scheduling.json`, `distribution.json`, `selection.json` (and in `practice/lr/index.ts`); a picture and a step-by-step walkthrough for each; Learn guides for the five types and their glyphs; DILR now has eleven types, 41 sets.

**4a.7b Blood relations and clocks and calendars (D52), 30 Oct 2026**, same branch: six sets, 30 questions, new types `relations` and `clocks`, guides and glyphs; 47 sets in thirteen types. **Hero honesty (D51):** the home page's climbing dot is labelled as an illustration, not "You", and the caption points to Progress for a real estimate.

**4a.7c Solution pictures for every type (D53), 30 Oct 2026**, same branch: layouts `tree`, `clock`, `map`, `timeline` and `bars` in `components/LrFigures.tsx`, grid `tones`, `pad: false`, question pictures (`fig`) stepped with their explanation in the review; content for relations, clocks, calendars, directions, machines, crews and notebooks.

**4a.8 Today, version 2, and DILR in the plan (D55, D56)** on `feat/today-v2`: `sections/dilr/plan.ts` (template and phase text), DILR live with 30 and 60 minutes and the untouched-default move in `normalize`; `Block.go` and `planner/go.ts` (the on-site action of a block: RC of the day, next LR set, drills); `practice/lrorder.ts` (practice order, next set) shared by Practice and Today; Today rebuilt: header, day ring with the week, "Up next" from the next-step rules (F41) with on-site actions, one list of the day's blocks across sections that open in place, done blocks folded, a finished-day card, the sign-in nudge after the plan, resources folded. Tests: the DILR template, the move of untouched defaults, `goFor`, next set. **Review round (D57):** `planner/auto.ts` with `AutoTicker` in the layout, `DayRec.auto` (normalised, merged as a union), "done on the site" on rows, `SetupCard` from `SectionDef.setup` in place of the must-do list, a fuller `DayDone`; tests in `planner/auto.test.ts`.

**4a.9 Set Selection Arena (F56; D58 to D62; design `docs/design/arena.md`), built 30 Oct 2026** on `feat/set-selection-arena`. As built: `LrMeta.apart` keeps sets of separate puzzles out of rounds; the round keeps its own storage key and its clock runs on while away; picking keeps the set open for guesses; `costliest` is the fewest marks a minute among sets given three minutes or more; ids for a round's attempts are made before `update` (which React may run twice). Checked in a browser at 1440 and 390 px. The first build's 3D table and columns were removed the same day (D62); the look screen had no leave dialog, so links did nothing while looking (fixed).
`feat/set-selection-arena` · `feat: add the Set Selection Arena, a timed five-set DILR round that compares your picks with what happened`
- **Server first** (own small PR): `arena` in `SyncKinds` (`server/cmd/api/main.go`) and its test; deploy, then the rest.
- `lib/state.ts`: `ArenaRound`, `arenaRounds` in `AppState`, `blankState` and `normalize` (drop malformed rows, keep unknown sets so content renames do not lose rounds). `lib/sync/records.ts`: kind `arena`, write-once.
- `practice/arena.ts`: `pickRound` (D61), `selectionAccuracy` (D60), `visitLanes` (visits to a `timeline` `LrDiagram`), `debrief` (sentences from numbers; "our estimate" from `minutes`), `costliest` (fewest marks a minute). `practice/arena.test.ts`.
- `pages/practice/LrPlayer.tsx`: extract a controlled `LrSolve` (set text, pad, questions; answers and unsure in, changes out) from `Attempt`; `Attempt` keeps its timer, draft and submit around it. No visible change.
- `pages/practice/Arena.tsx` (lazy, route `practice/arena`): Deal, Look and pick, Solve (set bar, one 40-minute clock, visits recorded, hard stop at 0), Debrief. Own draft key like the sectional, so a reload resumes the round. Each set with an answer goes through `recordLr` at submit; `attempts` links them.
- `pages/practice/DilrPractice.tsx`: an Arena row above the type groups ("Five sets, 40 minutes: practise picking"), with the last round's accuracy; "seen in the Arena" on dealt-but-unsolved sets.
- Progress (until Progress v2): one line on the DILR section, "Set selection: x% over n rounds", shown from three rounds.
- Motion (D62, no 3D): GSAP through `lib/motion.ts` for the deal, the order slots and the debrief bars; nothing moves under reduced motion.
**Tests.** `pickRound`: five distinct, never tried or dealt, at least three types, at most one easy, same seed same round, replay round when fewer than five remain. `selectionAccuracy`: hand-worked rounds (all right, all wrong, a left set completed later, under three pairs gives none). `debrief` and `costliest` against fixed visits. `normalize` keeps a good round and drops a broken one; sync kind round trip. `LrPlayer` tests unchanged. Budgets: main script unchanged (route is lazy), CSS under 30 KB (D54).
**By hand.** Phone width: deal, swipe the five cards, pick an order with one "Leave it", switch sets twice, reload mid-round (resumes), let it run out or submit; the debrief's lanes match the switches; the solved sets appear in History and tick today's LR block; a left set still shows as untried in Practice. Reduced motion: nothing moves.

**History: ticked plan blocks (A46), 30 Oct 2026.** `planItems` in `practice/history.ts`: one "Plan" row per block ticked on a day, named by that day's plan (`buildDay`), with its minutes, "ticked by you" or "by your practice on the site", and focus-timer minutes; a block the plan no longer has keeps a plain name. New kind `plan` (filter chip, `ListChecks` icon); left out of site search. `fix/catch-up-one-a-day` or its own branch `feat/history-plan-blocks` · `feat: show the blocks you ticked on Today in History`.

**4a.10 Progress v2 and the skill map (D63, F89), 30 Oct 2026**
`feat/progress-v2` · `feat: redesign Progress around three answers and a skill map that gives no verdict on too little data`
- `practice/skills.ts`: `skillMap(st, content, sec, today)` (families of tiles, five states by the D63 rule, the place each tile opens), `startHere`, `weeklyAccuracy(practice, sec, today, 6)`. Tests in `practice/skills.test.ts`: each state's edge (7 and 8 answers, 59 and 60%, 79 and 80%, an old open redo miss), stale RC attempts left out, the weakest tile, weeks under 10 questions.
- `pages/Progress.tsx` rebuilt: section switch, `Answers` (three answers, the weekly bars; DILR's selection answer), `SkillMap`, focus lines and `Fixing`, then "All the numbers" (the old tabs; stats moved into the Report card tab). `Report` gains `detail` to leave out what moved up.
- Motion: one arrival sequence (bars, then tiles) through `useGsap`; nothing under reduced motion.
**By hand.** Phone and desktop, VARC and DILR, with no data, a little (under 8 per skill) and six weeks; tiles open their drills; `?tab=log` still opens the log.

**4a.11 The general solver (D51, D64), 30 Oct 2026**
`feat/general-solver` · `feat: solve selection, truth-teller and league sets with one general solver, and bring must-could-cannot and first move to them`
- `practice/solver.ts`: `search`, `allCases`, `orderVars`; grid conditions (`Cond`, `Term`, `evalCond`, `evalTerm`, `namesOf`), leagues (`matches`, wins, draws, losses, points, beat, drew), `gridCsp` (with `only` for first move), `gridVars`, `labelOf`. Tests: `practice/solver.test.ts`.
- `practice/lrlogic.ts`: `seatCsp`; the old seat search now runs on `search` (every seat test unchanged).
- `practice/lrdrill.ts`: `AnyModel`, `isGrid`, `casesOf`, `holdsIn`, `namedBy`, `openOf`, `firstMoveSets`; `mccSolved`, `firstMoveStep`, `fixedBy`, `moveReason`, `keptBy`, `binWhy` take either kind.
- Content: grid models for `sel-project-team`, `bin-five-friends`, `tour-damaged-table` in `content/lrdrill/models.json`; drills `mcc-five-friends` (without A's statement, 3 cases) and `mcc-damaged-table` (without clue 2, 3 cases) in `mcc.json`; format in `docs/content/lr-drills.md`.
- UI: `MustCould` shows grid cases as a table (one row per value, or the team as one row), says "case" for grid sets; `FirstMove` shows what the picked clues fill in; `LrNextDrill` offers first move only where it can run.
**Tests.** Solver unit tests; each grid model's clue count, names and case count against its set; the binary case against the set's table and 3 cases without A's statement; every league figure against the set's table; the selection set's least cost and its cheapest teams; must-could drills on grid sets fill all three bins; first move skips the two-clue league.

**Sidebar v2 (D65), 30 Oct 2026**
`feat/sidebar-v2` · `feat: redesign the sidebar around the places used daily, with what is waiting there and an icon rail when collapsed`
- `components/Sidebar.tsx`: `SidebarNav` (open sidebar and phone menu), `NAV_GROUPS` (the landing page's "All pages"), the sliding pill, the day ring. Collapsed shows only logo, search and the bottom controls (owner). Width 288 px. `components/Icons.tsx`: seven icons in the existing stroke style. `components/Layout.tsx` uses them; the old `Nav` and `GROUPS` are gone. `SiteHeader`'s "All pages" headings lose their capitals and rules.
**By hand.** Desktop open and collapsed, every place current in turn (the pill slides; on the redo page only Redo queue is current), More folding and opening itself on its pages, phone menu, reduced motion.

**DILR page v2 (D78; design `docs/design/dilr-page-v2.md`), 1 Nov 2026**
`feat/dilr-page-v2` · `feat: redesign the DILR page around one start path and a switch between logical reasoning and data interpretation`
- `sections/types.ts`: `Category.part` and `Category.group`; `Topic.part` (`sections/varc/learn.ts`). `sections/dilr/learn.ts`: `SLOTS`, `DI_TYPES`, `PARTS`, `GROUPS`, the merged start path, parts on the guides; the topic-share table removed. `sections/dilr/resources.ts`: categories regrouped (`d-lr-courses`, `d-di-books` new; LR courses and DI books moved).
- `pages/Section.tsx`: DILR Learn (slots table, shared start, the switch with pref `dilrPart`, each half's tables, guides and lists); `?guide=` opens the LR half; Practice lists under phase headings with "You are here"; `TypeTable` (table from a tablet up, stacked rows on a phone).
**Tests.** `resources.test.ts`: each slot has four or five sets; each half has guides and lists; part only on Learn categories; every Practice category in a known group.
**By hand.** `/dilr?tab=learn` on a phone and desktop: the switch shows one half, its lists follow it, search still finds both; `/dilr?guide=tournament` opens the LR half; `/dilr?tab=practice`: Foundation marked "You are here"; Watch headings.

**DI resources and how to start (D77), 1 Nov 2026**
`feat/di-resources` · `feat: add data interpretation guides, books, playlists and a ladder of past CAT DI sets to the DILR page`
- `sections/dilr/resources.ts`: categories `d-di-start` (learn), `d-di-topic` and `d-di-ladder` (practice), `d-di-yt` (watch); books `d-b-sinha-di`, `d-b-arun-di`, `d-b-time-di`, a Google Books preview on `d-b-sinha`. `sections/dilr/learn.ts`: three DI guides; the practice note on borrowing 2023 to 2025 sets. `sections/index.ts`: tagline; `d-di-wallah` in Foundation setup.
- `pages/Section.tsx`: `?tab=` opens a tab; the DILR practice card mentions DI. `pages/practice/DilrPractice.tsx`: links to the ladder and the guides.
**Tests.** `resources.test.ts`: the ladder has 12 sets in order, each linking to a 2IIM DILR paper and naming the same year and slot.
**By hand.** `/dilr?tab=learn`: the three DI guides and "Data interpretation: start here"; `/dilr?tab=practice`: DI sets by topic and the ladder (tick one; the count moves); `/dilr?tab=watch`; DILR practice's footer link opens the Practice tab; Today in Foundation lists the DI starter kit under "Set up your prep".

**4s Scale to 10,000 students, phases 0 and 1 (D80; `docs/design/scale-10k.md`), 4 Nov 2026**
`perf/sync-scale` · `perf: batch sync pushes into set-based SQL and add a 10,000-student load test`
- `server/cmd/loadtest` (seeds `cat_load`, replays a peak, `-lag` proxy, `-bigpush`), `internal/syncapi` (set-based push: `readRows`, `columns`, one insert and one update per push; `recent.go` for "last synced" once a minute), `internal/store` (`DB_MAX_CONNS`), `cmd/api/main.go` (`deadline`, 10 s per `/v1` call), `.env.example`, `.gitignore` (the load test's cookie file).
**Tests.** `go test -race ./...` with `TEST_DATABASE_URL`: every existing integration test, plus a mixed push decided in order and a second device seeing a push at once.
**By hand.** `go run ./cmd/loadtest -seed`, start the API on :8091 with `DATABASE_URL` through the lag proxy, `go run ./cmd/loadtest -lag 1ms` in one terminal and `-run 40s -rate 12` (and 150, 250) in another; compare with the table in the design doc.

**4d.1 Four DI sets on real data (D81, F96), 4 Nov 2026**
`feat/di-real-data-sets` · `feat: add four data interpretation sets on real data, with scatter charts, linked charts and ranges for hidden entries`
- `content/lr/di-chart.json` (six economies, trade with five partners, power capacity), `content/lr/di-table.json` (monsoon 2025), `practice/di/checks.ts` (one check per set), `practice/types.ts` (`scatter`, `share`, `xaxis`, `colors`, `place`; range fills), `components/DiChart.tsx` (scatter, pie, side labels on thin segments, haloed values, a table's decimals kept), `components/DiReview.tsx` (ranges in the filled table), `pages/practice/LrPlayer.tsx` (the source under the charts), `index.css` (`--series-5..7`). `pages/Section.tsx`: the Charts and Tables guides move from the LR half to the DI half ("A guide for each picture"), and `?guide=di-chart` opens the DI half.
**Tests.** `checks.test.ts` recomputes all 20 keys; `content.test.ts` checks the format.
**By hand.** `/practice/lr/di-six-economies`, `di-india-trade-partners`, `di-power-capacity`, `di-monsoon-2025`: charts read without overlap at desktop and phone width; submit one and see its review (the monsoon table shows its hidden entries as ranges).

**Done list for every feature branch** (owner, 4 Nov 2026, after the roadmap still called DILR "coming" two weeks after it shipped): move the feature's item on the roadmap (`data/roadmap.ts`, and `UPDATED`); mention it in "Start here" (`data/guides.ts`) when it changes how a student uses the site; and in an exam season, check `data/updates.ts` against the official sites and move `CHECKED`.

**4d.5 Settings and backup redesigned, 5 Nov 2026** `feat/settings-redesign` · `feat: redesign settings and backup with the backup first, when it was last made, and settings as rows`. `pages/Settings.tsx` (backup card with storage and sync, two cards of rows, Start over last; `docs/design/info-pages.md`), `lib/backup.ts` (`holds`, `daysAgo`, `BACKUP_DUE_DAYS`) and `lib/backup.test.ts`. By hand: with progress and no backup, the highlighter says "No backup yet"; Download moves it to "Last backup today"; Restore and Delete work as before, with sync on and off.

**4d.4 Roadmap, guides and updates refreshed, 4 Nov 2026** `feat/refresh-roadmap-guides-updates` · `docs: bring the roadmap, guides and exam updates up to date, with a last-checked date on each page`. `data/roadmap.ts` (rebuilt from `docs/plan.md`, dated groups), `data/guides.ts` ("The last 25 days before CAT 2026"; DILR and sync in "Start here"; DILR in the exam-day checklist), `data/updates.ts` (CAT 2026 admit card, the last-25-days tip, XAT, SNAP and NMAT dates checked on xatonline.in and snaptest.org; NMAT and the admit card date reported by coaching sites only, so "expected"), and the dates on `pages/Roadmap.tsx`, `Guides.tsx` and `Updates.tsx`. The same day, the three pages redesigned (`docs/design/info-pages.md`): a "Coming up" strip of exam dates with days left (`dates` on an update), a roadmap timeline from Now, a guides index with "Start here" featured and a reading line in each guide; the GitHub line replaced by the team email; `TextLink` opens `mailto:` in place; `components/UpdateItem.tsx` removed. Topper stories redesigned too (`pages/Stories.tsx`): scores first, the habits linked to the pages that build them, no repeated interviews, the team email for new stories.

**4d.12 Finding the CAT year, built 6 Nov 2026** `feat/cat-year-entry` · `feat: let students change their CAT year from Home and Today, where the year is shown`. D93: `components/YearSwitch.tsx` (the button, loading the panel on first tap so Home stays within its size budget) and `components/YearMenu.tsx` (the panel, saving, the toast), `pages/Home.tsx` (the status line's year, the headline's year rolling in), `pages/home/Road.tsx` ("Preparing for a later CAT?", quarterly month marks on long roads, two rows of phase cards, the entrance reverted on a redraw), `pages/Today.tsx` (the year in the header on every width). Docs: `docs/design/your-cat-year.md` (Finding it).
- Dropdowns are glass (`glass` in `src/index.css`, used by `ui/popover.tsx` and `ui/select.tsx`; `docs/design/redesign-plan.md`): Home's year panel, Today's time popover, the account menu, the streak note and every select.
- By hand: on Home tap "CAT 2027", pick 2028: the headline rolls to 2028, a toast offers the road; scroll to the road, every phase shows, months by quarter; on Today the header reads "Head start, CAT 2028"; pick 2027 from Today's header. A phone in dark mode, and reduced motion (no roll).

**4d.11 Reminder email over HTTPS, built 6 Nov 2026** `fix/reminder-email-https` · `fix: send reminder email through Gmail's API, as Render's free plan blocks the mail ports`. D92 (`docs/design/notifications.md` §13): `notify/gmailapi.go` (`GmailAPI`, `GmailChannel`, `GoogleOAuth`, `GmailScope`), `notify/setup.go` (`EmailChannelFor`, `GmailAPIFor`; the team alert follows), a warning log line for every message not sent, `config` (`NOTIFY_GMAIL_CLIENT_ID`, `_SECRET`, `_REFRESH_TOKEN`, all or none), `cmd/api/main.go`, `cmd/notify` (`-gmail-token`, and `-send-test` through either way), `server/README.md`. Tests in `notify/gmailapi_test.go` and `config_test.go`.
- By hand: the README's steps make the token; `go run ./cmd/notify -send-test you@example.com` with the Gmail settings sends all nine wordings over HTTPS; on Render, remove `NOTIFY_EMAIL=off`, and the log's next pass sends the waiting email (or says "reminder not sent" with the reason).

**4d.10 Reminders sent by the API, built 6 Nov 2026** `feat/your-cat-year` · `feat: send study reminders from the API every two minutes instead of GitHub's schedule`. D91 (`docs/design/notifications.md` §12): `notify/worker.go` (`Worker`, `SiteDaily`), `notify/setup.go` (`NewService`, `TeamAlert`), `mailx.Plain`, the breaker error names its channel and cause, `config` (`NOTIFY_WORKER` and the channel settings), `cmd/api/main.go` (starts and stops the worker), `cmd/notify` (one pass of the same worker), migration `00013_notify_worker.sql` (cat_app on the queue), the workflow without its schedule, `server/README.md`. Tests in `notify/worker_int_test.go`, `cmd/api/v1_notify_int_test.go`, `config_test.go`.
- By hand: `make run` with `NOTIFY_WORKER=1` (and for push `NOTIFY_VAPID_PUBLIC` and `_PRIVATE`); the log says "reminder worker started"; turn reminders on for a test student with `enabled_at` set to yesterday in SQL; within two minutes the log shows "reminders … sent=1".

**4d.9 Your CAT year, built 6 Nov 2026** `feat/your-cat-year` · `feat: let students choose their CAT year, with the plan's phases worked out from its date`. D87 and D90 (`docs/design/your-cat-year.md`).
- `data/exam.ts`: `CATS`, `roadFor`, `roadOf`, `defaultCat`, `catChoices`, `phaseIn`, `phaseNo`, `phaseLabel`; the fixed `EXAM_*` and `PHASES` are gone.
- `lib/useRoad.ts`. `sections/types.ts` (`PlanCtx.road`), `planner/engine.ts`, `sections/varc/plan.ts`, `sections/dilr/plan.ts`, and the Head start goal text in both sections. `lib/state.ts` (`about.exam`).
- `components/CatYear.tsx` (the year cards, the reshaping road bar, what changes), placed on `pages/You.tsx` at `#cat`.
- `components/Countdown.tsx` reduced to `daysLeft` and `examLine` (the unused phase bar went). `pages/Home.tsx`, `pages/home/Road.tsx`, `pages/home/TodayLine.tsx`, `pages/Today.tsx`, `pages/Plan.tsx`, `pages/Section.tsx`.
- Tests: `data/exam.test.ts`, `lib/state.test.ts`; planner tests now start their student on 17 Oct 2026.
- By hand: open `/you#cat`, pick CAT 2028 and watch the road stretch, read what changes, Switch; Home says "Prepare for CAT 2028" and Today "Head start, CAT 2028"; Plan lists the head start; switch back to 2027 and every date is as before. Check a phone in dark mode, and reduced motion (no animation).

**4d.8 Reminders R1, built 5 Nov 2026** `feat/reminders` · `feat: remind students by push and email on days they have not practised`. F65 R1 to `docs/design/notifications.md` (§11 lists the files). The server plans every 15 minutes from GitHub Actions and sends by web push and the team's Gmail (at most 300 emails a day). The site adds a Reminders card in Settings, an offer after a finished set, `/unsubscribe` and push in the service worker. Also: the digest's SMTP code moved to `internal/mailx`. The offer also shows on Today once the student has practised that day (sync on only), and an email offer comes right after Google sign-in (`EmailOffer` in `SyncCard`). The roadmap lists Study reminders under New this month. In dev the API makes its own unsubscribe key, so Reminders work locally without setup. Live only after the owner's steps in `server/README.md` (Study reminders): migrate, keys on Render and GitHub, a dry week.
- By hand, locally: `make run` with `NOTIFY_TOKEN_SECRET` and `NOTIFY_VAPID_PUBLIC` set and `ALLOWED_ORIGIN` the dev server, then `npm run dev`. Turn on sync on You, open Settings → Reminders, turn reminders on, change the time and days (they save at once), and pause and resume. Push needs a production build (`npm run build && npm run preview`), because the service worker is not registered in dev. `go run ./cmd/notify -preview /tmp/mail` shows every email.

**4d.7 Next, in order (D88, owner's review of D86, 5 Nov 2026)**
0. Owner, before R1 goes live: the team account's app password as a reminders secret, a Gmail filter for bounces and unsubscribe mails, and VAPID keys (`docs/design/notifications.md` §6, §9). No domain for now (D89).
1. **`feat/reminders`**, R1, about two weeks · `feat: remind students by push and email on days they have not practised`. F65 R1: the card after the first finished set, the Settings card, the daily reminder (push, and email for students who chose it), the one-a-day and quiet-hour rules, one-click unsubscribe, the counts. Built to `docs/design/notifications.md`: `internal/notify` (policy, `Decide`, Postgres queue, email and push channels, renderer), migration `notify`, `cmd/notify` and `.github/workflows/notify.yml`, the Settings and turn-on cards, the service worker's push handlers, `/unsubscribe`. The template and wording are already in `server/internal/notify/templates/`. Also fixes the CAT 2026 guide's wording (A80) and the README's test count (A83).
2. **`feat/reminders-r2`**, about a week · `feat: send the weekly review by email and push, catch bounced addresses, and add the owner's reminders panel`. **Re-planned 12 Nov 2026 (D97, `docs/design/notifications.md` §15):** the missed-day series, rotated wordings and the preview were built in R1. In order:
   - **R2.1 Phone bell, built 12 Nov 2026** (site): `components/ReminderBell.tsx` (`ReminderLink`), `components/Layout.tsx` (menu sheet, beside the account row). By hand: on a phone, Menu, the bell opens Settings at Study reminders.
   - **R2.2 Week data, built 12 Nov 2026** (as built in `docs/design/notifications.md` §16): `lib/weekmail.ts`, `components/WeekMailer.tsx`, `lib/reminders.ts`; migration `00014_notify_week.sql`, `internal/notify/week.go`, `PUT /v1/notify/week`, the practice hook's day, the cleanup, the export's reminders section. Tests: `lib/weekmail.test.ts`, `week_test.go`, `week_int_test.go`, `cmd/api/v1_notify_week_int_test.go`.
   - **R2.3 Weekly rule and wording, built 12 Nov 2026**: `rules.go` (the Sunday rule, the 28-day stop, the weekly cap and priority), `service.go` (plan the weekly kind), `messages.json` (good, light and quiet weeks, push versions), `render.go` (tiles and lines from the week). Tests: table cases for `Decide` (on, off, paused, quiet hours, exam days, the cap, quiet week inside and outside 28 days, no `weekMail`), wording and layout tests, an integration test that plans one weekly message a week.
   - **R2.4 Bounces, built 12 Nov 2026** (`docs/design/notifications.md` §17): `gmailapi.go` (`gmail.metadata` with `gmail.send`, list the label, read `X-Failed-Recipients`), `worker.go` (hourly, remembering the last message read), marking `email_state`. Owner: the Gmail filter and one more `-gmail-token`. Tests: a fake Gmail with one bounce marks one student; a missing header changes nothing.
   - **R2.5 Owner's panel, built 12 Nov 2026** (§17): an admin endpoint for `notify.stats` and the queue, `pages/Admin.tsx` (Reminders), "Send me a test" for any kind and wording. Tests: the endpoint needs staff; the test send goes only to the admin's own address.
   - **Owner, before the weekly email goes live:** a dry Sunday (`NOTIFY_DRY=1`) and a look at the preview.
3. **`feat/your-cat-year`**, about a week · `feat: let students choose their CAT year, with exams kept as data`. D87 and the F82 part on the CAT year: one list of CAT years, phases from the chosen date, the choice on You and in the setup, the preview before switching.
4. **`feat/di-sets-part-2`**: six harder DI sets, each solved by two agents (D79); two growth questions in each (A74); weighted averages or changing bases in one, one mixed DI-LR set (A84).
5. From 30 Nov 2026: CAT 2026 papers into the slot table and the DI ladder; then AI v1 (3b).
6. Step 4b (January 2027): the rest of a plan that fits you part 1 (82), the personal home (80), the inbox (64), the first-paint shell (97), first steps on an empty Progress (A87), with a ten-student pilot from December (A90).

**4d.6 Phone fixes, 5 Nov 2026** · `fix: keep the home hill in the phone's first screen at any text size, and darken the Android app's bottom bar`. Owner, 5 Nov 2026: the 3D field sat at the foot of the first screen, cut by the tab bar, at 100% and 125% text; and the installed Android app showed a light system bar in dark mode.
- `pages/Home.tsx`: on a phone the hero is one screen (between the top bar and the tab bar); the words take what they need, the field takes the rest (9 to 24 rem), and its caption moves below the hero. At a large text size the field sits whole below the words. Desktop unchanged (the field's height pinned with `lg:flex-none`).
- `components/Brand.tsx`, `SiteHeader.tsx`: the phone header's wordmark wraps away when the row runs out of room (a 360 px phone, or 130% text), leaving the logo; it overlapped the icons before.
- `components/Layout.tsx`: the tab labels grow with the phone's text size only up to 15 px, so five fit at 130%.
- `public/manifest.webmanifest`: `theme_color` #12161E (the dark top bar). Chrome on Android colours an installed app's system navigation bar from the manifest's `theme_color`, captured at install, and a manifest has no dark-mode variant; the light #EEF0F4 gave a light bar in dark mode. The page's `theme-color` meta tags still set the status bar per theme. An installed app picks the change up when Chrome next updates it (it checks the manifest on launch, at most about once a day) or on reinstall.
- By hand: Chrome DevTools at 360 × 780 and 390 × 844, and Android text size 100% and 130%: the hill is whole in the first screen at 100%, whole below the words at 130%, and the header never overlaps. On an Android phone with the app installed, dark mode: the bottom system bar is dark after the update.

**4d.3 Coming back to a set, and a lighter Arena pick (D83, `docs/design/resume-and-quick-pick.md`), planned 4 Nov 2026, built 5 Nov 2026**
- **`feat/resume-and-quick-pick`** · `feat: ask to start fresh after a long break in a set, and start an Arena round with one tap`. `lib/draft.ts` (when the student left; a cleared draft is reported once), a shared "start fresh or continue" screen in the RC, VA, CR and LR players, `interrupted` on their attempts (`lib/state.ts`, `normalize`), the time figures that skip it, `pages/practice/Arena.tsx` (the round that ended while away, Start with this set, "Plan the rest" folded), `practice/arena.ts` (the scored order: picks, then first visits; set-aside rounds). Tests: the 30-minute boundary in each player, interrupted attempts in the redo queue but not in time figures, the Arena's set-aside round and its order. As built: `lib/draft.ts` (`at`, `away`, `comeBack`, cleared notes), `pages/practice/common.tsx` (`ComeBack`, `ResumeNote`, `BreakNote`, `timeShown`, `awayText`), the four players and `components/DiReview.tsx`, `lib/state.ts` and `practice/record.ts`, `lrattempt.ts` (`away`), `practice/history.ts`, `practice/arena.ts` (`solveOrder`; interrupted later attempts ignored), `pages/practice/Arena.tsx`. Tests in `lib/draft.test.ts`, `lib/state.test.ts`, `practice/history.test.ts`, `practice/arena.test.ts`, `pages/practice/timeup.test.ts`; the player screens checked by hand in the browser rather than by component tests.
- **By hand.** Open a set, answer two questions, leave; back after a minute it carries on; with the clock moved an hour on, the choice appears and both paths work. Arena: deal, tap Start with this set, solve two sets in another order, submit: the debrief scores that order.

**4d.2 DI reaches students (D82, `docs/design/di-reach.md`), planned 4 Nov 2026; the first branch built the same day** (also `sections/dilr/ladder.ts`, `pages/practice/Hub.tsx` and `DilrPractice.tsx` for `?half=di` and the next set)
- **`feat/di-in-plan-and-arena`** · `feat: add a DI set of the day to the plan and deal DI in the Arena with CAT's calculator`. `practice/lrorder.ts` (an LR-only order and a DI order, charts and tables taking turns; `nextDiSet`), `sections/dilr/plan.ts` (the DI block and the rhythm by phase and week), `planner/go.ts` (`di-next`: our set, else the ladder's next unticked set, else a DI retake), `planner/auto.ts` (ticks on a DI attempt or a ladder tick that day), `practice/arena.ts` (one or two DI sets a round while fresh ones are left), `pages/practice/Arena.tsx` (calculator in the solve screen, log on the attempt; deal text). Tests: the plan's blocks by phase and week, the fallbacks, ticking, the deal rule over many seeds.
- **`feat/di-skill-map`**, built 5 Nov 2026 (D84, A71 to A74) · `feat: show data interpretation on the skill map by picture and question kind`. `practice/types.ts` (`DiKind`, `DI_KIND`, `dk` on a question and on a DI set's catalog row), `content/lr/di-*.json` (30 questions tagged: reading 7, percentages 10, growth 5, ranges 8), `practice/skills.ts` (the "Data interpretation" family, Charts and Tables moved out of Set types; kinds scored against the loaded DI sets; a DI redo miss holds back its picture and its kind; `diSetFor`), `pages/Progress.tsx` (loads the DI sets tried), `data/roadmap.ts`. Tests: `content.test.ts` (every DI question tagged, no LR question), `skills.test.ts` (the family's tiles and order, scoring by kind, waiting for content, a changed set skipped, the redo hold, where a kind tile goes). No new attempt field: attempts keep their answers (A71).
- **Analysing an Arena round (D85, `docs/design/arena-analysis.md`), built 5 Nov 2026 on the same branch** · in the same commit. `practice/mockreview.ts` (`fromArena`, `arenaResult`, `ARENA_RESULT`, `DILR_SET_OF`, `SLOW_DILR_SECS`), `lib/state.ts` (a review's source may be `arena`), `pages/practice/Arena.tsx` (time per question while solving, kept on each attempt; the round logs a DILR Sectional result unless a replay; "Analyse this round" on the debrief, "Play another round" now secondary), `pages/tracker/MockReview.tsx` (the Arena source: `?arena=`, Basics skipped, its own header and back link, a grid that links each answered question to its set's review and notes a left set; an older round logs its result when analysed), `pages/tracker/MockReviews.tsx` (Analyse it opens the round), `practice/recs.ts` and `pages/Progress.tsx` (the exam-ready card counts rounds and says what they are; "Play an Arena round" when DILR has no result). Tests: `mockreview.test.ts` (layout and types in deal order, formats, right/wrong/slow, a left set settled as a good skip, a set never reached as time, the logged result, a review that survives a save), `recs.test.ts` (an Arena round in readiness).
- **By hand (Arena analysis).** Play a round, leave one set, answer some questions wrong: the debrief's "Analyse this round" opens on the first wrong answer; only wrong answers and blanks in worked sets need you; "See this question" opens the set's review at it; Progress (DILR) shows the round's average with the note.
- **By hand.** Move the date to 7 Nov 2026: Today shows a DI set of the day that opens a set; with every DI set tried, it names a ladder paper. Deal an Arena round: one or two DI sets, the calculator in the solve bar. Progress: the DI family after six sets.

**Step 4, data interpretation: planned 1 Nov 2026 (research `docs/research/di.md`; F90 to F96; D70 to D76). Not started.** Each branch gets its design doc first, in the new design language.
- **4.1 DI format, built 1 Nov 2026** `feat/di-sets-part-1` · `feat: add data interpretation sets to the LR player with charts drawn from data, CAT's calculator and answers checked by code`. Built: `practice/types.ts` (`di-table`, `di-chart`, `DiData`, `DiChart`, `tol`, `solution.fills`, `isDi`), `components/DiChart.tsx` (bar, stacked, line, table; series tokens `--series-1..4` validated with the dataviz skill; a note when a chart scrolls), `components/CatCalculator.tsx` (CAT's keys, memory, keyboard, log), `components/DiReview.tsx` (filled table, minutes per question, calculations, "an estimate was enough"), `LrAttempt.qs` and `.calc`, DI slips, `practice/di/checks.ts` and test, two guides and icons, `content/lr/di-chart.json` and `di-table.json` (two sets, each solved twice by two independent agents). Planned below as:
- **4.1 DI format** `feat/di-format`: `LrSet.data`, `LrSet.charts`, types `di-table` and `di-chart` (`practice/types.ts`, `docs/content/lr-format.md`); SVG chart components (`components/DiChart.tsx`, lazy with the player); TITA precision rule; `practice/di/checks.ts` and its test harness; DI causes in the cause list; the CAT calculator in the DILR player; seconds per question and the calculation log on `LrAttempt` (`normalize`, capped at 80). Two L2 sets to prove the format. The DI guide (F21 pattern: what each picture hides, the four calculation tools, where to start, traps, links from the research note §6).
- **4.2 First twelve sets** `feat/di-sets-1`: CAT level only, 3 medium, 6 hard, 3 CAT+ across tables, bars, lines, shares, two linked charts, scatter; review with the filled table and formulas; F95 (minutes per question and the calculator log in review); the Arena deals DI (text from A60); DILR plan blocks alternate an LR and a DI set of the day.
- **4.3 Read the chart and fill the table** `feat/di-drills`: F91 (generated charts, five questions on three levels, named reading traps) and F93 (Replay for missing-value tables on the general solver).
- **Later (4b):** F92 number sense, F94 can it be answered, sets 13 to 24; F96 if the owner agrees (D74).

**4a.12 DILR Replay (F57, D66; design `docs/design/replay.md`), 1 Nov 2026**
`feat/dilr-replay` · `feat: add DILR Replay, scheduling, grouping and tournament sets on a board that shows the arrangements left after every deduction`
- `practice/replay.ts`: formats and modes, `boardOf`, `settledBy` (listed cases up to 20,000, cell tests above; counts capped at 200,000), `trailOf`, `biggestCut`, `answerOf`, marks (`tap`, `shownOf` with crosses that follow from a tick), `wrongMarks`, `solvedBy`, `stepCheck`, `hintFor`, `REPLAY_OF_SET`. `practice/solver.ts`: a grid group may carry `title` and `rows`.
- Content: `content/lrdrill/replay.json`, six sets (two scheduling, two grouping, two tournaments, one of them the archery LR set), loaded with the drills (`bank.ts`, `LrDrills.replay`). Format in `docs/content/lr-drills.md`.
- `components/ReplayBoard.tsx`: `ReplayBoard` (grids, league rows, 44 px cells with spoken labels, fresh cells pop in) and `WaysLeft` (the count and its staircase, GSAP count-down).
- Pages (lazy): `/practice/replay` (`Replay.tsx`: next set, sets by format) and `/practice/replay/:id` (`ReplayPlayer.tsx`: Watch, Step by step, On your own, Done). Mode in `?mode=`; `?back=` returns to an LR set's review.
- Wiring: `lrDrills` kind `replay` (`lib/state.ts`; no server change), a fourth card in DILR practice's Drills, History rows, `planner/go.ts` and `planner/auto.ts` know `/practice/replay`, the archery set's review links to its replay.
**Tests.** `practice/replay.test.ts`: every set has one answer, needs every clue, uses every clue once in its steps, the count falls at each step and ends solved; the archery replay matches its LR set word for word; marks, auto crosses, wrong marks, solved rows, step checks (guesses ahead, misses), hints (wrong marks first, then the next step), the biggest cut, the capped count on the widest board.
**By hand.** `/practice/replay` on a phone and a desktop. Step by step on "Five talks": tick Bilal on Monday, Check step (one wrong, in red; step 1 places no one, rules out cells), Show me for the rest, see "Shown step by step". Watch "Archery": Apply the first step, Play, the count falls from over 2,00,000 to 1 and step 3 is highlighted. On your own on "A round robin": a wrong tick, Check, Hint names the red mark first. History shows each run.

**"All pages" panel v2 (D69; design `docs/design/all-pages.md`), 1 Nov 2026**
`feat/all-pages-v2` · `feat: redesign the home page's All pages panel around the three sections as towers of real numbers`
- `components/AllPages.tsx` (lazy, loaded on hover or focus of the button; `Layout.tsx` passes it to `SiteHeader` as `panel`): towers card with section tiles, Study with lines and live counts, Track, More; dimmed page; GSAP entrance. `useTowers`: answers in the last 30 days from `practice`, else catalog counts; `unitFor` keeps towers at twelve blocks or fewer.
- `components/SectionTowers.tsx` (three.js): towers, plates, outline for a section not open; hover and click by raycast; lift and colour by GSAP; blocks drop in once; flat fallback without WebGL.
- `components/Sidebar.tsx` exports `MAIN`, `TRACK`, `MORE`, `SECTION_ITEMS`, `useWaiting`, `DayRing`; `NAV_GROUPS` and `SiteNavGroup` removed.
**By hand.** Home at 1440 px, light and dark: open All pages, the page dims and the blocks drop; hover each section tile (its tower lifts) and each tower (its tile lights); click DILR's tower (opens /dilr); Escape and a click on the dimmed page close it; with reduced motion the towers are still; log a practice set and reopen: the towers show your answers.

**CAT-pattern RC sets (D67), 1 Nov 2026**
`feat/rc-cat-pattern` · `feat: add five CAT-pattern RC sets as a collection in the RC library`
- Five sets in `content/rc/` (science: `pat-replication`, `pat-restoration`; society: `pat-street-names`; economics: `pat-proxies`; arts: `pat-authenticity`), `pack: "cat-pattern"`, `since` 2026-11-02. `RcSet.pack`, `RcMeta.pack`, `RC_PACKS` in `practice/types.ts`; a Collection filter in `pages/practice/Library.tsx`. Test: collection sets are in a known collection and their right option is the longest in under 40%.
**By hand.** RC library: Collection, CAT-pattern sets lists five; take one and check the review's explanations.

**Next after 4a.9:** Progress v2 (D55, D58) with the skill map (F89) and the Arena trend; then the general solver that takes must-could-cannot and first move to selection, binary logic and tournaments and serves F57 and F61 (D51); DI sets (F23) and F27 (one daily budget). In step 4b: F82 part 1 with the exam year and a weekly target.

**4a.1b DILR page opened, 24 Oct 2026** on `feat/dilr-resources`: section status `open` (`sections/types.ts`), `sections/dilr/learn.ts` (format, set types, topic share, concept guides, tabs and notes) and `sections/dilr/resources.ts` (34 links, ids prefixed `d-`, all opened on 24 Oct 2026); `pages/Section.tsx` reads per-section page data; the header, footer and Today stop calling DILR "soon". Test: `sections/dilr/resources.test.ts`.
