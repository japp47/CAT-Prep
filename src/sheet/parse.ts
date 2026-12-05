/**
 * Reads a CAT response sheet (TCS iON's digialm page) into questions, answers and the key printed on it (F112).
 *
 * The same reader serves HTML, MHTML and a PDF's text: it walks lines and reads the sheet's own labels
 * (`Question Type :`, `Question ID :`, `Option n ID :`, `Status :`, `Chosen Option :`, `Given Answer :`,
 * `Possible Answer:`, `Sub Question No :`, `Comprehension:`, `Q.n`, `Section :`). A label's value is on the same line
 * or the next one, so a table (label cell, value cell) and a PDF line read alike.
 *
 * Never read: the header table (Application No, Candidate Name, Test Center Name, Test Date, Test Time). Questions
 * start at the first `Q.n`, `Comprehension` or `Sub Question No`, so header lines are never inside one (D124).
 */
import { isMhtml, readMhtml } from "./mhtml";
import { parseTitaKey } from "./keys";
import { textTokens, tokenize, type Mark, type Tok } from "./tokens";
import { CAT_PATTERN, CAT_QUESTIONS, SECTIONS, type Part, type SectionId, type Sheet, type SheetQ, type SheetWarning } from "./types";

/** "Verbal Ability and Reading Comprehension" → varc. */
export function sectionOf(label: string): SectionId | null {
  const s = label.toLowerCase();
  if (/verbal|varc|reading/.test(s)) return "varc";
  if (/dilr|data|logical/.test(s)) return "dilr";
  if (/quant|\bqa\b|mathemat/.test(s)) return "qa";
  return null;
}

const LABEL_WORDS = "Question\\s*Type|Question\\s*ID|Option\\s*\\d\\s*ID|Status|Chosen\\s*Option|Given\\s*Answer|Possible\\s*Answers?|Answer\\s*Type|Sub\\s*Question\\s*No\\.?";

/** A line holding two labels ("Possible Answer: 3142 Given Answer : 3142") becomes two lines. */
function splitLabels(s: string): string[] {
  return s.replace(new RegExp(`\\s+(?=(?:${LABEL_WORDS})\\s*:)`, "gi"), "\n").split("\n");
}

type Field = "type" | "qid" | "opt" | "status" | "chosen" | "given" | "possible" | "answerType" | "sub" | "section";
const FIELDS: [Field, RegExp][] = [
  ["type", /^Question\s*Type\s*:\s*(.*)$/i],
  ["qid", /^Question\s*ID\s*:\s*(.*)$/i],
  ["opt", /^Option\s*(\d)\s*ID\s*:\s*(.*)$/i],
  ["status", /^Status\s*:\s*(.*)$/i],
  ["chosen", /^Chosen\s*Option\s*:\s*(.*)$/i],
  ["given", /^Given\s*Answer\s*:\s*(.*)$/i],
  ["possible", /^Possible\s*Answers?\s*:\s*(.*)$/i],
  ["answerType", /^Answer\s*Type\s*:\s*(.*)$/i],
  ["sub", /^Sub\s*Question\s*No\.?\s*:\s*(.*)$/i],
  ["section", /^Section\s*:\s*(.*)$/i],
];
const QNUM = /^Q\.\s*(\d+)\s*(.*)$/;
const COMPREHENSION = /^Comprehension\s*:?\s*(.*)$/i;
const ANS = /^Ans\b\.?\s*(.*)$/;
const OPTION = /^([1-9])\s*\.\s*(.*)$/;

function field(s: string): { f: Field; value: string; opt?: number } | null {
  for (const [f, re] of FIELDS) {
    const m = re.exec(s);
    if (m) return f === "opt" ? { f, value: m[2].trim(), opt: Number(m[1]) } : { f, value: m[1].trim() };
  }
  return null;
}

/** Lines that are never question text: page addresses, page numbers and print stamps a PDF picks up. */
function noise(s: string): boolean {
  return /digialm|https?:\/\/|www\./i.test(s) || /^\d+\s*\/\s*\d+$/.test(s) || /^page\s+\d+/i.test(s) ||
    /^\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4},?\s+\d{1,2}:\d{2}/.test(s);
}

const blank = (v: string | undefined): boolean => !v || /^(-+|--|n\/?a|not answered)$/i.test(v.trim());

interface Draft {
  section: SectionId | null;
  shown: number | null;
  sub: number | null;
  qid: string;
  type: string;
  status: string;
  optionIds: string[];
  chosen?: string;
  given?: string;
  possible?: string;
  answerType?: string;
  ticks: Set<number>;
  phase: "none" | "passage" | "stem" | "options" | "menu";
  passage: Part;
  stem: Part;
  options: Part[];
  pendingTick: boolean;
}

const part = (): Part => ({ text: "", images: [] });
const addText = (p: Part, s: string) => { p.text = p.text ? p.text + "\n" + s : s; };

function newDraft(section: SectionId | null): Draft {
  return { section, shown: null, sub: null, qid: "", type: "", status: "", optionIds: [], ticks: new Set(), phase: "none",
    passage: part(), stem: part(), options: [], pendingTick: false };
}

function startOption(d: Draft, num: number, rest: string, mark: Mark) {
  d.phase = "options";
  const p = part();
  if (rest) addText(p, rest);
  d.options[num - 1] = p;
  if (mark === "right" || d.pendingTick) d.ticks.add(num);
  d.pendingTick = false;
}

function readTokens(toks: Tok[], source: Sheet["source"]): Sheet {
  const items: Tok[] = [];
  for (const t of toks) if (t.k === "text") for (const s of splitLabels(t.s)) items.push({ ...t, s: s.trim() });
  else items.push(t);

  const drafts: Draft[] = [];
  let section: SectionId | null = null;
  let d = null as Draft | null;
  const finish = () => { if (d?.qid) drafts.push(d); d = null; };
  const begin = (): Draft => {
    if (d?.qid) finish();
    d ??= newDraft(section);
    return d;
  };
  const isLabel = (s: string) => !!field(s) || QNUM.test(s) || COMPREHENSION.test(s);

  for (let i = 0; i < items.length; i++) {
    const t = items[i];
    if (t.k === "panel") { if (d?.qid) finish(); continue; }
    if (t.k === "img") {
      if (!d) continue;
      if (t.sign === "tick") { d.pendingTick = true; continue; }
      if (t.sign === "cross") continue;
      const target = d.phase === "passage" ? d.passage : d.phase === "stem" ? d.stem : d.phase === "options" ? d.options[d.options.length - 1] : null;
      target?.images.push(t.src);
      continue;
    }
    const s = t.s;
    if (!s) continue;
    const f = field(s);
    if (f) {
      let value = f.value;
      if (!value && i + 1 < items.length) {
        const next = items[i + 1];
        if (next.k === "text" && !isLabel(next.s)) { value = next.s; i++; }
      }
      if (f.f === "section") {
        // A section heading, or a "Section" row in a question's own table: a value naming the section the question is
        // already in changes nothing; a new one starts the next section.
        const sec = sectionOf(value);
        if (!sec) continue;
        if (d?.qid && !d.section) d.section = sec;
        else if (sec !== section) finish();
        section = sec;
        continue;
      }
      if (f.f === "sub") {
        const x = begin();
        x.sub = Number.parseInt(value, 10) || null;
        x.phase = "none";
        continue;
      }
      const x: Draft = d ?? begin();
      if (f.f === "qid") x.qid = value.replace(/[^\w-]/g, "");
      else if (f.f === "type") x.type = value;
      else if (f.f === "opt" && f.opt) x.optionIds[f.opt - 1] = value.replace(/[^\w-]/g, "");
      else if (f.f === "status") x.status = value;
      else if (f.f === "chosen") x.chosen = value;
      else if (f.f === "given") x.given = value;
      else if (f.f === "possible") x.possible = value;
      else if (f.f === "answerType") x.answerType = value;
      x.phase = "menu";
      continue;
    }
    const c = COMPREHENSION.exec(s);
    if (c) {
      const x = begin();
      x.phase = "passage";
      if (c[1] && !noise(c[1])) addText(x.passage, c[1]);
      continue;
    }
    const q = QNUM.exec(s);
    if (q) {
      const x = begin();
      x.shown = Number(q[1]);
      x.phase = "stem";
      if (q[2] && !noise(q[2])) addText(x.stem, q[2]);
      continue;
    }
    if (!d || d.phase === "menu" || d.phase === "none" || noise(s)) continue;
    const a = ANS.exec(s);
    if (a && (d.phase === "stem" || d.phase === "options")) {
      d.phase = "options";
      const o = OPTION.exec(a[1]);
      if (o) startOption(d, Number(o[1]), o[2], t.mark);
      continue;
    }
    const o = OPTION.exec(s);
    if (o && (t.mark !== null || d.phase === "options" || (d.phase === "stem" && o[1] === "1" && !!d.stem.text))) {
      startOption(d, Number(o[1]), o[2], t.mark);
      continue;
    }
    if (d.phase === "passage") addText(d.passage, s);
    else if (d.phase === "stem") addText(d.stem, s);
    else if (d.phase === "options" && d.options.length) addText(d.options[d.options.length - 1], s);
  }
  finish();
  return build(drafts, source);
}

function build(drafts: Draft[], source: Sheet["source"]): Sheet {
  const warnings: SheetWarning[] = [];
  if (!drafts.length) return { source, questions: [], warnings: [{ code: "not-a-sheet" }] };

  if (drafts.some((d) => !d.section)) {
    warnings.push({ code: "sections-by-order" });
    let n = 0;
    for (const d of drafts) {
      n++;
      d.section = n <= CAT_PATTERN.varc ? "varc" : n <= CAT_PATTERN.varc + CAT_PATTERN.dilr ? "dilr" : "qa";
    }
  }

  // Passages and sets: a question with a passage starts a group unless the passage is the one before (sheets may
  // repeat it on every sub-question); a question without one stays in the group when its sub-question number is 2+.
  let groups = 0;
  let cur: { fp: string; id: string | null; section: SectionId | null } = { fp: "", id: null, section: null };
  const questions: SheetQ[] = drafts.map((d, i): SheetQ => {
    const hasPassage = !!(d.passage.text || d.passage.images.length);
    if (cur.section !== d.section) cur = { fp: "", id: null, section: d.section };
    let group: string | null = null;
    if (hasPassage) {
      const fp = d.passage.text.replace(/\s+/g, " ").slice(0, 200) + "|" + d.passage.images.join(",");
      if (fp !== cur.fp || !cur.id) cur = { fp, id: `g${++groups}`, section: d.section };
      group = cur.id;
    } else if (d.sub && d.sub > 1 && cur.id) group = cur.id;
    else cur = { fp: "", id: null, section: d.section };

    const type = d.type.toLowerCase();
    const kind: SheetQ["kind"] = /mcq|multiple/.test(type) ? "mcq"
      : /\b(sa|tita|nat)\b|short|numeric/.test(type) ? "tita"
      : d.given !== undefined || d.possible !== undefined ? "tita"
      : d.optionIds.length || d.options.length ? "mcq" : "tita";
    const chosenNum = !blank(d.chosen) && /^\d+$/.test(d.chosen!.trim()) ? Number(d.chosen!.trim()) : null;
    const optionIds = Array.from(d.optionIds, (x) => x ?? "");
    return {
      n: i + 1,
      shown: d.shown,
      qid: d.qid,
      section: d.section!,
      group,
      kind,
      status: d.status,
      optionIds: kind === "mcq" ? optionIds : [],
      chosen: kind === "mcq" ? chosenNum : null,
      chosenId: kind === "mcq" && chosenNum ? optionIds[chosenNum - 1] || null : null,
      given: kind === "tita" && !blank(d.given) ? d.given!.trim() : null,
      sheetKey: kind === "mcq" && d.ticks.size ? [...d.ticks].sort((a, b) => a - b) : null,
      titaKey: kind === "tita" ? parseTitaKey(d.possible, d.answerType) : null,
      content: { passage: hasPassage ? d.passage : null, stem: d.stem, options: Array.from(d.options, (o) => o ?? part()) },
    };
  });

  if (questions.length !== CAT_QUESTIONS) warnings.push({ code: "count", found: questions.length, expected: CAT_QUESTIONS });
  const found = { varc: 0, dilr: 0, qa: 0 } as Record<SectionId, number>;
  for (const q of questions) found[q.section]++;
  if (SECTIONS.some((s) => found[s] !== CAT_PATTERN[s])) warnings.push({ code: "section-counts", found });
  const seen = new Set<string>(), dup = new Set<string>();
  for (const q of questions) (seen.has(q.qid) ? dup : seen).add(q.qid);
  if (dup.size) warnings.push({ code: "duplicate-id", qids: [...dup] });

  const mcqs = questions.filter((q) => q.kind === "mcq");
  const unmarked = mcqs.filter((q) => !q.sheetKey).map((q) => q.n);
  if (mcqs.length && source === "pdf") warnings.push({ code: "pdf-no-ticks" });
  else if (mcqs.length && unmarked.length === mcqs.length) warnings.push({ code: "no-ticks" });
  else if (unmarked.length) warnings.push({ code: "ticks-missing", n: unmarked });
  const titaNoKey = questions.filter((q) => q.kind === "tita" && !q.titaKey).map((q) => q.n);
  if (titaNoKey.length) warnings.push({ code: "tita-no-key", n: titaNoKey });

  return { source, questions, warnings };
}

export function parseHtml(html: string, source: Sheet["source"] = "html"): Sheet {
  return readTokens(tokenize(html), source);
}

/** A saved .mhtml page. The page's address (it holds the application number) is not kept (D124). */
export function parseMhtml(text: string): Sheet {
  const m = readMhtml(text);
  return m ? parseHtml(m.html, "mhtml") : { source: "mhtml", questions: [], warnings: [{ code: "not-a-sheet" }] };
}

/** A PDF's text, from `practice/pdfText.ts` in the browser. The ticks are lost, so MCQs need the slot's key file. */
export function parsePdfText(text: string): Sheet {
  return readTokens(textTokens(text), "pdf");
}

/** An uploaded or fetched page: MHTML or HTML, told apart by its first lines. */
export function parseSheetText(text: string): Sheet {
  return isMhtml(text) ? parseMhtml(text) : parseHtml(text);
}

/** Plain words for a warning, for the result page. */
export function warningText(w: SheetWarning): string {
  switch (w.code) {
    case "not-a-sheet": return "This doesn't look like a CAT response sheet. Use the response sheet page itself (its address ends in .html), saved as a web page, or its PDF.";
    case "count": return `We found ${w.found} questions, not ${w.expected}. The score covers the ones we found.`;
    case "sections-by-order": return "The section names could not be read, so questions were put in sections by order (VARC 1 to 24, DILR 25 to 46, Quant 47 to 68).";
    case "section-counts": return `The sections have ${w.found.varc}, ${w.found.dilr} and ${w.found.qa} questions, not 24, 22 and 22. Check the score against your sheet.`;
    case "duplicate-id": return "Some question IDs appear twice. The sheet may be saved incompletely; check the score against it.";
    case "no-ticks": return "We couldn't read the answer key on this sheet, so MCQs are not scored. Typed answers are.";
    case "ticks-missing": return `${w.n.length} MCQ${w.n.length === 1 ? " has" : "s have"} no answer mark on the sheet and ${w.n.length === 1 ? "is" : "are"} left out of the score.`;
    case "pdf-no-ticks": return "A PDF doesn't keep the answer ticks, so MCQs are scored only once the key for your slot is in. Upload the saved web page instead to score everything now.";
    case "tita-no-key": return `${w.n.length} typed-answer question${w.n.length === 1 ? " has" : "s have"} no answer printed on the sheet and ${w.n.length === 1 ? "is" : "are"} left out of the score.`;
  }
}
