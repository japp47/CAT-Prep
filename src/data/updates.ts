/**
 * Important updates. Newest first. Edit this file to post a new update, and move CHECKED to the day you last checked
 * every entry against its official site (the page shows it).
 * status: "official" once the exam body has published it (and we have read it there); "reported" for what has happened
 * or been announced but we know only from news and coaching sites so far (iimcat.ac.in cannot be read by a script);
 * "expected" for estimates from past years' pattern. Always link the official page, or the best source until there is one.
 */

/** The day every entry was last checked against its official site. */
export const CHECKED = "2026-12-03";
import { benchmark } from "./percentiles";

const B99 = benchmark(99);

export interface Update {
  id: string;
  date: string;
  exam: "CAT" | "XAT" | "SNAP" | "NMAT" | "Other";
  status: "official" | "reported" | "expected" | "tip";
  title: string;
  body: string;
  link?: [string, string];
  /** The dates the entry is about, [ISO date, what happens], shown on the page's "Coming up" strip until they pass. */
  dates?: [string, string][];
}

export const UPDATES: Update[] = [
  {
    id: "extension-live", date: "2026-11-19", exam: "Other", status: "tip",
    title: "The 99ile Chrome extension is live",
    body: "Select a passage in any essay or editorial and click “Add to RC set”: 99ile opens beside the article with four CAT-style questions, and in review the line that decides each answer is highlighted on the page. Free, in Chrome, Edge and Brave on a computer.",
    link: ["Add to Chrome", "https://99ile.in/chrome"],
  },
  {
    id: "cat27-start", date: "2026-12-02", exam: "CAT", status: "tip",
    title: "Starting for CAT 2027 this month? The first three months are for basics",
    body: "Most toppers and coaches agree on the order: a daily reading habit and VA basics, Quant from school arithmetic and algebra, and DILR set types one at a time, with full mocks from about June. Answer four questions and 99ile sets your minutes per section and your first step.",
    link: ["Make my plan", "/setup"],
  },
  {
    id: "cat26-key", date: "2026-12-03", exam: "CAT", status: "reported",
    title: "CAT 2026 response sheets and provisional key are out; objections 8 to 10 December",
    body: "The response sheets and the provisional answer key came out on 3 December on iimcat.ac.in (log in, then Response Sheet). News sites, citing IIM Indore's notice, report the objection window as 8 December, 12 noon, to 10 December, 11:55 pm, per question and with a fee, refunded if the objection is upheld. The fee is reported as ₹1,200 by some sites and ₹1,500 by others, so check it on the portal. The final key usually follows in the third week of December. Object only where you can show the key is wrong, not where the question was hard.",
    link: ["iimcat.ac.in", "https://iimcat.ac.in"],
    dates: [["2026-12-08", "CAT objections open"], ["2026-12-10", "CAT objections close"]],
  },
  {
    id: "cat26-after", date: "2026-12-03", exam: "CAT", status: "expected",
    title: "After the CAT 2026 results: shortlists in January, interviews in February and March",
    body: "From past years: IIM Ahmedabad and IIM Calcutta send shortlists in about the second week of January, the other IIMs soon after; registration for the newer IIMs' common process (CAP) opens in mid-January; written ability tests and interviews run through February and March, and offers come in April and May. Each IIM publishes its own minimum percentiles; a minimum lets you be considered, it is not a call.",
    link: ["Careers360: IIM admission dates", "https://www.careers360.com/mba/articles/iim-admission-dates-2027"],
  },
  {
    id: "iift27", date: "2026-12-03", exam: "Other", status: "official",
    title: "IIFT now admits through CAT: apply by 8 December",
    body: "IIFT's MBA (International Business) takes CAT 2026 scores; it no longer holds its own exam. The application closes on 8 December 2026, before the CAT results, so apply now if you want it in your list.",
    link: ["iift.ac.in", "https://www.iift.ac.in/"],
    dates: [["2026-12-08", "IIFT applications close"]],
  },
  {
    id: "dec-exams", date: "2026-12-03", exam: "Other", status: "reported",
    title: "Still open this season: MAT in December, CMAT and MICAT in February",
    body: "MAT has a paper test on 20 December (register by 14 December) and a computer test on 27 December (register by 21 December), per AIMA's site. CMAT 2027 registration is reported to close on 20 December, with the exam on 11 February. MICAT-II registration is open, with the test on 12 February, per MICA's site.",
    link: ["mat.aima.in", "https://mat.aima.in"],
    dates: [["2026-12-14", "MAT paper test registration closes"], ["2026-12-20", "MAT paper test"], ["2026-12-20", "CMAT registration closes"], ["2026-12-27", "MAT computer test"], ["2027-02-11", "CMAT 2027"], ["2027-02-12", "MICAT-II"]],
  },
  {
    id: "cat26-pattern", date: "2026-12-02", exam: "CAT", status: "reported",
    title: "CAT 2026 was held on 29 November: what changed, for CAT 2027",
    body: "Three slots of 68 questions (VARC 24, DILR 22, QA 22, 40 minutes each), the same structure as CAT 2025. The analyses report three things worth knowing for next year: in Verbal Ability, odd sentence out gave way to a three-question vocabulary cloze (fill in the blanks); DILR had five sets a slot, and choosing which to attempt decided the section; and about three in five Quant questions were arithmetic or algebra. Analysts rated the same DILR sets from easy to difficult, so judge sets by your own time, not labels. We will confirm the question types from the official response sheets and change the drills to match.",
    link: ["InsideIIM slot analysis", "https://insideiim.com/cat-2026-exam-analysis"],
  },
  {
    id: "cat26-results", date: "2026-12-02", exam: "CAT", status: "reported",
    title: "CAT 2026 results due by the first week of January 2027",
    body: "The information bulletin, as quoted by news sites, says results come by the first week of January (CAT 2024's came on 19 December and CAT 2025's on 24 December), after the final answer key, and scorecards stay valid until 31 December 2027. About 2.84 lakh registered, as reported, down from 2.95 lakh for CAT 2025. Taking CAT again in 2027? Start from your own response sheet: the questions you could solve untimed are the marks to win back.",
    link: ["iimcat.ac.in", "https://iimcat.ac.in"],
  },
  {
    id: "cat26-papers", date: "2026-12-02", exam: "CAT", status: "reported",
    title: "CAT 2026 papers: memory-based now, exact papers after the response sheets",
    body: "Memory-based papers for the three slots appeared on coaching sites within two days of the exam. Exact papers follow once the response sheets are out, usually within a few days. Keep them for the mock phase: a real paper is worth more in June than in December.",
    link: ["Cracku CAT 2026 papers", "https://cracku.in/cat-2026-question-paper/"],
  },
  {
    id: "cat27-date", date: "2026-10-17", exam: "CAT", status: "expected",
    title: "CAT 2027 expected on Sunday 28 November 2027",
    body: "This is Cracku's estimate from the usual last-Sunday-of-November pattern; the IIMs take turns to run it, and Cracku expects IIM Ahmedabad next. The planner counts down to it and will move to the official date once the conducting IIM announces it, usually at the end of July.",
    link: ["iimcat.ac.in", "https://iimcat.ac.in"],
  },
  {
    id: "cat27-reg", date: "2026-10-17", exam: "CAT", status: "expected",
    title: "CAT 2027 registration likely from early August 2027",
    body: "Registration has opened in the first week of August and closed in mid-September in recent years. Keep a scanned photo, signature and category certificates ready, and register early so you get a test city you want.",
  },
  {
    id: "xat27", date: "2026-11-04", exam: "XAT", status: "official",
    title: "XAT 2027 is on Sunday 3 January 2027; register by 6 December",
    body: "XLRI's site gives the exam as 3 January 2027, 2 pm to 5 pm, with registration closing on 6 December 2026 and the admit card due on 20 December (tentative). Its verbal and decision-making sections are excellent hard practice even if you only target CAT.",
    link: ["xatonline.in", "https://xatonline.in"],
    dates: [["2026-12-06", "XAT registration closes"], ["2026-12-20", "XAT admit card"], ["2027-01-03", "XAT 2027"]],
  },
  {
    id: "snap26", date: "2026-11-04", exam: "SNAP", status: "official",
    title: "SNAP 2026: tests on 13, 19 and 26 December; results on 12 January",
    body: "Symbiosis allows up to three attempts of 60 minutes and counts the best score; admit cards come about a week before each test, and results on 12 January 2027. Speed matters more than depth, so practise short timed sets in the weeks after CAT.",
    link: ["snaptest.org", "https://www.snaptest.org/snap-important-dates"],
    dates: [["2026-11-25", "SNAP registration closes"], ["2026-12-13", "SNAP test 1"], ["2026-12-19", "SNAP test 2"], ["2026-12-26", "SNAP test 3"], ["2027-01-12", "SNAP results"]],
  },
  {
    id: "nmat26", date: "2026-11-04", exam: "NMAT", status: "expected",
    title: "NMAT 2026 tests run until about 20 December; registration has closed",
    body: "Coaching sites report the window as 2 November to 20 December 2026, with first registration extended to 31 October and retakes bookable until 17 December. NMAT by GMAC has no negative marking; confirm your slot and retake dates on mba.com.",
    link: ["mba.com/nmat", "https://www.mba.com/exams/nmat"],
    dates: [["2026-12-17", "NMAT retake booking closes"], ["2026-12-20", "NMAT window ends"]],
  },
  {
    id: "varc-bench", date: "2026-10-18", exam: "CAT", status: "tip",
    title: `VARC benchmark: about ${B99.safe} scaled for 99 percentile in CAT 2025`,
    body: `The 99 percentile took a scaled ${B99.values} in CAT ${B99.years}, averaging the tables ${B99.sources} built from the results. That is roughly 15 to 17 correct with no more than 3 wrong. Progress shows the target for your own percentile, and the estimator turns a score into a percentile.`,
  },
];
