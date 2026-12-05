import { describe, expect, it } from "vitest";
import { defaultQuestions, expected, optionId, qid, sheetHtml, sheetPdfText, type FixQ } from "./fixtures";
import { findSlot, parseTitaKey, slotKeyFromSheet, titaKeyMatches, type KeySet, type SlotKey } from "./keys";
import { parseHtml, parsePdfText } from "./parse";
import { leftOnTable, rescoreDiff, scoreSheet, withinReach } from "./score";

const qs = defaultQuestions();
const html = parseHtml(sheetHtml(qs));

/** The expected marks of a fixture list, worked out from the spec alone. */
function marksOf(list: FixQ[]): number {
  return list.reduce((s, q) => s + ({ right: 3, wrong: q.kind === "mcq" ? -1 : 0, skipped: 0 })[expected(q)], 0);
}

describe("scoreSheet", () => {
  const score = scoreSheet(html);

  it("scores +3, −1 for a wrong MCQ and 0 for a wrong TITA, by section", () => {
    expect(score.complete).toBe(true);
    expect(score.total.marks).toBe(marksOf(qs));
    expect(score.total.marks).toBe(132);
    for (const [i, s] of (["VARC", "DILR", "QA"] as const).entries()) {
      expect(score.sections[i].marks).toBe(marksOf(qs.filter((q) => q.section === s)));
    }
    expect(score.results.map((r) => r.outcome)).toEqual(qs.map(expected));
    const wrongTita = score.results.find((r) => r.kind === "tita" && r.outcome === "wrong")!;
    expect(wrongTita.marks).toBe(0);
  });

  it("adds up attempts, MCQ and TITA apart", () => {
    const t = score.total;
    expect(t.questions).toBe(68);
    expect(t.right + t.wrong + t.noKey).toBe(t.attempted);
    expect(t.attempted + t.skipped).toBe(68);
    for (const s of score.sections) {
      expect(s.mcq.questions + s.tita.questions).toBe(s.questions);
      expect(s.mcq.marks + s.tita.marks).toBe(s.marks);
    }
  });

  it("marks nothing it has no key for, and says the score is incomplete", () => {
    const s = scoreSheet(parseHtml(sheetHtml(qs, { tick: "none" })));
    expect(s.complete).toBe(false);
    const mcqs = s.results.filter((r) => r.kind === "mcq");
    expect(mcqs.every((r) => r.outcome === "skipped" || r.outcome === "no-key")).toBe(true);
    expect(mcqs.reduce((a, r) => a + r.marks, 0)).toBe(0);
    expect(s.total.marks).toBe(marksOf(qs.filter((q) => q.kind === "tita")));
  });

  it("scores a PDF's TITA only, then all of it once the slot's key is in", () => {
    const pdf = parsePdfText(sheetPdfText(qs));
    const alone = scoreSheet(pdf);
    expect(alone.complete).toBe(false);
    expect(alone.total.marks).toBe(marksOf(qs.filter((q) => q.kind === "tita")));
    const key: KeySet = { exam: "cat2026", version: "test", published: "2026-12-03", slots: [
      { slot: "other", mcq: { "1": ["11"] }, tita: {} },
      slotKeyFromSheet(html, "slot1"),
    ] };
    const slot = findSlot(pdf.questions.map((q) => q.qid), key);
    expect(slot?.slot).toBe("slot1");
    const full = scoreSheet(pdf, slot);
    expect(full.complete).toBe(true);
    expect(full.total.marks).toBe(score.total.marks);
  });

  it("does not take a slot that holds too few of the sheet's questions", () => {
    const key: KeySet = { exam: "cat2026", version: "t", published: "2026-12-03", slots: [{ slot: "a", mcq: { [qid(1)]: [optionId(1, 1)] }, tita: {} }] };
    expect(findSlot(html.questions.map((q) => q.qid), key)).toBeNull();
    expect(findSlot([], key)).toBeNull();
    expect(findSlot(["x"], null)).toBeNull();
  });

  it("lets the key file overrule the sheet's tick, by option ID", () => {
    const key: SlotKey = { slot: "s", mcq: { [qid(1)]: [optionId(1, 2)] }, tita: { [qid(22)]: { values: ["999"] } } };
    const s = scoreSheet(html, key);
    expect(s.results[0].outcome).toBe("wrong");
    expect(s.results[21].outcome).toBe("wrong");
  });
});

describe("leftOnTable and withinReach", () => {
  const score = scoreSheet(html);

  it("counts the cost of wrong MCQs and the free TITA guesses left", () => {
    const left = leftOnTable(score);
    const wrongMcq = qs.filter((q) => q.kind === "mcq" && expected(q) === "wrong").length;
    expect(left.wrongMcq).toBe(wrongMcq);
    expect(left.costVsRight).toBe(4 * wrongMcq);
    expect(left.costVsSkip).toBe(wrongMcq);
    expect(left.blankTita).toBe(qs.filter((q) => q.kind === "tita" && expected(q) === "skipped").length);
    expect(left.wrongTita).toBe(qs.filter((q) => q.kind === "tita" && expected(q) === "wrong").length);
    expect(left.groups.map((g) => g.questions)).toEqual([4, 4, 4, 4, 4, 4, 4, 5, 5]);
    const set1 = left.groups[4];
    expect(set1).toMatchObject({ section: "dilr", questions: 4 });
    expect(set1.attempted).toBe(qs.slice(24, 28).filter((q) => expected(q) !== "skipped").length);
  });

  it("gives 4 for a wrong MCQ solved, 3 for a skipped one, nothing for one already right", () => {
    const wrongMcq = score.results.find((r) => r.kind === "mcq" && r.outcome === "wrong")!;
    const skipped = score.results.find((r) => r.outcome === "skipped")!;
    const right = score.results.find((r) => r.outcome === "right")!;
    const wrongTita = score.results.find((r) => r.kind === "tita" && r.outcome === "wrong")!;
    expect(withinReach(score, new Set([wrongMcq.qid, skipped.qid, right.qid, wrongTita.qid]))).toEqual({ count: 3, marks: 10 });
    expect(withinReach(score, new Set())).toEqual({ count: 0, marks: 0 });
  });
});

describe("rescoreDiff", () => {
  it("shows the questions a new key moves, and the change in marks", () => {
    const before = slotKeyFromSheet(html, "s");
    const after: SlotKey = { ...before, mcq: { ...before.mcq, [qid(7)]: [html.questions[6].chosenId!] } };
    const diff = rescoreDiff(html, before, after);
    expect(diff.changes).toEqual([{ n: 7, qid: qid(7), section: "varc", before: "wrong", after: "right", delta: 4 }]);
    expect(diff.delta).toBe(4);
    expect(rescoreDiff(html, before, before)).toEqual({ changes: [], delta: 0 });
  });
});

describe("TITA keys", () => {
  it("reads printed answers", () => {
    expect(parseTitaKey("3142")).toEqual({ values: ["3142"] });
    expect(parseTitaKey("NA")).toBeNull();
    expect(parseTitaKey(" -- ")).toBeNull();
    expect(parseTitaKey(undefined)).toBeNull();
    expect(parseTitaKey("12 or 13")).toEqual({ values: ["12", "13"] });
    expect(parseTitaKey("12, 13")).toEqual({ values: ["12", "13"] });
    expect(parseTitaKey("10 to 12")).toEqual({ lo: 10, hi: 12 });
    expect(parseTitaKey("10-12", "Range")).toEqual({ lo: 10, hi: 12 });
    expect(parseTitaKey("-5")).toEqual({ values: ["-5"] });
  });

  it("matches typed answers", () => {
    expect(titaKeyMatches("12.50", { values: ["12.5"] })).toBe(true);
    expect(titaKeyMatches(" 3 142", { values: ["3142"] })).toBe(true);
    expect(titaKeyMatches("13", { values: ["12", "13"] })).toBe(true);
    expect(titaKeyMatches("12", { lo: 10, hi: 12 })).toBe(true);
    expect(titaKeyMatches("12.1", { lo: 10, hi: 12 })).toBe(false);
    expect(titaKeyMatches("", { values: [""] })).toBe(false);
    expect(titaKeyMatches("abc", { lo: 1, hi: 2 })).toBe(false);
  });
});
