import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { universities, byRegion } from "@/data/universities";
import { ItalyMap } from "@/components/ItalyMap";

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: "Interactive Map of Italian Public Universities – Campus Explorer" },
      { name: "description", content: "Explore all 47 Italian public universities on an interactive map. Smooth mouse wheel and 2-finger touch zooming. Discover campus cities, regions, and degree programmes across Italy." },
      { property: "og:title", content: "Interactive Map of Italian Universities" },
      { property: "og:description", content: "Find every university campus on the interactive map of Italy with full zoom and details." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  const [region, setRegion] = useState("");
  const items = useMemo(() => universities.filter((u) => !region || u.region === region), [region]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="max-w-3xl">
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
          Interactive Campus Map
        </span>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight md:text-5xl text-foreground">
          Universities Across Italy
        </h1>
        <p className="mt-3 text-base text-muted-foreground leading-relaxed">
          Explore {universities.length} public universities across all regions of Italy. Click any marker to view the university's degree offerings, living costs, and admission guidelines. Use your mouse scroll wheel or 2 fingers on mobile to zoom in and out.
        </p>
      </div>

      {/* Region Selector and Stats */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="rounded-full border bg-card px-5 py-2.5 text-xs font-semibold shadow-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">All Regions ({universities.length} Public Universities)</option>
            {byRegion().map(([r, l]) => (
              <option key={r} value={r}>
                {r} ({l.length} {l.length === 1 ? "university" : "universities"})
              </option>
            ))}
          </select>

          <span className="rounded-full bg-secondary px-3.5 py-1.5 text-xs font-bold text-primary">
            Showing {items.length} {items.length === 1 ? "University" : "Universities"}
          </span>
        </div>

        <div className="text-xs text-muted-foreground">
          📍 Map data: OpenStreetMap & Euro-Bangla Student Helpline
        </div>
      </div>

      {/* The Map Component */}
      <div className="mt-6">
        <ItalyMap items={items} height={640} />
      </div>
    </div>
  );
}
