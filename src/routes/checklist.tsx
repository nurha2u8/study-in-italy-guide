import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import raw from "@/data/universities.json";
import { generateChecklist, type ChecklistResult, type Status } from "@/lib/checklist.functions";

export const Route = createFileRoute("/checklist")({
  head: () => ({
    meta: [
      { title: "Personal study & arrival checklist for Italy" },
      { name: "description", content: "Pick your Italian university, degree level and application stage to get a personalised step-by-step checklist with official source links." },
      { property: "og:title", content: "Your personal study-in-Italy checklist" },
      { property: "og:description", content: "Step-by-step application, visa and arrival checklist with official links." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Checklist,
});

const unis = [...(raw as { slug: string; name: string }[])].sort((a, b) => a.name.localeCompare(b.name));
const STATUSES: [Status, string][] = [
  ["researching", "Researching / not applied yet"], ["applied", "Applied, waiting for result"],
  ["offer", "Got my offer letter"], ["visa", "Visa applied / approved"], ["arrived", "Already in Italy"],
];

function Checklist() {
  const run = useServerFn(generateChecklist);
  const [slug, setSlug] = useState(unis[0]?.slug ?? "");
  const [level, setLevel] = useState("masters");
  const [status, setStatus] = useState<Status>("researching");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<ChecklistResult | null>(null);
  const [done, setDone] = useState<Set<number>>(new Set());

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setRes(null); setDone(new Set());
    try { setRes(await run({ data: { slug, level, status, notes } })); }
    catch (err) { setRes({ university: null, items: [], error: err instanceof Error ? err.message : "Something went wrong." }); }
    finally { setBusy(false); }
  }
  const phases = [...new Set(res?.items.map((i) => i.phase) ?? [])];
  const toggle = (i: number) => setDone((d) => { const n = new Set(d); n.has(i) ? n.delete(i) : n.add(i); return n; });

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-4xl font-bold">My study & arrival checklist</h1>
      <p className="mt-2 text-muted-foreground">Tell us where you're going and how far along you are. AI builds a step-by-step list linked to official sources — always confirm dates and fees there.</p>
      <form onSubmit={submit} className="mt-8 grid gap-4 rounded-2xl border bg-card p-6 shadow-soft sm:grid-cols-3">
        <label className="grid gap-1 text-sm font-semibold sm:col-span-3">Target university
          <select value={slug} onChange={(e) => setSlug(e.target.value)} className="rounded-lg border bg-background p-3 font-normal">
            {unis.map((u) => <option key={u.slug} value={u.slug}>{u.name}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-semibold">Degree level
          <select value={level} onChange={(e) => setLevel(e.target.value)} className="rounded-lg border bg-background p-3 font-normal">
            <option value="bachelors">Bachelor's</option><option value="masters">Master's</option><option value="phd">PhD</option>
          </select>
        </label>
        <label className="grid gap-1 text-sm font-semibold sm:col-span-2">Application status
          <select value={status} onChange={(e) => setStatus(e.target.value as Status)} className="rounded-lg border bg-background p-3 font-normal">
            {STATUSES.map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-semibold sm:col-span-3">Anything else? (optional)
          <input value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={400} placeholder="e.g. from Bangladesh, need a scholarship, arriving in September" className="rounded-lg border bg-background p-3 font-normal" />
        </label>
        <button disabled={busy} className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground disabled:opacity-60 sm:col-span-3">
          {busy ? "Building your checklist…" : "Create my checklist"}
        </button>
      </form>

      {res?.error && <p className="mt-6 rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-destructive">{res.error}</p>}
      {res && !res.error && (
        <div className="mt-8">
          <h2 className="text-2xl font-bold">Checklist for {res.university}</h2>
          <p className="text-sm text-muted-foreground">{done.size} of {res.items.length} done</p>
          {phases.map((ph) => (
            <section key={ph} className="mt-6">
              <h3 className="text-lg font-bold text-olive">{ph}</h3>
              <ul className="mt-2 grid gap-3">
                {res.items.map((it, i) => it.phase !== ph ? null : (
                  <li key={i} className="flex gap-3 rounded-2xl border bg-card p-4">
                    <input type="checkbox" checked={done.has(i)} onChange={() => toggle(i)} className="mt-1 h-5 w-5" aria-label={`Mark "${it.task}" done`} />
                    <div>
                      <p className={`font-semibold ${done.has(i) ? "line-through opacity-60" : ""}`}>{it.task}</p>
                      <p className="mt-1 text-sm">{it.detail}</p>
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                        {it.sources.length === 0 && <span className="text-destructive">⚠ No official source — verify independently</span>}
                        {it.sources.map((s) => s.url.startsWith("/")
                          ? <a key={s.url} href={s.url} className="text-primary underline">{s.title}</a>
                          : <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="text-primary underline">{s.title} ↗</a>)}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
