/**
 * Synthetic response sheets for tests (D124): a made-up candidate, made-up IDs and placeholder text, laid out like a
 * TCS iON digialm sheet (header table, section labels, one `question-pnl` per question with `questionRowTbl` and
 * `menu-tbl`, `rightAns`/`wrngAns` cells with tick and cross images). A real candidate's sheet is never committed.
 * Test-only: nothing in the app imports this file.
 */

export const FAKE = {
  name: "Test Candidate",
  app: "CAT26000000000",
  centre: "Placeholder Test Centre",
  date: "29/11/2026",
  time: "8:30 AM - 10:30 AM",
  url: "https://cdn.digialm.com//per/g01/pub/585/touchstone/AssessmentQPHTMLMode1//585O26001/585O26001S1D1/17000000000000000/CAT26000000000_585O26001S1D1E1.html",
};

export type FixSection = "VARC" | "DILR" | "QA";

export interface FixQ {
  section: FixSection;
  kind: "mcq" | "tita";
  /** Questions with the same label form one RC passage or DILR set. */
  passage?: string;
  /** MCQ: the right option (1 to 4). */
  key?: number;
  /** MCQ: the chosen option, or null for skipped. */
  chosen?: number | null;
  /** TITA: the typed answer, or null for blank. */
  given?: string | null;
  /** TITA: "Possible Answer" as printed. */
  possible?: string;
  answerType?: string;
  status?: string;
  /** The question and its options as images (Quant). */
  image?: boolean;
  /** Leave the tick off this question. */
  noTick?: boolean;
}

export const qid = (n: number): string => String(63908400000 + n);
export const optionId = (n: number, i: number): string => `${qid(n)}${i}`;

/**
 * 68 questions in the 2026 pattern. VARC: four passages of four, five VA MCQs, three TITA. DILR: sets of 4, 4, 4, 5
 * and 5, the last question of each a TITA. Quant: 14 MCQs and 8 TITA, as images. Answers follow the position n:
 * every 5th skipped, every 7th (not 5th) wrong, the rest right. Q3 is "Answered and Marked For Review", Q4 "Marked
 * For Review" with no answer.
 */
export function defaultQuestions(): FixQ[] {
  const qs: FixQ[] = [];
  for (let p = 0; p < 4; p++) for (let i = 0; i < 4; i++) qs.push({ section: "VARC", kind: "mcq", passage: `RC${p + 1}` });
  for (let i = 0; i < 5; i++) qs.push({ section: "VARC", kind: "mcq" });
  for (let i = 0; i < 3; i++) qs.push({ section: "VARC", kind: "tita" });
  [4, 4, 4, 5, 5].forEach((size, s) => {
    for (let i = 0; i < size; i++) qs.push({ section: "DILR", kind: i === size - 1 ? "tita" : "mcq", passage: `SET${s + 1}` });
  });
  for (let i = 0; i < 22; i++) qs.push({ section: "QA", kind: i < 14 ? "mcq" : "tita", image: true });
  return qs.map((q, i) => {
    const n = i + 1;
    const skip = n % 5 === 0, wrong = !skip && n % 7 === 0;
    if (q.kind === "mcq") {
      const key = ((n - 1) % 4) + 1;
      return { ...q, key, chosen: skip ? null : wrong ? (key % 4) + 1 : key, status: n === 3 ? "Answered and Marked For Review" : n === 4 ? "Marked For Review" : undefined };
    }
    const possible = String(100 + n);
    return { ...q, possible, given: skip ? null : wrong ? "999" : possible };
  }).map((q, i) => (i === 3 ? { ...q, chosen: null } : q));
}

/** The expected outcome of a fixture question, computed from its spec. */
export function expected(q: FixQ): "right" | "wrong" | "skipped" {
  if (q.kind === "mcq") return q.chosen == null ? "skipped" : q.chosen === q.key ? "right" : "wrong";
  return q.given == null ? "skipped" : q.given.replace(/\s/g, "") === (q.possible ?? "").replace(/\s/g, "") ? "right" : "wrong";
}

const SECTION_LABEL: Record<FixSection, string> = {
  VARC: "Verbal Ability and Reading Comprehension",
  DILR: "Data Interpretation and Logical Reasoning",
  QA: "Quantitative Ability",
};

const statusOf = (q: FixQ): string =>
  q.status ?? ((q.kind === "mcq" ? q.chosen != null : q.given != null) ? "Answered" : "Not Answered");

export interface HtmlOptions {
  /** How the right option is marked: a rightAns cell with a tick (default), a tick image only, or not at all. */
  tick?: "class" | "img" | "none";
  /** Section labels printed (default true). */
  sections?: boolean;
  /** Repeat the passage on every question of a group (default true), or print it only on the first. */
  repeatPassage?: boolean;
}

export function sheetHtml(qs: FixQ[], o: HtmlOptions = {}): string {
  const tick = o.tick ?? "class";
  const out: string[] = [
    `<!DOCTYPE html><html><head><title>${FAKE.app} Response Sheet</title><meta charset="utf-8">`,
    `<style>.rightAns{color:green}</style></head><body>`,
    `<script>var applicantId='${FAKE.app}'; document.title='${FAKE.name}';</script>`,
    `<div class="main-info-pnl"><strong>Common Admission Test 2026</strong><table>`,
    `<tr><td>Application No</td><td>${FAKE.app}</td></tr>`,
    `<tr><td>Candidate Name</td><td>${FAKE.name}</td></tr>`,
    `<tr><td>Test Center Name</td><td>${FAKE.centre}</td></tr>`,
    `<tr><td>Test Date</td><td>${FAKE.date}</td></tr>`,
    `<tr><td>Test Time</td><td>${FAKE.time}</td></tr>`,
    `<tr><td>Subject</td><td>CAT 2026</td></tr></table></div>`,
    `<div class="grp-cntnr">`,
  ];
  let section: FixSection | null = null;
  let shown = 0;
  let lastPassage: string | undefined;
  let sub = 0;
  qs.forEach((q, i) => {
    const n = i + 1;
    if (q.section !== section) {
      if (section) out.push(`</div>`);
      section = q.section;
      shown = 0;
      out.push(`<div class="section-cntnr">`);
      if (o.sections ?? true) out.push(`<div class="section-lbl"><span class="bold">Section : </span><span class="bold">${SECTION_LABEL[q.section]}</span></div>`);
    }
    shown++;
    sub = q.passage && q.passage === lastPassage ? sub + 1 : 1;
    const first = q.passage !== lastPassage;
    lastPassage = q.passage;
    const row: string[] = [];
    if (q.passage) {
      if (first || (o.repeatPassage ?? true)) row.push(`<tr><td colspan="2"><b>Comprehension:</b><br/>Placeholder passage for ${q.passage}. It has two sentences &amp; some entities&nbsp;like &lsquo;this&rsquo;.</td></tr>`);
      row.push(`<tr><td colspan="2">Sub Question No : ${sub}</td></tr>`);
    }
    row.push(`<tr><td class="bold" valign="top">Q.${shown}</td><td>${q.image ? `<img name="Q" src="QA_${qid(n)}_Q.png" />` : `Placeholder question ${n}?`}</td></tr>`);
    if (q.kind === "mcq") {
      for (let k = 1; k <= 4; k++) {
        const right = k === q.key && !q.noTick;
        const body = `${k}. ${q.image ? `<img src="QA_${qid(n)}_O${k}.png" />` : `Option ${k} for question ${n}`}`;
        const lead = k === 1 ? `<td class="bold">Ans</td>` : `<td></td>`;
        if (tick === "class") row.push(`<tr>${lead}<td class="${right ? "rightAns" : "wrngAns"}"><img src="../../../images/${right ? "tick" : "cross"}.png" />${body}</td></tr>`);
        else if (tick === "img") row.push(`<tr>${lead}<td>${right ? `<img src="tick.png" />` : ""}${body}</td></tr>`);
        else row.push(`<tr>${lead}<td>${body}</td></tr>`);
      }
    } else {
      row.push(`<tr><td>Given Answer :</td><td class="bold">${q.given ?? "--"}</td></tr>`);
      if (q.answerType) row.push(`<tr><td>Answer Type :</td><td>${q.answerType}</td></tr>`);
      row.push(`<tr><td class="bold">Possible Answer:</td><td class="${tick === "class" ? "rightAns" : ""}">${q.possible ?? "NA"}</td></tr>`);
    }
    const menu: string[] = [`<tr><td>Question Type :</td><td class="bold">${q.kind === "mcq" ? "MCQ" : "SA"}</td></tr>`, `<tr><td>Question ID :</td><td class="bold">${qid(n)}</td></tr>`];
    if (q.kind === "mcq") for (let k = 1; k <= 4; k++) menu.push(`<tr><td>Option ${k} ID :</td><td class="bold">${optionId(n, k)}</td></tr>`);
    menu.push(`<tr><td>Status :</td><td class="bold">${statusOf(q)}</td></tr>`);
    if (q.kind === "mcq") menu.push(`<tr><td>Chosen Option :</td><td class="bold">${q.chosen ?? "--"}</td></tr>`);
    out.push(`<div class="question-pnl"><table class="questionPnlTbl"><tbody><tr><td class="rw"><table class="questionRowTbl">${row.join("")}</table></td>`
      + `<td valign="top"><table class="menu-tbl">${menu.join("")}</table></td></tr></tbody></table></div>`);
  });
  out.push(`</div></div></body></html>`);
  return out.join("\n");
}

/**
 * The same sheet as a PDF's text: one line per printed line, labels and values together, no ticks. The browser's
 * print footer (the page's address and a page number) falls inside question 2's text, as a page break would put it.
 */
export function sheetPdfText(qs: FixQ[]): string {
  const out: string[] = [
    "Common Admission Test 2026", `Application No ${FAKE.app}`, `Candidate Name ${FAKE.name}`, `Test Center Name ${FAKE.centre}`,
    `Test Date ${FAKE.date}`, `Test Time ${FAKE.time}`, "Subject CAT 2026",
  ];
  let section: FixSection | null = null;
  let shown = 0;
  let lastPassage: string | undefined;
  let sub = 0;
  qs.forEach((q, i) => {
    const n = i + 1;
    if (q.section !== section) { section = q.section; shown = 0; out.push(`Section : ${SECTION_LABEL[q.section]}`); }
    shown++;
    sub = q.passage && q.passage === lastPassage ? sub + 1 : 1;
    if (q.passage && q.passage !== lastPassage) out.push("Comprehension:", `Placeholder passage for ${q.passage}.`);
    lastPassage = q.passage;
    if (q.passage) out.push(`Sub Question No : ${sub}`);
    out.push(`Q.${shown} ${q.image ? "" : `Placeholder question ${n}?`}`.trim());
    if (n === 2) out.push(`${FAKE.url} 1/30`, `${FAKE.date}, 15:04`);
    if (q.kind === "mcq") {
      out.push(`Ans 1. ${q.image ? "" : `Option 1 for question ${n}`}`.trim());
      for (let k = 2; k <= 4; k++) out.push(`${k}. ${q.image ? "" : `Option ${k} for question ${n}`}`.trim());
      out.push("Question Type : MCQ", `Question ID : ${qid(n)}`);
      for (let k = 1; k <= 4; k++) out.push(`Option ${k} ID : ${optionId(n, k)}`);
      out.push(`Status : ${statusOf(q)}`, `Chosen Option : ${q.chosen ?? "--"}`);
    } else {
      out.push(`Possible Answer: ${q.possible ?? "NA"} Given Answer : ${q.given ?? "--"}`);
      out.push("Question Type : SA", `Question ID : ${qid(n)}`, `Status : ${statusOf(q)}`);
    }
  });
  return out.join("\n");
}

function quotedPrintable(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let line = "";
  const lines: string[] = [];
  for (const b of bytes) {
    const ch = b === 10 ? "\n" : (b >= 33 && b <= 126 && b !== 61) || b === 32 ? String.fromCharCode(b) : "=" + b.toString(16).toUpperCase().padStart(2, "0");
    if (ch === "\n") { lines.push(line); line = ""; continue; }
    if (line.length + ch.length > 75) { lines.push(line + "="); line = ""; }
    line += ch;
  }
  lines.push(line);
  return lines.join("\r\n");
}

/** The sheet saved as .mhtml (as Chrome saves it): the page in quoted-printable, one image in base64. */
export function sheetMhtml(html: string): string {
  const b = "----MultipartBoundary--TestBoundary0000----";
  return [
    "From: <Saved by Blink>",
    `Snapshot-Content-Location: ${FAKE.url}`,
    "Subject: Response Sheet",
    "MIME-Version: 1.0",
    `Content-Type: multipart/related;\r\n\ttype="text/html";\r\n\tboundary="${b}"`,
    "",
    "",
    `--${b}`,
    "Content-Type: text/html",
    "Content-ID: <frame-0@mhtml.blink>",
    "Content-Transfer-Encoding: quoted-printable",
    `Content-Location: ${FAKE.url}`,
    "",
    quotedPrintable(html),
    "",
    `--${b}`,
    "Content-Type: image/png",
    "Content-Transfer-Encoding: base64",
    "Content-Location: https://cdn.digialm.com/per/g01/pub/585/touchstone/images/tick.png",
    "",
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "",
    `--${b}--`,
    "",
  ].join("\r\n");
}
