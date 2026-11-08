import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { universities, byRegion } from "@/data/universities";
import { ItalyMap } from "@/components/ItalyMap";

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: "Map of Italian universities – Euro-Bangla Student Helpline" },
      { name: "description", content: "Interactive map of Italian universities for international students." },
      { property: "og:title", content: "Map of Italian universities" },
      { property: "og:description", content: "Find every university on the map of Italy." },
    ],
  }),
  component: Page,
});

function Page() {
  const [region, setRegion] = useState("");
  const items = useMemo(() => universities.filter((u) => !region || u.region === region), [region]);
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-4xl font-bold">University map</h1>
      <p className="mt-2 text-muted-foreground">
        Explore {universities.length} public universities across Italy. Click any pin on the map to see university details and degree programmes.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <select
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className="rounded-full border bg-card px-5 py-3 text-sm font-medium shadow-sm"
        >
          <option value="">All regions ({universities.length} universities)</option>
          {byRegion().map(([r, l]) => (
            <option key={r} value={r}>
              {r} ({l.length})
            </option>
          ))}
        </select>
        <span className="rounded-full bg-secondary px-4 py-2 text-xs font-semibold text-secondary-foreground">
          Showing {items.length} {items.length === 1 ? "university" : "universities"}
        </span>
      </div>
      <div className="mt-6">
        <ItalyMap items={items} height={620} />
      </div>
    </div>
  );
}
