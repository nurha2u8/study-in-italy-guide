import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { universities, byRegion } from "@/data/universities";

export const Route = createFileRoute("/universities/")({
  head: () => ({
    meta: [
      { title: "Italian public universities list – Euro-Bangla Student Helpline" },
      { name: "description", content: "All Italian universities with English-taught programmes: city, region, fees, CGPA and English requirements." },
      { property: "og:title", content: "Italian universities list" },
      { property: "og:description", content: "Compare Italian universities by city, region, fees and requirements." },
    ],
  }),
  component: Page,
});

function Page() {
  const [q, setQ] = useState("");
  const [region, setRegion] = useState("");
  const list = universities.filter(
    (u) => (!region || u.region === region) && (u.name + u.city).toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-4xl font-bold">Universities</h1>
      <p className="mt-2 text-muted-foreground">{universities.length} universities with programmes for international students.</p>
      <div className="mt-6 flex flex-col gap-3 md:flex-row">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search university or city…" className="flex-1 rounded-full border bg-card px-5 py-3" />
        <select value={region} onChange={(e) => setRegion(e.target.value)} className="rounded-full border bg-card px-5 py-3">
          <option value="">All regions</option>
          {byRegion().map(([r]) => <option key={r}>{r}</option>)}
        </select>
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {list.map((u) => (
          <Link key={u.slug} to="/blog/$slug" params={{ slug: u.slug }} className="rounded-2xl border bg-card p-5 transition hover:-translate-y-1 hover:shadow-soft">
            <p className="text-xs font-bold uppercase tracking-wider text-olive">{u.city} · {u.region}</p>
            <h2 className="mt-2 text-lg font-semibold">{u.name}</h2>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-muted px-2 py-1">Fee: {/\d/.test(u.fee) ? `€${u.fee}` : u.fee}</span>
              <span className="rounded-full bg-muted px-2 py-1">{u.bachelors.length + u.masters.length || "See"} programmes</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
