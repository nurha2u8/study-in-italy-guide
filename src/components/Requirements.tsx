import reqs from "@/data/requirements.json";
import { ProgrammeRequirements } from "@/components/ProgrammeRequirements";
import { formatCgpaDisplay, formatEnglishDisplay } from "@/data/universities";

type Level = { gpa: string | null; ielts: string | null; ielts_nblt?: string | null; other_english: string | null; tests: string | null };
type Req = { slug: string; bachelor: Level | null; master: Level | null; notes: string | null; sources: string[] };
const ROWS: [keyof Level, string][] = [["gpa", "CGPA / GPA"], ["ielts", "IELTS overall"], ["ielts_nblt", "IELTS no band less than"], ["other_english", "Other English proof (TOEFL, MOI…)"], ["tests", "Entrance tests"]];

export function Requirements({ slug, cgpa, english }: { slug: string; cgpa: string; english: string }) {
  const r = (reqs as Req[]).find((x) => x.slug === slug);
  return (
    <section className="mt-12">
      <h2 className="text-2xl font-bold">Entry requirements</h2>
      <p className="mt-2 text-sm text-muted-foreground">From our list: {formatCgpaDisplay(cgpa)} · {formatEnglishDisplay(english)}. Details below are from official sources where found; empty means not published centrally – it usually varies by programme.</p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {(["bachelor", "master"] as const).map((lvl) => (
          <div key={lvl} className="rounded-xl border bg-card p-5">
            <h3 className="font-semibold">{lvl === "bachelor" ? "Bachelor's" : "Master's"}</h3>
            <dl className="mt-3 grid gap-2 text-sm">
              {ROWS.map(([k, label]) => (
                <div key={k}>
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd>{r?.[lvl]?.[k] ?? <span className="text-muted-foreground">Check programme page</span>}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
      {r?.notes && <p className="mt-3 text-sm">{r.notes}</p>}
      {r?.sources?.length ? (
        <p className="mt-2 text-xs text-muted-foreground">Sources: {r.sources.map((s, i) => <span key={s}>{i ? ", " : ""}<a href={s} target="_blank" rel="noopener noreferrer" className="underline">{new URL(s).hostname}</a></span>)}</p>
      ) : null}
      <ProgrammeRequirements slug={slug} />
    </section>
  );
}
