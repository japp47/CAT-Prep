/**
 * A CAT response sheet as the parser reads it (F112, D121 to D125).
 *
 * There is deliberately no field for the candidate's name, application number, test centre, date or time: the
 * parser never reads those labels, so nothing that names a student can leak out of it (D124, A207). A test checks
 * that a fake name and number never appear in the parsed output.
 */

export type SectionId = "varc" | "dilr" | "qa";
export const SECTIONS: SectionId[] = ["varc", "dilr", "qa"];
export const SECTION_NAME: Record<SectionId, string> = { varc: "VARC", dilr: "DILR", qa: "Quant" };

/** CAT 2026: 68 questions, in this order. */
export const CAT_PATTERN: Record<SectionId, number> = { varc: 24, dilr: 22, qa: 22 };
export const CAT_QUESTIONS = 68;

/** A TITA answer key: one or more accepted values, or a range when the sheet says "Answer Type: Range". */
export type TitaKey = { values: string[] } | { lo: number; hi: number };

/** Text and images of one part of a question. In memory only: never stored, synced or sent (D124). */
export interface Part {
  text: string;
  images: string[];
}

/** The question as printed on the student's own sheet, for the re-solve (F113). In memory only (D124). */
export interface QContent {
  passage: Part | null;
  stem: Part;
  options: Part[];
}

export interface SheetQ {
  /** Position on the sheet, 1 to 68. */
  n: number;
  /** The number printed as "Q.n", if any. */
  shown: number | null;
  /** The question ID, the same for every candidate in a slot. */
  qid: string;
  section: SectionId;
  /** The RC passage or DILR set the question belongs to ("g3"), or null for a standalone question. */
  group: string | null;
  kind: "mcq" | "tita";
  /** As printed ("Answered", "Not Answered", "Answered and Marked For Review"…). Scoring reads the answer, not this. */
  status: string;
  /** MCQ: the option IDs in the order this candidate saw them (option 1 first). */
  optionIds: string[];
  /** MCQ: the option number chosen as printed (1 to 4), or null when skipped. */
  chosen: number | null;
  /** MCQ: the ID of the chosen option, when the option IDs were printed. */
  chosenId: string | null;
  /** TITA: the typed answer, or null when left blank. */
  given: string | null;
  /** MCQ: the option numbers ticked as right on this sheet, or null when no tick was found. */
  sheetKey: number[] | null;
  /** TITA: the "Possible Answer" printed on the sheet, or null (missing or "NA"). */
  titaKey: TitaKey | null;
  content: QContent;
}

export type SheetWarning =
  | { code: "not-a-sheet" }
  | { code: "count"; found: number; expected: number }
  | { code: "sections-by-order" }
  | { code: "section-counts"; found: Record<SectionId, number> }
  | { code: "duplicate-id"; qids: string[] }
  /** MCQs were found but no answer marks: the key could not be read, so no MCQ score is shown. */
  | { code: "no-ticks" }
  /** Some MCQs had no answer mark; those are left out of the score. */
  | { code: "ticks-missing"; n: number[] }
  /** A PDF never carries the answer marks: MCQs need the key file for the slot. */
  | { code: "pdf-no-ticks" }
  /** TITA questions with no printed answer ("Possible Answer: NA"). */
  | { code: "tita-no-key"; n: number[] };

export interface Sheet {
  source: "html" | "mhtml" | "pdf";
  questions: SheetQ[];
  warnings: SheetWarning[];
}
