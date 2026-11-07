import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { allSubjects, bySlug } from "@/data/universities";

export const Route = createFileRoute("/subjects")({
  head: () => ({
    meta: [
      { title: "English-taught subjects in Italy – bachelor & master" },
      { name: "description", content: "Search English-taught bachelor's and master's programmes across Italian universities." },
      { property: "og:title", content: "Subjects in Italian universities" },
      { property: "og:description", content: "Find which universities offer your subject." },
    ],
  }),
  component: Page,
});

function Page() {
  const all = allSubjects();
  const [q, setQ] = useState("");
  const [lvl, setLvl] = useState<"" | "Bachelor" | "Master" | "PhD">("");
  const list = all.filter((s) => (!lvl || s.level === lvl) && s.name.toLowerCase().includes(q.toLowerCase())).sort((a, b) => a.name.localeCompare(b.name));
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-4xl font-bold">Subjects</h1>
      <p className="mt-2 text-muted-foreground">{all.length} programmes from our university list.</p>
      <div className="mt-6 flex flex-col gap-3 md:flex-row">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. Data Science, Economics, Engineering…" className="flex-1 rounded-full border bg-card px-5 py-3" />
        <div className="flex gap-2">
          {(["", "Bachelor", "Master", "PhD"] as const).map((l) => (
            <button key={l} onClick={() => setLvl(l)} className={`rounded-full border px-4 py-2 text-sm ${lvl === l ? "bg-primary text-primary-foreground" : "bg-card"}`}>{l || "All"}</button>
          ))}
        </div>
      </div>
      <div className="mt-8 grid gap-3 md:grid-cols-2">
        {list.slice(0, 300).map((s) => (
          <div key={s.level + s.name} className="rounded-xl border bg-card p-4">
            <p className="text-xs font-bold uppercase text-olive">{s.level}</p>
            <p className="font-semibold">{s.name}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {s.unis.map((slug) => <Link key={slug} to="/universities/$slug" params={{ slug }} className="rounded-full bg-muted px-2 py-1 text-xs hover:text-primary">{bySlug(slug)?.name}</Link>)}
            </div>
          </div>
        ))}
      </div>
      {list.length > 300 && <p className="mt-4 text-sm text-muted-foreground">Showing 300 of {list.length}. Refine your search.</p>}
    </div>
  );
}
