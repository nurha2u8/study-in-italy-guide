import { createFileRoute, Link } from "@tanstack/react-router";
import { byCity } from "@/data/universities";
import { uniFacts } from "@/data/student-life";

export const Route = createFileRoute("/blog/")({
  head: () => ({
    meta: [
      { title: "Student life blog – every Italian university & city | StudiaItalia" },
      { name: "description", content: "Practical guides for each Italian university: history, city, housing, transport card, codice fiscale, permesso di soggiorno, SIM cards, insurance and part-time jobs." },
      { property: "og:title", content: "Student life blog – every Italian university & city" },
      { property: "og:description", content: "Living and studying at each Italian university: housing, transport, offices, SIM cards and part-time jobs." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <p className="text-sm font-bold uppercase tracking-wider text-olive">Blog</p>
      <h1 className="mt-1 text-4xl font-bold md:text-5xl">Student life at every university</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">One guide per university: the university itself, its city, housing, transport pass, tax-code and residence-permit offices, SIM cards, health insurance and part-time work.</p>
      <div className="mt-10 grid gap-8">
        {byCity().map(([city, list]) => (
          <section key={city}>
            <h2 className="text-2xl font-bold">{city}</h2>
            <div className="mt-3 grid gap-3 md:grid-cols-3">
              {list.map((u) => {
                const f = uniFacts(u.slug);
                return (
                  <Link key={u.slug} to="/blog/$slug" params={{ slug: u.slug }} className="rounded-xl border bg-card p-4 transition hover:border-primary">
                    <p className="font-semibold">{u.name}</p>
                    <p className="text-sm text-muted-foreground">{u.city}{f?.founded ? ` · founded ${f.founded}` : ""}</p>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
