import { describe, expect, it } from "vitest";
import { add, fresh, istDay, MAX_NAMES, merge, pageName, refName, type Batch } from "./usage";

describe("usage counts (D5)", () => {
  it("names pages without ids or query strings", () => {
    expect(pageName("/")).toBe("/");
    expect(pageName("/today")).toBe("/today");
    expect(pageName("/practice/rc/pat-proxies?review=1")).toBe("/practice/rc");
    expect(pageName("/practice/lr/arr-3")).toBe("/practice/lr");
    expect(pageName("/practice/replay/five-talks")).toBe("/practice/replay");
    expect(pageName("/progress/mock-review/k3j2l")).toBe("/progress/mock-review");
    expect(pageName("/article/9f8e7d")).toBe("/article");
    expect(pageName("/review/2026-11-30")).toBe("/review");
    expect(pageName("/varc/practice")).toBe("/varc/practice");
    expect(pageName("/DILR")).toBe("/dilr");
    expect(pageName("/guides/last-25-days")).toBe("/guides/last-25-days");
    expect(pageName("/wp-login.php")).toBe("/not-found");
    expect(pageName("/practice/anything-else")).toBe("/practice");
  });

  it("every page name passes the server's rule", () => {
    for (const p of ["/", "/today", "/practice/rc/x", "/guides/a-b", "/panel/words", "/nope"]) expect(pageName(p)).toMatch(/^\/[a-z0-9/_-]{0,80}$/);
  });

  it("names where a visit came from", () => {
    expect(refName("", "", "99ile.in")).toBe("direct");
    expect(refName("https://www.instagram.com/p/abc", "", "99ile.in")).toBe("instagram.com");
    expect(refName("https://99ile.in/today", "", "99ile.in")).toBeNull();
    expect(refName("https://www.google.com/", "?ref=IG", "99ile.in")).toBe("ref:ig");
    expect(refName("android-app://com.google.android.gm/", "", "99ile.in")).toBe("com.google.android.gm");
    expect(refName("not a url", "", "99ile.in")).toBe("other");
    expect(refName("", "?ref=bad tag", "99ile.in")).toBe("direct");
  });

  it("adds counts per day and stops taking new names when a list is full", () => {
    let q: Batch[] = [];
    q = add(q, "2026-12-02", "pages", "/today");
    q = add(q, "2026-12-02", "pages", "/today");
    q = add(q, "2026-12-03", "features", "setup:done");
    expect(q.map((b) => b.day)).toEqual(["2026-12-02", "2026-12-03"]);
    expect(q[0].pages["/today"]).toBe(2);
    for (let i = 0; i < MAX_NAMES + 5; i++) q = add(q, "2026-12-02", "refs", "site" + i);
    expect(Object.keys(q[0].refs)).toHaveLength(MAX_NAMES);
    q = add(q, "2026-12-02", "refs", "site0");
    expect(q[0].refs.site0).toBe(2);
  });

  it("puts an unsent batch back without losing what was counted meanwhile", () => {
    const back: Batch = { day: "2026-12-02", pages: { "/today": 3 }, features: {}, refs: { direct: 1 }, sets: [{ id: "rc:a", v: "", secs: 600, c: 3, n: 4 }] };
    let q = add([], "2026-12-02", "pages", "/today");
    q = merge(q, back);
    expect(q[0].pages["/today"]).toBe(4);
    expect(q[0].refs.direct).toBe(1);
    expect(q[0].sets).toHaveLength(1);
  });

  it("drops batches older than a week or dated in the future", () => {
    const b = (day: string): Batch => ({ day, pages: {}, features: {}, refs: {}, sets: [] });
    expect(fresh([b("2026-11-24"), b("2026-11-25"), b("2026-12-02"), b("2026-12-03")], "2026-12-02").map((x) => x.day)).toEqual(["2026-11-25", "2026-12-02"]);
  });

  it("counts the day in India", () => {
    expect(istDay(Date.parse("2026-12-02T18:29:00Z"))).toBe("2026-12-02");
    expect(istDay(Date.parse("2026-12-02T18:31:00Z"))).toBe("2026-12-03");
  });
});
