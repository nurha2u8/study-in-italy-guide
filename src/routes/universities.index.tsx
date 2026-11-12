import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { universities, byRegion, formatCgpaDisplay, formatEnglishDisplay } from "@/data/universities";
import { parseFee } from "@/lib/deadlines";
import { getUniversityImage } from "@/data/university-images";

export const Route = createFileRoute("/universities/")({
  head: () => ({
    meta: [
      { title: "Italian Public Universities List (AY 2026/27) – Deadlines, Fees & Requirements" },
      { name: "description", content: "Compare Italian public universities offering English-taught degrees: application fees, CGPA cutoffs, IELTS/MOI requirements, and regional locations." },
      { property: "og:title", content: "Italian Public Universities List" },
      { property: "og:description", content: "Compare Italian universities by city, region, fees, CGPA and IELTS requirements." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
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
    const { isFree, numFee } = parseFee(u.fee);
    if (feeFilter === "free" && !isFree) return false;
    if (feeFilter === "low" && (isFree || numFee > 30)) return false;
    if (feeFilter === "high" && numFee < 35) return false;

    // Cert filter
    const cert = (u.english || "").toLowerCase();
    if (certFilter === "moi" && !cert.includes("moi") && !cert.includes("proficiency") && !cert.includes("certificate")) return false;
    if (certFilter === "ielts" && !cert.includes("ielts")) return false;

    return true;
  });

  const freeCount = universities.filter((u) => parseFee(u.fee).isFree).length;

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

      {/* PhD & Research Spotlight Callout */}
      <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-4 text-xs">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold shadow-xs">
            🎓
          </span>
          <div>
            <p className="font-bold text-foreground">
              Looking for a Fully Funded PhD in Italy (Dottorato di Ricerca)?
            </p>
            <p className="text-muted-foreground mt-0.5">
              Positions receive a tax-free stipend of €1,200–€1,650/mo + 50% bonus for research abroad and zero tuition fees.
            </p>
          </div>
        </div>
        <Link
          to="/guides/$slug"
          params={{ slug: "phd-in-italy" }}
          className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-primary px-3.5 py-2 font-bold text-primary-foreground hover:bg-primary/90 transition shadow-2xs shrink-0"
        >
          <span>Explore PhD Guide</span>
          <span>→</span>
        </Link>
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
          {byRegion().map(([r, unis]) => (
            <option key={r} value={r}>
              {r} ({unis.length})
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
      <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {list.map((u) => {
          const { isFree, label: feeLabel } = parseFee(u.fee);
          const totalProgs = (u.bachelors?.length || 0) + (u.masters?.length || 0);
          const img = getUniversityImage(u.slug);

          return (
            <Link
              key={u.slug}
              to="/blog/$slug"
              params={{ slug: u.slug }}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border bg-card shadow-soft transition duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-md"
            >
              {/* Campus Preview Image Banner */}
              <div className="relative h-44 w-full overflow-hidden bg-muted">
                <img
                  src={img.campusImage}
                  alt={img.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=600&q=80";
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none" />
                <div className="absolute top-3 right-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow-sm backdrop-blur-md ${
                      isFree ? "bg-olive/90 text-white" : "bg-card/90 text-foreground"
                    }`}
                  >
                    {feeLabel}
                  </span>
                </div>
                <div className="absolute bottom-2.5 left-3.5 right-3.5 text-white">
                  <p className="text-xs font-semibold drop-shadow-sm flex items-center gap-1.5">
                    <span>📍</span>
                    <span>{u.city} · {u.region}</span>
                  </p>
                </div>
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h2 className="text-lg font-bold tracking-tight text-foreground transition group-hover:text-primary">
                    {u.name}
                  </h2>

                  <div className="mt-3.5 space-y-1.5 text-xs text-muted-foreground">
                    <div className="flex items-center justify-between">
                      <span>Bachelor's Req:</span>
                      <span className="font-semibold text-sky-800 dark:text-sky-300">
                        12-Yr GPA · IELTS Mandatory (No MOI)
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Master's Cutoff:</span>
                      <span className="font-semibold text-foreground">
                        {formatCgpaDisplay(u.cgpa)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Language Proof:</span>
                      <span className="font-semibold text-foreground truncate max-w-[170px]" title={u.english}>
                        {formatEnglishDisplay(u.english)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t pt-3 text-xs">
                  <div className="flex items-center gap-1.5">
                    {u.bachelors?.length > 0 && (
                      <span className="rounded-full bg-sky-100 text-sky-900 border border-sky-200 px-2 py-0.5 text-[10px] font-bold">
                        {u.bachelors.length} BSc
                      </span>
                    )}
                    {u.masters?.length > 0 && (
                      <span className="rounded-full bg-purple-100 text-purple-900 border border-purple-200 px-2 py-0.5 text-[10px] font-bold">
                        {u.masters.length} MSc
                      </span>
                    )}
                  </div>
                  <span className="font-bold text-primary transition group-hover:translate-x-0.5">
                    View Guide →
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
