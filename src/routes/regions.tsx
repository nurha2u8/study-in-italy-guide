import { createFileRoute, Link } from "@tanstack/react-router";
import { byRegion } from "@/data/universities";

export const Route = createFileRoute("/regions")({
  head: () => ({
    meta: [
      { title: "Universities by Italian region / province" },
      { name: "description", content: "Italian regions ranked by number of universities for international students." },
      { property: "og:title", content: "Universities by region" },
      { property: "og:description", content: "Which region has how many universities." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  const regions = byRegion();
  const max = regions[0]?.[1].length ?? 1;
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-4xl font-bold">Regions</h1>
      <div className="mt-8 grid gap-4">
        {regions.map(([r, list]) => (
          <div key={r} className="rounded-2xl border bg-card p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">{r}</h2>
              <span className="font-semibold text-primary">{list.length} universities · {new Set(list.map((u) => u.city)).size} cities</span>
            </div>
            <div className="mt-2 h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-olive" style={{ width: `${(list.length / max) * 100}%` }} /></div>
            <div className="mt-3 flex flex-wrap gap-2">
              {list.map((u) => <Link key={u.slug} to="/blog/$slug" params={{ slug: u.slug }} className="rounded-full bg-muted px-3 py-1 text-xs hover:bg-secondary">{u.name}</Link>)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
