import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { guideBySlug, guides } from "@/data/guides";

export const Route = createFileRoute("/guides/$slug")({
  loader: ({ params }) => {
    const g = guideBySlug(params.slug);
    if (!g) throw notFound();
    return { g };
  },
  head: ({ loaderData }) => {
    const g = loaderData?.g;
    const t = g ? `${g.title} – Euro-Bangla Student Helpline` : "Guide not found";
    const d = g?.summary ?? "Unavailable";
    return { meta: [{ title: t }, { name: "description", content: d }, { property: "og:title", content: t }, { property: "og:description", content: d }] };
  },
  component: Page,
});

function Page() {
  const { g } = Route.useLoaderData();
  const idx = guides.findIndex((x) => x.slug === g.slug);
  const next = guides[(idx + 1) % guides.length]!;
  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <Link to="/guides" className="text-sm text-primary">← All guides</Link>
      <p className="mt-4 text-sm font-bold uppercase tracking-wider text-olive">{g.category}</p>
      <h1 className="mt-1 text-4xl font-bold">{g.title}</h1>
      <p className="mt-3 text-lg text-muted-foreground">{g.summary}</p>
      <div className="prose-guide mt-6">
        {g.sections.map((s) => (
          <section key={s.h}>
            <h2>{s.h}</h2>
            {s.p?.map((t) => <p key={t}>{t}</p>)}
            {s.steps && <ol>{s.steps.map((t) => <li key={t}>{t}</li>)}</ol>}
            {s.list && <ul>{s.list.map((t) => <li key={t}>{t}</li>)}</ul>}
            {s.template && (
              <>
                <pre>{s.template}</pre>
                <button onClick={() => navigator.clipboard.writeText(s.template!)} className="mt-2 rounded-full border px-4 py-1 text-sm">Copy template</button>
              </>
            )}
          </section>
        ))}
        {g.links.length > 0 && (
          <section>
            <h2>Official links</h2>
            <ul>{g.links.map((l) => <li key={l.url}><a href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a></li>)}</ul>
          </section>
        )}
      </div>
      <p className="mt-8 rounded-xl bg-muted p-4 text-sm text-muted-foreground">Rules and fees change every year. Always confirm on the official websites linked above.</p>
      <Link to="/guides/$slug" params={{ slug: next.slug }} className="mt-8 block rounded-2xl border bg-card p-5 hover:shadow-soft">
        <p className="text-xs text-muted-foreground">Next guide</p>
        <p className="font-semibold text-primary">{next.title} →</p>
      </Link>
    </article>
  );
}
