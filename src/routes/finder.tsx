import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { matchProgrammes, type Level, type Match } from "@/lib/match.functions";

export const Route = createFileRoute("/finder")({
  head: () => ({
    meta: [
      { title: "AI programme finder – English-taught degrees in Italy" },
      { name: "description", content: "Describe your interests, degree level and preferred city to find matching English-taught programmes at Italian universities, with official source links." },
      { property: "og:title", content: "AI programme finder for studying in Italy" },
      { property: "og:description", content: "Find matching bachelor's, master's and PhD programmes in Italy with official links." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Finder,
});

const levelLabel: Record<string, string> = { bachelors: "Bachelor's", masters: "Master's", phd: "PhD" };

function Finder() {
  const run = useServerFn(matchProgrammes);
  const [interests, setInterests] = useState("");
  const [level, setLevel] = useState<Level>("masters");
  const [location, setLocation] = useState("");
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<{ matches: Match[]; note: string | null; error: string | null } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setRes(null);
    try { setRes(await run({ data: { interests, level, location } })); }
    catch (err) { setRes({ matches: [], note: null, error: err instanceof Error ? err.message : "Something went wrong." }); }
    finally { setBusy(false); }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-4xl font-bold">Programme finder</h1>
      <p className="mt-2 text-muted-foreground">Tell us what you want to study. AI picks matching programmes only from our university listings — always confirm on the official link.</p>
      <form onSubmit={submit} className="mt-8 grid gap-4 rounded-2xl border bg-card p-6 shadow-soft">
        <label className="grid gap-1 text-sm font-semibold">Subject interests
          <textarea required value={interests} onChange={(e) => setInterests(e.target.value)} rows={3} maxLength={600}
            placeholder="e.g. data science, AI and business analytics" className="rounded-lg border bg-background p-3 font-normal" />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-semibold">Degree level
            <select value={level} onChange={(e) => setLevel(e.target.value as Level)} className="rounded-lg border bg-background p-3 font-normal">
              <option value="bachelors">Bachelor's</option><option value="masters">Master's</option>
              <option value="phd">PhD</option><option value="any">Any</option>
            </select>
          </label>
          <label className="grid gap-1 text-sm font-semibold">Preferred city or region
            <input value={location} onChange={(e) => setLocation(e.target.value)} maxLength={100}
              placeholder="e.g. Milan, Tuscany, or leave empty" className="rounded-lg border bg-background p-3 font-normal" />
          </label>
        </div>
        <button disabled={busy} className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground disabled:opacity-60">
          {busy ? "Finding programmes…" : "Find programmes"}
        </button>
      </form>

      {res?.error && <p className="mt-6 rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-destructive">{res.error}</p>}
      {res?.note && <p className="mt-6 text-sm text-muted-foreground">{res.note}</p>}
      {res && !res.error && res.matches.length === 0 && <p className="mt-6">No matching programmes found in our listings. Try broader interests.</p>}

      <div className="mt-6 grid gap-4">
        {res?.matches.map((m, i) => (
          <div key={i} className="rounded-2xl border bg-card p-5 shadow-soft">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h2 className="text-xl font-bold">{m.programme}</h2>
              {m.verified
                ? <span className="rounded-full bg-olive/15 px-3 py-1 text-xs font-semibold text-olive">✓ Checked on official source</span>
                : <span className="rounded-full bg-destructive/15 px-3 py-1 text-xs font-semibold text-destructive">⚠ Unverified — confirm on the university site</span>}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {levelLabel[m.level]} · <Link to="/blog/$slug" params={{ slug: m.slug }} className="text-primary underline">{m.university}</Link> · {m.city}, {m.region}
            </p>
            <p className="mt-2">{m.reason}</p>
            {m.verifiedNote && <p className="mt-1 text-xs text-muted-foreground">{m.verifiedNote}</p>}
            <a href={m.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-semibold text-primary underline">Official source ↗</a>
          </div>
        ))}
      </div>
    </div>
  );
}
