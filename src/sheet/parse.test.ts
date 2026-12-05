import { describe, expect, it } from "vitest";
import { defaultQuestions, FAKE, optionId, qid, sheetHtml, sheetMhtml, sheetPdfText, type FixQ } from "./fixtures";
import { readMhtml } from "./mhtml";
import { parseHtml, parseMhtml, parsePdfText, parseSheetText, sectionOf, warningText } from "./parse";
import { decodeEntities, imageSign, tokenize } from "./tokens";
import type { SheetWarning } from "./types";

const codes = (w: SheetWarning[]) => w.map((x) => x.code);

/** Nothing that names the candidate may appear anywhere in the parsed output (D124, A207). */
function expectNoIdentity(value: unknown) {
  const json = JSON.stringify(value);
  for (const s of [FAKE.name, FAKE.app, FAKE.centre, FAKE.date, FAKE.time, "digialm", "Candidate", "Application"]) expect(json).not.toContain(s);
}

describe("tokens", () => {
  it("decodes entities", () => {
    expect(decodeEntities("a&nbsp;b &amp; &lt;c&gt; &#8217; &#x2014; &rsquo; &bogus;")).toBe("a b & <c> ’ — ’ &bogus;");
  });

  it("drops scripts, styles, comments and the head, and marks answer cells", () => {
    const toks = tokenize(`<html><head><title>Secret</title></head><body><script>var x="Secret"</script><!-- Secret -->
      <style>.a{}</style><div class="question-pnl"><table><tr><td class="rightAns"><img src="/x/tick.png">2. Yes</td>
      <td class="wrngAns"><img src="cross.png">1. No</td><td>Plain</td></tr></table></div></body></html>`);
    expect(JSON.stringify(toks)).not.toContain("Secret");
    expect(toks[0]).toEqual({ k: "panel" });
    expect(toks).toContainEqual({ k: "img", src: "/x/tick.png", mark: "right", sign: "tick" });
    expect(toks).toContainEqual({ k: "text", s: "2. Yes", mark: "right" });
    expect(toks).toContainEqual({ k: "text", s: "1. No", mark: "wrong" });
    expect(toks).toContainEqual({ k: "text", s: "Plain", mark: null });
  });

  it("tells tick and cross images from question images", () => {
    expect(imageSign("../../images/tick.png")).toBe("tick");
    expect(imageSign("cross.png?v=2")).toBe("cross");
    expect(imageSign("QA_63908400047_Q.png")).toBeNull();
  });

  it("reads section names", () => {
    expect(sectionOf("Verbal Ability and Reading Comprehension")).toBe("varc");
    expect(sectionOf("VARC")).toBe("varc");
    expect(sectionOf("Data Interpretation and Logical Reasoning")).toBe("dilr");
    expect(sectionOf("Quantitative Ability")).toBe("qa");
    expect(sectionOf("QA")).toBe("qa");
    expect(sectionOf("General")).toBeNull();
  });
});

describe("parseHtml", () => {
  const qs = defaultQuestions();
  const sheet = parseHtml(sheetHtml(qs));

  it("finds 68 questions in the 2026 pattern, with no warnings", () => {
    expect(sheet.questions).toHaveLength(68);
    expect(sheet.warnings).toEqual([]);
    const count = (s: string) => sheet.questions.filter((q) => q.section === s).length;
    expect([count("varc"), count("dilr"), count("qa")]).toEqual([24, 22, 22]);
    expect(sheet.questions.filter((q) => q.kind === "tita")).toHaveLength(3 + 5 + 8);
  });

  it("never holds the candidate's name, number, centre, date or the page address", () => {
    expectNoIdentity(sheet);
  });

  it("reads IDs, answers and the ticked key", () => {
    const q1 = sheet.questions[0];
    expect(q1).toMatchObject({ n: 1, shown: 1, qid: qid(1), kind: "mcq", chosen: 1, chosenId: optionId(1, 1), sheetKey: [1] });
    expect(q1.optionIds).toEqual([1, 2, 3, 4].map((k) => optionId(1, k)));
    expect(q1.content.passage?.text).toBe("Placeholder passage for RC1. It has two sentences & some entities like ‘this’.");
    expect(q1.content.stem.text).toBe("Placeholder question 1?");
    expect(q1.content.options.map((o) => o.text)).toEqual([1, 2, 3, 4].map((k) => `Option ${k} for question 1`));
    const q7 = sheet.questions[6]; // every 7th is wrong
    expect(q7).toMatchObject({ chosen: (q7.sheetKey![0] % 4) + 1 });
    const q22 = sheet.questions[21]; // VARC TITA
    expect(q22).toMatchObject({ kind: "tita", given: "122", titaKey: { values: ["122"] }, optionIds: [], chosen: null });
    const q25 = sheet.questions[24]; // every 5th is skipped
    expect(q25).toMatchObject({ section: "dilr", chosen: null, chosenId: null });
  });

  it("keeps answered-and-marked answers and reads marked-but-blank as skipped", () => {
    expect(sheet.questions[2]).toMatchObject({ status: "Answered and Marked For Review", chosen: 3 });
    expect(sheet.questions[3]).toMatchObject({ status: "Marked For Review", chosen: null });
  });

  it("groups RC passages and DILR sets, and leaves standalone questions alone", () => {
    const groups = (s: string) => [...new Set(sheet.questions.filter((q) => q.section === s && q.group).map((q) => q.group))];
    expect(groups("varc")).toHaveLength(4);
    expect(groups("dilr")).toHaveLength(5);
    expect(groups("qa")).toHaveLength(0);
    const sizes = groups("dilr").map((g) => sheet.questions.filter((q) => q.group === g).length);
    expect(sizes).toEqual([4, 4, 4, 5, 5]);
    expect(sheet.questions.slice(16, 21).every((q) => q.group === null)).toBe(true);
  });

  it("groups the same way when the passage is printed only on a group's first question", () => {
    const once = parseHtml(sheetHtml(qs, { repeatPassage: false }));
    expect(once.questions.map((q) => q.group)).toEqual(sheet.questions.map((q) => q.group));
  });

  it("keeps Quant images in their parts", () => {
    const q47 = sheet.questions[46];
    expect(q47.content.stem.images).toEqual([`QA_${qid(47)}_Q.png`]);
    expect(q47.content.options.map((o) => o.images)).toEqual([1, 2, 3, 4].map((k) => [`QA_${qid(47)}_O${k}.png`]));
  });

  it("reads a tick image without the rightAns class", () => {
    const s = parseHtml(sheetHtml(qs, { tick: "img" }));
    expect(s.warnings).toEqual([]);
    expect(s.questions.map((q) => q.sheetKey)).toEqual(sheet.questions.map((q) => q.sheetKey));
  });

  it("says the key could not be read when no MCQ has a mark", () => {
    const s = parseHtml(sheetHtml(qs, { tick: "none" }));
    expect(codes(s.warnings)).toEqual(["no-ticks"]);
    expect(s.questions.every((q) => q.sheetKey === null)).toBe(true);
    expect(s.questions[21].titaKey).toEqual({ values: ["122"] });
  });

  it("names the MCQs that lack a mark", () => {
    const s = parseHtml(sheetHtml(qs.map((q, i) => (i === 9 ? { ...q, noTick: true } : q))));
    expect(s.warnings).toEqual([{ code: "ticks-missing", n: [10] }]);
  });

  it("warns on 67 questions and on section sizes", () => {
    const s = parseHtml(sheetHtml(qs.slice(0, 67)));
    expect(codes(s.warnings)).toEqual(["count", "section-counts"]);
    expect(s.warnings[0]).toEqual({ code: "count", found: 67, expected: 68 });
  });

  it("puts questions in sections by order when the labels are missing", () => {
    const s = parseHtml(sheetHtml(qs, { sections: false }));
    expect(codes(s.warnings)).toEqual(["sections-by-order"]);
    expect(s.questions.map((q) => q.section)).toEqual(sheet.questions.map((q) => q.section));
  });

  it("reads TITA answers with spaces, NA keys and ranges", () => {
    const tita: FixQ[] = [
      { section: "QA", kind: "tita", given: " 31 42 ", possible: "3142" },
      { section: "QA", kind: "tita", given: "5", possible: "NA" },
      { section: "QA", kind: "tita", given: "11", possible: "10-12", answerType: "Range" },
    ];
    const s = parseHtml(sheetHtml(tita));
    expect(s.questions.map((q) => q.given)).toEqual(["31 42", "5", "11"]);
    expect(s.questions.map((q) => q.titaKey)).toEqual([{ values: ["3142"] }, null, { lo: 10, hi: 12 }]);
    expect(s.warnings).toContainEqual({ code: "tita-no-key", n: [2] });
  });

  it("finds nothing in a page that is not a sheet", () => {
    const s = parseHtml("<html><body><h1>Login</h1><p>Enter your application number and password.</p></body></html>");
    expect(s.questions).toEqual([]);
    expect(s.warnings).toEqual([{ code: "not-a-sheet" }]);
  });

  it("has words for every warning", () => {
    const all: SheetWarning[] = [{ code: "not-a-sheet" }, { code: "count", found: 67, expected: 68 }, { code: "sections-by-order" },
      { code: "section-counts", found: { varc: 24, dilr: 22, qa: 21 } }, { code: "duplicate-id", qids: ["1"] }, { code: "no-ticks" },
      { code: "ticks-missing", n: [1] }, { code: "pdf-no-ticks" }, { code: "tita-no-key", n: [1, 2] }];
    for (const w of all) expect(warningText(w).length).toBeGreaterThan(20);
  });
});

describe("parseMhtml", () => {
  const qs = defaultQuestions();
  const html = sheetHtml(qs);

  it("decodes the page and reads the same sheet as the HTML", () => {
    const m = readMhtml(sheetMhtml(html));
    expect(m?.html).toBe(html.replace(/\n/g, "\r\n"));
    expect(m?.base).toBe(FAKE.url);
    expect(m?.parts.map((p) => p.type)).toEqual(["image/png"]);
    const s = parseMhtml(sheetMhtml(html));
    expect(s.source).toBe("mhtml");
    expect({ ...s, source: "html" }).toEqual(parseHtml(html));
  });

  it("keeps the page address out of the sheet", () => {
    expectNoIdentity(parseMhtml(sheetMhtml(html)));
  });

  it("is told apart from HTML", () => {
    expect(parseSheetText(sheetMhtml(html)).source).toBe("mhtml");
    expect(parseSheetText(html).source).toBe("html");
  });
});

describe("parsePdfText", () => {
  const qs = defaultQuestions();
  const pdf = parsePdfText(sheetPdfText(qs));
  const html = parseHtml(sheetHtml(qs));

  it("reads the same questions, answers and groups as the HTML, without ticks", () => {
    expect(pdf.questions).toHaveLength(68);
    expect(codes(pdf.warnings)).toEqual(["pdf-no-ticks"]);
    const pick = (s: typeof pdf) => s.questions.map(({ qid, section, group, kind, chosen, chosenId, given, titaKey, optionIds }) => ({ qid, section, group, kind, chosen, chosenId, given, titaKey, optionIds }));
    expect(pick(pdf)).toEqual(pick(html));
    expect(pdf.questions.every((q) => q.sheetKey === null)).toBe(true);
  });

  it("drops the print footer and never holds the candidate's details", () => {
    expect(pdf.questions[1].content.stem.text).toBe("Placeholder question 2?");
    expectNoIdentity(pdf);
  });
});
