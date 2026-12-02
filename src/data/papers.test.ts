import { describe, expect, it } from "vitest";
import { REAL_PAPERS } from "../sections/varc/plan";
import { paperPdf, sectionPage } from "./papers";

describe("past papers", () => {
  it("links each paper without a full PDF to its section on 2IIM", () => {
    expect(sectionPage("CAT 2025 Slot 2", "VARC")).toBe("https://online.2iim.com/CAT-question-paper/CAT-2025-Question-Paper-Slot-2-VARC/");
    expect(sectionPage("CAT 2024 Slot 3", "DILR")).toBe("https://online.2iim.com/CAT-question-paper/CAT-2024-Question-Paper-Slot-3-DILR/");
    expect(sectionPage("CAT 2023 Slot 1", "VARC")).toBeUndefined();
  });

  it("has a free link for every real paper up to CAT 2025, so the timetable's paper block always has one", () => {
    for (const p of REAL_PAPERS.filter((n) => !n.startsWith("CAT 2026"))) expect(paperPdf(p) ?? sectionPage(p, "VARC"), p).toBeTruthy();
  });
});
