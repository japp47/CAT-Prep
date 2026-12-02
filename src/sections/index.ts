import { MONTH } from "../lib/date";
import { DILR_PHASE_TEXT } from "./dilr/phases";
import type { SectionDef, SectionId } from "./types";
import { VARC } from "./varc";

/**
 * DILR is live: its LR sets, drills and plan blocks are in the timetable (F22, D56); data interpretation sets started
 * on 1 Nov 2026 (F90), with more through December. Quant is a placeholder. To make a section live, give it a plan template in planner/templates.ts and phaseText, then set status to "live".
 */
const DILR: SectionDef = {
  id: "dilr",
  short: "DILR",
  name: "Data Interpretation and Logical Reasoning",
  status: "live",
  tagline: "Logical reasoning and data interpretation: set types, how to read clues and charts, how to choose sets. The first DI sets are live; more arrive through December.",
  defaults: { wd: 30, we: 60 },
  maxQ: 22,
  phaseText: DILR_PHASE_TEXT,
  // The day DILR joined the timetable: set it to the day this ships, so no earlier day owes a catch-up.
  liveSince: "2026-10-30",
  setup: { 1: ["d-quant-basics", "d-di-wallah", "d-t-dipak"], 2: ["d-cr-pyq"], 3: ["d-cr-sect"], 4: ["d-cr-mock"] },
  practiceTypes: ["Arrangement", "Games and tournaments", "Data interpretation", "Set selection", "Other"],
  errorTypes: ["Arrangement", "Games and tournaments", "Data interpretation", "Set selection", "Other"],
  resources: () => import("./dilr/resources").then((m) => ({ categories: m.CATEGORIES, resources: m.RESOURCES })),
};
const QUANT: SectionDef = {
  id: "quant",
  short: "Quant",
  name: "Quantitative Ability",
  status: "soon",
  tagline: "Arithmetic, algebra, geometry, number system and modern maths.",
  defaults: { wd: 45, we: 90 },
  maxQ: 22,
  practiceTypes: ["Arithmetic", "Algebra", "Geometry", "Number system", "Modern maths", "Other"],
  errorTypes: ["Arithmetic", "Algebra", "Geometry", "Number system", "Modern maths", "Other"],
  liveSince: "2027-01-01",
};

/**
 * When a section that is not in the timetable yet opens, as the words after "opens": "in January" in the same year,
 * "in January 2027" across one, and "soon" once that day has gone by and it is still not live. Three pages used to
 * spell the month out, so each went wrong on the first of it; they all ask this instead.
 */
export function opensIn(sec: SectionDef, today: string): string {
  if (!sec.liveSince || today >= sec.liveSince) return "soon";
  const [y, m] = sec.liveSince.split("-");
  const month = MONTH[+m - 1];
  return y === today.slice(0, 4) ? `in ${month}` : `in ${month} ${y}`;
}

export const SECTIONS: SectionDef[] = [VARC, DILR, QUANT];
export const SECTION_BY_ID: Record<SectionId, SectionDef> = { varc: VARC, dilr: DILR, quant: QUANT };
export const LIVE_SECTIONS = SECTIONS.filter((s) => s.status === "live");
/** Short label used in score and error records, e.g. "VARC". */
export const SECTION_LABELS = SECTIONS.map((s) => s.short);
export const sectionByLabel = (label: string) => SECTIONS.find((s) => s.short === label) ?? VARC;
