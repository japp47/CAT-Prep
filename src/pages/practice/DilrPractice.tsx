import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PAPERS_PAGE, SECTION_PAGES_LIST } from "../../data/papers";
import { shortDate, todayIso, uid } from "../../lib/date";
import { calm, loadGsap, type Gsap } from "../../lib/motion";
import { usePref } from "../../lib/prefs";
import type { LrAttempt, LrDrillRun } from "../../lib/state";
import { useStore } from "../../lib/store";
import { ArrowLink, LinkButton, Section, SwitchTabs, TextLink } from "../../components/kit";
import { LR_GUIDE_BY_TYPE } from "../../sections/dilr/guides";
import { arenaTrend, freshLeft } from "../../practice/arena";
import { dueRedo, upcomingRedo } from "../../practice/redo";
import { isDi, LR_TYPE, LR_TYPES, type LrMeta, type LrType } from "../../practice/types";
import { LrThumb as Thumb } from "../../components/LrThumb";
import { PaperRow, Row, Rows } from "./rows";

import { LR_ORDER } from "../../practice/lrorder";
export { LR_ORDER };


const meta = (s: LrMeta) => { const t = [s.sub, s.difficulty, `${s.minutes} minutes`, `${s.questions} questions`].filter(Boolean).join(", "); return t[0].toUpperCase() + t.slice(1); };
const score = (s: LrMeta, a: LrAttempt) => `${3 * a.c - a.w} of ${3 * s.questions}`;

/**
 * One type of set, folded (D43): the header says how far the student has got; the sets render only while open, so a
 * long library costs nothing until it is opened. GSAP eases the height and brings the rows in one after another.
 */
function TypeGroup({ type, sets, last, open, onToggle, children }: { type: LrType; sets: LrMeta[]; last: Map<string, LrAttempt>; open: boolean; onToggle: (o: boolean) => void; children: React.ReactNode }) {
  const body = useRef<HTMLDivElement>(null);
  const gsap = useRef<Gsap | null>(null);
  const [shown, setShown] = useState(open);
  const tried = sets.filter((s) => last.has(s.id)).length;
  const id = `lr-group-${type}`;
  useEffect(() => { if (!calm()) loadGsap().then((g) => { gsap.current = g; }, () => {}); }, []);
  // Closing, by its own header or by "Close all": the height eases to nothing, then the rows leave the page.
  useEffect(() => {
    if (open) { setShown(true); return; }
    const el = body.current, g = gsap.current;
    if (!el || !g) { setShown(false); return; }
    g.killTweensOf(el);
    g.to(el, { height: 0, opacity: 0, duration: 0.28, ease: "power2.in", onComplete: () => setShown(false) });
  }, [open]);
  // Opening: from no height to the rows' height, then the rows step in.
  useLayoutEffect(() => {
    const el = body.current, g = gsap.current;
    if (!open || !shown || !el || !g) return;
    g.killTweensOf(el);
    g.fromTo(el, { height: 0, opacity: 0 }, { height: "auto", opacity: 1, duration: 0.4, ease: "power2.out" });
    g.from(el.querySelectorAll("li"), { y: 10, opacity: 0, duration: 0.35, stagger: 0.05, delay: 0.08, ease: "power2.out", clearProps: "all" });
  }, [open, shown]);
  const toggle = () => onToggle(!open);
  return (
    <div className="flex flex-col gap-px overflow-hidden rounded-xl bg-background">
      <button type="button" onClick={toggle} aria-expanded={open} aria-controls={id}
        className="group flex w-full items-center gap-4 bg-card px-5 py-4 text-left transition-colors hover:bg-card/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset sm:px-6">
        <Thumb type={type} />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-heading font-semibold">{LR_TYPE[type].label}</span>
          <span className="text-sm text-muted-foreground">{sets.length} {sets.length === 1 ? "set" : "sets"}{tried ? `, ${tried} tried` : ", none tried yet"}</span>
        </span>
        {/* One pill per set, filled once tried. */}
        <span className="hidden items-center gap-1 sm:flex" aria-hidden>
          {sets.map((s) => <span key={s.id} className={cn("h-2 w-5 rounded-full", last.has(s.id) ? "bg-primary" : "bg-secondary")} />)}
        </span>
        <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform duration-300 group-aria-expanded:rotate-180 motion-reduce:transition-none" aria-hidden />
      </button>
      {shown && <div ref={body} id={id} className="overflow-hidden">{children}</div>}
    </div>
  );
}

/** A small picture of each drill: four cases with one struck out, three bins, bars of different lengths. */
function DrillGlyph({ kind }: { kind: LrDrillRun["kind"] }) {
  const c = "fill-secondary transition-[fill] duration-300 motion-reduce:transition-none";
  return (
    <svg viewBox="0 0 48 48" className="size-12 shrink-0" aria-hidden>
      {kind === "clue" && <>
        <rect x="4" y="4" width="18" height="18" rx="4" className={c} />
        <rect x="26" y="4" width="18" height="18" rx="4" className="fill-danger-soft" />
        <path d="M30 8l10 10M40 8L30 18" className="stroke-danger" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="4" y="26" width="18" height="18" rx="4" className={c} />
        <rect x="26" y="26" width="18" height="18" rx="4" className={cn(c, "group-hover:fill-primary/30")} />
      </>}
      {kind === "mcc" && <>
        <rect x="4" y="8" width="11" height="32" rx="3" className="fill-success-soft" />
        <rect x="18.5" y="8" width="11" height="32" rx="3" className={cn(c, "group-hover:fill-primary/30")} />
        <rect x="33" y="8" width="11" height="32" rx="3" className="fill-danger-soft" />
      </>}
      {kind === "replay" && <>
        <rect x="4" y="8" width="40" height="6" rx="3" className={c} />
        <rect x="4" y="18" width="26" height="6" rx="3" className={c} />
        <rect x="4" y="28" width="14" height="6" rx="3" className={cn(c, "group-hover:fill-primary/30")} />
        <rect x="4" y="38" width="5" height="6" rx="3" className="fill-success" />
      </>}
      {kind === "first" && <>
        <rect x="4" y="8" width="12" height="7" rx="3.5" className="fill-success" />
        <rect x="4" y="20.5" width="40" height="7" rx="3.5" className={c} />
        <rect x="4" y="33" width="26" height="7" rx="3.5" className={cn(c, "group-hover:fill-primary/30")} />
      </>}
    </svg>
  );
}

const DRILLS: { kind: LrDrillRun["kind"]; to: string; h: string; p: string; meta: string }[] = [
  { kind: "clue", to: "/practice/clues", h: "Clue translator", p: "Read \"only if\", \"unless\", \"between\" and left and right onto a small board. A misreading is named.", meta: "8 clues, about 3 minutes" },
  { kind: "mcc", to: "/practice/must-could", h: "Must, could, cannot", p: "A set's finished seatings side by side; sort six statements by whether they hold in all, some or none. Uses sets you have solved.", meta: "6 statements, about 4 minutes" },
  { kind: "first", to: "/practice/first-move", h: "First move", p: "Pick the clue to start with. See how many ways each clue leaves open, worked out by solving the set. Uses sets you have solved.", meta: "3 moves, about 3 minutes" },
  { kind: "replay", to: "/practice/replay", h: "Replay", p: "Scheduling, grouping and tournament sets on a board you mark. After every step, see how many arrangements are left.", meta: "One set, about 8 minutes" },
];

/** The four LR drills, each with how the last run went. */
function Drills({ runs }: { runs: LrDrillRun[] }) {
  return (
    <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
      {DRILLS.map((d) => {
        const mine = runs.filter((r) => r.kind === d.kind), last = mine[mine.length - 1] as LrDrillRun | undefined;
        const c = last?.items.filter((i) => i.ok).length;
        return (
          <li key={d.kind}>
            <Link to={d.to} className="group flex h-full flex-col gap-3 rounded-xl bg-card p-5 transition-colors hover:bg-card/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:p-6">
              <DrillGlyph kind={d.kind} />
              <span className="text-heading font-semibold group-hover:text-primary">{d.h}</span>
              <span className="text-base text-muted-foreground">{d.p}</span>
              <span className="mt-auto pt-1 text-sm text-muted-foreground">{last ? `Last time ${c} of ${last.items.length}, ${shortDate(last.d)}` : d.meta}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** DILR practice: the next set to try, the LR drills, every LR set by type, and past papers. */
export default function DilrPractice({ next }: { next: LrMeta | undefined }) {
  const { state } = useStore();
  const [seed] = useState(uid);
  const last = new Map<string, LrAttempt>();
  state.lrAttempts.forEach((a) => last.set(a.set, a));
  const types = LR_TYPES.filter((t) => LR_ORDER.some((s) => s.type === t));
  // Logical reasoning and data interpretation are listed apart: each half has its own count and description.
  const lrTypes = types.filter((t) => !isDi(t)), diTypes = types.filter(isDi);
  const lrSets = LR_ORDER.filter((s) => !isDi(s.type)), diSets = LR_ORDER.filter((s) => isDi(s.type));
  const triedOf = (sets: LrMeta[]) => sets.filter((s) => last.has(s.id)).length;
  // Which half the list shows, remembered; it opens on data interpretation when the next set is one.
  // ?half=di (the plan's DI block) opens the data interpretation half.
  const [savedHalf, setHalf] = usePref<"lr" | "di" | null>("dilrHalf", null);
  const [sp, setSp] = useSearchParams(), asked = sp.get("half");
  // Switching halves drops ?half, so the address does not hold the switch on one side.
  const pickHalf = (h: "lr" | "di") => { setHalf(h); if (asked) setSp((p) => { p.delete("half"); return p; }, { replace: true }); };
  const half: "lr" | "di" = !diSets.length ? "lr" : asked === "di" || asked === "lr" ? asked : savedHalf ?? (next && isDi(next.type) ? "di" : "lr");
  const dealt = new Set(state.arenaRounds.flatMap((r) => r.sets));
  const arena = arenaTrend(state.arenaRounds, state.lrAttempts);
  // The LR part of the redo queue.
  const lrRedo = state.redo.filter((r) => r.k.startsWith("lr:"));
  const lrOpen = lrRedo.filter((r) => !r.cleared), lrDue = dueRedo(lrRedo, todayIso()), lrNext = upcomingRedo(lrRedo, todayIso())[0]?.[0];
  // Which groups are open is remembered; at first only the group holding the next set is.
  const [saved, setSaved] = usePref<LrType[] | null>("lrOpen", null);
  const openTypes = saved ?? [next?.type ?? types[0]];
  const setOpenTypes = (ts: LrType[]) => setSaved(ts);

  // One section's type groups, with Open all and Close all for its own types.
  const groups = (ts: LrType[]) => <>
    {ts.length > 1 && (
      <div className="flex gap-2 self-end">
        <Button variant="ghost" size="sm" onClick={() => setOpenTypes([...new Set([...openTypes, ...ts])])} disabled={ts.every((t) => openTypes.includes(t))}>Open all</Button>
        <Button variant="ghost" size="sm" onClick={() => setOpenTypes(openTypes.filter((t) => !ts.includes(t)))} disabled={!ts.some((t) => openTypes.includes(t))}>Close all</Button>
      </div>
    )}
    {ts.map((t) => {
      const sets = LR_ORDER.filter((s) => s.type === t);
      return (
        <TypeGroup key={t} type={t} sets={sets} last={last} open={openTypes.includes(t)}
          onToggle={(o) => setOpenTypes(o ? [...openTypes, t] : openTypes.filter((x) => x !== t))}>
          <Rows>
            {sets.map((s) => {
              const a = last.get(s.id);
              return (
                <Row key={s.id} side title={<Link to={a ? `/practice/lr/${s.id}?review=${a.id}` : `/practice/lr/${s.id}`} className="hover:text-primary">{s.title}</Link>}
                  action={a
                    ? <><LinkButton to={`/practice/lr/${s.id}?review=${a.id}`} variant="secondary">Review</LinkButton><LinkButton to={`/practice/lr/${s.id}?n=${seed}`} variant="ghost" className="max-sm:hidden">Retake</LinkButton></>
                    : <LinkButton to={`/practice/lr/${s.id}`} variant="secondary">Start</LinkButton>}>
                  <p>{meta(s)}</p>
                  {a && <p className="text-foreground">Scored {score(s, a)}{a.pm?.key ? `; opened with clue ${a.pm.key}` : ""}</p>}
                  {!a && dealt.has(s.id) && <p>Seen in the Arena, not solved yet</p>}
                </Row>
              );
            })}
          </Rows>
          {LR_GUIDE_BY_TYPE.has(t) && <div className="bg-card px-5 py-4 sm:px-6"><ArrowLink to={`/dilr?guide=${t}`}>Read the guide first: {isDi(t) ? "what each picture hides and where to start" : "what to draw and where to start"}</ArrowLink></div>}
        </TypeGroup>
      );
    })}
  </>;

  return (
    <>
      <Section title="Next set">
        <Rows>
          {next ? (
            <Row next title={<Link to={`/practice/lr/${next.id}`} className="hover:text-primary">{next.title}</Link>}
              action={<LinkButton to={`/practice/lr/${next.id}`}>Start the set</LinkButton>}>
              <p>{LR_TYPE[next.type].label}. {meta(next)}. {isDi(next.type) ? "Read the charts and the facts, use the calculator only where the options are close, and stop at the target time." : "Read every clue, work it out in the scratch pad beside the questions, and stop at the target time."}</p>
            </Row>
          ) : (
            <Row title="You have tried every set" action={<LinkButton to="/dilr" variant="secondary">Sets on other sites</LinkButton>}>
              <p>Retake the ones you got wrong without looking at the walkthrough, or practise past CAT sets from the DILR page while new types arrive.</p>
            </Row>
          )}
          {lrOpen.length > 0 && (
            <Row title={lrDue.length ? `Redo queue, ${lrDue.length} LR ${lrDue.length === 1 ? "question" : "questions"} due` : "Redo queue"}
              action={lrDue.length ? <LinkButton to={`/practice/redo?k=${lrDue.slice(0, 20).map((r) => r.k).join(",")}`} variant="secondary">Redo them</LinkButton> : <span className="text-base text-muted-foreground">Nothing due today</span>}>
              <p>LR questions you missed come back after 1, 3 and 7 days, each with its whole set, until you get them right three times in a row.{!lrDue.length && lrNext ? ` Next on ${shortDate(lrNext)}.` : ""}</p>
            </Row>
          )}
        </Rows>
      </Section>

      <Section title="Drills" description="Short drills for the skills that lose solved sets: reading a clue exactly, telling must from could, choosing where to start, and seeing each deduction cut the arrangements. Every answer is worked out by solving the set in code.">
        <Drills runs={state.lrDrills} />
      </Section>

      <Section title="Sets">
        <div className="flex flex-col gap-5">
          <SwitchTabs label="Logical reasoning or data interpretation" panel="dilr-sets" value={half} onChange={pickHalf}
            options={[{ id: "lr", label: "Logical reasoning", short: "LR sets", count: lrSets.length }, ...(diSets.length ? [{ id: "di" as const, label: "Data interpretation", short: "DI sets", count: diSets.length }] : [])]} />
          <div id="dilr-sets" role="tabpanel" aria-label={half === "lr" ? "Logical reasoning sets" : "Data interpretation sets"} className="flex flex-col gap-3">
            <p className="measure text-base text-muted-foreground">
              {half === "lr"
                ? `Original sets, every answer checked by solving the set in code. Each has a timer, a scratch pad, a solution drawn step by step as a picture, and a two-minute post-mortem.${triedOf(lrSets) ? ` You have tried ${triedOf(lrSets)} of ${lrSets.length}.` : ""}`
                : `Original sets at CAT level. The data is drawn as the exam draws it, CAT's calculator is a tap away, and every answer is checked in code and solved by two independent solvers. The review fills in the table and shows where your minutes and calculations went.${triedOf(diSets) ? ` You have tried ${triedOf(diSets)} of ${diSets.length}.` : ""}`}
            </p>
            {groups(half === "lr" ? lrTypes : diTypes)}
            <p className="measure pt-3 text-base text-muted-foreground">
              {half === "lr"
                ? `${lrTypes.length} kinds of logical reasoning set are here.`
                : <>More DI sets arrive through December. Meanwhile, practise <TextLink to="/dilr?tab=practice">past CAT DI sets, easiest first</TextLink>, and read the <TextLink to="/dilr?tab=learn">DI guides</TextLink>.</>}
            </p>
          </div>
        </div>
      </Section>

      <Section title="When you have more time">
        <Rows>
          <Row title="Set Selection Arena" action={<LinkButton to="/practice/arena" variant="secondary">Play a round</LinkButton>}>
            <p>Five sets you have not seen, 40 minutes. Pick your order before solving, then see where the minutes went and which pick cost you.{arena ? ` Your picks were right ${arena.pct}% of the time over ${arena.rounds} rounds.` : ` ${freshLeft(state.lrAttempts, state.arenaRounds)} fresh sets left for rounds.`}</p>
          </Row>
          <PaperRow>
            <p>Sit the DILR section of a past paper alone: 40 minutes, read all the sets first and pick two or three. Papers up to 2020 come with solutions, later ones with answer keys. From <TextLink to={PAPERS_PAGE}>Bodhee Prep</TextLink>; CAT 2024 Slot 3 and CAT 2025 by section <TextLink to={SECTION_PAGES_LIST}>on 2IIM</TextLink>.</p>
          </PaperRow>
          <Row title="Sets and sections on other sites" action={<LinkButton to="/dilr" variant="secondary">Open the DILR page</LinkButton>}>
            <p>Past CAT sets by topic, hundreds of sets with video solutions, free timed sections and mocks, all checked, on the DILR page's Practice tab.</p>
          </Row>
        </Rows>
      </Section>

      <p className="measure text-sm text-muted-foreground">Every set here is original practice material written for this site, not a real CAT question.</p>
    </>
  );
}
