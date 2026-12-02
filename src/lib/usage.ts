/**
 * Usage counts (D5, decided 2 Dec 2026; docs/feature.md F49). The browser adds up, per day, which pages were opened,
 * which features were used, where visits came from, and how long timed sets took, then sends the totals to
 * POST /v1/usage every minute or two and when the tab is hidden. Nothing in a batch says who sent it: no id, no
 * device, no attempt. Page names drop ids and query strings ("/practice/rc/pat-proxies?x" is "/practice/rc").
 *
 * Off unless the build has the API (VITE_API_ENABLED=1), and off for automated browsers and the admin pages.
 * The pure parts (`pageName`, `refName`, `add`, `merge`) are tested in usage.test.ts.
 */
import { api, API_ENABLED } from "./api";

export interface SetTime { id: string; v: string; secs: number; c: number; n: number }
export interface Batch { day: string; pages: Record<string, number>; features: Record<string, number>; refs: Record<string, number>; sets: SetTime[] }

const KEY = "cat-prep-usage";
const REF_KEY = "cat-prep-usage-ref";
/** The server's limits (server/internal/usage): names per list, sets per batch, days a batch may wait. */
export const MAX_NAMES = 100, MAX_SETS = 100, KEEP_DAYS = 7;
const SEND_AFTER_MS = 90_000;

/** The day in India, where the counts are read: "2026-12-02". */
export function istDay(now: number): string {
  return new Date(now + 5.5 * 3600_000).toISOString().slice(0, 10);
}

/** First path parts that are pages; anything else is a page that does not exist. Section pages are /varc, /dilr, /quant. */
const FIRST = new Set(["admin", "article", "contact", "errors", "exams", "extension", "guides", "history", "journal", "link", "panel", "plan",
  "practice", "privacy", "progress", "review", "roadmap", "settings", "setup", "signin", "stories", "today", "unsubscribe", "updates", "words",
  "you", "varc", "dilr", "quant"]);
/** Second parts kept because they name a page, not a record. */
const SECOND: Record<string, Set<string>> = {
  practice: new Set(["arena", "article", "clues", "cr", "first-move", "library", "lr", "must-could", "rc", "redo", "replay", "sectional", "speed", "va"]),
  progress: new Set(["mock-review"]),
  varc: new Set(["practice"]), dilr: new Set(["practice"]), quant: new Set(["practice"]),
};

/**
 * The page's name without ids: the first part of the path, plus the second when it names a page (practice/rc) or a
 * guide (guides/<slug>, public content). "/practice/rc/abc" → "/practice/rc"; "/article/42" → "/article".
 */
export function pageName(pathname: string): string {
  const parts = pathname.toLowerCase().split(/[?#]/)[0].split("/").filter(Boolean);
  if (!parts.length) return "/";
  const [a, b] = parts;
  if (!FIRST.has(a)) return "/not-found";
  if (b && (SECOND[a]?.has(b) || ((a === "guides" || a === "panel") && /^[a-z0-9-]{1,60}$/.test(b)))) return `/${a}/${b}`;
  return "/" + a;
}

/**
 * Where a visit came from: `?ref=ig` gives "ref:ig" (our own links in posts), else the referring site's host without
 * "www." ("instagram.com"), else "direct". Our own host counts as nothing (a move inside the site).
 */
export function refName(referrer: string, search: string, host: string): string | null {
  const tag = new URLSearchParams(search).get("ref")?.toLowerCase();
  if (tag && /^[a-z0-9-]{1,30}$/.test(tag)) return "ref:" + tag;
  if (!referrer) return "direct";
  try {
    const h = new URL(referrer).hostname.toLowerCase().replace(/^www\./, "");
    if (!h || h === host.toLowerCase().replace(/^www\./, "")) return null;
    return /^[a-z0-9][a-z0-9.-]{0,99}$/.test(h) ? h : "other";
  } catch {
    return "other";
  }
}

const empty = (day: string): Batch => ({ day, pages: {}, features: {}, refs: {}, sets: [] });

/** The day's batch, added to the queue when it is the day's first count. */
function batchFor(queue: Batch[], day: string): [Batch[], Batch] {
  const b = queue.find((x) => x.day === day);
  if (b) return [queue, b];
  const nb = empty(day);
  return [[...queue, nb], nb];
}

/** Adds one count to the day's batch. A list that is full takes no new names (old names still add up). */
export function add(queue: Batch[], day: string, kind: "pages" | "features" | "refs", name: string, n = 1): Batch[] {
  const [q, b] = batchFor(queue, day);
  queue = q;
  const list = b[kind];
  if (name in list || Object.keys(list).length < MAX_NAMES) list[name] = (list[name] ?? 0) + n;
  return queue;
}

/** Puts a batch that could not be sent back into the queue, adding to what was counted meanwhile. */
export function merge(queue: Batch[], back: Batch): Batch[] {
  let q = queue;
  for (const kind of ["pages", "features", "refs"] as const) for (const [name, n] of Object.entries(back[kind])) q = add(q, back.day, kind, name, n);
  const b = q.find((x) => x.day === back.day);
  if (b) b.sets = [...back.sets, ...b.sets].slice(0, MAX_SETS);
  return q;
}

/** Batches from more than KEEP_DAYS days ago are dropped: the server would not keep them. */
export function fresh(queue: Batch[], today: string): Batch[] {
  const oldest = istDay(Date.parse(today + "T12:00:00Z") - KEEP_DAYS * 86_400_000 - 5.5 * 3600_000);
  return queue.filter((b) => b.day >= oldest && b.day <= today);
}

const on = (): boolean => {
  try {
    return API_ENABLED && typeof window !== "undefined" && !navigator.webdriver && !location.pathname.startsWith("/admin") && !!window.localStorage;
  } catch {
    return false;
  }
};

function read(): Batch[] {
  try {
    const q = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(q) ? q : [];
  } catch {
    return [];
  }
}
function write(q: Batch[]) {
  try {
    if (q.length) localStorage.setItem(KEY, JSON.stringify(q)); else localStorage.removeItem(KEY);
  } catch { /* storage full or blocked: the counts are lost, nothing else */ }
}

let timer: ReturnType<typeof setTimeout> | undefined, listening = false, sending = false;

function change(f: (q: Batch[], day: string) => Batch[]) {
  if (!on()) return;
  const day = istDay(Date.now());
  write(f(fresh(read(), day), day));
  if (!listening) {
    listening = true;
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") void send(true); });
  }
  timer ??= setTimeout(() => { timer = undefined; void send(false); }, SEND_AFTER_MS);
}

/** Counts a page view, and on the first page of a visit, where the visit came from. */
export function countPage(pathname: string): void {
  if (pathname.startsWith("/admin")) return;
  change((q, day) => {
    q = add(q, day, "pages", pageName(pathname));
    try {
      if (!sessionStorage.getItem(REF_KEY)) {
        sessionStorage.setItem(REF_KEY, "1");
        const ref = refName(document.referrer, location.search, location.host);
        if (ref) q = add(q, day, "refs", ref);
      }
    } catch { /* no sessionStorage: skip the referrer */ }
    return q;
  });
}

/** Counts a named action, such as "setup:done" or "va:run". Names: lower case, digits, ":", "_" and "-". */
export function countFeature(name: string): void {
  if (!/^[a-z0-9][a-z0-9:_-]{0,59}$/.test(name)) return;
  change((q, day) => add(q, day, "features", name));
}

/**
 * Counts one timed attempt of a library set (F109 reads these as a median later). Article sets (art-) are the
 * student's own and untimed attempts (`away` above zero) say nothing about time, so neither is counted.
 */
export function countSet(kind: "rc" | "lr", setId: string, version: string | undefined, secs: number, correct: number, questions: number, away = 0): void {
  if (setId.startsWith("art-") || away > 0 || secs < 1 || questions < 1 || questions > 10) return;
  const id = `${kind}:${setId}`;
  if (!/^[A-Za-z0-9:_.-]{1,100}$/.test(id)) return;
  const v = version && /^[A-Za-z0-9_-]{1,24}$/.test(version) ? version : "";
  change((queue, day) => {
    const [q, b] = batchFor(queue, day);
    if (b.sets.length < MAX_SETS) b.sets.push({ id, v, secs: Math.round(secs), c: Math.max(0, Math.min(correct, questions)), n: questions });
    return q;
  });
}

/** Sends every waiting batch, oldest first. A batch that fails for the network or the server goes back for later. */
async function send(keepalive: boolean): Promise<void> {
  if (sending || !on()) return;
  sending = true;
  clearTimeout(timer);
  timer = undefined;
  try {
    const out = fresh(read(), istDay(Date.now()));
    write([]);
    let back: Batch[] = [];
    for (const [i, b] of out.entries()) {
      const res = await api("/usage", b, { keepalive, timeoutMs: 10_000 });
      if (!res.ok && (res.status === 0 || res.status >= 500)) { back = out.slice(i); break; }
    }
    if (back.length) write(back.reduce(merge, read()));
  } finally {
    sending = false;
  }
}
