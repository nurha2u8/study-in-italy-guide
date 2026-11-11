import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { allSubjects, bySlug } from "@/data/universities";
import { SubjectDetailModal } from "@/components/SubjectDetailModal";
import { z } from "zod";

const searchSchema = z.object({
  q: z.string().optional().catch("").default(""),
  lvl: z.string().optional().catch("").default(""),
});

export const Route = createFileRoute("/subjects")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "English-Taught Subjects in Italy – Bachelor's & Master's Programmes" },
      { name: "description", content: "Search 1000+ English-taught bachelor's, master's, and PhD programmes across all 47 Italian public universities. Find curriculum details, career scope, salaries, and which universities offer your subject." },
      { property: "og:title", content: "English-Taught Subjects in Italian Universities" },
      { property: "og:description", content: "Find which universities offer your subject in English – Engineering, Business, Medicine, Computer Science & more." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  const { q: initialQ, lvl: initialLvl } = useSearch({ from: "/subjects" });
  const all = allSubjects();

  const normalizeLvl = (val?: string): "" | "Bachelor" | "Master" | "PhD" => {
    if (!val) return "";
    const lower = val.toLowerCase();
    if (lower.startsWith("bach")) return "Bachelor";
    if (lower.startsWith("mast")) return "Master";
    if (lower.startsWith("phd")) return "PhD";
    return "";
  };

  const [q, setQ] = useState(initialQ || "");
  const [lvl, setLvl] = useState<"" | "Bachelor" | "Master" | "PhD">(normalizeLvl(initialLvl));
  const [selectedSubject, setSelectedSubject] = useState<{
    name: string;
    level: "Bachelor" | "Master" | "PhD" | string;
    unis: string[];
  } | null>(null);

  // Sync from URL params (when navigated from blog page)
  useEffect(() => {
    if (initialQ !== undefined) setQ(initialQ);
    if (initialLvl !== undefined) setLvl(normalizeLvl(initialLvl));
  }, [initialQ, initialLvl]);

  const list = all
    .filter((s) => {
      if (lvl && s.level !== lvl) return false;
      if (!q.trim()) return true;
      const cleanQ = q.trim().toLowerCase();
      const target = s.name.toLowerCase();
      if (target.includes(cleanQ)) return true;
      const terms = cleanQ.split(/\s+/).filter((t) => t.length > 2);
      return terms.length > 0 && terms.every((t) => target.includes(t));
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const levelCounts = {
    "": all.length,
    "Bachelor": all.filter((s) => s.level === "Bachelor").length,
    "Master": all.filter((s) => s.level === "Master").length,
    "PhD": all.filter((s) => s.level === "PhD").length,
  };

  const LEVEL_COLORS: Record<string, string> = {
    Bachelor: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800",
    Master: "bg-primary/10 text-primary border-primary/20",
    PhD: "bg-olive/10 text-olive border-olive/20",
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      {/* Header */}
      <div className="max-w-3xl">
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
          Course Subject Browser & Intelligence
        </span>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight md:text-5xl">
          English-Taught Subjects
        </h1>
        <p className="mt-3 text-base text-muted-foreground leading-relaxed">
          Browse <strong>{all.length.toLocaleString()}</strong> English-taught Bachelor&apos;s, Master&apos;s, and PhD programmes across all 47 Italian public universities. Click any subject to view comprehensive curriculum overviews, eligibility criteria, Italian advantages, and European career salaries.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">🔍</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search subjects – e.g. Computer Science, Economics, Mechanical Engineering…"
            className="w-full rounded-full border bg-card pl-10 pr-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs font-bold"
            >
              ✕
            </button>
          )}
        </div>
        <div className="flex gap-2">
          {(["", "Bachelor", "Master", "PhD"] as const).map((l) => (
            <button
              key={l}
              onClick={() => setLvl(l)}
              className={`rounded-full border px-4 py-2 text-xs font-bold transition ${
                lvl === l
                  ? "bg-primary text-primary-foreground border-primary shadow"
                  : "bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {l || "All"} ({levelCounts[l]})
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <div className="mt-5 flex items-center justify-between text-sm text-muted-foreground">
        <span>
          {q ? (
            <>
              <strong className="text-foreground">{Math.min(list.length, 300)}</strong> results for &ldquo;{q}&rdquo;{lvl ? ` · ${lvl}` : ""}
            </>
          ) : (
            <>Showing <strong className="text-foreground">{Math.min(list.length, 300)}</strong> of {list.length} programmes</>
          )}
        </span>
        {q && (
          <button
            type="button"
            onClick={() => { setQ(""); setLvl(""); }}
            className="text-primary hover:underline font-semibold text-xs"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Programme Grid */}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {list.slice(0, 300).map((s) => (
          <div
            key={s.level + s.name}
            onClick={() => setSelectedSubject(s)}
            className="group relative flex flex-col justify-between rounded-xl border bg-card p-4 sm:p-5 shadow-sm transition hover:border-primary/60 hover:shadow-md cursor-pointer"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <p className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${LEVEL_COLORS[s.level] ?? "bg-muted text-muted-foreground"}`}>
                  {s.level === "Bachelor" ? "🎓 Bachelor's" : s.level === "Master" ? "📚 Master's" : "🔬 PhD"}
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedSubject(s);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-bold text-primary group-hover:bg-primary group-hover:text-primary-foreground transition shadow-sm"
                >
                  <span>Overview & Scope ↗</span>
                </button>
              </div>

              <h2 className="mt-2.5 font-bold text-foreground leading-snug group-hover:text-primary transition-colors text-base sm:text-lg">
                {s.name}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Click to explore curriculum, who can apply, Italian advantages & European career salaries.
              </p>
            </div>

            <div className="mt-4 border-t border-border/50 pt-3">
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                <span className="font-semibold text-foreground">
                  🏛️ Offered at {s.unis.length} public {s.unis.length === 1 ? "university" : "universities"}:
                </span>
                <span className="text-[11px] text-primary font-bold group-hover:underline">
                  Click for details
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {s.unis.map((slug) => {
                  const uni = bySlug(slug);
                  return uni ? (
                    <Link
                      key={slug}
                      to="/blog/$slug"
                      params={{ slug }}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 rounded-full bg-muted/80 px-2.5 py-1 text-xs font-semibold text-foreground transition hover:bg-primary hover:text-primary-foreground"
                      title={`View ${uni.name} guide`}
                    >
                      📍 {uni.name}
                    </Link>
                  ) : null;
                })}
              </div>
            </div>
          </div>
        ))}
      </div>

      {list.length === 0 && (
        <div className="mt-16 text-center">
          <p className="text-2xl">🔍</p>
          <p className="mt-2 font-semibold text-foreground">No subjects found</p>
          <p className="mt-1 text-sm text-muted-foreground">Try a different search term or level filter</p>
          <button
            type="button"
            onClick={() => { setQ(""); setLvl(""); }}
            className="mt-4 rounded-full border border-primary px-5 py-2 text-sm font-semibold text-primary hover:bg-muted"
          >
            Clear Search
          </button>
        </div>
      )}

      {list.length > 300 && (
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Showing <strong>300</strong> of <strong>{list.length}</strong> matching programmes. Refine your search to find more specific results.
        </p>
      )}

      {/* Interactive Subject Detail Modal */}
      {selectedSubject && (
        <SubjectDetailModal
          isOpen={!!selectedSubject}
          onClose={() => setSelectedSubject(null)}
          subjectName={selectedSubject.name}
          level={selectedSubject.level}
          universitySlugs={selectedSubject.unis}
        />
      )}
    </div>
  );
}
