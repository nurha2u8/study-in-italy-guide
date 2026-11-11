import { createFileRoute, Link } from "@tanstack/react-router";
import { guides, guideCategories } from "@/data/guides";

export const Route = createFileRoute("/guides/")({
  head: () => ({
    meta: [
      { title: "Study in Italy guides – CIMEA, visa, codice fiscale, permit of stay" },
      { name: "description", content: "Step-by-step guides: offer letter, CIMEA, Europass CV, cover letters, visa, codice fiscale, TRC, rent, transport and culture." },
      { property: "og:title", content: "Study in Italy guides" },
      { property: "og:description", content: "Everything you need from application to arrival." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-4xl font-bold">Guides</h1>
      {guideCategories.map((cat) => (
        <section key={cat} className="mt-10">
          <h2 className="text-2xl font-bold text-olive">{cat}</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {guides.filter((g) => g.category === cat).map((g) => (
              <Link key={g.slug} to="/guides/$slug" params={{ slug: g.slug }} className="rounded-2xl border bg-card p-5 transition hover:-translate-y-1 hover:shadow-soft">
                <h3 className="text-lg font-semibold">{g.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{g.summary}</p>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
