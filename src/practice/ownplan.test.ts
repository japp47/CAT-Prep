import { describe, expect, it } from "vitest";
import { blankState } from "../lib/state";
import { hasOwnPlan } from "./streak";

/**
 * One rule decides two things: whether Today sits under the hero on the home page, and whether the landing bar
 * carries a Today link. Both used to turn on activity alone, so a student who had just answered the one-minute
 * setup was treated as a stranger and found their plan at the foot of the page.
 */
describe("hasOwnPlan", () => {
  it("is false for someone who has just arrived", () => {
    expect(hasOwnPlan(blankState())).toBe(false);
  });

  it("is true once the one-minute setup is answered, before anything is ticked", () => {
    const st = blankState();
    st.about.setup = { at: "2026-12-02" };
    expect(hasOwnPlan(st)).toBe(true);
  });

  it("is false when the setup was skipped: that leaves the standard plan, not one they asked for", () => {
    const st = blankState();
    st.about.setup = { at: "2026-12-02", skipped: true };
    expect(hasOwnPlan(st)).toBe(false);
  });

  it("is true for a student who has studied, setup or no setup", () => {
    const st = blankState();
    st.days["2026-12-01"] = { done: { "varc-read": 30 } };
    expect(hasOwnPlan(st)).toBe(true);

    const skipped = blankState();
    skipped.about.setup = { at: "2026-12-02", skipped: true };
    skipped.days["2026-12-01"] = { done: { "varc-read": 30 } };
    expect(hasOwnPlan(skipped)).toBe(true);
  });

  it("is not fooled by a day that was planned but never done", () => {
    const st = blankState();
    st.days["2026-12-01"] = { done: { "varc-read": 0 } };
    expect(hasOwnPlan(st)).toBe(false);
  });
});
