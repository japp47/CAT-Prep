/**
 * Answer keys for CAT response sheets (D125). Keyed by option ID, never by option number: the option IDs and the
 * question IDs are the same for every candidate in a slot, while the order the options are shown in may not be
 * (A209). A key set is versioned (`provisional-2026-12-03`, later `final`), so a saved sheet can be re-scored and the
 * change shown (F116).
 *
 * The sheet's own ticks are the key when the sheet is HTML or MHTML. A PDF loses them (A208), so a PDF's MCQs need
 * the key set for its slot, found from the question IDs. KEYS starts empty: a slot's key is added from the official
 * provisional key, or from one HTML sheet of that slot with `slotKeyFromSheet`, then checked against the official one.
 */
import { titaMatches } from "../practice/lrcheck";
import type { Sheet, TitaKey } from "./types";

export interface SlotKey {
  slot: string;
  /** Question ID → the accepted option IDs. */
  mcq: Record<string, string[]>;
  /** Question ID → the accepted typed answer. */
  tita: Record<string, TitaKey>;
}

export interface KeySet {
  exam: "cat2026";
  version: string;
  /** The day the key was published (ISO date). */
  published: string;
  slots: SlotKey[];
}

/** Oldest first; the last is the one in force. */
export const KEYS: KeySet[] = [];

export function latestKey(exam: KeySet["exam"] = "cat2026"): KeySet | null {
  const list = KEYS.filter((k) => k.exam === exam);
  return list.length ? list[list.length - 1] : null;
}

/** The share of a sheet's question IDs a slot must hold for the sheet to be from that slot. */
export const SLOT_MATCH = 0.6;

/** The slot whose key holds most of these question IDs, if it holds at least SLOT_MATCH of them. */
export function findSlot(qids: string[], key: KeySet | null): SlotKey | null {
  if (!key || !qids.length) return null;
  let best: SlotKey | null = null;
  let bestShare = 0;
  for (const s of key.slots) {
    const hits = qids.filter((q) => q in s.mcq || q in s.tita).length;
    const share = hits / qids.length;
    if (share > bestShare) [best, bestShare] = [s, share];
  }
  return bestShare >= SLOT_MATCH ? best : null;
}

/**
 * A TITA key from the sheet's "Possible Answer" text. "NA", dashes or nothing give null (CAT 2025 printed NA for some
 * QA TITA questions, A210). "10 to 12", or "10-12" when the sheet says "Answer Type: Range", is a range; "12 or 13"
 * and "12, 13" are two accepted values.
 */
export function parseTitaKey(possible: string | null | undefined, answerType?: string | null): TitaKey | null {
  const raw = (possible ?? "").trim();
  if (!raw || /^(n\/?a|-+|nil|none|not applicable)$/i.test(raw)) return null;
  const num = "(-?\\d+(?:\\.\\d+)?)";
  const range = new RegExp(`^${num}\\s*(?:to|–|—|-)\\s*${num}$`, "i").exec(raw);
  if (range && (/range/i.test(answerType ?? "") || /to|–|—/.test(raw.replace(/^-/, "")))) {
    const lo = Number(range[1]), hi = Number(range[2]);
    return { lo: Math.min(lo, hi), hi: Math.max(lo, hi) };
  }
  const values = raw.split(/\s*\bor\b\s*|\s*[;|]\s*|,\s+/i).map((v) => v.trim()).filter(Boolean);
  return values.length ? { values } : null;
}

/** Whether a typed answer matches a TITA key; spaces, case and trailing zeros do not matter (`titaMatches`). */
export function titaKeyMatches(given: string, key: TitaKey): boolean {
  if (!given.trim()) return false;
  if ("values" in key) return key.values.some((v) => titaMatches(given, v));
  const x = Number(given.replace(/[\s,]/g, ""));
  return Number.isFinite(x) && x >= key.lo - 1e-9 && x <= key.hi + 1e-9;
}

/**
 * A slot's key read from one HTML sheet's ticks and printed TITA answers: how a key set can be built the day the
 * sheets come out, before checking it against the official key. Questions without a mark, or without option IDs,
 * are left out.
 */
export function slotKeyFromSheet(sheet: Sheet, slot: string): SlotKey {
  const key: SlotKey = { slot, mcq: {}, tita: {} };
  for (const q of sheet.questions) {
    if (q.kind === "mcq" && q.sheetKey) {
      const ids = q.sheetKey.map((k) => q.optionIds[k - 1]).filter(Boolean);
      if (ids.length === q.sheetKey.length) key.mcq[q.qid] = ids;
    } else if (q.kind === "tita" && q.titaKey) key.tita[q.qid] = q.titaKey;
  }
  return key;
}
