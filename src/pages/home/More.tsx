import { UPDATES } from "../../data/updates";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { ArrowUpRight, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ArrowLink, LinkButton, Section, Segmented } from "../../components/kit";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "../../data/site";
import { IconInstagram } from "../../components/Icons";
import { shortDate, todayIso } from "../../lib/date";
import { calm, loadGsap, loadScrollTrigger, useGsap, type Gsap } from "../../lib/motion";
import { useStore } from "../../lib/store";
import { buildDay } from "../../planner/engine";
import { LR_CATALOG, RC_CATALOG, VA_CATALOG } from "../../practice/catalog.gen";
import { SECTION_BY_ID } from "../../sections";
import { Head } from "./Head";
import GetExtension from "../../components/GetExtension";
import { TodaysPassage } from "./Passage";

/**
 * The home page below the hero (D42): the practice shown working as a bento, the library in big numbers, the statement,
 * the closing line and the wordmark. Loaded after the hero, so none of it is in the first download.
 */

/**
 * True while the element is on screen, so a looping demo only runs when someone can see it. A sliver counts and the
 * foot of the screen does not: a tall tile would otherwise have to be a third of the way up before it began, which
 * read as the demo being broken.
 */
function useOnScreen(ref: React.RefObject<HTMLElement | null>): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: "0px 0px -12% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return on;
}

/** How long the first frame of a demo is held, so it is read before it moves. The rest of the loop is slower. */
const LEAD_MS = 1500;

/**
 * Steps through `n` frames while on screen: the first step comes after a short lead-in, then one every `ms`. An
 * interval alone held the opening frame for a full `ms`, so a demo looked frozen for over two seconds after it was
 * scrolled to. Shows the last frame under reduced motion. Also hands back whether the tile has ever been reached,
 * which is what a demo's one-off arrival animation hangs on.
 */
function useLoop(ref: React.RefObject<HTMLElement | null>, n: number, ms: number): [number, boolean] {
  const seen = useOnScreen(ref);
  const [i, setI] = useState(() => (calm() ? n - 1 : 0));
  // Latched, not the live value: scrolling back up past a tile should not play its arrival again.
  const [arrived, setArrived] = useState(false);
  useEffect(() => { if (seen) setArrived(true); }, [seen]);
  // Only the first appearance gets the lead-in; coming back to a loop already under way just carries on.
  const started = useRef(false);
  useEffect(() => {
    if (!seen || calm()) return;
    let t = window.setTimeout(function tick() {
      setI((x) => (x + 1) % n);
      t = window.setTimeout(tick, ms);
    }, started.current ? ms : LEAD_MS);
    started.current = true;
    return () => window.clearTimeout(t);
  }, [seen, n, ms]);
  return [i, arrived];
}

const TEAMS = ["Aces", "Bulls", "Chargers", "Dynamos"];
const GRID_STEPS: { text: string; set: [number, number, string][] }[] = [
  { text: "Four teams, each playing the other three once. Read across: W means the team on the left won.", set: [] },
  { text: "Two results are given: Aces beat Bulls, and Chargers drew with Dynamos.", set: [[0, 1, "W"], [2, 3, "D"]] },
  { text: "Bulls won twice. They lost to Aces, so they beat Chargers and Dynamos.", set: [[1, 2, "W"], [1, 3, "W"]] },
  { text: "Dynamos beat Aces, so Aces made their 4 points with a draw against Chargers. Every result is placed.", set: [[3, 0, "W"], [0, 2, "D"]] },
];
const FLIP: Record<string, string> = { W: "L", L: "W", D: "D" };

/** A small results grid filling in step by step, as an LR walkthrough does. */
function GridDemo() {
  const box = useRef<HTMLDivElement>(null);
  const [step, arrived] = useLoop(box, GRID_STEPS.length, 2600);
  const cells = new Map<string, [string, boolean]>();
  GRID_STEPS.slice(0, step + 1).forEach((s, k) => s.set.forEach(([a, b, r]) => {
    cells.set(`${a}-${b}`, [r, k === step]);
    cells.set(`${b}-${a}`, [FLIP[r], k === step]);
  }));
  useGsap(box, (gsap, el) => {
    gsap.from(el.querySelectorAll("[data-fresh]"), { opacity: 0, scale: 0.6, duration: 0.45, stagger: 0.08, ease: "back.out(2)" });
  }, [step]);
  // Arriving at a grid with nothing in it yet read as a demo that had stalled, so the empty grid draws itself in
  // across the tile: there is motion from the moment it is on screen, and the first line has time to be read.
  useGsap(box, (gsap, el) => {
    if (!arrived) return;
    gsap.from(el.querySelectorAll("th, td > div"), { opacity: 0, scale: 0.8, duration: 0.4, ease: "power2.out", stagger: 0.022 });
  }, [arrived]);
  return (
    <div ref={box} className="flex flex-col gap-5">
        <p className="min-h-[3.5rem] text-base" aria-live="polite">{GRID_STEPS[step].text}</p>
        <table className="w-fit border-separate border-spacing-1.5 text-center">
          <thead><tr><td />{TEAMS.map((t) => <th key={t} scope="col" className="px-1 text-sm font-semibold text-muted-foreground">{t[0]}</th>)}</tr></thead>
          <tbody>
            {TEAMS.map((t, a) => (
              <tr key={t}>
                <th scope="row" className="pr-3 text-left text-base font-semibold">{t}</th>
                {TEAMS.map((_, b) => {
                  if (a === b) return <td key={b}><div className="size-12 rounded-md bg-[linear-gradient(to_top_right,transparent_calc(50%-1px),color-mix(in_oklab,var(--muted-foreground)_45%,transparent)_50%,transparent_calc(50%+1px))]" aria-label="No match" /></td>;
                  const c = cells.get(`${a}-${b}`);
                  return (
                    <td key={`${b}-${c?.[0] ?? ""}`}>
                      <div data-fresh={c?.[1] || undefined} className={cn("flex size-12 items-center justify-center rounded-md text-lg font-semibold", c?.[1] ? "bg-highlight-soft" : "bg-secondary")}>{c?.[0]}</div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        {/* Where the loop has got to, not a caption explaining the picture: the tile's own line already says
            seats, grids and brackets fill in step by step. */}
        <p className="text-sm text-muted-foreground">Step {step + 1} of {GRID_STEPS.length}</p>
    </div>
  );
}

const REDO = [
  { at: "Today", text: "You miss a para jumble. It goes into your redo queue.", ok: false },
  { at: "Day 1", text: "It comes back the next day. You get it right.", ok: true },
  { at: "Day 3", text: "Back again two days later. Right again, two in a row.", ok: true },
  { at: "Day 7", text: "Three in a row. It leaves the queue: learned, not just seen.", ok: true },
];

/** A missed question coming back on days 1, 3 and 7. */
function RedoDemo() {
  const box = useRef<HTMLDivElement>(null);
  const [step, arrived] = useLoop(box, REDO.length, 2200);
  useGsap(box, (gsap, el) => {
    gsap.from(el.querySelector("[data-now]"), { scale: 0.4, opacity: 0, duration: 0.5, ease: "back.out(2.2)" });
    gsap.from(el.querySelector("[data-say]"), { opacity: 0, y: 6, duration: 0.35 });
  }, [step]);
  // The line the question travels along draws itself and the days land on it, so the tile is moving on arrival
  // rather than holding its first frame (see GridDemo).
  useGsap(box, (gsap, el) => {
    if (!arrived) return;
    gsap.from(el.querySelector("[data-rail]"), { scaleX: 0, transformOrigin: "0% 50%", duration: 0.6, ease: "power2.out" });
    // The step's own ring is left to the per-step animation above, so the two do not fight over one element.
    gsap.from(el.querySelectorAll("li > span:not([data-now])"), { opacity: 0, y: 8, duration: 0.4, stagger: 0.06, ease: "power2.out" });
  }, [arrived]);
  return (
    <div ref={box} className="flex flex-col gap-8">
        <p data-say className="min-h-[3.5rem] text-base" aria-live="polite">{REDO[step].text}</p>
        <ol className="relative grid grid-cols-4">
          {/* The line the question travels along. */}
          <span data-rail className="absolute top-6 right-[12.5%] left-[12.5%] h-0.5 bg-secondary" aria-hidden />
          {REDO.map((r, k) => {
            const done = k <= step;
            return (
              <li key={r.at} className="relative flex flex-col items-center gap-2 text-center">
                <span key={k === step ? `on-${step}` : "off"} data-now={k === step || undefined}
                  className={cn("flex size-12 items-center justify-center rounded-full", !done ? "bg-secondary" : r.ok ? "bg-success text-white" : "bg-danger text-white", k === step && "ring-4 ring-highlight")}>
                  {done && (r.ok ? <Check className="size-5" aria-label="right" /> : <X className="size-5" aria-label="missed" />)}
                </span>
                <span className={cn("text-base", k === step ? "font-semibold" : "text-muted-foreground")}>{r.at}</span>
              </li>
            );
          })}
        </ol>
        <p className="text-sm text-muted-foreground">Every question you miss in RC, VA or critical reasoning joins the queue on its own.</p>
    </div>
  );
}

/** The real VARC timetable for today, rebuilt as the student picks how much time they have. */
function PlanDemo() {
  const { state } = useStore();
  const [mins, setMins] = useState<"30" | "60" | "90" | "120">("60");
  const box = useRef<HTMLDivElement>(null);
  const t = todayIso();
  const blocks = buildDay(SECTION_BY_ID.varc, state, t, +mins, { today: t, noCarry: true });
  const total = blocks.reduce((s, b) => s + b.mins, 0) || 1;
  useGsap(box, (gsap, el) => {
    gsap.from(el.querySelectorAll("[data-bar]"), { scaleX: 0, transformOrigin: "0% 50%", duration: 0.55, stagger: 0.07, ease: "power3.out" });
  }, [mins]);
  return (
    <div ref={box} className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start lg:gap-12">
        <div className="flex flex-col gap-3">
          <p className="text-base">How much time do you have for VARC today?</p>
          <Segmented label="Minutes today" value={mins} onChange={setMins} options={[["30", "30 min"], ["60", "1 hour"], ["90", "1½ hours"], ["120", "2 hours"]]} />
          {/* The honest note stays (this is the real timetable, not a mock-up); the catch-up rule is the next tile's. */}
          <p className="text-sm text-muted-foreground">This is today&rsquo;s real plan, with the core task first.</p>
        </div>
        <div className="flex flex-col gap-5">
        <div className="flex h-12 w-full gap-1 overflow-hidden rounded-lg" aria-hidden>
          {blocks.map((b) => <span key={b.key} data-bar className={cn("h-full rounded-md", b.pri === 1 ? "bg-highlight" : "bg-secondary")} style={{ width: `${(100 * b.mins) / total}%` }} />)}
        </div>
        <ol className="flex flex-col gap-2">
          {blocks.map((b) => (
            <li key={b.key} className="flex items-baseline justify-between gap-4 text-base">
              <span className={cn(b.pri === 1 && "font-semibold")}>{b.name}{b.pri === 1 && <span className="font-normal text-muted-foreground">, core</span>}</span>
              <span className="tabular-nums text-muted-foreground">{b.mins} min</span>
            </li>
          ))}
        </ol>
        </div>
    </div>
  );
}

/** A bento tile: a two-tone title over a demo that is working. A soft light follows the pointer across it. */
function Tile({ lead, rest, className, children }: { lead: string; rest: string; className?: string; children: ReactNode }) {
  const move = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <article onPointerMove={move} className={cn("group relative flex flex-col gap-7 overflow-hidden rounded-2xl bg-card p-6 sm:p-8", className)}>
      <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(26rem_circle_at_var(--mx,50%)_var(--my,0%),color-mix(in_oklab,var(--primary)_9%,transparent),transparent_70%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100 motion-reduce:transition-none" aria-hidden />
      {/* The two-tone head is the page's section device (docs/design/home-v2.md, from Stripe). At tile size it made
          four chunky two- and three-line headings in one screen, so a tile keeps the claim as its title and puts the
          detail on its own line: the device stays special where the type is big enough to carry it. */}
      <div className="relative flex max-w-[40ch] flex-col gap-1.5">
        <h3 className="text-heading leading-snug font-bold">{lead.replace(/\.$/, "")}</h3>
        <p className="text-base text-muted-foreground">{rest}</p>
      </div>
      <div className="relative flex flex-1 flex-col">{children}</div>
    </article>
  );
}

/** The practice, shown working: four tiles, all running at once (Stripe's and Vercel's bentos, D42). */
export function Showcase() {
  return (
    <section aria-labelledby="show-h" className="flex flex-col gap-10">
      <Head id="show-h" lead="Practice that shows its working." rest="Every option explained, every set solved on a picture, every mistake brought back." />
      <div className="grid gap-3 lg:grid-cols-6">
        <Tile lead="Today's passage." rest="One RC for everyone, every day." className="lg:col-span-3">
          <TodaysPassage level="h4" className="flex-1 rounded-none bg-transparent px-0 py-0 sm:px-0 sm:py-0" />
        </Tile>
        <Tile lead="Logic sets, solved on a picture." rest="Seats, grids and brackets fill in step by step." className="lg:col-span-3"><GridDemo /></Tile>
        <Tile lead="Mistakes come back." rest="After 1, 3 and 7 days, until you get them right three times." className="lg:col-span-2"><RedoDemo /></Tile>
        <Tile lead="A plan that fits today." rest="Tell it your minutes; the timetable reshapes." className="lg:col-span-4"><PlanDemo /></Tile>
      </div>
    </section>
  );
}

/** The library in big numbers, counting up once when they scroll into view. The final values are in the page from the start. */
export function Numbers() {
  const box = useRef<HTMLElement>(null);
  const nums: [number, string][] = [
    [RC_CATALOG.length, "RC passages, a new one each day"],
    [VA_CATALOG.length, "VA paragraphs for summary, insertion, odd one out and jumbles"],
    [LR_CATALOG.length, "logic sets, each solved on a picture"],
    [0, "rupees. No sign-up and no ads"],
  ];
  useEffect(() => {
    const el = box.current;
    if (!el || calm()) return;
    let kill = () => {};
    let gone = false;
    loadScrollTrigger().then(({ gsap, ScrollTrigger }) => {
      if (gone) return;
      const outs = [...el.querySelectorAll<HTMLElement>("[data-count]")];
      const st = ScrollTrigger.create({
        trigger: el, start: "top 85%", once: true,
        onEnter: () => outs.forEach((o, i) => {
          const n = +o.dataset.count!, v = { x: 0 };
          if (!n) return;
          gsap.to(v, { x: n, duration: 1.2, delay: i * 0.1, ease: "power2.out", onUpdate: () => { o.textContent = String(Math.round(v.x)); } });
        }),
      });
      kill = () => st.kill();
    }, () => {});
    return () => { gone = true; kill(); };
  }, []);
  return (
    <section ref={box} aria-labelledby="nums-h" className="flex flex-col gap-8">
      <Head id="nums-h" lead="Written for this site." rest="Every answer is checked by tests before it ships." />
      <dl className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
        {nums.map(([n, label]) => (
          <div key={label} className="flex flex-col gap-3 border-t border-border pt-6">
            <dt className="sr-only">{label}</dt>
            <dd className="text-[clamp(3.25rem,1.8rem+4vw,6.5rem)] leading-none font-extrabold tracking-[-0.05em] tabular-nums" data-count={n}>{n}</dd>
            <dd className="max-w-[22ch] text-base text-muted-foreground">{label}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** The wordmark's type, shared by the striped word and the highlighted copy laid exactly over it. */
const WORD = "text-center text-[clamp(7rem,30vw,27rem)] leading-[0.78] font-black tracking-[-0.07em]";

/** Bits of the site the trail is made of: passages, question types, marks, the redo queue, a seat in a set. */
const TRAIL: { t: string; tone: "paper" | "ink" | "mark" }[] = [
  { t: "Para jumble", tone: "paper" },
  { t: "+3", tone: "ink" },
  { t: RC_CATALOG[0]?.title ?? "Today's passage", tone: "paper" },
  { t: "TITA: 29", tone: "mark" },
  { t: "Day 7: cleared", tone: "paper" },
  { t: "Odd sentence out", tone: "ink" },
  { t: RC_CATALOG[7]?.title ?? "RC of the day", tone: "paper" },
  { t: "99th percentile", tone: "mark" },
  { t: "Bulls beat Chargers", tone: "paper" },
  { t: "Seat 4: Nisha", tone: "ink" },
  { t: RC_CATALOG[15]?.title ?? "A new passage", tone: "paper" },
  { t: "Core: one RC, 20 min", tone: "mark" },
];
const TONE = { paper: "bg-card text-foreground", ink: "bg-primary text-primary-foreground", mark: "bg-highlight text-highlight-foreground" };

/**
 * The closing wordmark (Poolside's striped word, Preparoo's trail). With a mouse, the pointer is a highlighter: the
 * stripes turn solid yellow round it, and moving it drops a trail of cards from the site that pop in and fall away.
 * On a touch screen a tap drops one card. Decoration only; under reduced motion it stays a still striped word.
 */
function Wordmark() {
  const box = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLSpanElement | null)[]>([]);
  useEffect(() => {
    const el = box.current;
    if (!el || calm()) return;
    let gsap: Gsap | null = null, gone = false, n = 0, last: { x: number; y: number } | null = null;
    loadGsap().then((g) => { if (!gone) gsap = g; }, () => {});
    const at = (e: globalThis.PointerEvent) => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const drop = (x: number, y: number, dx: number, dy: number) => {
      const c = cards.current[n % TRAIL.length];
      if (!gsap || !c) return;
      n++;
      gsap.killTweensOf(c);
      gsap.set(c, { x, y, xPercent: -50, yPercent: -50, opacity: 0, scale: 0.55, rotation: gsap.utils.random(-12, 12), zIndex: n });
      gsap.timeline()
        .to(c, { opacity: 1, scale: 1, duration: 0.28, ease: "back.out(2.2)" })
        .to(c, { x: x + dx * 0.5, y: y + dy * 0.5 + 40, opacity: 0, scale: 0.8, rotation: `+=${gsap.utils.random(-10, 10)}`, duration: 0.75, ease: "power2.in" }, "+=0.3");
    };
    const move = (e: globalThis.PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const p = at(e);
      el.style.setProperty("--mx", `${p.x}px`);
      el.style.setProperty("--my", `${p.y}px`);
      if (!last) { last = p; return; }
      const dx = p.x - last.x, dy = p.y - last.y;
      if (Math.hypot(dx, dy) > 85) { drop(p.x, p.y, dx, dy); last = p; }
    };
    const leave = () => { last = null; };
    const tap = (e: globalThis.PointerEvent) => { if (e.pointerType !== "mouse") { const p = at(e); drop(p.x, p.y, 0, -40); } };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointerdown", tap);
    return () => {
      gone = true;
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointerdown", tap);
      gsap?.killTweensOf(cards.current);
    };
  }, []);
  return (
    <div ref={box} className="group relative -mb-4 overflow-x-clip select-none" aria-hidden>
      <p data-stripes className={cn(WORD, "bg-[repeating-linear-gradient(to_bottom,var(--wm)_0_3px,transparent_3px_8px)] bg-clip-text text-transparent [--wm:color-mix(in_oklab,var(--muted-foreground)_75%,transparent)]")}>99ile</p>
      {/* The highlighter: the same word in solid yellow, shown only in a soft circle round the pointer. */}
      <p className={cn(WORD, "pointer-events-none absolute inset-0 text-highlight opacity-0 transition-opacity duration-300 [mask-image:radial-gradient(circle_9rem_at_var(--mx,50%)_var(--my,50%),#000_30%,transparent_72%)] group-hover:opacity-100 motion-reduce:hidden")}>99ile</p>
      <div className="pointer-events-none absolute inset-0">
        {TRAIL.map((c, i) => (
          <span key={i} ref={(x) => { cards.current[i] = x; }} className={cn("absolute top-0 left-0 max-w-[16rem] truncate rounded-xl px-4 py-2.5 text-base font-semibold opacity-0", TONE[c.tone])}>{c.t}</span>
        ))}
      </div>
    </div>
  );
}

/** Lights the words of `el` from faint to full ink as it scrolls up the screen (Apple's and Linear's statements). */
function useReadAlong(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el || calm()) return;
    let gone = false, kill = () => {};
    loadScrollTrigger().then(({ gsap }) => {
      if (gone) return;
      const tw = gsap.fromTo(el.querySelectorAll("[data-word]"), { opacity: 0.16 }, { opacity: 1, stagger: 0.05, ease: "none", scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 48%", scrub: 0.4 } });
      kill = () => { tw.scrollTrigger?.kill(); tw.kill(); };
    }, () => {});
    return () => { gone = true; kill(); };
  }, [ref]);
}

const words = (text: string) => text.split(" ").map((w, i) => <span key={i} data-word>{w} </span>);

const STATEMENT = "99ile is a free CAT coach built on one idea: a little every day, done well, beats a lot done once in a while. Every passage and question is written for this site, checked by tests, and explained option by option.";

/** About: the idea as one statement that lights up as it is read, over four short points. */
export function Statement() {
  const p = useRef<HTMLHeadingElement>(null);
  useReadAlong(p);
  const points: [string, string][] = [
    ["A plan that fits your day", "Tell it 30 minutes or 3 hours. The timetable reshapes, and a missed core task comes back as a catch-up."],
    ["A reason for every option", "Each wrong option names its trap, so you learn why it looked right."],
    ["Mistakes come back", "Every missed question returns after 1, 3 and 7 days, until you get it right three times in a row."],
    ["Private and free", "No sign-up and no ads. Progress stays in your browser, works offline, and backs up in Settings."],
  ];
  return (
    <section id="about" aria-labelledby="about-h" className="flex scroll-mt-24 flex-col gap-12 lg:gap-16">
      {/* The statement is the heading. A small grey "About 99ile" above it named what came next and nothing more,
          which is the eyebrow every generated page opens a section with; the sentence itself says it better. */}
      <h2 id="about-h" ref={p} className="max-w-[34ch] text-[clamp(1.75rem,0.9rem+2.6vw,3.5rem)] leading-[1.12] font-extrabold tracking-[-0.035em]">{words(STATEMENT)}</h2>
      <dl className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
        {points.map(([title, detail]) => (
          <div key={title} className="flex flex-col gap-2 border-t border-border pt-5">
            <dt className="text-heading font-semibold">{title}</dt>
            <dd className="text-base text-muted-foreground">{detail}</dd>
          </div>
        ))}
      </dl>
      <p className="text-base text-muted-foreground">The name is the goal, the 99th percentile.</p>

      {/* The build, posted as it happens. One block, the handle set large: the page's one invitation to come along. */}
      <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer"
        className="group flex flex-col gap-5 rounded-2xl bg-card p-6 transition-colors hover:bg-accent active:bg-primary/15 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-reduce:transition-none sm:flex-row sm:items-center sm:justify-between sm:gap-10 sm:p-8">
        <span className="flex min-w-0 flex-col gap-2">
          <span className="text-[clamp(1.5rem,0.9rem+1.8vw,2.5rem)] leading-[1.1] font-extrabold tracking-[-0.03em]">{INSTAGRAM_HANDLE}</span>
          <span className="measure text-base text-muted-foreground">Every new set, every redesign and what broke on the way, posted as it happens. Tell us what to build next &mdash; let&rsquo;s build it together.</span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-2 text-base font-semibold text-primary">
          <span className="[&_svg]:size-5" aria-hidden><IconInstagram /></span>
          Follow on Instagram
          <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none" aria-hidden />
          <span className="sr-only"> (opens in a new tab)</span>
        </span>
      </a>
    </section>
  );
}

/**
 * The closing line, title left and the way in right, then the wordmark. The highlighter sweeps under the last words as
 * they scroll into view, and the wordmark's stripes drift with the scroll; under reduced motion both stand still.
 */
export function Closing({ to, label }: { to: string; label: string }) {
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = box.current;
    const mark = el?.querySelector<HTMLElement>("[data-sweep]");
    const stripes = el?.querySelector<HTMLElement>("[data-stripes]");
    if (!el || !mark || !stripes || calm()) return;
    let gone = false, kill = () => {};
    loadScrollTrigger().then(({ gsap }) => {
      if (gone) return;
      const sweep = gsap.fromTo(mark, { backgroundSize: "0% 100%" }, { backgroundSize: "100% 100%", ease: "none", scrollTrigger: { trigger: el, start: "top 85%", end: "top 40%", scrub: 0.5 } });
      const drift = gsap.fromTo(stripes, { backgroundPositionY: "0px" }, { backgroundPositionY: "80px", ease: "none", scrollTrigger: { trigger: stripes, start: "top bottom", end: "bottom top", scrub: true } });
      kill = () => { [sweep, drift].forEach((t) => { t.scrollTrigger?.kill(); t.kill(); }); };
    }, () => {});
    return () => { gone = true; kill(); };
  }, []);
  return (
    <section ref={box} aria-label="One more thing" className="flex flex-col gap-14 pt-6 lg:gap-20 lg:pt-12">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end">
        <p className="max-w-[13ch] text-[clamp(2.75rem,1.1rem+5.4vw,7rem)] leading-[0.96] font-extrabold tracking-[-0.05em]">
          A little every day,{" "}
          <mark data-sweep className="rounded-[0.12em] bg-transparent bg-[linear-gradient(var(--highlight-soft),var(--highlight-soft))] bg-no-repeat px-[0.08em] text-foreground [background-size:100%_100%] [box-decoration-break:clone] [-webkit-box-decoration-break:clone]">done well.</mark>
        </p>
        <div className="flex flex-col items-start gap-6 lg:pb-3">
          <p className="max-w-[40ch] text-lg text-foreground/80">That is the whole method. The plan keeps each day small; the explanations make each one count.</p>
          <LinkButton to={to} size="lg" className="min-w-48">{label}</LinkButton>
        </div>
      </div>
      <Wordmark />
    </section>
  );
}

/**
 * The Chrome extension (F53), on computers only: phones cannot run extensions. What it does in one line, the way to
 * get it, and a drawing of the panel beside an article with a passage selected.
 */
export function ExtensionBand() {
  return (
    <section aria-labelledby="ext-h" className="hidden items-center gap-16 rounded-2xl bg-card p-12 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col gap-6">
        <h2 id="ext-h" className="text-[2.5rem] leading-[1.06] font-extrabold tracking-[-0.03em] text-balance">
          Practise on any page you're reading. <span className="font-bold text-muted-foreground">The 99ile extension for Chrome, free.</span>
        </h2>
        <p className="measure text-lg text-foreground/85">
          Select a passage on any site and click “Add to RC set”. 99ile opens beside the article with four CAT-style questions, and in review the line that decides each answer is highlighted on the page. Same account, nothing to pay.
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <GetExtension size="lg" />
          <span className="text-sm text-muted-foreground">Chrome, Edge and Brave on a computer.</span>
        </div>
      </div>
      <BrowserDrawing />
    </section>
  );
}

/** A browser with an article on the left (a passage selected, the button beside it) and 99ile's panel on the right. */
function BrowserDrawing() {
  const bar = (w: string, tone = "bg-foreground/12") => <span className={cn("block h-2.5 rounded-sm", tone)} style={{ width: w }} />;
  return (
    <div aria-hidden className="overflow-hidden rounded-xl bg-background ring-1 ring-foreground/10">
      <div className="flex h-9 items-center gap-1.5 bg-muted px-3">
        <i className="size-2.5 rounded-full bg-foreground/20" /><i className="size-2.5 rounded-full bg-foreground/20" /><i className="size-2.5 rounded-full bg-foreground/20" />
        <span className="ml-3 h-5 flex-1 rounded-full bg-background" />
      </div>
      <div className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-2.5 p-6">
          <span className="mb-2 block h-4 w-3/4 rounded-sm bg-foreground/25" />
          {bar("94%")}{bar("88%")}{bar("96%", "bg-highlight/80")}{bar("91%", "bg-highlight/80")}{bar("58%", "bg-highlight/80")}
          <span className="my-1 flex w-fit items-center gap-1.5 self-center rounded-md bg-primary px-2.5 py-1.5 text-sm font-semibold text-primary-foreground">Add to RC set</span>
          {bar("90%")}{bar("84%")}{bar("72%")}
        </div>
        <div className="flex flex-col gap-2.5 bg-muted p-4">
          <span className="text-sm font-semibold">99ile</span>
          <span className="block h-3 w-4/5 rounded-sm bg-foreground/25" />
          {["", "ring-2 ring-primary", "", ""].map((ring, i) => (
            <span key={i} className={cn("flex items-center gap-2 rounded-md bg-background px-2.5 py-2", ring)}>
              <i className={cn("grid size-4 shrink-0 place-items-center rounded-full", i === 1 ? "bg-primary" : "bg-secondary")} />
              <span className="block h-2 flex-1 rounded-sm bg-foreground/12" />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

const STATUS = { official: ["Official", "success"], reported: ["Reported", "warning"], expected: ["Expected", "warning"], tip: ["Tip", "secondary"] } as const;

export function LatestUpdates() {
  const latest = [...UPDATES].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);
  const [featured, ...rest] = latest;
  if (!featured) return null;
  const [featuredLabel, featuredVariant] = STATUS[featured.status];
  return (
    <Section title="Latest updates" action={<ArrowLink to="/updates">All updates</ArrowLink>}>
      <div className="flex flex-col gap-2">
        <article className="flex flex-col gap-3 rounded-xl bg-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{featured.exam}</Badge>
            <Badge variant={featuredVariant}>{featuredLabel}</Badge>
            <span className="text-sm text-muted-foreground">{shortDate(featured.date)}</span>
          </div>
          <h3 className="text-heading font-semibold leading-snug">{featured.title}</h3>
          <p className="line-clamp-2 text-base leading-relaxed text-muted-foreground">{featured.body}</p>
          <ArrowLink to="/updates" className="pt-1">Read the update</ArrowLink>
        </article>
        {rest.length > 0 && <ul className="flex flex-col gap-1" aria-label="More recent updates">
          {rest.map((u) => {
            const [label, variant] = STATUS[u.status];
            return <li key={u.id}>
              <Link to="/updates" className="group flex flex-col gap-2 rounded-lg px-3 py-3 transition-colors hover:bg-card sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <span className="min-w-0 text-base font-semibold leading-snug group-hover:text-primary">{u.title}</span>
                <span className="flex shrink-0 items-center gap-2 text-sm text-muted-foreground"><Badge variant={variant}>{label}</Badge>{shortDate(u.date)}</span>
              </Link>
            </li>;
          })}
        </ul>}
      </div>
    </Section>
  );
}
