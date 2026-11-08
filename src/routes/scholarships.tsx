import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { scholarshipsQuery, type ScholarshipRow } from "@/lib/scholarships";
import { sortCalls, callStatus, daysLeft } from "@/lib/deadlines";
import { StatusBadge } from "@/components/CallCard";
import { bySlug } from "@/data/universities";

export const Route = createFileRoute("/scholarships")({
  head: () => ({
    meta: [
      { title: "Italian Regional Scholarships (DSU) – Portals, Deadlines & Document Checklist" },
      { name: "description", content: "Complete guide to Italian DSU regional scholarships: opening dates, deadlines, ISEE Parificato requirements, required family income & property certificates, and agency portals." },
      { property: "og:title", content: "Italian Regional Scholarships (DSU) Guide" },
      { property: "og:description", content: "DSU agency portals, deadlines, and mandatory documents for full tuition waiver and €7,500/year stipend." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(scholarshipsQuery),
  component: Page,
});

const fmt = (d: string | null) => (d ? new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "TBA");

export function Page() {
  const { data } = useSuspenseQuery(scholarshipsQuery);
  const [q, setQ] = useState("");

  const filtered = data.filter((s) => {
    const qLower = q.toLowerCase();
    const matchAgency = s.agency.toLowerCase().includes(qLower);
    const matchRegion = s.region.toLowerCase().includes(qLower);
    const matchUni = s.university_slugs.some((slug) => (bySlug(slug)?.name || "").toLowerCase().includes(qLower));
    return matchAgency || matchRegion || matchUni;
  });

  const rows = sortCalls(filtered.map((s) => ({ ...s, university_slug: "", call_name: "", level: "", fee: null }))) as unknown as ScholarshipRow[];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="max-w-3xl">
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
          Need-Based Financial Aid (DSU)
        </span>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight md:text-5xl">Regional Scholarships</h1>
        <p className="mt-3 text-base text-muted-foreground leading-relaxed">
          In Italy, higher education is equalized by regional welfare agencies (DSU). International students with an <strong>ISEE Parificato below €25,000 – €27,000</strong> receive 100% tuition fee waiver, free dormitory housing, free daily meals, and up to <strong>€7,000 – €8,500/year</strong> cash maintenance grant.
        </p>
      </div>

      {/* Document Requirements Checklist Box (Based on Abroad with Shariar & Consular Rules) */}
      <section className="mt-8 rounded-3xl border border-primary/20 bg-card p-6 shadow-soft md:p-8">
        <div className="flex items-center gap-3 border-b pb-4">
          <span className="text-2xl">📋</span>
          <div>
            <h2 className="text-xl font-bold text-foreground">Mandatory Documents Checklist for DSU Scholarship</h2>
            <p className="text-xs text-muted-foreground">All documents must be translated into Italian and legalized / apostilled by the Ministry of Foreign Affairs & Italian Embassy.</p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border bg-muted/30 p-4">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">1</span>
            <h3 className="mt-2 font-bold text-sm text-foreground">Family Registration (FRC)</h3>
            <p className="mt-1 text-xs text-muted-foreground">Official certificate showing all living family members composing your nuclear household.</p>
          </div>

          <div className="rounded-2xl border bg-muted/30 p-4">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">2</span>
            <h3 className="mt-2 font-bold text-sm text-foreground">Family Income Certificate</h3>
            <p className="mt-1 text-xs text-muted-foreground">Gross annual income of all working family members for the previous fiscal calendar year.</p>
          </div>

          <div className="rounded-2xl border bg-muted/30 p-4">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">3</span>
            <h3 className="mt-2 font-bold text-sm text-foreground">Property & Real Estate Deed</h3>
            <p className="mt-1 text-xs text-muted-foreground">Document showing family-owned residence with exact square meters, or official rental agreement if living on rent.</p>
          </div>

          <div className="rounded-2xl border bg-muted/30 p-4">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">4</span>
            <h3 className="mt-2 font-bold text-sm text-foreground">Bank Balance (Dec 31)</h3>
            <p className="mt-1 text-xs text-muted-foreground">Bank balance certificate for all adult family members showing movable assets balance as of December 31.</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-xs">
          <p className="text-muted-foreground">
            💡 Submit these documents to an authorized <strong>CAF (Centro di Assistenza Fiscale)</strong> in Italy to compute your <em>ISEE Parificato</em>.
          </p>
          <Link to="/guides/$slug" params={{ slug: "scholarship-dsu" }} className="font-bold text-primary hover:underline">
            Read complete step-by-step DSU guide →
          </Link>
        </div>
      </section>

      {/* Search Input */}
      <div className="mt-8">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Filter scholarships by agency, region or university name…"
          className="w-full rounded-full border bg-card px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      {/* Scholarship Cards Grid */}
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {rows.map((s) => {
          const st = callStatus(s);
          const left = daysLeft(s.close_date);
          return (
            <div key={s.id} className={`flex flex-col justify-between rounded-2xl border bg-card p-5 shadow-soft transition hover:shadow-md ${st === "closed" ? "opacity-60" : ""}`}>
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-bold text-foreground">{s.agency}</h2>
                    <p className="text-xs font-semibold uppercase tracking-wider text-olive">{s.region}</p>
                  </div>
                  <StatusBadge status={st} />
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-muted/30 p-2.5 text-xs">
                  <div>
                    <p className="text-muted-foreground">Application Opens</p>
                    <p className="font-bold text-foreground">{fmt(s.open_date)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Deadline</p>
                    <p className="font-bold text-foreground">{fmt(s.close_date)}</p>
                  </div>
                </div>

                {st === "open" && left !== null && (
                  <p className="mt-2 text-xs font-semibold text-status-open">{left} days left to apply</p>
                )}

                <div className="mt-3">
                  <p className="text-xs font-semibold text-muted-foreground">Applicable Universities:</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {s.university_slugs.map((slug) => bySlug(slug) && (
                      <Link
                        key={slug}
                        to="/blog/$slug"
                        params={{ slug }}
                        className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-foreground hover:bg-secondary hover:text-primary transition"
                      >
                        {bySlug(slug)!.name}
                      </Link>
                    ))}
                  </div>
                </div>

                {s.notes && <p className="mt-3 text-xs text-muted-foreground leading-relaxed">{s.notes}</p>}
              </div>

              {s.portal_url && (
                <div className="mt-4 border-t pt-3">
                  <a
                    href={s.portal_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block rounded-full border border-primary/30 px-3.5 py-1.5 text-xs font-semibold text-primary hover:bg-muted"
                  >
                    Official Scholarship Portal ↗
                  </a>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
