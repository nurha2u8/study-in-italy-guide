import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { guideBySlug, guides } from "@/data/guides";
import { BRAND } from "@/data/brand";
import { WhatsAppIcon, ArrowRight, ShieldCheck, Check } from "@/components/Icons";

export const Route = createFileRoute("/guides/$slug")({
  loader: ({ params }) => {
    const g = guideBySlug(params.slug);
    if (!g) throw notFound();
    return { g };
  },
  head: ({ loaderData }) => {
    const g = loaderData?.g;
    const t = g ? `${g.title} – Official Italian Admission & Visa Tutorial` : "Guide not found";
    const d = g?.summary ?? "Unavailable";
    return {
      meta: [
        { title: t },
        { name: "description", content: d },
        { property: "og:title", content: t },
        { property: "og:description", content: d },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: Page,
});

export function Page() {
  const { g } = Route.useLoaderData();
  const [copiedTemplate, setCopiedTemplate] = useState<string | null>(null);

  const idx = guides.findIndex((x) => x.slug === g.slug);
  const next = guides[(idx + 1) % guides.length]!;

  const handleCopy = (text: string, id: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedTemplate(id);
      setTimeout(() => setCopiedTemplate(null), 2500);
    }
  };

  const waEnquiryUrl = `${BRAND.whatsappUrl}?text=${encodeURIComponent(
    `Hello! I am reading the guide "${g.title}" on Euro-Bangla and have a question regarding my application.`
  )}`;

  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
        <Link to="/" className="hover:text-foreground transition">Home</Link>
        <span>/</span>
        <Link to="/guides" className="text-primary hover:underline">Official Guides</Link>
        <span>/</span>
        <span className="truncate max-w-[200px] text-foreground">{g.title}</span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-olive/15 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-olive border border-olive/30">
          {g.category}
        </span>
        <span className="text-xs text-muted-foreground font-semibold">
          • Verified for Academic Year 2026/27
        </span>
      </div>

      <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl leading-tight">
        {g.title}
      </h1>
      <p className="mt-3 text-base sm:text-lg text-muted-foreground leading-relaxed">
        {g.summary}
      </p>

      {/* Guide Content Sections */}
      <div className="prose-guide mt-8">
        {g.sections.map((s, sIdx) => (
          <section key={s.h} className="mb-8">
            <h2>{s.h}</h2>

            {s.warning && (
              <div className="my-5 rounded-2xl border-2 border-destructive/40 bg-destructive/10 p-4 shadow-2xs">
                <div className="flex items-start gap-3">
                  <span className="text-2xl shrink-0">⚠️</span>
                  <div className="text-xs sm:text-sm leading-relaxed text-destructive-foreground">
                    <strong className="font-extrabold text-destructive uppercase tracking-wide">
                      Mandatory Notice:
                    </strong>
                    <p className="mt-1 text-foreground leading-relaxed">{s.warning}</p>
                  </div>
                </div>
              </div>
            )}

            {s.p?.map((t, pIdx) => (
              <p key={pIdx}>{t}</p>
            ))}

            {s.table && (
              <div className="my-6 overflow-x-auto rounded-2xl border border-border bg-card shadow-2xs">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="border-b bg-muted/70 text-foreground font-bold">
                    <tr>
                      {s.table.headers.map((th, i) => (
                        <th key={i} className="p-3.5 sm:p-4 whitespace-nowrap">
                          {th}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {s.table.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-muted/30 transition-colors">
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`p-3.5 sm:p-4 ${
                              cIdx === 0 ? "font-bold text-foreground" : "text-muted-foreground"
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {s.steps && (
              <ol className="my-4 space-y-2.5">
                {s.steps.map((t, stIdx) => (
                  <li key={stIdx}>{t}</li>
                ))}
              </ol>
            )}

            {s.list && (
              <ul className="my-4 space-y-2">
                {s.list.map((t, lIdx) => (
                  <li key={lIdx}>{t}</li>
                ))}
              </ul>
            )}

            {s.template && (
              <div className="my-5 rounded-2xl border border-border bg-muted/50 p-4 shadow-2xs">
                <div className="flex items-center justify-between pb-2 border-b border-border/60 mb-3">
                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                    Copyable Format Template
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(s.template!, `template-${sIdx}`)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 hover:bg-primary/20 text-primary px-3.5 py-1 text-xs font-bold transition btn-interactive"
                  >
                    {copiedTemplate === `template-${sIdx}` ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span className="text-emerald-700">✓ Copied to clipboard!</span>
                      </>
                    ) : (
                      <span>Copy Template</span>
                    )}
                  </button>
                </div>
                <pre className="text-xs sm:text-sm font-mono overflow-x-auto whitespace-pre-wrap leading-relaxed text-foreground bg-transparent p-0">
                  {s.template}
                </pre>
              </div>
            )}
          </section>
        ))}

        {/* Official Downloads & External Links */}
        {g.links.length > 0 && (
          <section className="mt-10 border-t border-border/80 pt-8">
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Official Downloads & Verified Sources
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {g.links.map((l) => {
                const isPdf = l.url.endsWith(".pdf") || l.label.includes("(PDF)");
                const isInternal = l.url.startsWith("/");
                const cardClass = `flex items-center justify-between rounded-2xl p-4 text-xs font-bold transition shadow-2xs border card-hover-lift ${
                  isPdf
                    ? "border-primary/40 bg-primary/5 text-primary hover:bg-primary hover:text-primary-foreground"
                    : isInternal
                    ? "border-olive/40 bg-olive/5 text-olive hover:bg-olive hover:text-olive-foreground"
                    : "border-border bg-card text-foreground hover:border-primary hover:bg-muted"
                }`;
                const badgeText = isPdf ? "Download PDF ↗" : isInternal ? "Open Guide →" : "Official Portal ↗";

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

      {/* Direct Admissions Assistance Callout */}
      <div className="mt-10 rounded-3xl border border-emerald-200 bg-emerald-50/70 p-6 text-emerald-950 dark:bg-emerald-950/20 dark:border-emerald-800 dark:text-emerald-200 shadow-2xs card-hover-lift">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-extrabold text-sm text-emerald-900 dark:text-emerald-300">
              Have questions about this guide or your documents?
            </h3>
            <p className="text-xs text-emerald-800/90 dark:text-emerald-300/80 leading-relaxed">
              Connect with our counselor on WhatsApp for free profile assessment, document review, and embassy appointment assistance.
            </p>
          </div>
          <a
            href={waEnquiryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full wa-brand-btn px-5 py-2.5 text-xs font-bold text-white shadow-xs whitespace-nowrap btn-interactive"
          >
            <WhatsAppIcon className="h-4 w-4 fill-current shrink-0" />
            <span>Chat on WhatsApp</span>
          </a>
        </div>
      </div>

      {/* Up Next Guide Footer Card */}
      <div className="mt-8">
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
          Recommended Next Guide:
        </p>
        <Link
          to="/guides/$slug"
          params={{ slug: next.slug }}
          className="group block rounded-3xl border border-border/80 bg-card p-5 shadow-soft hover:border-primary/50 transition-all card-hover-lift"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold text-olive uppercase">
                {next.category}
              </span>
              <p className="mt-1.5 font-bold text-base text-foreground group-hover:text-primary transition-colors">
                {next.title}
              </p>
              <p className="mt-1 text-xs text-muted-foreground line-clamp-1">
                {next.summary}
              </p>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-all">
              <ArrowRight className="h-4 w-4" />
            </span>
          </div>
        </Link>
      </div>
    </article>
  );
}
