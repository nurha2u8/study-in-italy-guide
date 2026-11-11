import { createFileRoute, Link } from "@tanstack/react-router";
import { byCity } from "@/data/universities";

export const Route = createFileRoute("/cities")({
  head: () => ({
    meta: [
      { title: "Italian student cities & number of universities" },
      { name: "description", content: "How many universities each Italian city has, with links to every university." },
      { property: "og:title", content: "Italian student cities" },
      { property: "og:description", content: "Which city has how many universities." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  const cities = byCity();
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-4xl font-bold">Cities</h1>
      <p className="mt-2 text-muted-foreground">{cities.length} cities. See the <Link to="/guides/$slug" params={{ slug: "accommodation" }} className="text-primary underline">rent guide</Link> for living costs.</p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {cities.map(([city, list]) => (
          <div key={city} className="rounded-2xl border bg-card p-5">
            <div className="flex items-baseline justify-between">
              <h2 className="text-xl font-semibold">{city}</h2>
              <span className="font-display text-2xl font-bold text-primary">{list.length}</span>
            </div>
            <p className="text-xs text-muted-foreground">{list[0]?.region}</p>
            <ul className="mt-3 grid gap-1 text-sm">
              {list.map((u) => <li key={u.slug}><Link to="/blog/$slug" params={{ slug: u.slug }} className="hover:text-primary">{u.name}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
