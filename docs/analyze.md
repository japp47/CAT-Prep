# 99ile: analysis (analyze)

Checks that the spec (`docs/feature.md`), the plan (`docs/plan.md`, `docs/architecture.md`) and the code agree, before the next step is built.
Redo this check at the start of each step; add findings at the top of section 3 with the date.
Last updated 3 Dec 2026 (the response-sheet tool: A207 to A219, D121 to D125). Before that, 2 Dec 2026 (after CAT 2026: A194 to A206, D117 to D120; D5 decided and built). Before that, 19 Nov 2026 (step 4b planned: first paint D115, a plan that fits you D116; the extension's side panel, D110; article practice page layout; admin responsive layout; DI research and plan, F90 to F96; older sections kept below).

---

## 0. Where we are (30 Oct 2026, start of 4a.9)

**Merged on main:** Today v2 with DILR in the plan (4a.8, PR #60). DILR has 47 LR sets in 13 types, three drills, guides, pictures for every type, the redo queue. **No DI (chart) sets and no Quant yet**; students start arriving in January.

**Two orders disagreed.** `docs/implement.md` said the next build is F56 (Arena); D55 said the next redesign is Progress. Resolved in D58: Arena first, built in the new design language, then Progress v2, which shows the Arena's numbers and the skill map.

## 1. Where we are (21 Oct 2026, start of step 3)

**Committed:** step 2 is complete. 2f (`7dfbd63`, mock analysis and weekly review) and 2g (`68bff65`, the learning loop) are on `feat/learning-loop`. Content debt from 2x stays open (rewrite science and society RC sets, grow to 60).

**Not committed:**
- `server/`: Go module with `GET /healthz` and two tests; `go.mod` says `go 1.23`, the Mac has Go 1.27.3.
- `README.md`: a "Go API" section.

**Step 3** is re-planned in this pass: research in `docs/research/step-3.md`, spec in `docs/feature.md` (F50, F33/F47, F39, privacy page), design in `docs/architecture.md` §5, §6, §9, §10, branches S5 and B1–B7 in `docs/implement.md`.

**Content today:** 50 RC sets, 80 VA paragraphs, 30 CR items, 39 real paper PDFs.

---

## 2. Review of the research (`docs/research/upcoming-feautres-research.md`)

The research is a product review (sections 1 to 8), a backend plan, and a note on sync without accounts. Overall it is sound and fits 99ile. Its best idea is the one-line product: **"A free CAT coach that learns from every mistake and tells you what to do next."** It is now the product line in `docs/feature.md`.

### 2.1 Adopted
| Research point | Where it went |
|---|---|
| One learning loop: practise → understand → pattern → next step → revisit → verify | `docs/feature.md` §1, and step 2g (F41 to F46) |
| "Structure in the system, not in the student's face" | Principle 1 in `docs/feature.md` |
| Progress answers three questions: improving, weaknesses fixed, exam ready | F44 |
| Error intelligence: question level, pattern level, outcome level; student can correct a diagnosis | F42 (causes and patterns), F43 (outcomes) |
| Recommendation records with evidence and outcome | F43; the record is built in 2f so the mock wizard and weekly review use it from day one |
| Deterministic code computes, AI interprets; AI never blocks practice | Principle 3; `docs/architecture.md` §3 and §8 |
| Bring the one daily budget forward | F27 moved from step 6 to step 4, with DILR, the first time two sections are live |
| Confidence signal to tell guessing from knowing | F45 (optional "Not sure") |
| Content versions so history keeps its meaning | F46, as a build-time hash (see 2.2) |
| Anonymous sync with recovery code and device link; accounts later | F47; `docs/architecture.md` §5, decided (D1) |
| Idempotent writes, records not whole-state overwrite, merge rules | `docs/architecture.md` §6 |
| Modular monolith, stdlib or chi, pgx, one migration tool, no Redis or queues yet | Already the plan; confirmed in `docs/architecture.md` §4 |
| Audit trail that explains decisions, not every click | `docs/architecture.md` §7 |
| First backend milestone is one vertical slice | B2 in `docs/implement.md`: RC attempts synced end to end first |
| Validate that features are used and help | Outcome numbers per student in F43; usage counts as open decision D5 |

### 2.2 Adapted
| Research point | Change and why |
|---|---|
| Move the learning engine (attempts, scoring, redo, progress) into Go, server authoritative | **Keep it in TypeScript.** It exists and is tested; offline needs it in the browser anyway; a Go copy would drift; free-tier cold starts would slow pages. The server stores and syncs records and re-scores only the leaderboard (`docs/architecture.md` §3) |
| A table per entity (`attempts`, `error_entries`, `review_items`, …) | **One generic `records` table** for sync, as planned. A new feature then needs no migration. Typed tables only for what the server itself reads (identity, AI, leaderboard) |
| `questions` / `question_versions` tables | Content stays in the repo. A **content hash per set** stored on each attempt gives the same guarantee for far less |
| Audit history for everything, append-only | Bounded: attempts, error corrections and recommendations in the browser (5 MB limit); account, device and AI events on the server. No UI events |
| AI study coach as a top priority | **After the loop works without AI.** The next step card, patterns and weekly review are rules over data first (2f, 2g). The AI narrator reads the computed review in step 7 |
| Online writes server-authoritative in the first backend release | Not needed: the browser already holds the truth and sync is records-based, so offline writes work from the first release |

### 2.3 Not adopted
| Research point | Why not |
|---|---|
| "Migrate the existing frontend functionality" to the backend as a phase | Nothing needs migrating except storage; the frontend keeps working with the backend switched off (`VITE_API_ENABLED`) |
| Rating the idea 8.5 / 10 and differentiation 7 / 10 | Opinions, not evidence. Kept out of the docs; F43 and D5 are how we would measure instead |

### 2.4 Things to fix in the research file itself
- It is pasted from a chat page: there is a long block of Mermaid CSS around line 183 and a stray "Copy checklist" line. Worth cleaning if the file is kept.
- Some links carry `utm_source=chatgpt.com`.
- Its worry that the product "feels too structured" is answered by principle 1 (hide the structure, show one action), not by removing features.

---

### 2.5 Owner's proposals, 23 Oct 2026 (`docs/research/beyond-cat.md`)
Thinking practice (Arcade, Manager Lab, DILR and Quant ideas), community, and reminders. **Adopted** as F56 to F78 with these changes: CAT Coach first, nothing moves DILR or Quant; the Arcade is one daily puzzle in four DILR-like kinds, generated and proved unique by code; Manager Lab becomes the manager track after CAT 2027, in two seasons (getting in, then ready for the MBA), with PI, GD and MBA-ready basics added; community starts from discussions under our own questions with a spoiler gate, then the doubt forum, then private groups, public communities last; reminders go to the inbox first and web push only where it works. **Not adopted:** Sudoku and chess, direct messages, a social feed, image uploads at first, public communities at launch, more than one reminder a day.

## 3. Consistency check: spec vs plan vs code

### 3 Dec 2026, the response-sheet tool (D121 to D125; research `docs/research/response-sheet.md`)

CAT 2026 response sheets and the provisional key came out on 3 Dec 2026, around 3 PM. About 20 coaching sites run "score calculators". All are free, and all of them collect leads: a phone OTP (iQuanta, Rodha, Optima, Careers360), an admit-card upload (Career Launcher, Arun Sharma), or results held back until you fill in a profile (Optima). Most fetch the whole sheet, name and application number included, to their own servers. The owner asked for 99ile's version, for marketing, with a twist. On 3 Dec they chose: the exact score, then a CAT 2027 plan; a pasted link or an uploaded file, with nothing stored; and anonymous per-question totals only.

The twist: other calculators stop at your score. 99ile works out the marks you could still have won, re-solves those questions with you, and never reads your name.

| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A207 | Every competitor asks for a phone number, an admit card or a profile, and keeps the sheet with the name on it | Privacy is the one thing none of them offers | The parser's types have no field for name, application number, centre or date, and a test checks that a fake name never appears in its output (D124). Scoring runs on the device |
| A208 | The response sheet marks the MCQ key with a tick image (`td.rightAns` with `tick.png`; wrong options are `td.wrngAns` with `cross.png`). A PDF of the sheet loses the images, so it loses the key | A PDF upload cannot score MCQs from the sheet itself | The key is also kept as a content file keyed by option ID (D125). A PDF for a slot that has no key file scores TITA only and says so |
| A209 | Option numbers are shuffled per candidate. The option *IDs* (`Option 1 ID … Option 4 ID`) and the question IDs are the same for everyone in a slot | A key by option position would score other students wrongly | The key is keyed by option ID; the slot is found from the question IDs (D125) |
| A210 | CAT 2025 sheets printed `Possible Answer: NA` for some QA TITA questions, and some TITA answers are ranges (`Answer Type: Range`) or several values | A TITA left without a key would count as wrong | A TITA without a readable key is marked "no key yet", left out of the score, and named in a warning; ranges and lists are matched (D125) |
| A211 | The sheet's exact markup was taken from open-source parsers (TCS iON's digialm pages, used for CAT, IPMAT, CUET, GATE, SSC), not from a sheet we have seen | A markup change would give wrong scores | The parser reads text labels first (`Question ID :`, `Chosen Option :`) and the tick by class *or* image. If a sheet has MCQs but no ticks are found, it says the key could not be read and shows no MCQ score. One real sheet, read on the owner's machine and never committed, must be checked before the tool is promoted |
| A212 | `MockReview.from` is `"manual" \| "sectional" \| "arena"`, and the sanitizer turns any other value into `"manual"` (`lib/state.ts:395`) | A review saved from a sheet would sync as a manual one | Add `"response-sheet"` to the type and the sanitizer in 4n-6 |
| A213 | Vitest runs in node, so `DOMParser` is not there; a sheet parsed into the page's DOM would also run its scripts and load its images | Tests could not cover a DOM parser, and the sheet's markup would reach the page | `src/sheet/` is pure TypeScript on strings (regex tokens), with scripts dropped. The sheet's HTML never enters the page's DOM |
| A214 | A Go `*url.Error` carries the full URL, and the sheet link holds the candidate's application number | Logging `err.Error()` would put a student's id in the logs | The fetch logs only a result word, milliseconds and KB (D122) |
| A215 | The `/v1` deadline and the Pages proxy are both 10 s | A slow digialm answer would end in a proxy error | The fetch has a 7 s budget, then a plain error that offers the upload |
| A216 | A per-path CSP rule in `public/_headers` applies only on a full page load, not after a click inside this single-page app | Sheet images would be blocked when the student arrives from another page | `https://cdn.digialm.com` is added to `img-src` in the site-wide `/*` rule and both `/panel` rules (images only) |
| A217 | Anonymous counts can be poisoned by fake posts | A false "most students chose B" could push a student to a wrong objection | Strict checks, a full sheet required, three posts a day per address, thresholds before anything shows, cautious wording (D123) |
| A218 | `CLAUDE.md`, F107's "Done when" and feature.md §5 say nothing is built for this year's takers | They contradict D121 | All three now name the one exception |
| A219 | `updates.ts` said "2.44 lakh appeared" for CAT 2026; that figure is a coaching site's estimate, not an official count | A wrong fact on the news page | Removed; 2.84 lakh registered stays as Reported |

**D121.** D120 is lifted for one tool only: the CAT 2026 response-sheet tool. Allowed: the raw score, where the marks went, a re-solve of the student's own skipped and wrong questions ("marks within reach"), a CAT 2027 plan, a percentile *range* from past years' results-based tables with its sources, and an objection helper. Still banned: call predictors, slot ranks, leaderboards, expected-percentile pages, anything that asks for a phone number. Any other tool for the takers of an exam just sat needs the owner first.

**D122.** A pasted link is fetched by our server from `cdn.digialm.com` only, once per click, with nothing logged or kept. It goes in a POST body, never a query string. A `SHEET_FETCH` switch turns it off, and the upload (.html, .mhtml, PDF, read in the browser) is always offered on the same screen.

**D123.** The crowd totals count the *chosen option* per slot, question and band (top or rest), never right or wrong, so they survive key changes and the server never needs the key. No day column, no id. "X% of 99ile users chose this" shows from 50 sheets in a slot; an objection flag needs 200 sheets in the slot and 40 top-band answers for the question.

**D124.** Question text and images are never stored, sent or republished. The re-solve shows the student's own copy, held in memory. Public lists give the question number, its ID and percentages only. Test sheets are synthetic ("Test Candidate", `CAT26000000000`, placeholder text); a real sheet is never committed.

**D125.** The answer key is keyed by option ID, never by position, and versioned (`provisional-2026-12-03`, later `final`). TITA keys come from the sheet when it prints them. A key change re-scores a saved sheet and shows what moved.

### 2 Dec 2026, after CAT 2026: stale pages, the re-plan and the USP (D117 to D120; research `reports/After CAT 2026 what 99ile builds.md`)

CAT 2026 was held on 29 November. The site, the plan and the docs still spoke as if it were ahead. Facts as of 2 Dec 2026: 68 questions (VARC 24, DILR 22, QA 22), 40 minutes a section; reported, not yet official: odd-sentence-out dropped and a three-question vocabulary cloze added, five DILR sets a slot, about 61% of QA arithmetic and algebra; response sheets reported for 3–4 Dec, objections around 8 Dec, results by the first week of January 2027; CAT 2027 expected on 28 Nov 2027.

| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A194 | Updates counted down to CAT 2026 and had only Official, Expected and Tip; news and coaching reports had to be called one or the other | After an exam most news is reported, not official; calling it official misleads, calling it expected undersells it | A "Reported" status and a moved `CHECKED` date; the exam-week items replaced by four for CAT 2027 starters (F104, **built** on `chore/after-cat-2026`) |
| A195 | CAT 2024 Slot 3 and CAT 2025 had no paper link: Bodhee Prep, our PDF source, never published them | The plan's "real paper" task pointed nowhere for the four newest papers | 2IIM's section pages (VARC, DILR), all 12 checked on 2 Dec; `sectionPage` in `data/papers.ts` and a test that every paper before 2026 has a PDF or a page |
| A196 | Guides featured "Sitting CAT 2026?" with a countdown, and the last-25-days guide named the 2026 dates | A guide for this year's takers, against the audience rule, and dead the day after the exam | Feature removed; the guide is year-free with relative weeks. `seo.ts` still keeps it unlisted (`NOT_LISTED`); list it with the SEO step |
| A197 | `resources.ts` notes said the 2026 papers and analysis were "coming" | Stale the week of the exam | Notes rewritten: memory-based papers are up, exact ones follow the response sheets |
| A198 | On 19 Nov 2026 production broke after a deploy: scripts came back as HTML. The SPA fallback answers a missing file with `index.html` and 200, and `/assets/*` was immutable for a year, so Cloudflare cached the HTML under real script names for module requests | Every student with an old tab or service worker saw a broken site, and a reload did not help | D117; fixed in `cd2dc5e`. `docs/architecture.md` still said "immutable caching": corrected |
| A199 | Cloudflare's Browser Cache TTL rewrites `max-age=0` to 14400 | Browsers may still hold an old answer for four hours | Owner action: set Browser Cache TTL to "Respect Existing Headers" in the Cloudflare zone |
| A200 | The cloze and the end of odd-sentence-out are reported by coaching analyses, not confirmed; the plan's VARC extra `x-tita` is an odd-sentence-out drill and `DAILY_MIX` gives odd-sentence-out a share | Building on a report could teach the wrong format for a year | F106 and the mix change wait for the response sheets; F105 logs each change with its source |
| A201 | Exam-day voices (through reporters; Reddit, X, YouTube and Instagram could not be read) were about Quant, and Quant is not live | The biggest gap for CAT 2027 starters is the section we lack | Quant from the basics first in step 5: arithmetic, then algebra; a 45-minute weekday track |
| A202 | Every coaching brand now says "AI", and two startups (LuminaPrep, Optima Learn) offer free AI plans | "Free" and "AI" no longer set 99ile apart | The USP is **proven, not asserted**: the deciding line (F103), measured times (F109), dated pattern changes (F105), outcomes with failures |
| A203 | The repeater diagnostic (F82 part 2) was in March; repeaters decide at results | Repeaters start elsewhere in January | The last-attempt on-ramp (F107) moves to results week |
| A204 | SEO and the share card were in May–June 2027; coaching sites already publish "CAT 2027 study plan" and "preparing while working" pages | Starters searching now find only coaching pages | Both move to December–January (plan step 4n) |
| A205 | Rated by the clock (F109) and the shared article cache (F108) need aggregate counts; D5 was still open | Two of the USP's features could not start | **D5 decided and the counter built, 2 Dec 2026.** Set times are first tries only (a second try is faster) and a median shows from 20 tries; the public side is F109's own step |
| A206 | `CLAUDE.md` said "VARC is live; DILR and Quant are coming" | Wrong for anyone starting a session | Corrected: DILR is live, Quant from January 2027 |

**D117.** While the SPA fallback answers missing files with HTML and status 200, no asset gets a long or immutable cache: `/assets/*` is `max-age=0, must-revalidate`, the service worker refuses HTML for a script or style path, and a failed chunk after a deploy reloads the page at most once a minute. Revisit only if the fallback stops answering asset paths.

**D118.** An update carries one of four statuses: Official (the IIM's or exam body's own words), Reported (news or coaching reports), Expected (our reading of past years) or Tip. `CHECKED` moves on every check, and a reported item becomes official only when the official source says so.

**D119.** Beyond CAT, the order is CLAT first (closest pattern, reading-heavy, 92,344 registered), campus placement aptitude as the bet on scale, and a cheap CSAT probe through the extension. XAT, SNAP and NMAT are no longer first. WAT and PI stay in the manager track (step 10). The figures come from Careers360 and PW, not the CLAT Consortium; check them before building.

**D120.** Nothing is built or posted for students who have just sat a CAT: no score calculator, answer-key tool or expected-percentile page. Facts and pattern changes are written for the next year's students.

### 19 Nov 2026, step 4b planned: a plan that fits you (D116; `docs/design/personal-plan.md`, research `docs/research/personal-plan.md`)

| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A187 | Every student gets the same minutes (VARC 60/120, DILR 30/60); `about.work` and `about.attempt` are saved on You but nothing reads them; no "level" exists | A working student and a final-year student get the same day | A one-minute setup on one page whose answers set the minutes and the first step (`planner/fit.ts`, `pages/Setup.tsx`) |
| A188 | A short quiz roughly doubled first steps in Headspace's trial, but did not keep people when they could not find their plan again | The setup must end on the plan, and the plan must stay where they look | The plan panel updates as they tap; "Use this plan" lands on Today with a one-line note; the same line on Plan and You |
| A189 | High default goals hurt the habit (Duolingo); coaching and toppers' hours are where people end up | An ambitious default loses students in week one | Modest defaults by profile (60/120 studying, 45/120 working, 30/90 both), more one tap away |
| A190 | Self-rated level correlates weakly with ability (r ≈ .34) | Placing students by self-report would misplace many | "Where you stand" sets the first step and tone only; part 2's reality check after mocks corrects the plan |
| A191 | F82 assumed the one daily budget (F27), which is not built | The split cannot come from F27 yet | Per-section minutes from the answers, live sections only, at least 15 minutes each; F27 can replace the rule later without changing the setup |
| A192 | No Indian prep app offers a plan without an account; all ask for a phone number first | An opening for a free site | No account, no sign-up, every question skippable; skipping keeps today's plan exactly |
| A193 | Reddit's RSS search, used in October, returned 404 every time | What students report doing could not be read | The hours come from coaching and toppers and are marked as advice; practice corrects the plan |

**D116.** The first visit offers a one-minute setup (Home's first visit and Today's first open, never forced): four questions, all skippable, whose answers set each live section's weekday and weekend minutes and the first step, shown as they tap. The year is the existing switch, the target stays on You, the weekly-target style is part 1b and the commute set part 2.

### 19 Nov 2026, step 4b planned: a first paint without the script (D115; `docs/design/first-paint.md`)

| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A184 | On a phone over slow 4G with a slow CPU the first paint is the background at 1.76 s and the first readable content 3.6 s later than the HTML (measured on `/`, `/today`, `/practice`) | Two seconds of an empty page on the phones most students use | A static frame in `index.html` (top bar, sidebar's place, page area), styled inline and replaced when React renders |
| A185 | The main script is 154.2 KB of a 155 KB budget; 9.9 KB of it is the content catalog and about 13 KB more is plan templates, planner, redo and updates, pulled in because `sections` carries the plan templates and the sidebar's ring runs the planner during the first render | No room for the next feature | Templates move to a planner-side map; the ring's minutes, `AutoTicker` and `RedoSeeder` load after idle; Home's updates go lazy; a test keeps them out (target under 135 KB) |
| A186 | A stored theme is applied only after React runs, and the security policy forbids inline scripts | An inline frame would flash the wrong theme for students who chose one | A tiny inline script sets `data-theme`, allowed in `_headers` by its sha256 hash, with a test that the hash matches |

**D115.** The first download carries only what the first screen needs, and `index.html` paints the site's frame in the student's theme before any script runs; the 155 KB budget stays, with a target under 135 KB.

### 19 Nov 2026, the Error log made simple (D114)

The owner found the Error log confusing: a button to add misses after every set, a separate one-tap reason, and a page
whose own mistakes came last.

| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A179 | Misses reached the log only through "Add N to Error log" | Students skipped it, so the log, patterns and "still happening" missed most mistakes | Wrong answers are logged when the set is submitted (RC, article sets, VA, CR, LR: `logMiss` in `practice/record.ts`, `recordLr`), once per question; skipped questions stay optional ("Add N skipped to Error log") |
| A180 | Tapping a reason gave no sign it saved | Students tapped again or left unsure | "Saved." after the tap (`ErrorCause`) |
| A181 | The page ran patterns, two charts and a large form before the student's mistakes | The log, what the page is for, came last | Order: what to do now ("N to try again", the one filled button, and how many still need a reason), patterns, the mistakes (short: type, "Chose B, which was Too narrow", the reason or "Say why"; details, edit and delete a tap away; 20 at a time), the charts, then "Add one from a mock or a book" |
| A182 | "What got you" and "What happened to you" read as the same question | The trap and the reason were mixed up | "What the wrong option did" and "Why you picked it" |
| A183 | History counted practice misses as a separate "mistakes logged" row | With automatic logging every practice day would repeat its set | History counts only mistakes the student adds (a mock, a book) |

**D114.** Wrong answers go into the Error log on their own; the student only says why, and the page leads with what to try again.

### 19 Nov 2026, words in the panel and highlights on real pages (D113)

| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A175 | A saved word asked for a meaning with no help to find it | Students left the panel to look it up | "Show the meaning here": the meaning in this sentence from the small model (`gpt-oss-20b` first), cached under the word and sentence for everyone, 20 an hour per student and outside the day's 10 AI answers (`server/internal/ai/word.go`, `POST /v1/ai/word`); and "Roots on Etymonline". The student still writes the meaning in their own words; the answer can be copied in |
| A176 | On aeon.co the passage and the deciding line were not marked for the owner | The review's main feature looked broken | The reader works there (checked on the real essay). The panel had lost the tab: it now marks the tab beside it, says why when Chrome will not let it in, and offers the every-site switch then |
| A177 | The "Add to RC set" button hid on any scroll and could sit below the window | On pages that scroll by themselves (Aeon) it vanished; long selections put it off-screen | It no longer hides on scroll (it is placed on the page and moves with the text) and is kept inside the window |
| A178 | Titles kept the site's name ("… \| Aeon Essays") | Untidy set titles | Cut after "\|", or after a dash when the rest names the site |

**D113.** A word saved from an article can be explained in its sentence by the small model, because the sentence is new input; the answer is cached for everyone and does not use the day's AI answers. Highlights target the tab beside the panel.

### 18 Nov 2026, "Add to RC set" beside a selection (D112; `docs/design/article-to-rc.md`, "Selecting")

The owner asked for PracticeRC's gesture: select, a button appears, click, and the text is in the panel. A button that
appears on its own needs a script on every page, which is the permission Chrome warns about at install (A160).

| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A171 | A button beside every selection needs access to every site | The install warning, if asked for at install | Asked only when the student turns it on, from a bar at the foot of the panel (`optional_host_permissions`); otherwise the button works on any page where the extension was already used (injected with `activeTab` after that click) |
| A172 | Chrome may not let a click inside a page open the side panel | The button would add text that no one sees | Tested 18 Nov 2026 on Chrome 157 with a real mouse click: the panel opened. If it ever does not, the button says "Added. Click the 99ile icon to see your set" |
| A173 | One selection of a long article is often not one passage | Too short, or the wrong part | Selections add up: each "Add to RC set" or right-click is a part of the same passage until the student starts over, makes the set, or leaves the page; each part stays marked |
| A174 | Permissions can be asked for only by the extension's own pages | A switch inside 99ile's frame could not ask | The switch is a slim bar in the extension's panel page, under the frame |

**D112.** "Add to RC set" appears beside a selection of 15 words or more ("Add to my words" for one to three), on every site once the student turns it on (Chrome asks then) and otherwise on pages where they already used the extension. Selections add up to one passage. The install still asks for 99ile.in alone.

### 18 Nov 2026, the extension made store-ready (D111; `docs/design/article-to-rc.md`, "Panel home" and "Store")

| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A165 | The panel's first screen was half empty and led nowhere | A new student does not know what to do | Guide first (a drawing of the right-click menu, three steps, sign-in pinned at the bottom), then for a returning student recent sets, words due, sets left today and today's RC |
| A166 | A click inside the side panel is not documented to grant `activeTab` | A "Use this page" button would fail on most pages | No such button; the guide points at the icon, the right-click menu and the shortcut |
| A167 | Nothing on the site linked to the extension | No one finds it | VARC practice, the article page (computers only), the RC library, the sidebar's More, `/extension`, and the short link 99ile.in/chrome |
| A168 | The Privacy page said nothing about AI or the extension | The store's reviewers compare the policy with what the extension does | Sections "AI features" and "The Chrome extension"; Groq and Cloudflare R2 in "Where it is kept"; article text and counts in "How long" |
| A169 | The store gives the listing its own id; the site allows only the development id | Reviewers would see a blank panel | Upload a draft first; its Package tab shows the id and public key; the key goes into `extension/key.txt`, so local and store builds share the id, and the id is allowed before review |
| A170 | "Show me in the article" failed once in a run of three | A wrong "not found" | The panel tries once more after 400 ms; the highlight now takes the sentence's closing marks |

**D111.** The extension is published as "99ile: CAT RC practice from any article" (Education, free, public), with five screenshots of the real panel beside a sample essay, a promo tile and an icon (`extension/listing/`). The site links to it from VARC practice, the article page, the RC library and the sidebar, and 99ile.in/chrome is its install link. The store's id replaces the development id before review.

### 18 Nov 2026, the extension opens a side panel (D110, reopens D104; `docs/design/article-to-rc.md`, "The extension")

The owner asked for the shape students already know from PracticeRC: select on the article, click, and the set is made
and answered in a panel beside it, with sign-in asked for at install so every set is saved.

**PracticeRC, as published** (Chrome Web Store listing v3.0.5 of 23 Oct 2026, its public plans API and page code,
read 18 Nov 2026): select text, a floating "Add to quiz" button (several parts can be added), CAT or GMAT, a set in
Chrome's side panel with a timer, score and an explanation and trap for every option. Its content script runs on every
site, so installing it warns "read and change all your data on all websites"; its one store complaint is that the
button or panel sometimes does not appear. 2,000 users. Paid from ₹199 a month; free is two tests a day with
cooldowns, history for today only, no report card and no choice of difficulty or question type. A rival, PassageIQ,
uses the whole article with no selection and keeps no account.

| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A157 | A134 kept practice out of the extension to avoid a second player and data outside the site's store | A panel built inside the extension would bring both back | The panel is an extension page that frames a slim route of the site (`/panel/*`): the same player, store, sync and sign-in |
| A158 | A framed page may not get the site's cookie or storage | No account in the panel; sets saved to an empty store | Tested 18 Nov 2026 on Chrome 157 with a throwaway extension: with host access to the site, the frame sent the SameSite=Lax `__Host-` cookie on a POST, its Origin was the site's own, and its localStorage was the same store as a normal tab; without host access, neither. So the extension asks for 99ile.in and nothing else |
| A159 | The site sends `frame-ancestors 'none'` | The panel would be blank | Relax it for `/panel/*` only, to the extension's pinned id |
| A160 | A floating button on every selection needs a content script on all sites | The all-sites install warning, and a button that can fail to appear | Start from the toolbar icon, the right-click menu or Alt+Shift+R; Chrome shows these itself, and each grants `activeTab` for that tab only |
| A161 | Rivals use either a selection or the whole article | One or the other fails on many pages | The selection if there is one, else Readability's main text |
| A162 | Two sets a day leaves the extension idle most days | Students forget it | Right-click a word to save it with its sentence to My words (no AI: a meaning is the same for everyone) |
| A163 | An answer's deciding line is shown only as text in review | Going back to the line, the habit RC needs, stays abstract | "Show me in the article" highlights the deciding sentence on the real page beside the panel |
| A164 | A137's rule, the extension holds no token and never calls the API | Still right | Kept: the framed site makes every API call with its own cookie; the extension only reads the page after a click and posts the text into the frame |

**D110.** The extension opens a side panel that is 99ile itself (a framed `/panel/*` route of the site), started by
the toolbar icon, the right-click menu or a shortcut, with access to 99ile.in only. The first release has the panel,
"Show me in the article" and saving words; choosing a question type, adding several parts and tables to DI caselets
come later. Sign-in is the site's own, asked for on a welcome page opened at install.

### 14 Nov 2026, article practice page

| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A155 | The long introduction and form competed for the first screen | The paste action and article editor were hard to find on a phone | Shorten the introduction and bring the editor forward |
| A156 | The form had no visual path from pasted text to a checked CAT set | The selection preview and privacy details felt like more form fields | Give the editor one clear column and a separate, responsive guide |

**D109.** The article page is an editorial workspace: a focused article editor, passage preview and next action beside a short, stacked guide that explains the process and privacy.

### 14 Nov 2026, admin layout and text wrapping

| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A152 | The admin dashboard used the 760px reading layout despite having count grids and wide tables | Dense data looked cramped on desktop | Use the shared 1120px page width; keep the intro at the reading measure |
| A153 | The four admin tabs were forced onto one line on phones | Labels competed for width and could spill out | Let the tab row wrap into two columns on narrow screens |
| A154 | Report notes, reminder labels and provider/model details can contain long unbroken strings | Text could widen cards or the page on either screen size | Apply safe wrapping to dynamic text and shared stats; keep intentional table scrolling |

**D108.** The admin dashboard uses the wide page layout, phone tabs wrap, and dynamic text wraps within its content.

### 14 Nov 2026, article questions as hard as CAT's (D108; `docs/design/article-to-rc.md`)

| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A152 | On three real articles the writer never put the answer at D (A 5, B 4, C 3) | Students learn a letter | Answers rotated across A to D in code, seeded by the article's hash |
| A153 | Wrong options were easy to rule out ("solely", "government policy", "stay the same"); a right answer overstated the author's "may partly" | Easier than CAT; a careful reader marked wrong | The writer's prompt teaches CAT's option craft: each wrong option reuses the passage and differs in one way named by its trap; the right one keeps the author's strength and is paraphrased; a worked example |
| A154 | Giveaways were not measured | Quality judged by feel | `article_eval_test.go` (`-tags articleeval`): right option clearly the longest, two or more absolute wrong options, the right option copied from the text, answers by letter, checker drops; the code drops a question with a giveaway |
| A155 | First thresholds refused good questions (a hedged answer runs longer; "only" and "all" sit in fair options; the small model shortens trap names) | Two articles in three failed | Longest means 1.5 times the longest wrong option; only true absolutes count; short trap names mapped to ours |

**D108.** Article questions are held to CAT's craft by the writer's prompt and by code (giveaways dropped, answers spread), measured by the article eval: after the change, three of three articles made sets with no giveaway and answers spread A 3, B 3, C 2, D 3. Still open: right answers that run longest just under the cutoff, and an occasional overstated answer; an editor pass is the next step.

### 14 Nov 2026, getting the article in and where it lives (D107; `docs/design/article-to-rc.md`)

| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A149 | On phones the pain is selecting a long article, not the clipboard's size | Students give up before the set exists | A Paste button, clean-up of pasted text by code, a Reader-view hint |
| A150 | Editorials circulate as PDFs (Telegram compilations) | Paste does not reach them | .txt and .pdf upload, read on the device with `pdfjs-dist`, never stored |
| A151 | Keeping article text only on the device ties review to one phone and fills its storage | No review on the laptop | Text in Cloudflare R2 by hash (10 GB free, no egress), private to the students who used it, 90 days after last use; device-only when R2 is not set |

**D107.** Articles come in by paste (with a Paste button and clean-up) or a .txt or .pdf read on the device; their text is kept in Cloudflare R2, private, deduplicated by hash, for 90 days after last use.

### 14 Nov 2026, the first run on real models (D106; `docs/design/explain-mistake.md`, "Measured on real models")

| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A143 | A good summary scored 4 of 4, then 1 of 4 a minute later on `gpt-oss-120b` at low effort | Students told a correct summary is wrong | Medium reasoning effort; the reply limit raised to 1,500 tokens to leave room for it |
| A144 | The checks were one-line rules; a kept example ("a person refused a mortgage") passed | The examples check did not work | Each check is a test with its ways of failing; one fault belongs to one check; meaning, not wording |
| A145 | The schema's fields came out in Go's map order, so the model wrote "ok" before its evidence | Verdict before evidence | The schema is written in order: words, then ok, then note |
| A146 | `qwen/qwen3.8-27b` looped ("ok=false → ok=false …") under strict JSON and Groq refused the reply | A fallback that never answers | Removed from the catalog |
| A147 | Groq's free tier allows 8,000 tokens a minute per model; a check is about 1,600 | About five checks a minute per model before "busy" | Fallback across two models now; the Developer plan before launch (owner) |
| A148 | Nothing measured the verdicts | Prompt changes judged by feel | `testdata/summary_eval.json` (24 summaries with right verdicts) and `eval_test.go`, run twice to count flips; AI stays off until it passes |

**D106.** Summary verdicts are measured against a fixed set of summaries on the real models before AI is switched on, and after any change to a model, a setting or the prompt; the bar is 90% of scored checks right with no flips on clear cases.

### 13 Nov 2026, "Explain my mistake" removed (D105; `docs/design/explain-mistake.md`)

| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A140 | For a fixed library question, "why this option looked right" is the same for everyone who picks it | Live AI re-wrote content for each student, behind a sign-in, a wait and a cap, unchecked | Removed the button, `POST /v1/ai/explain`, the explain models and the questions in `/ai/rc.json` |
| A141 | `/ai/rc.json` published every question's key and notes for the explain prompt | Answer keys in one public file | The file now holds only passages and model summaries |
| A142 | The design never asked whether AI was needed | A feature built on the wrong tool | Every AI design states, per output, whether it is content, code or live AI, and why |

**D105.** "Explain my mistake" is removed. Live AI is used only where the input is new each time (the student's own words, a new article, a free question); an answer that is the same for every student is written once into the content.

### 13 Nov 2026, article to RC and the extension (D104; `docs/design/article-to-rc.md`)

| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A133 | "Quiz any page" extensions already exist (TakaQuiz, Refresher AI, Quizizz AI) | A generic quiz adds nothing | CAT question types with traps, a blind second model that drops questions it misses, deciding lines, the error log and journal, and an on-device "good CAT read" check |
| A134 | F53 planned a side-panel player inside the extension | A second player that drifts from the site's, and data outside the site's store | The extension only reads and hands over; practice happens in 99ile's RC player, which is also closer to the exam's plain passage |
| A135 | Extensions do not run on phones, where most students study | The feature would miss most of them | The paste page on the site comes first; Android share next (iPhone Safari has no share target) |
| A136 | Chrome grants page access (`activeTab`) only on a direct click, not from a side panel | A side-panel design could not read the page | The popup's click reads the page; right-click on a selection for the rest |
| A137 | Sending article text through an address or from the extension to our API | Text in history and logs; a token kept in the extension | Hand-off through `externally_connectable` by a random id; the extension never calls the API and holds no account |
| A138 | Generated keys can be wrong | One wrong key costs trust in every set | A different model answers blind; misses are dropped; under three questions, no set |
| A139 | Making a set takes longer than a request may (10 s here, 30 s on Render) | Timeouts | A job: start, then poll; the result is kept 24 hours |

**D104.** Article to RC is a site feature first (paste, every device), then a Chrome extension that only reads the page, judges whether it is a good CAT read and hands it to 99ile; the server checks every set with a blind second model and keeps no article text.

### 13 Nov 2026, tone, revise and the smallest fix (D103; `docs/design/explain-mistake.md`)

| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A130 | A wrong tone only said "you chose neutral" | No reason, so the same mix-up next time | The tones' meanings, a close-call table, and per set the passage line that shows the tone (content, tested) |
| A131 | Feedback ended at the verdicts | Students read and move on; revising is where summaries improve | One revision of their own summary, checked again, the count shown before and after |
| A132 | A full AI rewrite teaches copying, and the model summary is already shown | Less learning | After a revision only: the smallest edit of the student's words, refused by code if it rewrites or copies the model |

**D103.** Tone is explained by written content; the student revises once before any AI edit; the AI edit is the smallest change to their own words, checked by code.

### 13 Nov 2026, models and keys (D102; `docs/design/explain-mistake.md`, "Models and keys")

| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A126 | Model names and the provider were settings read in code, one model per task | A model over its limit or retired stops AI | `internal/ai/models.json`: providers, models with their settings, an order per task; `AI_EXPLAIN` / `AI_SUMMARY` reorder on Render |
| A127 | Groq's limits are per account and per model, not per key | Rotating keys adds no quota | Fall back across models on 429 for as long as `Retry-After`; keys are spares for a revoked one |
| A128 | Qwen 3.8 27B takes `reasoning_effort: "none"`, gpt-oss only low/medium/high | One request shape breaks one model | Settings per model in the catalog; the router adds only model, messages and schema |
| A129 | The owner could not see which model answered or why one failed | Problems found by students | `ai.model_usage` per model and day; Admin → AI with states, last problem and working keys as counts |

**D102.** Models live in `models.json`, each task tries them in order and falls back on limits and errors, keys are spares named by count, and the admin page shows the state; switching is a Render setting, not an admin action.

### 13 Nov 2026, summary feedback and an abuse audit (D101; `docs/design/explain-mistake.md`)

| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A120 | Sync identities are free to make, and each brought its own daily cap | One script could spend the whole day's budget | A new generation needs a verified Google account (`ai/guard.go`) |
| A121 | One machine could still hold many accounts | The same, more slowly | A per-address hourly limit before the student cap (`AI_PER_ADDRESS`) |
| A122 | The cap and the budget were read, then written | Parallel requests passed together | One conditional upsert per check; the budget is reserved before the call and settled after |
| A123 | The summary endpoint is the only one that takes text | A free model, prompt injection | Word, character and body caps; text fenced as data; strict schema; quotes must be in the student's text; cached by normalised text |
| A124 | Self-ticks run generous, so the summary habit line flatters | The one feedback loop for summaries is weak | AI judges the same four checks without the ticks; differences are spelled out; habits count its verdicts |
| A125 | A rewritten summary from AI would teach copying | Less learning | It never rewrites; it quotes the student and says what to change |

**D101.** Summary feedback is a second opinion on the student's own four ticks, asked for after ticking, judged without them, quoting the student's words, never rewriting; every AI generation passes one gate (Google account, per-address limit, atomic student seat, reserved daily budget).

### 13 Nov 2026, explain my mistake (D100; `docs/design/explain-mistake.md`)

| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A116 | Every RC option already has a written note and trap; a model restating them adds nothing | AI for its own sake | Explain this student's mistake: their option, its trap, their marked line, against the deciding line |
| A117 | Groq retired its free small Llama models (16 Aug 2026) | The planned 8B model is gone | `openai/gpt-oss-20b`, strict structured output, reasoning kept out; free tier about 1,000 requests and 200K tokens a day |
| A118 | An endpoint that takes text would be a free model for anyone | Abuse and prompt injection | The browser sends ids; the server builds the prompt from the site's published content |
| A119 | A model can misquote the passage | A wrong "proof" | The model cites a sentence number; code accepts only a deciding line and shows our own text |

**D100.** AI v1 is "Explain my mistake" for RC, after the answer only, built from ids against published content, checked by code, cached per mistake, capped per student and per day, with a kill switch and a flag; summary feedback follows on the same plumbing.

### 13 Nov 2026, prove it from the passage (D99; `docs/design/prove-it.md`)

| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A113 | Review highlights the paragraphs that settle a question, never the line, and nothing asks the student to find it | Students distrust VARC explanations and skip the habit that decides close options | An optional tap on the deciding line while solving, a verdict in review, and the deciding line always shown |
| A114 | Line-level answers need a fixed idea of a "line" | A tap target and a key that drift apart would mark right taps wrong | One sentence rule (`practice/sentences.ts`) and a content test holding every key line to one sentence |
| A115 | 251 questions need deciding lines | A wrong key line would teach the wrong habit | Two blind markers per question; agreement kept, disagreement read and decided |

**D99.** Prove it ships for library and daily RC: optional, score-neutral, one tap on a whole sentence, checked by code against stored deciding lines; trap lines and contesting answers follow.

### 13 Nov 2026, puzzle games (D98; `reports/Puzzle games for CAT reasoning.md`)
Owner: puzzles that train how CAT thinks, a premium personalised layer later; researched from five angles (cognition, the student's mind, product, game design, engineering).

| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A109 | Training transfers to the practised structure and close relatives, almost never to general ability | Generic Sudoku or Queens would not raise DILR; students say puzzle books "did not help me understand CAT sets" | Every game is a CAT structure with verbal clues, a built board and CAT question stems (F61 re-plan) |
| A110 | Generating a daily puzzle from a seed on the device ties the puzzle to the generator's code | A code change would give two students different puzzles | A graded, hand-checked bank keyed by an IST puzzle number, tested as content |
| A111 | A profile of a minor's play is close to "behavioural monitoring" under DPDP (core rules about May 2027) | Server-side skill profiles of under-18s need verified parental consent | Raw play on the device; summaries sync only for adults who opt in |
| A112 | No study shows CAT-shaped puzzles raise exam scores | Any claim would be unsupported (FTC, ASCI, CCPA) | A randomised study against an active control on unseen sets before any claim; premium only if it is positive |

**D98.** The Thinking Arcade is re-planned as CAT sets in game form with a shared deduction vocabulary, a hand-checked daily bank, two games in step 4b and eight in step 8, play data on the device, a randomised study before claims, and a premium season pass only after that study.

### 12 Nov 2026, reminders R2 (D97; `docs/design/notifications.md` §15)
Owner: plan R2. Found that the missed-day series, rotated wordings and the preview were built in R1, so R2 is the weekly email, bounces and the owner's panel.

| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A103 | The Settings card and the bell offer "Weekly review" and save it, but no rule plans it | A promise the site makes and does not keep | The weekly email in R2 (§15.1) |
| A104 | The server keeps synced records without reading them, and the weekly email needs the week's figures | Reading attempts would break that promise | The browser sends one small summary a week to `PUT /v1/notify/week`, kept in `notify.weeks`, only while the weekly review is on, with a fixed field list (§15.1, as built in §16) |
| A108 | The data export (`/v1/me/export`) held devices and records, but none of the reminder data | The right to access was incomplete before R2 added more | The export gains a `reminders` section (§16) |
| A105 | A student who has not opened the site all week has no `weekMail` | No figures for the email | `notify.days` counted from the practice hook; a shorter wording with days only |
| A106 | Bounces reach only the team inbox; the API cannot see them | Email keeps going to dead addresses, which hurts the sender's standing with Gmail | A Gmail label read with `gmail.metadata`, headers only (§15.2); fall back to marking from the admin panel if the header is missing |
| A107 | The bell is on desktop only | Phone students find reminders only through Settings or search | A bell in the phone's menu sheet, beside the account row, to `/settings#reminders` (§15.4) |

**D97.** R2 is the weekly review email (browser-computed `weekMail`, server-counted days as the fallback, Sunday 9:00, a quiet-week wording only within 28 days of the last practice), bounces through a labelled folder read by headers only, and the owner's Reminders panel with a test send; plus the phone bell. About a week.

### 11 Nov 2026, readable pages (D96; `docs/design/readable-pages.md`)
Student feedback via the owner: too much to read, in Learn and elsewhere; desktop half empty, phone a long wall.

| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A99 | Section pages run 1,250 to 1,930 words and 9 to 14 phone screens (DILR Practice 1,930 words, 12.1 screens; an arrangement guide 14.2 screens) | Students scan, read little, and miss the advice that matters | Layer cake: a heading and a one-line action per section, detail in a "Why" expander (D96) |
| A100 | Sequences, numeric rules and comparisons are written as paragraphs (the papers rule is a 54-word paragraph) | The reader digs out a structure the writer already had | Kit blocks: Key line, Steps, Fact strip, Do and don't, Timeline, Compare, Why |
| A101 | Text is capped at a readable line but nothing uses the rest of the 1,056 px column | Desktop pages are tall and half empty | Two columns from `lg`: the readable main column and a glance column |
| A102 | Guides explain visual methods in words only | Slower to grasp; nothing to share | Stepped animated scenes, written as data (a picture, steps with captions), stepped by the student or played; still with captions under reduced motion; exportable as clips (F101). Ten scenes first, DILR and DI before VARC |

### 11 Nov 2026, six harder DI sets (D95)
The owner's agent wrote six sets (streaming growth, group segments, car sales with blank totals, sales funnel, food delivery, equity funds). Recomputed in code here (30 of 30 keys right; the car table has exactly one fill and every clue is needed), converted to the site's format with a code check each, then solved blind by two agents, one by hand and one in code: both matched every key.

| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A95 | The plan (A74, D86, A94) asked for two growth questions in every one of these sets; three have none or one (car sales, sales funnel, food delivery) | The rule exists so "Growth and projections" reaches a verdict, which needs 8 answers; there were 5 | Owner, 11 Nov 2026: the rule is per batch, not per set. The batch adds 10 growth questions (15 in all) |
| A96 | The table solver read a blank Total cell as a broken rule, so a table with blank totals had no fill | The car-sales set could not be checked | `fills` skips blank totals and works them out from the fill; facts may name their cells so the search stays fast |
| A97 | Line charts started at zero (Bhava −4% fell below the axis), close lines printed their values on top of each other, a pie's labels were cut off on a phone, a bar chart's names ran together, and a wide table hid columns without saying so | Misread or hidden numbers | `DiChart.tsx`: axis `min`, line labels below or beside, values in the pie's legend, bar spacing by name length, a scroll line under wide tables |
| A98 | Blind solver: Q27 asks for the second-highest fund but the highest (Dividend Yield) was not an option, so the twist was never tested | A student who misread "second" still scored | Dividend Yield replaces Bluechip as an option |

### 11 Nov 2026, Replay clips (D94; `docs/design/replay-clips.md`)
Built while the six harder DI sets are written (owner, 11 Nov 2026), after the strategy research (`reports/Standing out in AI learning.md`) named shareable Replays as the first thing to build for Instagram.

| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A91 | The Replay page draws its count and board in HTML with GSAP; nothing can be exported, and a screen recording would differ by window, theme and font | No clip without a second renderer | Draw frames on a canvas from `trailOf`, the same data the page uses (D94) |
| A92 | WebCodecs gives encoded H.264 chunks, not a file; `mp4-muxer` is deprecated, its successor is a new dependency | Needs a container writer | A small tested MP4 writer in `src/lib/mp4.ts`, no dependency (D94) |
| A93 | A full replay shows the answer, and one replay (archery) is an LR set students are asked to solve first (D49) | A clip would spoil the set for anyone who sees it | The clip leaves the last step for the viewer unless "Show the answer" is chosen (D94) |
| A94 | The six harder DI sets being written must carry at least two growth questions each, one weighted-average or changing-base question and one mixed DI-LR set (A74, D86) | Easy to miss in sets written outside this repo | Checked when the sets come in, before the two-solver check |

### 5 Nov 2026, two outside reviews checked (D86)
The owner shared two reviews written by another assistant: one of the GitHub code and docs, one of the live site through a browser tool (4 Nov 2026). Each claim was checked against the code, the docs and the live site before anything was planned.

| # | Claim | What we found | Status | Fix (where) |
|---|---|---|---|---|
| A79 | Home stays blank for about 30 seconds | Not reproduced. Live site, headless Chrome: first paint 0.35 s on desktop, 1.4 s on a phone over slow 4G, 2.5 s with the CPU also slowed six times; Today the same. The HTML is an empty shell until the main script (152 KB) runs, so a very slow device shows nothing meanwhile | Not a bug; a small gain is possible | An inline first-paint shell in `index.html` (the top bar and a blank hero), step 4b (97) |
| A80 | The CAT 2026 guide says Today counts down to CAT 2027 | True (`data/guides.ts`, "The last 25 days"). Accurate (the plan is for CAT 2027) but reads as a contradiction to someone sitting CAT 2026 | Copy fix, now | Say what Today is for and what to use instead, D86 |
| A81 | (Found while checking A80) Today and Home say nothing to a student sitting CAT 2026 in 24 days | True: Today shows "388 days to CAT 2027, Foundation" to everyone | Dropped (D88) | Owner, 5 Nov 2026: the site is 20 days old, so few CAT 2026 takers rely on it. No card; the guide's wording (A80) is fixed with the next branch |
| A82 | The exam year is hard-coded (CAT 2027, five fixed phase dates in `data/exam.ts`) | True today. Already planned for step 4b: D51 (30 Oct) moved the exam year into F82 part 1; a leftover line in F82 part 2 still named it, which misled this check | Planned; details were open | Details settled in D87: the next CAT and the two after, unset means the next one, chosen on You and in the setup |
| A83 | README says about 770 tests | True; there are 1,385 | Copy fix, now | `README.md` |
| A84 | DI is at an early scale; needs missing-data tables, multi-chart, percentage traps, growth and weighted averages, caselets, mixed DI and LR | Six DI sets; ten more planned (4d), growth thin (A74). Weighted averages and mixed DI-LR were not named in the plan | Planned; widen the spec | The next six sets cover weighted averages or changing bases once and one mixed DI-LR set, with two growth questions each (D86) |
| A85 | Arena replays could pass for progress on unseen sets | Already handled: a replay round is labelled before the deal and on the debrief, left out of selection accuracy (D61) and, since D85, logs no result | Done | none |
| A86 | `/practice` opens VARC | By design: it opens the section used last (VARC the first time), with the section switch on the page | Done | none |
| A87 | Progress's empty states do not say what is needed | Mostly done: "A trend needs 20 questions in each of two fortnights. You have N"; each tile shows "3 of 8 answers to judge" with a bar | Mostly done | A one-line "first steps" with links when Progress is empty, with 80 in step 4b |
| A88 | Today should be the command centre: what to do next, why, and what it improves | Partly built: one next step with its time and reason (41), the day's blocks, auto-ticks from practice (D82). "What completing it improves" is not shown | Partly built | Name the skill a block works on, from the skill map, in 82 part 1 (step 4b) |
| A89 | Show whether a fixed weakness holds: a new question of the same kind solved right after a delay | Partly built: the redo queue (1, 3, 7 days), "strong" needs no old miss waiting (D63), fixes measured before and after (43) | Partly built; the unique part is open | "Did the fix hold?": a fresh question of the same kind seven days after a mistake is fixed, shown on Progress as the student's own learning story (100), step 6 |
| A90 | Get a small group of CAT 2027 and 2028 students using it weekly | Not a feature; no pilot exists | New, process | Ten students from December 2026, a weekly 15-minute call and the feedback inbox (B6); step 4b |

### 5 Nov 2026, analysing an Arena round (D85; `docs/design/arena-analysis.md`)
| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A75 | The mock review fills itself only from a VARC sectional (`fromSectional`); an Arena round, a full DILR section, has no way in | Students type five sets in by hand or never add up a round by cause | "Analyse this round" fills the review from the round (D85) |
| A76 | An Arena round logs no result (`st.mocks`), unlike a sectional | "Are you exam ready?" (DILR) waits for a hand-logged mock; rounds are missing from the Mocks tab | Log a DILR "Sectional" result at submit, replays excepted; older rounds log theirs when analysed (D85) |
| A77 | The Arena keeps time per set (visits), not per question; the LR player keeps both | No "right but slow" and no minutes per question in a round's DI sets | Count time per question while solving and keep it on the attempt (D85) |
| A78 | In the review a question never reached counts as lost time; in DILR leaving two sets is the plan, not a loss | A good round would read as ten questions of lost time | A left set is a good skip, settled already; only a picked set never reached is time (D85) |

### 5 Nov 2026, DI on the skill map (D84; `docs/design/di-reach.md` §3)
| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A71 | `docs/design/di-reach.md` said an LR attempt keeps right and wrong only as totals, so question kinds would need a new field. It keeps every answer (`LrAttempt.ans`) and the set's version (`v`) | No new attempt field is needed; old attempts count too | Score each DI answer against its set when the DI sets are loaded, as RC kinds are scored against the passages; skip an attempt on a set changed since (D84) |
| A72 | Charts and Tables sit among the 13 LR set types on the skill map (`practice/skills.ts`) | DI is lost in the LR list, and nothing reads where DI marks go | A "Data interpretation" family after "Set types": Charts, Tables and four question kinds (D84) |
| A73 | The plan linked each kind tile to "the DI guide that teaches that kind", but there are two DI guides (Charts, Tables), not one per kind | A tile would send "Growth and projections" to a guide that teaches it in one line | A kind tile opens the DI set with the most questions of that kind, one not tried first; Charts and Tables keep their guides (D84) |
| A74 | Tagging the 30 DI questions gives reading 7, percentages 10, growth 5, ranges 8 | "Growth and projections" reaches a verdict (8 answers) only after nearly every DI set; the six harder sets must not add to the imbalance | The six harder sets (`feat/di-sets-part-2`) carry at least two growth questions each (D84) |

### 4 Nov 2026, coming back to a set and a lighter Arena pick (D83; `docs/design/resume-and-quick-pick.md`)
| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A68 | RC, VA, CR and LR players resume a draft up to a day old with the timer paused, however long the student was away (`lib/draft.ts`) | After hours away the time is not true and the attempt may not be the student's own; minutes per question, target-time verdicts, speed, the redo queue and the skill map learn from it | Within 30 minutes carry on; after, ask "start fresh or continue", continuing marks the attempt interrupted and its time is left out (D83) |
| A69 | A draft older than a day disappears without a word | The student comes back to a blank set and does not know why | Say once that yesterday's unfinished attempt was cleared (D83) |
| A70 | An Arena round left past its 40 minutes submits itself whenever the page is next opened, and counts in the selection score even with nothing answered | An abandoned round can raise or lower the score; its sets leave the pool unsolved | On return: the debrief when something was answered, else the round is set aside and its sets go back (D83) |

### 4 Nov 2026, DI reaches students (D82; `docs/design/di-reach.md`)
| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A63 | "LR set of the day" takes the next set in the practice order, type by type, with the DI types last (`practice/lrorder.ts`, `sections/dilr/plan.ts`) | A student meets DI after about 47 LR sets, five to seven weeks in, while the DILR page says DI basics in weeks 4 and 5 (from 7 Nov 2026 for this year's Foundation) | A "DI set of the day" block with its own order; the LR block skips DI types (D82) |
| A64 | The Arena's pool includes the DI sets (`ARENA_POOL` has no type filter) but the calculator lives only in the set player | DI dealt in about half the rounds, solved by hand under the clock; the deal text still says DI is coming | The player's calculator in the Arena's solve screen, its log on the attempt; new deal text (D82) |
| A65 | DI is 6 of 44 Arena sets (14%), dealt at random; CAT's last seven slots had 13 data sets of 35 (37%) | Rounds unlike the exam: often no DI at all | One or two DI sets a round while fresh DI is left (D82) |
| A66 | The skill map lists Charts and Tables among LR set types and has no DI question kinds | Progress cannot say where DI marks go (wrong base, compounding, rounded ranges) | A "Data interpretation" family: the two pictures and four question kinds, from a `dk` tag on each DI question (D82) |
| A67 | Six DI sets now, about 31 by mid-January | A daily DI block would run dry in under two weeks | Fallbacks: the past CAT DI ladder (D77), then retakes from the redo queue (D82) |

### 4 Nov 2026, Today mobile day ring
| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A62 | The small phone ring shows the full `of <planned> min` label inside its 96 px circle | Three-digit targets crowd the value and make the progress summary hard to scan | Keep the done count and `min done` in the ring; show `<planned> min planned` beside it above the week. Desktop keeps its existing `of` label (`pages/Today.tsx`, `design/today-v2.md`) |

### 1 Nov 2026, data interpretation planned (D70 to D76; `docs/research/di.md`)
| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A55 | The plan says DI sets are drafted with `cmd/author` and Ollama; there is no `cmd/author` in `server/cmd` | A step that rests on a tool that was never built | D75: sets are drafted in the session and checked by code; an author tool only if volume needs it later |
| A56 | `LrSet` has `tables` but no charts; `LrDiagram`'s `bars` layout draws scheduling lanes, not data | DI cannot be shown, and a chart drawn as an image could not be checked or themed | `data` (named tables of numbers with units) and `charts` (how to draw them) on the set; SVG chart components (D71, D72) |
| A57 | The LR type `caselet` is already labelled "Reasoning DI and caselets" (5 sets) | Two homes for the same thing | `caselet` stays for text-only reasoning DI; chart and table sets get their own types (D70) |
| A58 | LR error causes (misread condition, missed case, assumption, calculation, time sink) have no reading causes | DI mistakes would all land in "calculation", hiding wrong base, wrong series, units, early rounding | DI causes added to the cause list, the Error log and the redo queue (D73) |
| A59 | TITA answers compare as numbers; DI answers are often percentages or decimals ("33.33", "1/3", "33.3%") | Right answers marked wrong | Each TITA stem states the form ("to two decimal places", "as a whole number"); the checker accepts the stated precision and a trailing % (D71) |
| A60 | The Arena's deal screen says "LR-only until DI sets arrive" and needs at least three types a round | Text goes stale when DI ships; DI types change the deal | Update the text with F90; DI types count toward "three types", at most one DI set at L1 never dealt (D76) |
| A61 | Per-question minutes and a calculator log would ride on `LrAttempt`, which syncs as one record of at most 16 KB | A long log could push a record over the limit | Log at most 80 calculations, each a short string; minutes per question as an array of seconds (D73) |

### 1 Nov 2026, DILR Replay (D66) and the CAT-pattern RC sets (D67)
| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A50 | F57 asks for scheduling and grouping sets with one answer; the existing scheduling sets (two machines, the renovation network, the exam timetable) are optimisation sets, and the selection set leaves 13 teams | No set in two of the three formats could be replayed | Six original replay sets in `content/lrdrill/replay.json`, found by searching clue pools for sets with one answer where every clue is needed; the archery LR set is the sixth |
| A51 | F57 says clues reveal one by one in learn mode; a topper's step often uses two clues together, and the best order is not the clue numbers | One-clue-at-a-time steps would teach a worse order | Worked steps name the clues they use (`use`) and what a topper writes (`say`); a test checks every clue is used once |
| A52 | The archery set has 1,728,000 arrangements before any clue; counting them takes about 0.6 s | The page would freeze, and the count after each step is recomputed | Counts stop at 200,000 ("over 2,00,000"); above 20,000 the cells are tested one at a time; the trail is worked out after first paint |
| A53 | A new record kind would need a server change first (as the Arena did) | Two deploys for a drill | A replay run is an `lrDrills` row of kind `replay`, which already syncs; an older browser reads it as an unknown clue run and ignores it |
| A54 | The owner's RC pack called "archive past paper based" says itself that its passages are original, calibrated to CAT papers, not taken from them; the right option was the longest in 17 of 20 questions and most wrong options said "always" or "never" | Labelled as past papers it would mislead; length and absolutes give the answer away | Collection named "CAT-pattern sets"; keys checked (all 20 right); wrong options rewritten as subtler traps; right option now longest in 5 of 20, with a test for the collection |

### 30 Oct 2026, the general solver (D64)
| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A47 | The seat solver's search (`walk` in `lrlogic.ts`) knew only seats: a value per person, all different, clues about seats | Selection, binary logic and tournaments could not be modelled; drills stayed on four arrangement sets | One search in `solver.ts`; seats compile to it; grid models for the rest |
| A48 | Grid sets carry facts that are not clues (a team of four, a table's surviving cells) | Leaving one out in a drill, or offering it as a first move, would make no sense | `facts` in the model: always on, never numbered |
| A49 | First move asks for three moves; the damaged-table set has two clues (its table does the work) | The third move would have nothing to choose | First move runs only on sets with more clues than moves (`firstMoveSets`) |

### 30 Oct 2026, Progress v2 (D63)
| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A42 | Progress on a phone is about 4,600 px of equal bar lists | No answer to "where do I stand" without scrolling eleven screens | Three answers, skill map, focus first; the lists under "All the numbers" |
| A43 | "Where to focus" names RC as the weakest "type" | Advice too broad to act on | The map's Start here names a skill (an RC kind, a VA kind, an LR type) |
| A44 | Accuracy bars turn red on 3 questions | A verdict on too little data (D51) | The map shows no verdict under 8 answers |
| A45 | F89 needed RC question kinds, which live in the passages, not the catalog | Loading every passage for the map would slow Progress | Load passages only when there are RC attempts (as the Report card already does); everything else comes from the catalog and state |
| A46 | History listed only in-app attempts, while its minutes came from blocks ticked on Today | A day showed "30 min, 1 item: Redo queue" for two articles read and ticked (owner, 30 Oct 2026) | Each ticked block is a "Plan" row with the plan's name, minutes and who ticked it (`practice/history.ts`) |

### 30 Oct 2026, start of 4a.9 (F56)
| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A34 | F56 says a round has four sets; CAT 2024 and 2025 gave five DILR sets, 22 questions, in 40 minutes | Rounds would not feel like the exam, and the "leave one or two" choice gets easier | Five sets a round (D59; `docs/design/arena.md`) |
| A35 | The Arena needs unseen sets. 47 LR sets make at most nine fresh rounds for a new student, fewer for one who practised in order; the exam has two or three DI sets a slot and we have none | Rounds run out; rounds are LR-only | Deal only never-tried, never-dealt sets; a labelled replay round of sets tried 30+ days ago when fewer than five remain; the deal screen says "LR-only until DI sets arrive". DI sets (step 4) also feed the Arena. R9 stays |
| A36 | F56's debrief compares with "most students finish in 9": no aggregate times exist (no server endpoint, sync only started) | It would show a made-up number (against D51's rule) | "Our estimate" from the set's `minutes` until a server aggregate exists (later, with D5) |
| A37 | "Switching at minute 12 would have earned 6 more marks" needs per-question timing; the LR player records only the set's total `secs` | A counterfactual we cannot compute honestly | The Arena records visits (set, from, to) and when each answer was first given; the debrief names time spent after the last right answer, nothing invented |
| A38 | A set opened in the Arena but not answered would become "tried" if saved as an `LrAttempt`, and drop out of the practice order | Students lose sets they never solved | Only sets with an answer go through `recordLr`; the round itself remembers the rest; the practice list shows "seen in the Arena" |
| A39 | `LrPlayer`'s `Attempt` owns its timer, draft and submit | The Arena cannot reuse it for five sets under one clock | Extract a controlled `LrSolve` (answers, unsure, pad in; changes out) used by both; `LrPlayer` behaviour unchanged, its tests still pass |
| A40 | `docs/implement.md` "Next" listed "DILR in Today and the plan (F22, F27)"; F22 shipped in 4a.8 | Stale next step | Next line rewritten: F27 (one daily budget) stays open |
| A41 | A new record kind needs the server's `SyncKinds` | A round saved before the server knows `arena` never syncs | Ship in two steps as before (D47): server first, then the site |

### 24 Oct 2026, RC content addition and category
| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A29 | `content/rc/ai&technology.json` was discovered by the lazy loader but not included in the RC catalog source | Its five sets were missing from the library dropdown and daily rotation | Include the file in `practice/rc/index.ts`; regenerate the catalog and leads (`npm run catalog`) |
| A30 | The new AI and technology passages were categorized as society | Students could not filter them under a dedicated topic | Add the `technology` genre with the label "AI and technology"; categorize all five sets under it |
| A31 | The desktop sidebar had a sync/account row near Search and a separate disabled user icon at the bottom | Sign-in and profile navigation appeared in two places, while the bottom icon did nothing | Remove the upper row and make the bottom account icon use the existing sign-in/profile destination logic |
| A32 | The You page put account, CAT preferences and study totals in one narrow vertical column | On wide screens, the profile felt sparse and made key information harder to scan | Use a responsive account hero, a two-column CAT/study layout on wide screens, and grouped stat tiles that stack naturally on small screens |
| A33 | Manual mock questions start as right, and sectional analysis opens its cause grid without the saved question or answer | Outside scores are silently assumed; sectional students cannot recall the exact question and option while diagnosing a miss | Start manual questions unmarked (counted as skipped unless changed); link each sectional question to its existing full review at the matching question, with a return path that restores the analysis draft |

### 21 Oct 2026, step 3 (backend v1)
| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A17 | Sync used the device's `updatedAt` for "newest wins" | A phone with a wrong clock wins or loses every conflict | Server `rev` with compare-and-set on `baseRev`; `updatedAt` only a clamped tiebreak (D8, `docs/architecture.md` §6.2) |
| A18 | Settings restore replaces the whole `AppState` | With sync on, an old backup would delete newer rows on every device | Restore merges when sync is on (`mergeBackup`, S5; wired in B3) |
| A19 | "Delete all my data" is `replace(blankState())` | With sync on it would wipe every device | Ask "this device only" or "everywhere" (B3, B5) |
| A20 | `uid()` has 4 random characters after the time | Fine on one browser; ids from several devices now share one space | 10 random characters from `crypto.getRandomValues` (S5) |
| A21 | Safari deletes a site's storage after 7 days of Safari use without a visit; nothing asks for persistent storage | iPhone students can lose everything after a week off, before any server exists | F50 in S5: `navigator.storage.persist()`, an iPhone home-screen line, a size warning |
| A22 | Neon free compute stops for the month after about 400 hours | Sync would fail for the last days of each month once students use it | Supabase free Postgres in Mumbai, Neon the fallback (D10) |
| A23 | `go.mod` says `go 1.23`, out of support | Security fixes stop | `go 1.27` in B1 (closes A3) |
| A24 | B2 put recovery and link codes in its migration, and no point was set where students first see sync | Unclear launch | Recovery and link tables in B4; students see sync from B5, after export and delete exist |
| A25 | Drafts, prefs and `redoSeeded` are per device | Syncing them would move a half-done set between devices mid-question | Listed as not synced (`docs/architecture.md` §6.3b) |
| A26 | Unticking a block on one device can come back from another device's copy (merge keeps the larger minutes) | A rare tick reappears | Accepted and noted |
| A27 | `docs/plan.md` 2C, 2F and 2I still describe email first and Neon | Two truths | `docs/plan.md` points at D9 and D10 |
| A28 | `public/_headers` sends `Permissions-Policy: camera=()`; the QR scanner needs the camera. The phone's camera app opens links in Safari, apart from the Home Screen app | A camera-app scan can link the wrong copy; the in-app scanner would be blocked | In-app scanner, `camera=(self)`, decoder loaded only when scanning (B4; `docs/research/step-3.md` 11–15) |

### 21 Oct 2026, before step 2f
| # | Finding | Impact | Fix (where) |
|---|---|---|---|
| A1 | `server/` and the README change are untracked on `main` | Easy to lose; CI does not see them | Commit on a branch (`feat/go-api-skeleton`), see the end of this file |
| A2 | Go is not in CI | A broken server would merge | B1: a `server` job with `go vet` and `go test` |
| A3 | `go.mod` says `go 1.23`; local is 1.27 | None now; the server image must match | Pin the Docker builder to the `go.mod` version in B1 |
| A4 | A `Mock` row is `{ id, d, sec, n, k, c, w }`: no per-question data | The wizard cannot be built on it alone | F12 adds a separate `mockReviews` list that points at the mock row |
| A5 | Only `sectionals` and `summaries` have `updatedAt`; `redo`, `days`, `ticks`, `settings` are maps or keyed rows without timestamps | Sync cannot merge them | A sync ledger beside `AppState` (S5 in `docs/implement.md`), before B2; no change to the state shape |
| A6 | Attempts store option indexes, not content versions; economics, humanities and mind sets were rewritten on 19 Oct 2026 | Old attempts on those sets now show the wrong question in review, and count under the new question's type in the report | F46 (2g). Until then, the review is wrong only for attempts before 19 Oct |
| A7 | The Error log can add and delete entries but not correct one | A wrong auto trap stays wrong | F42 adds editing with the old value kept |
| A8 | `src/data/roadmap.ts` "Next up" lists sign-in before DILR and Quant, and is grouped by feature, not by outcome | Students read a backlog | Regroup by outcome (complete the loop, complete the sections, coach, sync and community) in the 2f branch |
| A9 | The report card counts traps but not trap × type pairs | No "7 of 12" pattern sentence | F42 |
| A10 | Settings says "Nothing is sent to a server" | Must change when sync ships | B2 updates the copy, and only when sync is on |
| A11 | Plan Part 3 put the one daily budget in March 2027, after Quant | Two live sections in January with two separate timetables | Moved to step 4 (`docs/plan.md`) |
| A12 | No way to know whether students use a feature | Cannot validate the research's success measures | D5 |
| A13 | CSP is `connect-src 'self'` | Good: forces the same-origin proxy. Any analytics script would need a CSP change | Keep; note in D5 |
| A16 (21 Oct) | Main script 132.2 KB after 2g: the content version in each catalog row adds about 1.7 KB | Still 18 KB under budget | Lazy-load the search palette (A15) before DILR |
| A15 | Main script is 130 KB (budget 150); it was 110 KB after the speed pass on 20 Oct. The search palette, header and footer merges added about 19 KB; the mock review adds under 1 KB gzipped | 20 KB of headroom left before DILR | Check what the palette pulls into the first download (lazy-load it on first open, like the menu sheet) |
| A14 | `docs/plan.md` Part 2 and `docs/architecture.md` overlap | Two truths | `docs/plan.md` Part 2 now points to `docs/architecture.md` for identity, sync and logic placement; hosting, budgets and security stay in the plan |

---

## 4. Risks
| Risk | Likelihood | Effect | What we do |
|---|---|---|---|
| Step 2f + 2g + backend v1 do not fit before DILR (Dec 2026) | high | DILR launches late, in the months students start | 2g pieces are small and independent; F45 and F44 can slip to step 6. DILR keeps its date over 2g |
| DILR and Quant answer keys are wrong | medium | Trust lost fast | Tests per set as for RC; a second reader (open decision in the plan); "Report a problem" on every question |
| Recommendations based on too little data look silly | medium | Students ignore the coach | Minimum counts (6 questions per skill, 8 after) in every rule; say "not enough data yet" |
| localStorage fills up after a year of heavy use | low | Saves fail silently | `saveState` already returns false; add a size check in S5 and warn at 4 MB |
| Free tiers change (Render, Supabase, Groq) | medium | Cost or downtime | Sync and AI are optional; the site works without them; Cloud Run and Neon as fallbacks |
| Lost recovery code means lost data | medium | Angry student | Said plainly when sync is turned on; export still works; accounts later |
| Abuse: scripts create identities or burn the AI budget | medium | Costs, slow service | Turnstile, rate limits, global AI budget, kill switch |
| R1. Step 3 runs past mid-December and pushes DILR into January, when students start serious prep | medium | DILR late | B7 (Google sign-in) is last and can move after DILR; B1–B5 are the minimum. Sync is optional, DILR is not |
| R2. A sync bug deletes or duplicates progress | low | Trust and data lost | Compare-and-set, tombstones only from real deletes, merge on restore, the two-device property test (S5), end-to-end tests (B3), backups still downloadable |
| R3. The free database fills (500 MB) or its terms change | low | Sync stops | Size check in the weekly backup job; Neon or a paid plan as fallback; the site works without sync |
| R4. Students lose recovery codes | medium | Lost progress on a lost device | Plain words on the code screen, download as a file, backup offered, Google sign-in in B7 |
| R5. The new ideas pull time from DILR and Quant | high | The sections students come for arrive late | Arena and Replay are part of step 4, Debugger and methods part of step 5; habit (4b) is two weeks; community waits for step 6b; Manager Lab for after the exam |
| R6. An empty or spammy community | medium | Looks dead or cheap; trust lost | Start with discussions under questions that already have traffic; unanswered first; new-account limits; hide on reports; public groups only when moderation keeps up (F70, F71) |
| R7. Legal duties of a forum (IT Rules 2021 grievance officer, takedowns; DPDP for minors) | medium | Notices, forced shutdown | 18 and over; published rules and grievance contact; 24-hour acknowledgement, 15-day resolution; legal check before 6b |
| R8. Reminders annoy, or push silently fails on iPhone | medium | Students turn everything off, or never get it | Off by default; one a day at most; quiet hours; inbox and calendar reminder as fallbacks; say plainly that iPhone needs the Home Screen app |
| R9. Arena needs more DILR sets than step 4 plans (rounds repeat) | medium | Arena feels stale | Opens at 32 sets (47 on 30 Oct 2026); `cmd/author` drafts; difficulty recalibrated from real times; replay rounds (D61) |
| R12. Redesign and new LR features keep pulling time from DI sets and Quant, with students arriving in January (30 Oct 2026) | high | Two of three sections thin when it matters | Keep the Arena to one branch (about 3 to 4 days); after Progress v2, DI sets and Quant content before more redesign; the redesign can run page by page beside content |
| R11. The repository is public (checked 23 Oct 2026), so GitHub issues and `docs/` are public | medium | A student's note or an internal detail published | The public digest never includes notes, only question ids, kinds and counts (notes go only to the team's email); secrets never in the repo (checked before the docs push); the issue text is tested for notes |
| R10. Free-tier limits with community content and a reminder job | low | Database grows, job misses runs | Text only; size check in the weekly backup; job every 15 minutes is idempotent so a missed run is caught by the next |

---

## 5. Open decisions (need the owner)
| # | Question | Recommendation |
|---|---|---|
| D1 | Anonymous identity first, email and Google later (F47)? | **Decided 21 Oct 2026:** backup file (done) → anonymous sync → account; on sign-in the student can save all the device's progress into Postgres |
| D2 | Domain logic stays in TypeScript; the server only stores, syncs and re-scores the leaderboard? | **Decided 21 Oct 2026:** yes |
| D3 | Content hash on attempts (F46) instead of question tables? | **Decided 21 Oct 2026:** yes |
| D4 | "Not sure" flag (F45): build in 2g, or leave for later? | **Built 21 Oct 2026** with the owner's go-ahead for 2g; on by default, can be hidden in Settings |
| D5 | Usage counts: none, Cloudflare Web Analytics (cookieless, needs a CSP change), or our own counter on the API after B2 | **Decided 2 Dec 2026 by the owner: our own counter.** Built the same day (`lib/usage.ts`, `server/internal/usage`, migration 00020, the admin Usage tab); written up below |
| D6 | Mock wizard: also for full mocks with DILR and Quant before those sections ship? | **Decided 21 Oct 2026:** VARC only for now; a full mock is reviewed by its VARC part, and the screen says so. DILR and Quant reviews ship with those sections |
| D7 | Weekly review day: Sunday, or the student's chosen day? | Sunday by default, changeable in Settings later |
| D8 | Sync order: the server's `rev` with compare-and-set on `baseRev`, device clocks only a tiebreak? | **Accepted 21 Oct 2026** ("let's proceed"). Phone clocks are often wrong; Replicache works this way; it costs one `WHERE rev = $base` |
| D9 | Accounts: Google sign-in first, email and password later? | **Accepted 21 Oct 2026.** No email sending, passwords or reset flow; nearly every student has a Google account |
| D10 | Database: Supabase free Postgres instead of Neon? | **Accepted 21 Oct 2026, Neon as fallback. Region changed to Singapore (`ap-southeast-1`) on 21 Oct 2026** with D11: the server runs in Singapore, and every request makes several database round trips, so the database sits next to it (about 1 ms each instead of 60 ms to Mumbai). Neon stops for the month after about 400 hours; Supabase has no hour cap. Only `DATABASE_URL` changes |
| D11 | Cloud Run needs a card on the Google billing account (stays free with max 2 instances and a ₹100 alert). OK, or Render (no card, about a minute to wake)? | **Changed 21 Oct 2026 (owner): Render free web service in Singapore** (Render has no India region), no card. The one-minute wake is avoided with a keep-awake ping every 5 minutes (`docs/implement.md` B1); one service awake all month is about 744 of the 750 free hours, so only one free service |
| D12–D17 | Database design: roles and permissions as tables, admin only for signed-in accounts, no one reads students' data, profiles per identity, hashed IPs in audit, schema `app` with the Supabase Data API off | Proposed 21 Oct 2026 in `docs/database.md` §10; owner to confirm before B2 |
| D18 | Order of the new work: Arena and Replay inside step 4, habit as step 4b (Jan 2027), Quant ideas inside step 5, community as step 6b (Apr 2027), Manager Lab after CAT 2027 | Recommended 23 Oct 2026; owner to confirm |
| D19 | Community needs a Google account (B7), not an anonymous sync identity; 18 and over | Recommended: yes. Posts need someone accountable, and DPDP needs parental consent for under-18s |
| D20 | Discussion under a question opens only after an attempt (spoiler gate) | Recommended: yes; it is principle 9 |
| D21 | Global daily leaderboard (37) replaced by a leaderboard inside study groups | Recommended: yes |
| D22 | Arcade: four DILR-like kinds generated by code; no Sudoku or chess | Recommended: yes |
| D23 | Reminders: off by default, inbox first, web push opt-in, email only for the weekly review after accounts | Recommended: yes |
| D24 | Scheduled reminders run where? A GitHub Actions cron every 15 minutes calling a protected endpoint, or a goroutine ticker in the API (Render free stays awake with the ping) | Recommended: a ticker in the API with a Postgres advisory lock, idempotent; GitHub cron as a backup trigger. Decide in 4b |
| D25 | How does the owner hear about reports? | **Decided 23 Oct 2026 (owner):** a daily digest emailed to 99ile.team@gmail.com with notes (B6c) and posted to one GitHub issue without notes (B6b), an admin page after B7 (B8, F79) |
| D26 | Does History or search need the server? | **Decided 24 Oct 2026:** no. Both read the device's own synced data; Postgres full-text search comes only with community posts (F67, F68) |
| D27 | Sign-in session: a new session cookie, or the device cookie? | **Decided 24 Oct 2026:** the device cookie. An account owns one identity; signing in only points this device at it, so sync needs no change |
| D28 | `access` roles in B7 or with the admin page? | **Decided 24 Oct 2026:** B8, where they are first read (`docs/database.md` §4 rule 5: no tables without code) |
| D29 | What happens to the anonymous identity a device leaves at sign-in? | **Decided 24 Oct 2026:** kept while any device uses it; deleted 30 days after it has no account and no active device |
| D30 | Google flow: redirect code flow, or the Google Identity Services button? | **Decided 24 Oct 2026:** code flow with PKCE through our own origin. No Google script on our pages (CSP and privacy), works in every browser and in the installed app |
| D31 | Practice sets past their target time: keep counting, or submit? | **Decided 24 Oct 2026 (owner):** submit. 60 seconds of warning at the target with Keep going; a hard stop at three times the target |
| D32 | Admin page: close reports one by one, or a question at a time? | **Decided 24 Oct 2026:** a question at a time. `POST /v1/admin/reports/status` takes up to 100 report ids and one status; each report still gets its own audit event. A typo reported by six students is one fix |
| D33 | How does staff reach `/admin`? | **Decided 24 Oct 2026:** an "Admin" row in the account menu, shown only when `GET /v1/admin/me` answers 200. Everyone else gets 404 from every admin route, and the page shows "Page not found" |
| D34 | Exam year on the You page: a choice? | **Decided 24 Oct 2026, until F82 part 2 (D36):** not yet. Phases, the plan and the countdown are built for CAT 2027 only; a year picker that changes nothing would mislead. It becomes a choice when the plan can follow another year |
| D35 | Sync and devices: Settings or You? | **Decided 24 Oct 2026:** You (`/you#sync`), as F81 says. Settings keeps a link, and `/settings#sync` forwards so old links and bookmarks work |
| D36 | Personalization: when, and by rules or AI? | **Decided 24 Oct 2026 (owner asked; research later):** F82, rules written down and tested, never the model. Part 1 in step 4b (Jan 2027), after the daily budget (F27, step 4) exists to split, and as CAT 2027 students arrive; part 2 in step 6 (Mar 2027) makes the exam year a choice, replacing D34 |
| D37 | DILR: LR and DI together, or LR first? | **Decided 24 Oct 2026 (owner):** LR first, from November (step 4a). The owner has LR sets ready, and LR or numbers-driven LR made up four of five sets in CAT 2025 slot 1. DI joins in December. Research `docs/research/lr.md` |
| D39 | One Practice page or one per section, and at what address? | **Decided 24 Oct 2026 (owner):** one page built once, per section: `/varc/practice`, `/dilr/practice`, `/quant/practice`. A row of section dividers on top says what is waiting in each. `/practice` opens the section used last on this device, so every old link still works; players keep their `/practice/...` addresses. The sidebar's Practice item is current on all of them; a section item only on its own page |
| D40 | Where the LR scratch pad sits, and whether pictures need 3D (three.js) | **Decided 28 Oct 2026:** the pad sits above the question, not under the clues. Solving is clue-to-pad (the clues stay in view in the left column while the pad is filled on the right) and answering is pad-to-question (both in one column). Under the clues, the pad scrolled the clues out of view. On a phone the pad leads the question pane. The "no three.js" half was overruled by the owner the same day (D41) |
| D41 | GSAP and three.js in the UI | **Decided 28 Oct 2026 (owner):** use both, in this order. 1: GSAP in LR walkthroughs (cells pop in step by step, a won match ticks), GSAP score reveal (the score counts up, its parts follow), a three.js round table for circular sets (figures drop into chairs; drag to turn; flat view one tap away). 2: a three.js home hero, GSAP page entrances, a three.js Progress view. 3: 3D cubes when cube and dice sets exist. **Rules:** neither library joins the first download (the 150 KB main-script budget stays; `lib/motion.ts` loads GSAP on demand, three.js is a lazy chunk per screen); nothing moves under reduced motion; text stays HTML, never drawn into WebGL, so it keeps the site font, the 14 px floor and screen readers; a 3D view always has a flat fallback (no WebGL, or the student picks it). Size today: GSAP 28 KB and three.js 132 KB gzipped, each loaded only where used |
| D42 | What the home page shows, after the references the owner sent (Preparoo, Pixel Buds Pro 2, AirPods Pro) | **Decided 28 Oct 2026:** show the thing itself, as they do. A 3D percentile field in the hero (the student as one dot climbing to the 99th percentile as they scroll), live previews of the practice (the real passage, a grid filling in, the redo schedule, the real timetable), big numbers, the sections as rows, and one closing line with a highlighter sweep. Plan in `docs/design/home-v2.md` |
| D43 | How the DILR set list scales past a few types | **Decided 28 Oct 2026 (owner):** one folding group per type: a drawing of the type's picture, the count tried and one pill per set, open or closed with GSAP, "Open all" and "Close all", the open groups remembered (pref `lrOpen`), and at first only the group holding the next set open. A closed group does not render its rows. No three.js on this page: 130 KB for a list opened daily would only slow it |
| D44 | Analysing a sectional taken here versus a mock taken elsewhere, and what an analysis may do to a logged score | **Decided 28 Oct 2026 (owner, after an outside review):** one analysis engine, two ways in. A sectional on this site gets a "Go beyond the score" card under its review score with one button, "Analyse performance"; the analysis is titled "Your sectional analysis", links back to the same question of the review, skips Basics, and opens on the wrong and skipped questions ("Tag your mistakes"). Once saved, the review shows its short version in the same place. A mock taken elsewhere is logged first (the score is the record) and analysed when ready, without pretending to have its questions. **An analysis never rewrites a logged score** unless the student ticks "Update my logged score", which is offered only when every question has a result (`loggedAfter` in `practice/mockreview.ts`, tested); default is to keep the logged score. The analysis stays its own page so it can be revisited from Progress |
| D45 | Analysing a whole mock taken elsewhere, and how marking a paper should feel | **Decided 28 Oct 2026 (owner):** for a past paper, full mock or official IIM mock that is not yet logged, Section offers "All three sections". The wizard keeps one part per section (a VARC / DILR / Quant switch with how many questions still need the student), shows the whole-paper total beside each section, proposes actions per section, and saves three section analyses linked by `group`, each logged as that section's result, so Progress's section tabs and sync are unchanged. A saved analysis in a group switches between its sections and shows the total. The Questions step is a marking desk: question left, sticky palette right with a done bar, five results (Right, Right but slow, Wrong, Skipped, Not reached), keys (R T W S N, 1 to 9 for the cause, Y or G for a skip, arrows), moving on after each complete answer (pref `mockAuto`), and "Mark the other N right" for mocks taken elsewhere. No new library: Radix, Tailwind and GSAP cover it |
| D46 | How type guides should read now that there are many and they are long | **Decided 29 Oct 2026:** one explorer (`GuideExplorer`) for VARC and DILR Learn tabs. On a wide screen the types are a sticky list on the left (arrow, Home and End keys) and the open guide fills the right, easing in when it changes; on a phone the same list opens one guide in place. Only the open guide renders. The last guide opened is remembered (`guide:varc`, `guide:dilr`); `?guide=<type>` opens one and scrolls to it, so a set's review, the practice list and the redo page link straight to its guide. An LR guide's worked example is one of our own sets: "Solve it first", then its walkthrough loads only on request. No new library |
| D47 | How the LR drills (F83 to F85) get answers that are never typed by hand, and where their content lives | **Decided 29 Oct 2026:** clues are small expressions (`practice/lrlogic.ts`) and a search solves a modelled set; a test checks every model against its set's own case count and final table, so a model that misreads a clue fails. Drill content is JSON in `content/lrdrill/` (not `content/lr/`, whose files are set lists), loaded only by the drill pages (`Need.drills`). The translator's answer and each misreading's answer are computed from the clue; a misreading is named only when the student's answer matches it exactly. Must-could-cannot bins and first-move counts come from the cases. Seating sets only for now (four of six arrangement sets: the desk shuffle moves over days and the panel set sums ratings, which the expressions do not cover yet). Runs sync as `lrDrill` (write-once): **deploy the server before the site**, or a run made in between never syncs. One interaction for all clue kinds (tap what the clue allows or rules out), GSAP for arrivals and bars, no three.js |
| D48 | The LR drills explained themselves too little and stood apart from the sets (product review, `docs/design/lr-drills.md`) | **Decided 29 Oct 2026:** every drill opens with a short "how it works" and a worked example (folded after the first run, pref per drill); must-could-cannot shows the set's story and clues with the left-out clue crossed out, draws round tables round, marks who moves, and explains each statement in a sentence and how the left-out clue settles the set; first move explains "ways" and says why each best clue is best (it fixes a seat, links to someone placed, or only says where someone is not). The LR review's post-mortem leads to a drill: the opening clue to First move on that set, a misread clue to the Clue translator on that clue's kind (`?kind=`), a missed case to Must, could, cannot on that set; each drill leads back to the set. Progress links the weakest kind of clue to a run of that kind |
| D49 | Opening must-could-cannot or first move straight from the drills page would give away a set the student has not solved | **Decided 29 Oct 2026 (owner):** both drills open on a set the student has already solved when there is one (`nextDrill`). Before a drill on an unsolved set, a prompt says it would spoil the set and offers "Solve the set first" (filled) or "Show me anyway"; the answer holds for that visit. A drill opened from the set's own review (`?back=`) never asks: the set is done. The clue translator needs no prompt: its clues answer no set |
| D50 | Where the owner's binary logic, directions, scheduling, distribution and selection sets go, and how they are pictured | **Decided 29 Oct 2026:** ten sets in five files. `binary.json`: truth-tellers and liars, alternators, birth months with three truth-tellers, and the round table with two liars (the liars, not the seating, are the hard part). A new type **`directions`** ("Directions and distances") for the walks on a field: rare in recent CAT, so one set, but it is not a route or a network. `scheduling.json`: two machines, the renovation network and the exam timetable; `distribution.json`: thirty notebooks; `selection.json`: the project team. Pictures reuse the six layouts: a grid of who is which kind for binary sets, a circle for the seating, a grid of legs and stopping points for directions (a map would give the answer away on the scratch pad, which shows the same layout blank), a grid of machine slots, a row of notebooks, a grid of team cases, a network of tasks (the critical path drawn bold) and a network of clashing papers. Every one of the 50 answers was checked again by brute force before shipping (all right). Each new type gets a Learn guide (F21) with three checked links |
| D51 | The owner's product notes (30 Oct 2026): drills beyond seating, the hero's percentile, 3D directions, a configurable plan | **Decided 30 Oct 2026 (owner agreed):** (1) **The hero never shows a made-up number as the visitor's own.** The blue dot is labelled as an illustration of a climb; a percentile estimate appears only on Progress, from a logged score (the estimator, item 7). Fixed the same day. (2) **One general solver** (values to fill, the choices each can take, rules between them) replaces seat-only models after the Set Selection Arena (F56): must-could-cannot and first move then reach selection, binary logic and tournaments, and the same solver serves DILR Replay (F57) and the daily puzzle (F61). (3) **3D only where it carries real data.** No brand object (the "intelligence core"), no futuristic portal, no orbit of skills. A **skill map (F89)** comes first as a flat view on Progress, with evidence rules (no verdict under 8 attempts; strong means held on redo); a 3D city may later be an optional view of the same data, with a flat fallback (D41). The walkthrough's pictures stay the "logic board". (4) **Plan:** per-day minutes already exist (`dow`); F82 part 1 moves the exam year forward from part 2 (a CAT 2028 student arriving in January must not get a CAT 2027 plan), adds a weekly-target mode beside the daily plan (two styles, not three), a preview before changing the exam year that never erases history, and spare time left unplanned. Missed work already carries over as one block, never a doubled day (`planner/engine.ts`), and F66 covers the comeback week |
| D52 | Where the owner's blood relations and clocks and calendars sets go | **Decided 30 Oct 2026:** two new types, `relations` ("Blood relations") and `clocks` ("Clocks and calendars"), three sets each, 30 questions. Both are rare in recent CAT, so they sit late in the practice order. The first set of each is five separate short puzzles, stored like the syllogism sets: no shared clues, each question carrying its own statement. Pictures only where they help: the eight-person family as a grid of sex, spouse and parents (a network of family lines would give the answer away on the blank scratch pad), the run of calendar years as a grid; angle, mirror and drift questions keep the written walkthrough. Clock and calendar answers checked by code (exact fractions, the date library); blood relations by hand, chain by chain; all 30 right |
| D53 | How the newer LR types explain themselves (owner, 30 Oct 2026: "redesign the explanations so the learning visuals look good") | **Decided 30 Oct 2026:** each type gets the picture a topper draws (`docs/design/lr-visuals.md`): a family tree for blood relations, clock dials for clocks, a month grid for calendars, a map of the walks for directions, lanes of bars on a time axis for machine and crew scheduling, bars for distribution, and grids with true and false in tone for binary logic and selection. Questions can carry their own picture (`fig`), one frame per line of the explanation, so sets of separate short puzzles are explained question by question. A layout that would show the answer when blank sets `pad: false` and the attempt keeps the notes box only. GSAP moves only what changed (hands sweep, legs and lines draw, bars grow); no new library, nothing under reduced motion |
| D54 | The stylesheet budget (owner, 30 Oct 2026: "20 KB for the whole site's CSS is too little") | **Decided 30 Oct 2026:** 30 KB gzipped, up from 20. The budget was always the compressed transfer, not the code: the stylesheet is 119 KB raw, 19.5 KB gzipped and about 16 KB as Cloudflare sends it (brotli). CSS blocks the first paint, so it keeps a budget, but Tailwind sites commonly send 10 to 30 KB and Tailwind v4 makes one stylesheet for every page, so 30 KB leaves room for the LR pictures and the redesign at a cost of roughly 30 to 50 ms on slow 4G. Revisit with per-page CSS if it nears 30 |
| D55 | Which page the page-by-page redesign starts with, and how (owner, 30 Oct 2026: "every page has to be redesigned; pick one existing page, plan and design") | **Decided 30 Oct 2026:** Today first: it is opened every day and carries the main promise, yet on a phone the plan starts on screen two, three things ask to be done first, and DILR is still "coming soon". Design in `docs/design/today-v2.md`: a day ring, one "up next" card with the page's only filled button, the rest of the day as rows that open in place, DILR blocks from the phase (F22), the sign-in nudge after a finished day. GSAP for one entrance, the tick and the reorder; no 3D on this page; fonts kept, used with fewer sizes. Then Progress (with F89), Practice, the section pages, Plan |
| D56 | How DILR joins the timetable (F22) without doubling a student's day | **Decided 30 Oct 2026:** DILR becomes a live section with a day template per phase (`sections/dilr/plan.ts`): in Foundation a set of the day (the next untried set in the practice order) and one drill on weekdays, two sets, a drill and a retake at weekends; from Build two sets a day and a timed DILR section of a past paper at weekends; mocks and analysis later, light sets in the taper. Its usual time drops from 45 and 90 minutes to **30 and 60**: the 45 and 90 were placeholders nobody planned with, and a VARC student's day would jump by 45 minutes overnight. Students who never changed DILR's time (still exactly 45 and 90, no per-day overrides) move to 30 and 60 on load; anyone who changed it keeps theirs. A block can name its on-site action (`go`), so the plan's button opens the practice itself (the RC of the day, the next LR set, a drill). DILR has `liveSince` (the day it ships): earlier days plan no DILR time, so the first day owes no catch-up and the week's minutes are not inflated |
| D58 | What comes after Today v2: the Arena (F56, `docs/implement.md` next) or the Progress redesign (D55 next)? | **Proposed 30 Oct 2026: Arena first, then Progress v2.** The Arena is a new page, so it is built in the new design language from the start, and it creates a number (selection accuracy) that Progress has to show; redesigning Progress first would mean reopening it a week later. Progress v2 then carries F89 (skill map) and the Arena's trend. After that: the general solver (D51), then Practice, the section pages and Plan in D55's order |
| D59 | Round shape | **Proposed:** five sets, 40 minutes, the look inside the 40 (as in the exam) with a nudge at 4 minutes, never a forced stop; sets shown without type or difficulty; picking by tapping an order or "Leave it", guesses of minutes and right answers optional; order frozen at "Start solving" |
| D60 | What "selection accuracy" means | **Proposed:** over pairs of sets with a result, the share where the set picked earlier returned at least as many marks per minute. Left sets join when solved later in practice. No figure under three pairs; on Progress a trend only after three rounds. Simple, explainable in one sentence, and tested |
| D61 | Which sets a round deals | **Proposed:** never tried and never dealt; at least three types; at most one easy; stable for a seed. Fewer than five left: a labelled replay round (tried 30+ days ago) that does not count toward accuracy |
| D62 | Motion and 3D on the Arena | **Decided 30 Oct 2026 (owner):** no 3D on the Arena. three.js is a tool the site may use where it helps, not a rule for every page (the owner's words: "we will also use three.js to make the website more modern and interactive, but that does not mean you will use it" everywhere). The first build had a 3D deal table and 3D columns; both were removed the same day. GSAP only, for moments that answer the student or happen once: the five cards dealt in on the start screen, a slot popping in when a set is picked, the debrief's bars growing once, the score counting up. Nothing moves under reduced motion |
| D63 | How Progress is redesigned, and where the skill map (F89) sits | **Decided 30 Oct 2026 (owner: "move ahead with the other feature", after D58):** Progress v2 (`docs/design/progress-v2.md`). The page opens on the three answers with one chart (weekly accuracy, six weeks), then the skill map, then Where to focus and the Fixing list; the five bar lists, habits, pace, traps, mocks and the log move under "All the numbers". The map has five states (not started, learning under 8 answers, weak under 60%, steady, strong at 80% and no redo miss left unfixed for a week), so no verdict on little data (D51) and "strong" means held. F89 moves from step 4b to here, as D55 said. No 3D (D62). DILR shows LR types, clue kinds and the Arena's selection score |
| D64 | How the general solver (D51) is built | **Decided 30 Oct 2026 (owner: "create D51 general solver"):** one search (`practice/solver.ts`): values to fill, the choices each can take, groups that must differ, and rules tested as soon as everything they read is filled. Seating models stay as they are and compile to it (`seatCsp`), so every existing drill and test runs on the new search unchanged. Other sets are **grid models** in JSON: conditions (`is`, sums, counts, comparisons, and/or/xor/iff/if) and a league helper (wins, draws, losses, points, beat, drew), with `facts` for what is not a numbered clue. First three: selection (13 teams), binary logic (1 case; 3 without A's statement), a damaged league table (1 case, every cell matching). Must-could-cannot gains two drills on them; first move runs on sets with more than three clues. Next on it: DILR Replay (F57, the count after each clue is `openOf` over the clues so far) and the daily puzzle (F61) |
| D65 | How the sidebar is redesigned (owner, 30 Oct 2026: "the good design for the sidebars as modern sites", after checking the frontend skills) | **Decided 30 Oct 2026:** `docs/design/sidebar-v2.md`. The daily places first with icons (one stroke family in `Icons.tsx`, no new library) and what waits there: the day's ring on Today (minutes done of planned, the plan Today shows), the redo queue's due count. The three sections as tiles; the tracking pages under a quiet "Track"; six occasional pages folded under "More" (pref `navMore`, open on those pages). Small all-caps headings and rules removed (house rules). One card-toned pill marks the current place and slides when it changes (GSAP, transform only, still under reduced motion). **Changed the same day (owner):** wider (288 px, was 248) with roomier rows; collapsed stays as before, the logo, the collapse button and search on top and theme, install and account at the bottom, no icon rail (the first build had one with tooltips; removed). The phone menu uses the same list |
| D66 | How DILR Replay (F57) is built | **Decided 1 Nov 2026 (owner: "do a proper research and planning, then UI/UX design modern, build it"):** `docs/design/replay.md`. Three modes that fade the help, from the worked-example research: Watch, Step by step, On your own; the first two sets open step by step, later ones alone. A board of grids (a row per person, a column per choice; a league as matches with named results), tap for cross then tick, a tick crossing its row and column. "Ways left" as a big number and a log-scale staircase per step, the biggest cut highlighted. Worked steps are content (`use`, `say`), checked by the solver. Six original sets, two per format; runs saved as `lrDrills` kind `replay`. No 3D (D62). Not yet in the weekly drill rotation (D68) |
| D68 | Should Replay join the DILR plan's drill rotation (clue translator, must-could-cannot, first move by weekday)? | **Proposed:** yes, from a set date so days already planned keep their names: the rotation becomes four kinds, Replay once a week, and its block ticks from a replay run (`planner/auto.ts` already maps `/practice/replay`). Waiting for the owner, since it changes what a weekday asks |
| D69 | How the home page's "All pages" panel is redesigned (owner, 1 Nov 2026: "animated, modern fonts, better UX, better three.js") | **Decided 1 Nov 2026 (owner chose "section towers"):** `docs/design/all-pages.md`. The three sections as three.js towers of real numbers (sets on the site, or the student's answers in the last 30 days), linked both ways with the section tiles; Study places with icons, a line each, the day's ring and the redo count, as in the sidebar; Track and More as lists; a card-toned panel on a dimmed page instead of a border and shadow; one GSAP entrance and blocks dropping in. Panel and three.js load on hover or focus of the button (D41); flat bars without WebGL; nothing moves under reduced motion |
| D70 | Where DI lives | **Decided 1 Nov 2026 (owner):** in the LR player and practice list, as two new LR types, `di-table` ("Tables and missing data") and `di-chart` ("Charts"), with `caselet` kept for text-only reasoning DI. Not a separate section or route: CAT mixes DI and LR in one section, the Arena deals both, and the redo queue, Error log, History and post-mortem already work for LR sets. The skill map gets DI tiles by type and by question kind |
| D71 | How a DI set is stored and checked | **Proposed:** `data` (named tables: rows, columns, numbers, units) and `charts` (kind, which table, series, axis, scale) on the set, JSON in `content/lr/di-table.json` and `di-chart.json`. Answers recomputed in tests by one plain TypeScript function per set (`practice/di/checks.ts`), not a mini-language in JSON; a table with blanks is a grid model the general solver proves has one fill. TITA stems state their form; the checker accepts that precision |
| D72 | How charts are drawn | **Proposed:** our own SVG components (bar, stacked, horizontal with markers, line, cumulative/step, shares, radar, scatter, table with blanks), in the player's lazy chunk, colours from the theme tokens, readable at phone width. No chart library (bundle, look, and exam fidelity: no hover values while solving). Screen readers get each chart's data as a table. No 3D: it distorts values (D51). The `dataviz` skill guides colours and marks when built |
| D73 | Calculator, minutes per question, DI causes | **Proposed:** CAT's basic calculator (four operations, square root, reciprocal, memory) in the DILR player for every set, mouse or touch first; the last 80 calculations and seconds per question saved on `LrAttempt` (no server change: records are JSON). DI causes: wrong base, wrong series or year, scale or units misread, rounded too early, average of averages, missed condition (with calculation slip and time sink already there) |
| D74 | Real data (F96) | **Decided 1 Nov 2026 (owner: yes, three or four sets):** some L2 and L3 sets on openly licensed data (World Bank CC BY 4.0, data.gov.in GODL), rounded, dated and cited, questions ours. Recommended for three or four sets; most stay invented, since invented numbers can be shaped for the reasoning a level needs |
| D75 | Levels and the first library | **Decided 1 Nov 2026 (owner: Claude drafts, the owner reviews before a set ships; CAT level only, no L1; two agents solve every set independently before it ships):** ~~L1 learn~~, L2 medium, L3 hard (the CAT core), L4 CAT+ (`docs/research/di.md` §2). First 12 sets by the end of December (3 L2, 6 L3, 3 L4; every picture type at L2+), 24 by mid-January. Drafted in the session from the research, every answer checked by code before the owner reviews; the owner's own DI sets join the same format |
| D76 | Build order | **Proposed:** (1) format, charts, calculator, checks and the DI guide, with two L2 sets to prove the format; (2) the first 12 sets, F95 (minutes and calculator log), the Arena and plan blocks taking DI; (3) F91 read the chart and F93 fill the table; then F92 and F94 in step 4b, F27 one budget after. Each with its own design doc in the new design language before building |
| D77 | How students start DI before our sets exist (owner, 1 Nov 2026: "learn resources: articles, books, playlists, how to start; practice: which papers and questions") | **Decided 1 Nov 2026:** on the DILR page. Learn: three guides replace "Data interpretation (from December)" (how to start, week by week; calculate only as exactly as the options need; read the chart before the numbers) and a "Data interpretation: start here" list (a course, calculation, four primers, calculator, trend). Books: Sinha's DI book, with Google Books' preview of the combined Pearson book, Arun Sharma's DI book, T.I.M.E.'s preview. Practice: Cracku's DI topic pages and a ladder of 12 past CAT data sets, easiest first, each tickable. Watch: four DI playlists. The DI starter kit joins Foundation's "Set up your prep". `?tab=` opens a tab of a section page; DILR practice links to the ladder. Our own DI practice (F90 on) builds on this order |
| D78 | How the DILR page is redesigned (owner, 1 Nov 2026: "the DILR page looks scattered, as it was built for logical reasoning; check all the tabs") | **Decided 1 Nov 2026:** `docs/design/dilr-page-v2.md`. Learn: the section, a set-by-set table of seven recent slots read from the papers (replacing the 2017–2022 percentages), one week-by-week start path for LR and DI together, "Start here" for both, then a switch between the logical reasoning half (set types, guides, the guide for each type, courses, books) and the data interpretation half (a pictures table, two guides, start-here list, books). Practice grouped by the plan's phases (Foundation, Build and Apply, Mock phase) with the current one marked "You are here". Watch headings say what is in them. Reference tables become stacked rows on a phone. Toppers unchanged |
| D79 | How DI sets are made CAT level and checked (owner, 1 Nov 2026: "build of CAT level only… check with 2 agents parallelly the answers and solve them… create the good designs") | **Decided 1 Nov 2026:** no easy "learn" sets; every set is checked by code (`practice/di/checks.ts`) and then solved by two independent agents from the student's text alone, rounds repeated until they agree with the key and raise nothing to fix. Typed answers are whole numbers, or a decimal at least 0.02 from a rounding edge; options are built from real mistakes; option letters never clash with labels. The first two sets took two rounds (four solvers, all answers agreeing); their honest level is medium (CAT's moderate set), so part 2 aims harder |
| D93 | How a student finds the CAT year (owner, 6 Nov 2026: "how will the user know they can customise the year?") | **Decided 6 Nov 2026.** The year is the switch where it already shows: Home's status line, the home road ("Preparing for a later CAT?") and Today's header open three choices; a tap saves, the headline's year rolls in, a toast offers the road. No banners, nothing for returning students; the January setup will ask first. Measured by `about.exam` in synced profiles (`docs/design/your-cat-year.md`, Finding it) |
| D92 | Email from the API, when Render blocks SMTP (6 Nov 2026: "dial tcp …:587: i/o timeout") | **Decided 6 Nov 2026 (owner: "let's build").** Gmail's API over HTTPS with a `gmail.send` refresh token from a one-time sign-in (`cmd/notify -gmail-token`), the same 99ile.team account and Google's servers, so delivery is unchanged (`docs/design/notifications.md` §13). SMTP stays for places with open mail ports. Against: cron-job.org starting GitHub for email (two systems, a token), Render paid ($7, a card), an email service sending as gmail.com (spam) |
| D91 | Where the reminder job runs (owner, 6 Nov 2026: "I want the best method for production") | **Decided 6 Nov 2026.** Inside the API: a worker every two minutes when `NOTIFY_WORKER=1` (`docs/design/notifications.md` §12). GitHub's schedule ran 3 times in 12 hours; cron-job.org starting GitHub runs adds a token, two services and about a minute's delay; Render cron jobs need a card (D11). The API is always on, the queue was built for several workers (SKIP LOCKED, dedupe keys), and a paused channel now emails the team. `cmd/notify` and the workflow stay as a manual pass. Secrets move to Render, with an app password of Render's own |
| D90 | How the CAT year works (owner, 6 Nov 2026: "plan and create" Your CAT year, "very particular, good design, optimised, uniquely creative") | **Decided 6 Nov 2026** (`docs/design/your-cat-year.md`). Exams are rows in `CATS`; a student's road is `roadFor(exam, since)`. Phases are anchored to the exam year's calendar (Build 1 Feb, Apply 1 Jun, mock phase 1 Sep, taper the last 10 days), which keeps every current CAT 2027 date; a lead over about four months opens with an unnumbered Head start (Foundation's routine) until 30 Sep; a late start shares the days before the mock phase 1 : 3 : 2 among Foundation, Build and Apply. The default year is the first CAT at least 90 days after the student *started*, so it never moves on its own; the choices are the next three at least 90 days away. The road travels in `PlanCtx.road`, with no global. On You, picking a year previews the reshaped road (GSAP) and what changes; only Switch saves `about.exam` |
| D89 | Reminders: what students get, when and how often (owner, 5 Nov 2026: "send mails if they miss the RC / DILR of the day or a simple reminder ... not sure at what time, only when they miss it, or at what frequency"; "mail templates we can configure") | **Decided 5 Nov 2026** (F65, `docs/research/notifications.md`, `docs/design/notifications.md`). Push carries a daily reminder at the student's time, only on days without practice. Email goes out when the rhythm breaks (the 2nd, 5th and 12th missed day, then the series stops until the next practice), for the Sunday review, and every day only for students who ask. Why not an email for every missed RC: missing a day is the normal case, so most students would get mail most days; unsubscribes and spam complaints (Gmail's limit 0.3%) would push all our mail to spam. At most one study message a day across channels, quiet hours, nothing on exam day. Asked after the first finished set, never on arrival; nothing ticked in advance; reminders need sync. Wording as content files, checked by tests, rotated; judged by practice within two hours of a reminder, with no tracking pixels. **Owner's answers, 5 Nov 2026:** (1) no domain yet, so email goes through Gmail from the team account (99ile.team@gmail.com), at most 300 a day so the team's replies and the digest keep room, push unaffected by the cap; a domain and an email service when about 250 a day are due; (2) once email is ticked, the default is "only when I miss days"; (3) no evening nudge in R1. Built as a notification service: rules in pure functions, Postgres as the queue (`SKIP LOCKED`) behind a `Queue` interface so another queue can replace it, workers run by GitHub Actions every 15 minutes, one `Channel` per way of sending |
| D88 | Order of work after the owner's review of D86 (5 Nov 2026: the site is 20 days old, so a CAT 2026 card helps few; reminders are a must and soon; nothing hard-coded) | **Decided 5 Nov 2026.** (1) DI skill map and Arena analysis: merged (PR #72). (2) Reminders by push and email (F65, D89), R1 then R2, after a domain to send from. (3) Your CAT year with exams as data (D87). (4) The six harder DI sets (A84). (5) From 30 Nov: CAT 2026 papers into the slot table and DI ladder, then AI v1. (6) January: the rest of F82 part 1, the personal home, the first-paint shell, first steps on an empty Progress, the inbox, with the pilot from December. The CAT 2026 card is dropped (A81). On "configurable": facts (exam dates, phases, patterns, message wording) become data, not code; student choices stay few (which CAT, time, target, studying or working, attempt, reminders), each with a default, because every extra setting is a question the student must answer |
| D87 | Which CAT the student is aiming for (owner, 5 Nov 2026: "we can only provide till 3 CAT years, by default we can show the coming CAT … ask target CAT year" on You) | **Decided 5 Nov 2026.** The choice is the next CAT still ahead and the two after it; unset means the next CAT. Asked on You and in the F82 setup, kept in `profile.about`, so it works without an account and syncs when signed in. Phases count back from the chosen date (Foundation takes the extra time); a year without an official date shows the expected one and says so; switching previews the change and keeps history; after exam day the default moves on. Built right after the reminders (D88), with exams kept as data. Replaces D34 then |
| D86 | What comes next after two outside reviews (owner, 5 Nov 2026: "check whether we have built this or it's already in the plan or this is required early, as I want to be unique") | **Proposed 5 Nov 2026.** In order: (1) this week, before CAT 2026: the guide's wording (A80), the README count (A83), and a "Sitting CAT 2026?" card on Today and Home until 29 Nov 2026 (A81, 98); (2) the six harder DI sets, widened to weighted averages or changing bases and one mixed DI-LR set (A84); (3) from 30 Nov: CAT 2026 papers into the slot table and DI ladder, then AI v1 (3b); (4) step 4b in January, with the exam year as a choice already planned there (A82, D51, D87), the first-paint shell (A79, 97), first steps on an empty Progress (A87) and a ten-student pilot (A90); (5) Quant in step 5 inside the same loop; (6) "Did the fix hold?" (A89, 100) in step 6. Not built because of the reviews: anything already done (A85, A86), more visual effects, community. What keeps 99ile unlike other CAT sites: the Arena and its analysis, DILR Replay, the skill map, the plan that ticks itself from practice, and proof that a fix held |
| D85 | Analysing an Arena round like a sectional (owner, 5 Nov 2026: "at the end it is a whole section") | **Decided 5 Nov 2026 (owner: "go with it in this branch only"), building on `feat/di-skill-map`.** `docs/design/arena-analysis.md`. "Analyse this round" on the debrief opens the mock review filled from the round: sets in deal order with their types, statuses and formats; a left set is a good skip, a picked set not reached is time, a blank in a worked set asks "could you have got it?", right after 4 minutes is slow. The Arena keeps time per question. A round logs a DILR Sectional result at submit (not a replay); older rounds log it when analysed. The exam-ready card says Arena rounds use our sets |
| D84 | DI on the skill map (planned in D82; analysed 5 Nov 2026, owner: "plan, analyze, investigate, design") | **Decided 5 Nov 2026, building on `feat/di-skill-map`.** Every DI question carries `dk`: `read` (reading and comparing), `percent` (percentages and bases), `growth` (growth and projections) or `range` (ranges and extremes); a test fails a DI question without one, and the catalog carries each DI set's kinds in question order. Progress (DILR) loads the DI sets the student has tried, scores each answer against its set (an attempt on a changed set is skipped) and shows a "Data interpretation" family after "Set types": Charts and Tables (moved from Set types, linking their guides), then the four kinds. A miss of a DI question still in the redo queue after a week holds back both its picture and its kind. A kind tile opens the DI set with the most questions of that kind, preferring sets not tried. Verdicts at eight answers, as every tile (D51). The six harder sets carry at least two growth questions each (A74) |
| D83 | Coming back to a set, and a lighter Arena pick (owner, 4 Nov 2026: "if a user leaves and gets back after a while it should start from scratch"; "why must he choose the sequence first?") | **Proposed 4 Nov 2026, built 5 Nov 2026** (`feat/resume-and-quick-pick`): `docs/design/resume-and-quick-pick.md`. Every timed player carries on after up to 30 minutes away; after longer it asks, Start fresh (the default) or Continue, which saves the attempt as interrupted so its time is left out of every time figure; a cleared day-old draft is mentioned once. The Arena and the sectional keep a clock that never stops; an Arena round whose clock ran out while away shows its debrief when something was answered, else is set aside. The Arena keeps a pick before solving (it is what the Arena trains, and only a pick made before solving can be scored honestly) but needs one tap, "Start with this set", with the order, leaving and guesses optional; the scored order is the picks, then the sets in the order first opened while solving (changes D60) |
| D82 | How DI reaches students (owner, 4 Nov 2026: "plan accordingly; analyse as a product founder and for students") | **Decided 4 Nov 2026 (owner: "go"); plan block and Arena built the same day:** `docs/design/di-reach.md`. (1) A "DI set of the day" block beside an LR-only "LR set of the day": Foundation weeks 1 to 3 LR only; weeks 4 and 5 one DI and one LR daily; from week 6, Build and Apply, one LR and one DI on Monday, Wednesday and Friday; Mock phase one of each on weekdays. It opens our next untried DI set (easiest first, charts and tables taking turns), then the next past CAT DI set on the ladder, then a DI retake; it ticks on either. (2) The Arena: CAT's calculator in the solve screen, one or two DI sets a round while fresh ones are left, the deal text says what a round holds. (3) The skill map: a "Data interpretation" family with Charts, Tables and four question kinds (reading and comparing, percentages and bases, growth and projections, ranges and extremes), tagged per question and checked by a test. Built as `feat/di-in-plan-and-arena`, then `feat/di-skill-map`, then the six harder sets |
| D81 | The four real-data DI sets (owner, 4 Nov 2026: "check the level, the questions, the answers, the options and whether they are aligned, then put them in") | **Decided 4 Nov 2026:** all 20 keys recomputed by code, then two rounds of two independent solvers (four agents, every answer agreeing). Round one rated the trade and power sets easy to medium, so the trade set's plain ratio question became "imports rose although the percentage fell", and the power set's bar shows renewables as one part with a second chart splitting it by year (two linked charts, as CAT prints them); weak options were replaced by real mistakes (wrong base, the later year as base, the wrong direction of a range), and wording was settled ("by the end of which year", "nearest integer" where a bound is only approached). Levels as rated: economies, trade and power medium (the easy end for trade and power), monsoon hard. New chart kinds: scatter and share (pie, unused so far); series 5 to 7 added from the validated palette; a hidden table entry pinned down only to a range shows its range in review. Licences: World Bank CC BY 4.0 confirmed; the PIB, IMD and CEA figures are cited as facts with attribution, their licences not separately confirmed |
| D80 | How the backend reaches 10,000 students (owner, 4 Nov 2026: "not just scaling up the server… sharding, db caching, optimisation; think like a tech architect") | **Decided 4 Nov 2026 (owner: "start"); phases 0 and 1 built the same day** (measured: a 200-record push 1,103 ms → 31 ms; saturation 150 → 250 sessions a second, about 20 times the expected peak with `DB_MAX_CONNS=10`; the login cache and the empty-pull memory were tried and dropped, `docs/design/scale-10k.md` §7): `docs/design/scale-10k.md`. Measure first (a load test of 10,000 synthetic students, service-level targets), then fix the hot path in code (set-based push: about 4 round trips instead of 2 per change; empty-pull shortcut; in-process auth cache; pool and timeouts; compressed responses), then store less (stop syncing derived practice rows, monthly packs of write-once records that Postgres compresses, tombstone purge, cold storage for the inactive), then the browser (IndexedDB per kind, structural sharing instead of whole-state clones, recent data in memory), and only then paid plans, a second instance, partitioning past ~50 M rows. No sharding below about a million students |
| D67 | Where the owner's five CAT-style RC sets go (1 Nov 2026: "create a subcategory and re-verify") | **Decided 1 Nov 2026:** in their genre files (science, society, economics, arts) with `pack: "cat-pattern"`, shown as the collection "CAT-pattern sets" in the RC library filter and on each row. Not called past papers: the pack itself says the passages are original. Passages kept word for word, keys kept (RC 5's options reordered so its answer pattern differs from RC 1's), wrong options rewritten to remove the length and "always/never" tells, each question typed and given proof paragraphs, explanations, two recall questions and a model summary. `since` 2 Nov 2026 |
| D57 | Today, after a review of the first build (owner, 30 Oct 2026: "the must-do part can be better") | **Decided 30 Oct 2026:** (1) **Plan blocks tick themselves from work done on this site** (`planner/auto.ts`, run app-wide by `AutoTicker`): an RC block from RC sets that day (as many as its name asks for), VA and critical reasoning blocks from those drills, the LR block from LR sets, a drill block from that drill, a retake from a retaken set or LR redo answers. The day remembers each auto tick (`DayRec.auto`, merged as a union in sync), so a block the student unticks stays unticked. Without this the ring, streak and week said "nothing done" on days of real work. (2) **"Must-do resources" becomes "Set up your prep"**: the one-time jobs of the current phase from both sections (`SectionDef.setup`: the official site, a course, a book, a reading list; mock series from the Mock phase), each with a tick shared with the Learn tabs, a count and a bar; folded to one line when all are done. Daily question banks leave it: they are already inside the blocks. (3) **"Day done" lists each block with its on-site score**, one optional extra ("If you have time") from the next-step rules, and tomorrow's first block |
| D38 | Whose sets can go on the site? | **Decided 24 Oct 2026:** only original sets or sets used with the writer's permission (`source` in every set). CAT papers and coaching sets are linked, never copied, as for RC and VA |
| Older | Cloud Run needs a card; AI limits; who checks DILR and Quant keys; leaderboard nicknames | As in `docs/plan.md` |

**D5 in full (2 Dec 2026). Decided the same day: our own counter, as recommended, and built.** Rated by the clock (F109), the shared article cache (F108), the outcomes page and the metrics in the research (weekly active planners, D30 retention, fix-hold rate, referrers) all need counts. Three options:

| Option | What it records | Cost | Against |
|---|---|---|---|
| None | Nothing | None | F108's counts, F109 and every metric stay impossible; the USP rests on claims again |
| Cloudflare Web Analytics | Page views and referrers, cookieless | A CSP change (`script-src` and `connect-src` for Cloudflare's beacon); no code | Pages only: no sets, no times, no plan days. A beacon blocked by our CSP showed in the console on 19 Nov, so Web Analytics may already be switched on in Cloudflare and failing; worth checking either way |
| **Our own counter (recommended)** | Daily totals per page, per feature and per set version (attempts, median time, accuracy), and the referrer's host; no ids, no IP addresses kept, no per-student rows | A small `POST /v1/count` batched from the client, a daily totals table, a minimum count before any number is shown publicly | A day or two of work; counts from students offline wait for the next sync |

The recommendation keeps the promise on the privacy page (no tracking of a person), needs no CSP change, and is the only option that can power F109. Weekly active planners and retention would come from sync identities already on the server, as totals only.

---

## 6. What to commit now
- 2f and 2g are committed.
- The Go skeleton and README: branch `feat/go-api-skeleton`, message `feat: add Go API skeleton with a health check`. B1 builds on it.
- The `docs/` files are git-ignored and stay local.
