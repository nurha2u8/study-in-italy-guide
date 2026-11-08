import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { universities, byRegion } from "@/data/universities";

export const Route = createFileRoute("/universities/")({
  head: () => ({
    meta: [
      { title: "Italian Public Universities List (AY 2026/27) – Deadlines, Fees & Requirements" },
      { name: "description", content: "Compare Italian public universities offering English-taught degrees: application fees, CGPA cutoffs, IELTS/MOI requirements, and regional locations." },
      { property: "og:title", content: "Italian Public Universities List" },
      { property: "og:description", content: "Compare Italian universities by city, region, fees, CGPA and IELTS requirements." },
    ],
  }),
  component: Page,
});

export function Page() {
  const [q, setQ] = useState("");
  const [region, setRegion] = useState("");
  const [feeFilter, setFeeFilter] = useState<"all" | "free" | "low" | "high">("all");
  const [certFilter, setCertFilter] = useState<"all" | "moi" | "ielts">("all");

  const list = universities.filter((u) => {
    if (region && u.region !== region) return false;
    const matchText = (u.name + u.city + (u.cgpa || "")).toLowerCase().includes(q.toLowerCase());
    if (!matchText) return false;

    // Fee filter
    const isFree = !u.fee || u.fee.toLowerCase() === "no fee" || u.fee === "0";
    const numFee = parseInt(u.fee.replace(/[^\d]/g, "") || "0", 10);
    if (feeFilter === "free" && !isFree) return false;
    if (feeFilter === "low" && (isFree || numFee > 30)) return false;
    if (feeFilter === "high" && numFee < 35) return false;

    // Cert filter
    const cert = (u.english || "").toLowerCase();
    if (certFilter === "moi" && !cert.includes("moi") && !cert.includes("proficiency") && !cert.includes("certificate")) return false;
    if (certFilter === "ielts" && !cert.includes("ielts")) return false;

    return true;
  });

  const freeCount = universities.filter((u) => !u.fee || u.fee.toLowerCase() === "no fee" || u.fee === "0").length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="max-w-3xl">
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
          Study in Italy Directory
        </span>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight md:text-5xl">Italian Universities</h1>
        <p className="mt-3 text-base text-muted-foreground leading-relaxed">
          Explore {universities.length} public universities offering English-taught Bachelor's, Master's, and PhD degrees. Compare application fees, CGPA requirements, and language certificate guidelines.
        </p>
      </div>

      {/* Filter Row */}
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search university or city…"
          className="rounded-full border bg-card px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        />

        <select
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className="rounded-full border bg-card px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="">All Regions ({byRegion().length})</option>
          {byRegion().map(([r, count]) => (
            <option key={r} value={r}>
              {r} ({count})
            </option>
          ))}
        </select>

        <select
          value={feeFilter}
          onChange={(e) => setFeeFilter(e.target.value as any)}
          className="rounded-full border bg-card px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="all">All Application Fees</option>
          <option value="free">Free Application (€0) · {freeCount} unis</option>
          <option value="low">Low Fee (€10 – €30)</option>
          <option value="high">€35 and above</option>
        </select>

        <select
          value={certFilter}
          onChange={(e) => setCertFilter(e.target.value as any)}
          className="rounded-full border bg-card px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="all">All English Proofs</option>
          <option value="moi">MOI / English Proficiency Accepted</option>
          <option value="ielts">IELTS Required</option>
        </select>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
        <span>Showing {list.length} universities</span>
        {(q || region || feeFilter !== "all" || certFilter !== "all") && (
          <button
            onClick={() => {
              setQ("");
              setRegion("");
              setFeeFilter("all");
              setCertFilter("all");
            }}
            className="text-primary hover:underline font-semibold"
          >
            Reset all filters
          </button>
        )}
      </div>

      {/* Grid of Universities */}
      <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {list.map((u) => {
          const isFree = !u.fee || u.fee.toLowerCase() === "no fee" || u.fee === "0";
          const feeLabel = isFree ? "Free (€0)" : `€${u.fee.replace(/[^\d]/g, "") || u.fee}`;
          const totalProgs = (u.bachelors?.length || 0) + (u.masters?.length || 0);

          return (
            <Link
              key={u.slug}
              to="/blog/$slug"
              params={{ slug: u.slug }}
              className="group flex flex-col justify-between rounded-2xl border bg-card p-6 shadow-soft transition hover:-translate-y-1 hover:border-primary/50 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-olive">{u.city} · {u.region}</p>
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${isFree ? "bg-olive/15 text-olive" : "bg-primary/10 text-primary"}`}>
                    {feeLabel}
                  </span>
                </div>

                <h2 className="mt-2 text-xl font-bold tracking-tight text-foreground group-hover:text-primary transition">
                  {u.name}
                </h2>

                <div className="mt-4 space-y-1.5 text-xs text-muted-foreground">
                  <div className="flex justify-between">
                    <span>CGPA Cutoff:</span>
                    <span className="font-semibold text-foreground">{u.cgpa || "No strict CGPA"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>English Certificate:</span>
                    <span className="font-semibold text-foreground truncate max-w-[170px]" title={u.english}>
                      {u.english || "MOI / IELTS"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t pt-3 text-xs">
                <span className="rounded-full bg-muted px-2.5 py-1 font-semibold text-foreground">
                  {totalProgs > 0 ? `${totalProgs} English Programmes` : "Programmes Available"}
                </span>
                <span className="font-semibold text-primary group-hover:translate-x-0.5 transition">
                  View Full Guide →
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
