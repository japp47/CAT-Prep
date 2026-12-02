import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Section, Segmented, Stat, Tnum } from "../../components/kit";
import { usageReport, type UsageNamed, type UsageReport } from "../../lib/admin";

const n = (x: number) => x.toLocaleString("en-IN");
const N = ({ v }: { v: number }) => <Tnum>{n(v)}</Tnum>;
const day = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "short" });

/**
 * Usage on the admin page (D5, `lib/usage.ts`, server/internal/usage): daily totals of pages, features, where visits
 * came from, and timed first tries of library sets. Nothing here is about one student; a set's median appears only
 * once it has enough attempts, the same rule the public "rated by the clock" (F109) will use.
 */
export default function UsageView() {
  const [days, setDays] = useState<"7" | "28">("7");
  const [s, setS] = useState<UsageReport | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    setS(null);
    void usageReport(Number(days)).then((r) => (r.ok ? setS(r.data) : setErr(r.message)));
  }, [days]);
  if (err) return <p className="text-base" role="alert">{err}</p>;
  const total = (k: "pages" | "features") => s?.daily.reduce((a, d) => a + d[k], 0) ?? 0;
  return (
    <div className="flex flex-col gap-8">
      <Segmented label="Window" value={days} onChange={setDays} options={[["7", "Last 7 days"], ["28", "Last 28 days"]]} />
      {!s ? <Skeleton className="h-64 w-full" /> : (
        <>
          <div className="grid grid-cols-2 gap-x-6 gap-y-5 rounded-lg bg-card p-5 sm:grid-cols-4 sm:p-6">
            <Stat value={<N v={total("pages")} />} label="Pages opened" />
            <Stat value={<N v={total("features")} />} label="Features used" />
            <Stat value={<N v={s.sets.reduce((a, x) => a + x.attempts, 0)} />} label="Timed first tries of sets" />
            <Stat value={<N v={s.daily.length} />} label={`Days with any count, since ${day(s.from)}`} />
          </div>

          <Section title="Day by day" description="Pages opened and features used, in India's time.">
            {s.daily.length ? (
              <ul className="flex flex-col gap-px overflow-hidden rounded-lg bg-background">
                {[...s.daily].reverse().map((d) => (
                  <li key={d.day} className="flex min-w-0 items-baseline justify-between gap-4 bg-card px-4 py-3">
                    <span className="text-base font-medium">{day(d.day)}</span>
                    <span className="text-base text-muted-foreground"><N v={d.pages} /> pages, <N v={d.features} /> features</span>
                  </li>
                ))}
              </ul>
            ) : <Nothing />}
          </Section>

          <div className="grid items-start gap-8 lg:grid-cols-3">
            <Ranked title="Pages" description="Without ids: every RC set is “/practice/rc”." rows={s.pages} />
            <Ranked title="Features" description="Named actions, such as finishing the setup." rows={s.features} />
            <Ranked title="Where visits came from" description="The first page of each visit. “ref:ig” is our own link tag." rows={s.refs} />
          </div>

          <Section title="Sets, first tries" description={`Whole minutes and right answers from timed first tries. The median shows from ${s.minAttempts} tries.`}>
            {s.sets.length ? (
              <ul className="flex flex-col gap-px overflow-hidden rounded-lg bg-background">
                {s.sets.map((x) => (
                  <li key={x.id + x.version} className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1 bg-card px-4 py-3">
                    <span className="min-w-0 text-base font-medium [overflow-wrap:anywhere]">{x.id}</span>
                    <span className="text-base text-muted-foreground">
                      <N v={x.attempts} /> {x.attempts === 1 ? "try" : "tries"}
                      {x.medianMinutes !== null && x.accuracy !== null ? <>, median <Tnum>{String(x.medianMinutes)}</Tnum> min, <Tnum>{String(Math.round(x.accuracy * 100))}</Tnum>% right</> : ", too few for a median"}
                    </span>
                  </li>
                ))}
              </ul>
            ) : <Nothing />}
          </Section>
        </>
      )}
    </div>
  );
}

function Ranked({ title, description, rows }: { title: string; description: string; rows: UsageNamed[] }) {
  return (
    <Section title={title} description={description}>
      {rows.length ? (
        <ol className="flex flex-col gap-px overflow-hidden rounded-lg bg-background">
          {rows.map((r) => (
            <li key={r.name} className="flex min-w-0 items-baseline justify-between gap-4 bg-card px-4 py-3">
              <span className="min-w-0 text-base [overflow-wrap:anywhere]">{r.name}</span>
              <span className="text-base font-medium"><N v={r.n} /></span>
            </li>
          ))}
        </ol>
      ) : <Nothing />}
    </Section>
  );
}

const Nothing = () => <p className="rounded-lg bg-card px-5 py-4 text-base text-muted-foreground">Nothing counted in this window yet.</p>;
