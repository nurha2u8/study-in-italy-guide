import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState, useMemo, useEffect, useRef } from "react";
import rawUnis from "@/data/universities.json";
import { generateChecklist, type ChecklistResult, type Status } from "@/lib/checklist.functions";

export const Route = createFileRoute("/checklist")({
  head: () => ({
    meta: [
      { title: "Personal Study, Visa & Arrival Checklist – All 47 Italian Universities" },
      { name: "description", content: "Personalized step-by-step checklist for admission, CIMEA, Universitaly, student visa at VFS Dhaka, DSU scholarship, and arrival in Italy. Covers all 47 Italian public universities." },
      { property: "og:title", content: "Your Personal Study-in-Italy Checklist" },
      { property: "og:description", content: "Step-by-step application, visa and arrival checklist with official links." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Checklist,
});

const ALL_UNIS = [...(rawUnis as { slug: string; name: string; city: string; region: string }[])].sort((a, b) =>
  a.name.localeCompare(b.name)
);

const STATUSES: [Status, string][] = [
  ["researching", "1. Researching / not applied yet"],
  ["applied", "2. Applied, waiting for admission result"],
  ["offer", "3. Got offer/admission letter (preparing visa)"],
  ["visa", "4. Visa applied or approved (preparing to travel)"],
  ["arrived", "5. Already arrived in Italy (matriculation & residency)"],
];

function Checklist() {
  const run = useServerFn(generateChecklist);
  const [slug, setSlug] = useState<string>(ALL_UNIS[0]?.slug ?? "polimi");
  const [level, setLevel] = useState<string>("masters");
  const [status, setStatus] = useState<Status>("researching");
  const [notes, setNotes] = useState<string>("");
  const [busy, setBusy] = useState<boolean>(false);
  const [res, setRes] = useState<ChecklistResult | null>(null);
  const [done, setDone] = useState<Set<number>>(new Set());
  const [filterRegion, setFilterRegion] = useState<string>("all");
  const [copySuccess, setCopySuccess] = useState<boolean>(false);

  // Processing timer state
  const [elapsedMs, setElapsedMs] = useState(0);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    if (busy) {
      const start = Date.now();
      timerRef.current = setInterval(() => {
        setElapsedMs(Date.now() - start);
      }, 50);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [busy]);

  const filteredUnis = useMemo(() => {
    if (filterRegion === "all") return ALL_UNIS;
    return ALL_UNIS.filter((u) => u.region.toLowerCase().includes(filterRegion.toLowerCase()));
  }, [filterRegion]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setRes(null);
    setDone(new Set());
    setCopySuccess(false);

    try {
      const result = await run({ data: { slug, level, status, notes } });
      setRes(result);
    } catch (err) {
      setRes({
        university: null,
        items: [],
        error: err instanceof Error ? err.message : "Something went wrong.",
      });
    } finally {
      setBusy(false);
    }
  }

  const phases = [...new Set(res?.items.map((i) => i.phase) ?? [])];
  const toggle = (i: number) =>
    setDone((d) => {
      const n = new Set(d);
      n.has(i) ? n.delete(i) : n.add(i);
      return n;
    });

  const completionPct = res?.items.length
    ? Math.round((done.size / res.items.length) * 100)
    : 0;

  function handleCopyChecklist() {
    if (!res?.items.length) return;
    const text = `📋 Study in Italy Checklist for ${res.university}\n` +
      res.items.map((it, idx) => `${idx + 1}. [${it.phase}] ${it.task}: ${it.detail}`).join("\n\n");
    navigator.clipboard.writeText(text).then(() => {
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2500);
    });
  }

  const elapsedSec = (elapsedMs / 1000).toFixed(1);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="max-w-3xl">
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
          All 47 Italian Universities Available
        </span>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl text-foreground">
          Study & Arrival Checklist
        </h1>
        <p className="mt-3 text-base text-muted-foreground leading-relaxed">
          Select your target Italian university and current application stage. Generate a complete, chronological step-by-step checklist linked to official portals (Universitaly, CIMEA, VFS Global, Questura, Agenzia delle Entrate, and DSU).
        </p>
      </div>

      {/* Generation Form */}
      <form onSubmit={submit} className="mt-8 grid gap-4 rounded-3xl border bg-card p-6 shadow-soft md:p-8 sm:grid-cols-3">
        {/* Region Pre-filter & University Select */}
        <div className="sm:col-span-3 grid gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-bold text-foreground">
              Target Italian University ({filteredUnis.length} of {ALL_UNIS.length} shown)
            </label>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span>Filter Region:</span>
              <select
                value={filterRegion}
                onChange={(e) => setFilterRegion(e.target.value)}
                className="rounded-lg border bg-background px-2 py-1 text-xs font-semibold"
              >
                <option value="all">All Regions (47 Universities)</option>
                <option value="lombardy">Lombardy (Milan, Pavia...)</option>
                <option value="lazio">Lazio (Rome)</option>
                <option value="emilia">Emilia-Romagna (Bologna...)</option>
                <option value="veneto">Veneto (Padua, Venice...)</option>
                <option value="piedmont">Piedmont (Turin)</option>
                <option value="tuscany">Tuscany (Pisa, Florence)</option>
                <option value="campania">Campania (Naples)</option>
                <option value="sicily">Sicily (Messina, Palermo)</option>
              </select>
            </div>
          </div>

          <select
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="rounded-2xl border bg-background p-3.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {filteredUnis.map((u) => (
              <option key={u.slug} value={u.slug}>
                {u.name} — {u.city} ({u.region})
              </option>
            ))}
          </select>
        </div>

        {/* Degree Level */}
        <label className="grid gap-1.5 text-xs font-bold text-foreground">
          Degree Level
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="rounded-xl border bg-background p-3 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="masters">Master's Degree (Laurea Magistrale)</option>
            <option value="bachelors">Bachelor's Degree (Laurea Triennale)</option>
            <option value="phd">PhD / Doctorate</option>
          </select>
        </label>

        {/* Application Stage */}
        <label className="grid gap-1.5 text-xs font-bold text-foreground sm:col-span-2">
          Current Progress Status
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as Status)}
            className="rounded-xl border bg-background p-3 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {STATUSES.map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>

        {/* Additional Student Notes */}
        <label className="grid gap-1.5 text-xs font-bold text-foreground sm:col-span-3">
          Special Notes or Circumstances (Optional)
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={400}
            placeholder="e.g. from Bangladesh, planning to apply for DSU scholarship, IELTS score 6.5, arriving in September..."
            className="rounded-xl border bg-background p-3 text-xs font-normal focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </label>

        <button
          type="submit"
          disabled={busy}
          className="rounded-full bg-primary py-3.5 px-8 text-xs font-bold text-primary-foreground shadow-soft hover:opacity-90 disabled:opacity-50 transition sm:col-span-3 flex items-center justify-center gap-2"
        >
          {busy ? (
            <>
              <span className="animate-spin text-sm">⏳</span>
              <span>Building Official Checklist ({elapsedSec}s)...</span>
            </>
          ) : (
            <>
              <span>📋 Generate My Step-by-Step Checklist</span>
            </>
          )}
        </button>
      </form>

      {/* Processing Timer Display */}
      {busy && (
        <div className="mt-8 rounded-3xl border border-primary/20 bg-primary/5 p-6 shadow-soft text-center animate-pulse">
          <div className="flex items-center justify-center gap-2 text-sm font-bold text-primary">
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex h-3 w-3 rounded-full bg-primary"></span>
            </span>
            <span>Checklist Generator: {elapsedSec}s elapsed</span>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {elapsedMs < 1200
              ? "Retrieving official admission portal and consulate guidelines..."
              : elapsedMs < 2500
              ? "Synthesizing CIMEA, Universitaly, VFS Global, and DSU scholarship steps..."
              : "Compiling chronological milestones and verifying source URLs..."}
          </p>
          <div className="mt-4 mx-auto max-w-xs h-1.5 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-200"
              style={{ width: `${Math.min(95, (elapsedMs / 3000) * 100)}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Error state */}
      {res?.error && (
        <p className="mt-6 rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-xs font-semibold text-destructive">
          {res.error}
        </p>
      )}

      {/* Generated Checklist Result */}
      {res && !res.error && (
        <div className="mt-10 space-y-6">
          {/* Header Summary & Actions */}
          <div className="rounded-3xl border bg-card p-6 shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-olive">Official Step-by-Step Roadmap</span>
                <h2 className="text-2xl font-bold text-foreground mt-0.5">
                  Action Checklist for {res.university}
                </h2>
                <p className="text-xs text-muted-foreground mt-1">
                  {done.size} of {res.items.length} tasks completed ({completionPct}%)
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyChecklist}
                  className="rounded-full border bg-background px-4 py-2 text-xs font-bold hover:bg-muted transition shadow-sm"
                >
                  {copySuccess ? "Copied to Clipboard! ✓" : "Copy Checklist 📋"}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:opacity-90 transition shadow-sm"
                >
                  Print / Save PDF 🖨️
                </button>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-4 w-full h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              ></div>
            </div>
          </div>

          {/* Render Phases */}
          {phases.map((ph) => (
            <section key={ph} className="rounded-3xl border bg-card p-6 shadow-soft">
              <h3 className="text-base font-bold text-primary border-b pb-3 flex items-center gap-2">
                <span>{ph}</span>
              </h3>

              <ul className="mt-4 divide-y divide-border/60">
                {res.items
                  .filter((it) => it.phase === ph)
                  .map((it, idx) => {
                    const globalIdx = res.items.indexOf(it);
                    const isDone = done.has(globalIdx);
                    return (
                      <li key={idx} className="py-4 flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={isDone}
                          onChange={() => toggle(globalIdx)}
                          className="mt-1 h-5 w-5 rounded text-primary cursor-pointer shrink-0"
                          aria-label={`Mark "${it.task}" done`}
                        />
                        <div className="flex-1">
                          <p className={`text-sm font-bold text-foreground ${isDone ? "line-through opacity-50" : ""}`}>
                            {it.task}
                          </p>
                          <p className={`mt-1 text-xs text-muted-foreground leading-relaxed ${isDone ? "opacity-50" : ""}`}>
                            {it.detail}
                          </p>

                          <div className="mt-3 flex flex-wrap gap-2 text-xs">
                            {it.sources.map((s) => (
                              <a
                                key={s.url}
                                href={s.url}
                                target={s.url.startsWith("/") ? "_self" : "_blank"}
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-[11px] font-semibold text-primary hover:bg-secondary hover:text-primary transition"
                              >
                                🔗 {s.title} {s.url.startsWith("http") ? "↗" : ""}
                              </a>
                            ))}
                          </div>
                        </div>
                      </li>
                    );
                  })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
