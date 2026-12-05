# Research: CAT 2026 response sheets, score calculators and the news (3 Dec 2026)

For the response-sheet tool (F112 to F118, D121 to D125; plan in `docs/plan.md` step 4n) and for the Updates page.
Checked on 3 Dec 2026 unless a date is given. Status: **Official** (the exam body), **Reported** (news or coaching),
**Expected** (inferred from past years).

## Sources

- iimcat.ac.in shows only its title to a script (it is a JavaScript app); its dates came through search snippets.
- Times of India, Indian Express, Hindustan Times, NDTV and Jagran Josh were blocked or had no coverage found.
- Shiksha and Collegedunia returned 403.
- The facts below rest on Careers360, Cracku, Career Launcher, MBAUniverse, Cetking, InsideIIM, IMS, Apti4All and the
  exams' own sites.

## Findings

### 1. CAT 2026 after the exam

| Fact | Status | Source |
|---|---|---|
| Response sheet and provisional key released 3 Dec 2026, about 3 PM (MBAUniverse says 10 AM) | Reported | [Careers360 live](https://news.careers360.com/cat-2026-answer-key-out-live-iimcat-ac-in-response-sheet-objection-window-link-cutoff-score-percentile-result-date-mba-updates); [Cracku](https://cracku.in/cat-2026-response-sheet-live/) |
| Download: iimcat.ac.in → candidate login → "Candidate Response" → PDF, or the sheet's link | Reported | same |
| Objections: 8 Dec 12:00 to 10 Dec 23:55, through "Objection Management" | Reported, citing the IIM Indore notice of 2 Dec | Careers360; [Nation Press](https://www.nationpress.com/all/cat-2026-answer-key-out-objections-till-dec-10) |
| Objection fee: ₹1,200 (Careers360, Cracku) or ₹1,500 plus GST, refunded if upheld (MBAUniverse, Cetking). Not confirmed. CAT 2025 raised it from ₹1,200 to ₹1,500 mid-window | Reported, unconfirmed | [Careers360 2025](https://news.careers360.com/cat-2025-answer-key-objection-window-opens-iimcat-ac-in-till-dec-10-iim-kozhikode-challenge-fee-hike-rs-1500-mba-result-date) |
| Final key: no date; the third week of December is likely | Expected | |
| Result: "first week of January 2027" per the bulletin. CAT 2024 results came on 19 Dec 2024 (official media release), CAT 2025 on 24 Dec 2025 | Reported / Expected | Careers360; [2024 media release](https://iimcat.ac.in/per/g06/pub/32842/ASM/WebPortal/1/PDF/2024_CATMedia_Release_19Th_Dec2024.pdf) |
| Scorecard valid to 31 Dec 2027 | Reported, citing the bulletin | Careers360 |
| 2.84 lakh registered (down 3.7%) | Reported, citing IIM Indore | [Careers360](https://news.careers360.com/cat-2026-registration-falls-284-lakh-37-down-last-year-exam-on-nov-29-iim-indore-management-b-schools-admissions-institutes-mba) |
| "2.44 lakh appeared" is Cracku's assumption, not a figure from the IIMs. Do not publish it | Reported (assumed) | [Cracku](https://cracku.in/how-many-candidates-appeared-for-cat-2026/) |
| Marking: +3 right, −1 wrong MCQ, 0 for a wrong or blank TITA; 68 questions, 40 minutes a section | Reported | Careers360 |
| No re-exam or official error reported; some centres had slow systems | Reported | Shiksha headline |

### 2. Pattern (coaching analyses of 29 Nov, to be confirmed from the response sheets)

- **VARC:** 24 questions: 16 RC (4 passages of 4) and 8 VA.
- **Odd-sentence-out:** absent in all three slots (IMS, Apti4All, InsideIIM; InsideIIM calls Slot 3 unconfirmed).
- **New VA type:** a three-question vocabulary cloze, one paragraph with numbered blanks, TITA. With it, 3 para-jumbles
  (TITA) and 2 summaries (MCQ).
- **VARC TITA count:** disputed between 4 and 8.
- **DILR:** 5 sets (three of 4 questions, two of 5); 11 TITA.
- **QA:** 22 questions, 8 TITA; arithmetic and algebra about 61%.

Sources: [Apti4All](https://www.apti4all.com/blogs/mba-cat/cat-2026-analysis), [InsideIIM](https://insideiim.com/cat-2026-exam-analysis),
[IMS Slot 3](https://www.imsindia.com/cat-2026-slot-3-analysis/), [Cracku](https://cracku.in/cat-exam-pattern-changes-2026/).

### 3. The response sheet's format (TCS iON, digialm)

- **Link:** `https://cdn.digialm.com//per/g01/pub/<n>/touchstone/AssessmentQPHTMLMode1//<code>/<code>S<x>D<y>/<id>/<candidate>_<…>E1.html`
  (newer years also use g06 and g28).
  - The student finds it after logging in.
  - After that it works as an unguessable link that anyone holding it can open; no source says whether it expires.
  - One tool (MBA Compass) says the server blocks direct fetches and asks for the page source instead.
- **Header:**
  - `Application No`, `Candidate Name`, `Test Center Name`, `Test Date`, `Test Time`, `Subject`;
  - "Answer Keys provided in this candidate response sheet are provisional."
- **Sections and groups:**
  - `Section : …` labels; question numbers restart in each section.
  - RC and DILR sets: `Comprehension:`, the passage, then `Sub Question No : n` and `Q.n`.
- **MCQ block:** `Question Type : MCQ`, `Question ID : <11 digits>`, `Option 1 ID … Option 4 ID` (11-digit IDs),
  `Status : Answered | Not Answered`, `Chosen Option : n`.
- **TITA block:** `Possible Answer: 3142  Given Answer : 3142`, `Question Type : SA`; unanswered shows `Given Answer : --`.
- **Where the key is:** the TITA answer is printed in the sheet. The right MCQ option is a green tick image in the HTML,
  so **a PDF loses it**. The tick's exact markup must be checked on a real sheet.
- **Question content:** verbal questions are text; Quant questions are images. The sheet carries the whole paper, which
  is the IIMs' copyright: never store or republish it.
- Source: a CAT 2023 Slot 3 sheet saved as PDF
  ([CollegeDekho](https://static.collegedekho.com/media/uploads/2024/07/10/cat-2023-slot-3-question-paper.pdf)); the
  link format as described by Rodha, 2IIM, IPM Careers, Optima, Apti4All and
  [Careers360, 2024](https://news.careers360.com/cat-2024-answer-key-candidates-share-how-check-response-sheet-iimcat-ac-in-score-percentile-twitter-latest-news/amp).

### 4. The score calculators (all read 3 Dec 2026, none tested with a real sheet)

| Site | Input | Login or lead capture | What it shows | Claimed use |
|---|---|---|---|---|
| [Cetking](https://cetking.com/cat/response-sheet-score-calculator) | Link; .html/.mhtml/PDF | Saved to a profile; privacy wording contradicts itself | Sections, raw and scaled score, percentile range, where marks were lost, % of users right per question, PDF card | "34,262" (unexplained) |
| [Cracku](https://cracku.in/cat-score-calculator) | Link (slot read from it) | Sign-in shown | Score, predicted percentile, overall and sectional rank | 51,338 CAT 2026 sheets |
| [iQuanta](https://www.iquanta.in/cat-score-calculator) | Link | Phone OTP | Score, sectional percentiles, % right per question, card with IIM logos, top-50 B-schools | "99% accurate" (no basis) |
| [TIME](https://time4education.com/catanalysis/score) | Link | Sign-in | Score; percentile "soon" | — |
| [Career Launcher](https://www.careerlauncher.com/cat/score-calculator.html) | Manual or .html | Sign-up, admit-card upload | Percentiles, call predictor | 21,503 responses |
| [2IIM](https://online.2iim.com/CAT-score-calculator/) | Link or .html | None (optional) | Score, per-question review, marks lost to negatives, percentile range, "ahead of X% in your slot", card; more after an "unlock" | — |
| [CATKing](https://profile.catking.in/score-calculator/cat) | Link | Optional | Score, slot percentile, top-5000 list | 16,052 CAT 2026 sheets |
| [Careers360](https://www.careers360.com/mba/cat-percentile-predictor) | Manual scores | Phone required | Percentile report | "1L+" |
| [Apti4All](https://www.apti4all.com/cat-mba/cat-score-calculator) | Link | None | Score, ranks among users; re-scores when the key changes | 350 |
| [Rodha](https://predictor.rodha.co.in/) | Link | Name, email, WhatsApp OTP | Score, percentile from crowd sheets every 10 minutes, card | — |
| [Optima](https://www.optimalearn.com/cat-score-calculator) | Link | Phone OTP, account | Score, leaderboard; percentile "within 24 h" after profile | 2,846 |
| [CATin](https://catin.in/cat-score-calculator/) | Link or file | None | Score, percentile range; file read in the browser, no normalisation claimed | — |
| [IPM Careers](https://register.ipmcareer.com/cat-score-calculator) | Link or .html | None | Score, MCQ vs TITA, rank; no percentile | — |
| [MBA Compass](https://mbacompass.in/tools/cat-score-calculator) | Link, page source, file or manual | Optional | Score, percentile (its own tables conflict) | — |
| [EduShastra](https://www.edushastra.com/cat-score-calculator-2026/) | File, link or manual | Google login | Score, percentiles | — |
| [Arun Sharma Academy](https://www.arunsharmaacademy.com/cat-score-calculator) | Link or file | Admit-card upload | Score, percentile from the CAT 2025 table | — |
| [Azucation](https://azucation.org.in/cat-2026-score-calculator/) | Link, PDF or manual | Registration | Score, slot analysis, leaderboard; fills PDF keys from other users' links | — |
| [Tarkashastra](https://www.tarkashastra.co.in/free-cat-score-calculator/) | .html or marks | OTP forms | Raw, scaled, percentile with "−8 to +12" slot adjustments | — |
| [InsideIIM](https://insideiim.com/cat-score-percentile-predictor) | Raw marks | ? | Scaled score, percentile, call predictor | — |

IMS, MBAUniverse and Calcademic were also found but showed little.

**Patterns:**
- Every calculator is free and comes from a coaching firm, and every one leads to courses, counselling calls, WhatsApp
  groups or CAT 2027 batches.
- Most fetch the whole sheet (name and application number included) on their servers.
- Percentile methods are opaque or reuse CAT 2025 tables. Several pages are stale ("©2025", "CAT 2025 answer keys").
- **What nobody offers:**
  - no login together with a real learning loop;
  - a re-solve of the student's own questions;
  - a retake plan;
  - a careful objection helper;
  - honest ranges.

### 5. After the results: admissions (each figure as reported)

| School | Minimums (General) and weights | Status | Source |
|---|---|---|---|
| IIM Ahmedabad | 95 overall, 85 each section; shortlist 65% CAT + 35% application; shortlists in the second week of January | Reported summary of the official PDF (11 Sep 2026) | [PDF](https://www.iima.ac.in/sites/default/files/2026-09/AdmissionProcedure_PGP_1109_2026.pdf); [Percentyl](https://percentyl.in/notices/iim-ahmedabad-releases-pgp-2027-29-admission-policy-cat-95-percentile-cut-off-65) |
| IIM Bangalore | 85 overall; CAT 55% before the interview; final: interview 40%, CAT 25% | Official PDF / Reported figures | [PDF](https://www.iimb.ac.in/sites/default/files/inline-files/pgp-admissions-process-2027.pdf) |
| IIM Calcutta | 85 overall; 80 VARC, 80 DILR, 75 QA; no negative raw score in any section | Reported | [Careers360](https://news.careers360.com/iim-calcutta-mba-admission-2027-pi-cat-score-weightage-selection-criteria-reservation-nirf) |
| IIM Indore | 90 overall, 80 each section; final: interview 45, VARC 20, DILR 10, QA 10, Class 10 5, Class 12 5, diversity 5 | Reported (28 Nov 2026) | [Careers360](https://news.careers360.com/cat-iim-indore-mba-admission-policy-2027-29-out-three-stage-selection-cutoffs-percentiles-interview-pgp-management) |
| IIM Lucknow, Kozhikode | Not found | — | — |

Timeline (Expected), from [Careers360, 23 Nov](https://www.careers360.com/mba/articles/iim-admission-dates-2027):
- IIMA shortlist about 8 Jan, IIMC about 7 Jan, other IIMs in the second week of January.
- WAT/PI in February–March; offers in April–May.
- CAP registration about 14–23 January.

### 6. Other exams this season

| Exam | Dates | Status | Source |
|---|---|---|---|
| XAT 2027 | Registration closes 6 Dec; admit card 20 Dec; exam 3 Jan, 2–5 PM; unanswered questions allowed without penalty raised from 8 to 12 (the site's own pattern section still says 8) | Official | [xatonline.in](https://xatonline.in) |
| SNAP 2026 | Tests 13, 19, 26 Dec; admit cards 7, 11, 18 Dec; result 12 Jan | Official | [snaptest.org](https://www.snaptest.org) |
| NMAT 2026 | Window to 20 Dec; retake booking to 17 Dec; up to 2 retakes | Reported | [Optima](https://www.optimalearn.com/blogs/explore/nmat-2026-test-window-closes-20-dec-and-retake-registration-runs-to-17-dec) |
| IIFT 2027 | Admits through CAT 2026; apply by 8 Dec | Official | [iift.ac.in](https://www.iift.ac.in/) |
| CMAT 2027 | Registration to 20 Dec; exam 11 Feb; result 25 Feb | Reported, citing the bulletin | [Collegedunia](https://collegedunia.com/exams/cmat) |
| MAT December | Paper test 20 Dec (register by 14 Dec); computer test 27 Dec (register by 21 Dec) | Official | [mat.aima.in](https://mat.aima.in) |
| MICAT-II | Registration 3 Dec to about 30 Jan; exam 12 Feb | Official (snippet) | [mica.ac.in](https://www.mica.ac.in/admissions/) |

### 7. CAT 2027

- Nothing is announced.
- 28 Nov 2027 and IIM Ahmedabad as convenor are guesses (Expected), from the rotation L 2023 → C 2024 → K 2025 → I 2026.
- The notification usually comes in late July.

### 8. Worth linking or writing about

- InsideIIM's and Apti4All's slot analyses.
- Careers360 on the response sheet and score calculation:
  [link](https://www.careers360.com/mba/articles/cat-response-sheet-2026-release-date-download-link-steps-and-score-calculation).
- **Gaps for 99ile to fill:** no InsideIIM, Careers360 or Shiksha piece on starting CAT 2027 after a first attempt was
  found in the last week. That leaves room for:
  - "How to read your response sheet";
  - "What CAT 2026 changed";
  - a repeater plan.

## What changes

- **Build:** the response-sheet tool (D121 to D125), with the twist: after the score, the marks within reach, a re-solve
  and a CAT 2027 plan, with no login and the student's name never sent.
- **Content:** `src/data/updates.ts` gets the dates above. Remove "2.44 lakh appeared". `cat26-pattern` stays
  "reported" until the response sheets confirm the cloze and the TITA counts.
- **Still to check:**
  - the objection fee, when the window opens on 8 Dec;
  - the result date;
  - an XAT extension past 6 Dec;
  - NMAT dates on GMAC's site;
  - the tick markup and option order on two real sheets from one slot.
