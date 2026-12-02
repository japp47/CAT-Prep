import { describe, expect, it } from "vitest";
import { opensIn, SECTION_BY_ID } from "./index";
import type { SectionDef } from "./types";

/**
 * Three pages used to spell out the month Quant opens in, so each read "in January" from the first of January on.
 * The phrase is built from the section's own liveSince now, and has to go quiet once that day has passed.
 */
describe("opensIn", () => {
  const quant = SECTION_BY_ID.quant;

  it("names the month, with the year when the opening is in the next one", () => {
    expect(opensIn(quant, "2026-12-02")).toBe("in January 2027");
  });

  it("drops the year inside the same year", () => {
    expect(opensIn(quant, "2027-01-01")).not.toBe("in January 2027");
    const march: SectionDef = { ...quant, liveSince: "2027-03-01" };
    expect(opensIn(march, "2027-01-15")).toBe("in March");
  });

  it("says soon, never a month that has been and gone", () => {
    // The old copy's bug: on the day it opens, and every day after, "in January" was a lie.
    expect(opensIn(quant, "2027-01-01")).toBe("soon");
    expect(opensIn(quant, "2027-02-14")).toBe("soon");
    expect(opensIn(quant, "2030-06-01")).toBe("soon");
  });

  it("says soon for a section with no date set", () => {
    expect(opensIn({ ...quant, liveSince: undefined }, "2026-12-02")).toBe("soon");
  });

  it("keeps Quant out of the timetable, whatever its date", () => {
    // liveSince only guards the planner, and the planner only builds live sections: adding it must not make
    // Quant plannable.
    expect(quant.status).toBe("soon");
  });
});
