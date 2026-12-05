/**
 * Scoring a parsed sheet (F112, F113, F116): pure functions, on the device. CAT marking: +3 for a right answer, −1
 * for a wrong MCQ, 0 for a wrong or blank TITA. A slot's key file, when there is one, wins over the sheet's own
 * marks (it may be the final key). A question with no key anywhere is "no-key": it scores nothing and the score says
 * it is incomplete, rather than guessing (A211).
 */
import { titaKeyMatches, type SlotKey } from "./keys";
import { SECTIONS, type SectionId, type Sheet, type SheetQ } from "./types";

export const RIGHT = 3;
export const WRONG_MCQ = -1;

export type Outcome = "right" | "wrong" | "skipped" | "no-key";

export interface QResult {
  n: number;
  qid: string;
  section: SectionId;
  kind: "mcq" | "tita";
  group: string | null;
  outcome: Outcome;
  marks: number;
}

export interface Tally {
  questions: number;
  attempted: number;
  right: number;
  wrong: number;
  skipped: number;
  /** Attempted, but no key was found to mark it. */
  noKey: number;
  marks: number;
}

export interface SectionScore extends Tally {
  section: SectionId;
  mcq: Tally;
  tita: Tally;
}

export interface Score {
  results: QResult[];
  sections: SectionScore[];
  total: Tally;
  /** False when any attempted question could not be marked. */
  complete: boolean;
}

const empty = (): Tally => ({ questions: 0, attempted: 0, right: 0, wrong: 0, skipped: 0, noKey: 0, marks: 0 });

function add(t: Tally, r: QResult) {
  t.questions++;
  t.marks += r.marks;
  if (r.outcome === "skipped") t.skipped++;
  else {
    t.attempted++;
    if (r.outcome === "right") t.right++;
    else if (r.outcome === "wrong") t.wrong++;
    else t.noKey++;
  }
}

function mark(q: SheetQ, key: SlotKey | null): Outcome {
  if (q.kind === "mcq") {
    if (q.chosen === null) return "skipped";
    const ids = key?.mcq[q.qid];
    if (ids) return q.chosenId ? (ids.includes(q.chosenId) ? "right" : "wrong") : "no-key";
    if (q.sheetKey) return q.sheetKey.includes(q.chosen) ? "right" : "wrong";
    return "no-key";
  }
  if (q.given === null) return "skipped";
  const k = key?.tita[q.qid] ?? q.titaKey;
  if (!k) return "no-key";
  return titaKeyMatches(q.given, k) ? "right" : "wrong";
}

function marksFor(kind: QResult["kind"], outcome: Outcome): number {
  if (outcome === "right") return RIGHT;
  if (outcome === "wrong" && kind === "mcq") return WRONG_MCQ;
  return 0;
}

export function scoreSheet(sheet: Sheet, key: SlotKey | null = null): Score {
  const results = sheet.questions.map((q): QResult => {
    const outcome = mark(q, key);
    return { n: q.n, qid: q.qid, section: q.section, kind: q.kind, group: q.group, outcome, marks: marksFor(q.kind, outcome) };
  });
  const sections = SECTIONS.map((section): SectionScore => ({ section, ...empty(), mcq: empty(), tita: empty() }));
  const total = empty();
  for (const r of results) {
    const s = sections.find((x) => x.section === r.section)!;
    add(s, r);
    add(r.kind === "mcq" ? s.mcq : s.tita, r);
    add(total, r);
  }
  return { results, sections, total, complete: total.noKey === 0 };
}

export interface GroupTally {
  group: string;
  section: SectionId;
  questions: number;
  attempted: number;
  right: number;
  marks: number;
}

export interface LeftOnTable {
  /** Wrong MCQs: each cost 4 marks against a right answer and 1 against leaving it. */
  wrongMcq: number;
  costVsRight: number;
  costVsSkip: number;
  /** TITA questions left blank: a guess cost nothing. */
  blankTita: number;
  wrongTita: number;
  /** Per RC passage and DILR set, in sheet order. */
  groups: GroupTally[];
}

/** Where the marks went (F112). */
export function leftOnTable(score: Score): LeftOnTable {
  const wrongMcq = score.results.filter((r) => r.kind === "mcq" && r.outcome === "wrong").length;
  const groups: GroupTally[] = [];
  for (const r of score.results) {
    if (!r.group) continue;
    let g = groups.find((x) => x.group === r.group);
    if (!g) groups.push((g = { group: r.group, section: r.section, questions: 0, attempted: 0, right: 0, marks: 0 }));
    g.questions++;
    g.marks += r.marks;
    if (r.outcome !== "skipped") g.attempted++;
    if (r.outcome === "right") g.right++;
  }
  return {
    wrongMcq,
    costVsRight: wrongMcq * (RIGHT - WRONG_MCQ),
    costVsSkip: wrongMcq * -WRONG_MCQ,
    blankTita: score.results.filter((r) => r.kind === "tita" && r.outcome === "skipped").length,
    wrongTita: score.results.filter((r) => r.kind === "tita" && r.outcome === "wrong").length,
    groups,
  };
}

/**
 * The marks within reach (F113): questions skipped or got wrong in the exam that the student then solved right,
 * untimed. A wrong MCQ solved is worth 4 (the 3 it would have earned and the 1 it lost); anything else, 3.
 */
export function withinReach(score: Score, solved: ReadonlySet<string>): { count: number; marks: number } {
  let count = 0, marks = 0;
  for (const r of score.results) {
    if (!solved.has(r.qid) || (r.outcome !== "wrong" && r.outcome !== "skipped")) continue;
    count++;
    marks += RIGHT - r.marks;
  }
  return { count, marks };
}

export interface ScoreChange {
  n: number;
  qid: string;
  section: SectionId;
  before: Outcome;
  after: Outcome;
  delta: number;
}

/** What a new key changes for a saved sheet (F116): the questions whose result moved, and the change in marks. */
export function rescoreDiff(sheet: Sheet, before: SlotKey | null, after: SlotKey | null): { changes: ScoreChange[]; delta: number } {
  const a = scoreSheet(sheet, before).results;
  const b = scoreSheet(sheet, after).results;
  const changes: ScoreChange[] = [];
  b.forEach((r, i) => {
    if (r.outcome !== a[i].outcome) changes.push({ n: r.n, qid: r.qid, section: r.section, before: a[i].outcome, after: r.outcome, delta: r.marks - a[i].marks });
  });
  return { changes, delta: changes.reduce((s, c) => s + c.delta, 0) };
}
