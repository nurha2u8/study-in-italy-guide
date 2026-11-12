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
            {s.warning && (
              <div className="my-5 rounded-2xl border border-destructive/30 bg-destructive/10 p-4">
                <div className="flex items-start gap-3">
                  <span className="text-xl">⚠️</span>
                  <div className="text-xs sm:text-sm leading-relaxed text-destructive-foreground">
                    <strong className="font-bold text-destructive uppercase tracking-wide">Warning:</strong>
                    <p className="mt-1 text-foreground leading-relaxed">{s.warning}</p>
                  </div>
                </div>
              </div>
            )}
            {s.p?.map((t) => <p key={t}>{t}</p>)}
            {s.table && (
              <div className="my-6 overflow-x-auto rounded-2xl border border-border bg-card shadow-2xs">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="border-b bg-muted/70 text-foreground font-bold">
                    <tr>
                      {s.table.headers.map((th, i) => (
                        <th key={i} className="p-3.5 sm:p-4 whitespace-nowrap">{th}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {s.table.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-muted/30 transition-colors">
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className={`p-3.5 sm:p-4 ${cIdx === 0 ? "font-bold text-foreground" : "text-muted-foreground"}`}>
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {s.steps && <ol>{s.steps.map((t) => <li key={t}>{t}</li>)}</ol>}
            {s.list && <ul>{s.list.map((t) => <li key={t}>{t}</li>)}</ul>}
            {s.template && (
              <>
                <pre>{s.template}</pre>
                <button onClick={() => navigator.clipboard.writeText(s.template!)} className="mt-2 rounded-full border px-4 py-1 text-sm font-semibold hover:bg-muted transition">Copy template</button>
              </>
            )}
          </section>
        ))}
        {g.links.length > 0 && (
          <section className="mt-10 border-t pt-8">
            <h2>Official Downloads & Links</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {g.links.map((l) => {
                const isPdf = l.url.endsWith(".pdf") || l.label.includes("(PDF)");
                const isInternal = l.url.startsWith("/");
                const cardClass = `flex items-center justify-between rounded-xl p-3.5 text-xs font-bold transition shadow-2xs border ${
                  isPdf
                    ? "border-primary/40 bg-primary/5 text-primary hover:bg-primary hover:text-primary-foreground"
                    : isInternal
                    ? "border-olive/40 bg-olive/5 text-olive hover:bg-olive hover:text-olive-foreground"
                    : "border-border bg-card text-foreground hover:border-primary hover:bg-muted"
                }`;
                const badgeText = isPdf ? "PDF ↗" : isInternal ? "Guide →" : "Official ↗";

                return isInternal ? (
                  <Link key={l.url} to={l.url} className={cardClass}>
                    <span className="truncate pr-2">{l.label}</span>
                    <span className="text-[10px] uppercase font-extrabold shrink-0">{badgeText}</span>
                  </Link>
                ) : (
                  <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className={cardClass}>
                    <span className="truncate pr-2">{l.label}</span>
                    <span className="text-[10px] uppercase font-extrabold shrink-0">{badgeText}</span>
                  </a>
                );
              })}
            </div>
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
