import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { scholarshipsQuery, type ScholarshipRow } from "@/lib/scholarships";
import { sortCalls, callStatus, daysLeft } from "@/lib/deadlines";
import { StatusBadge } from "@/components/CallCard";
import { bySlug } from "@/data/universities";
import { BRAND } from "@/data/brand";

export const Route = createFileRoute("/scholarships")({
  head: () => ({
    meta: [
      { title: "Italian Regional Scholarships (DSU) – Easy Guide, Portals & Document Checklist" },
      { name: "description", content: "Simplified guide to Italian DSU regional scholarships for international students: €7,800/yr cash stipend, 100% free tuition, ISEE Parificato rules, Bangladesh document checklist, and regional portals." },
      { property: "og:title", content: "Italian Regional Scholarships (DSU) Guide for Students" },
      { property: "og:description", content: "Learn how every admitted student can receive up to €8,500/year living stipend and 100% tuition waiver in Italy." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(scholarshipsQuery),
  component: Page,
});

const fmt = (d: string | null) => (d ? new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "TBA");

export function Page() {
  const { data } = useSuspenseQuery(scholarshipsQuery);
  const [q, setQ] = useState("");
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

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
      {/* Title & Introduction */}
      <div className="max-w-3xl">
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
          Need-Based Financial Aid (DSU) · 100% Free Education
        </span>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight md:text-5xl">
          Italian Regional Scholarships (DSU)
        </h1>
        <p className="mt-3 text-base text-muted-foreground leading-relaxed">
          In Italy, higher education is funded by regional government agencies (DSU). If your family income is modest, you do not need to pay tuition fees, and you receive up to <strong>€7,800 to €8,500 in cash every year</strong> plus <strong>free daily meals</strong>.
        </p>
      </div>

      {/* "FOR NORMAL STUDENTS": PLAIN & SIMPLE EXPLANATION BOX */}
      <div className="mt-8 rounded-3xl border-2 border-emerald-300 bg-emerald-50/50 p-6 shadow-soft md:p-8">
        <div className="flex items-center gap-3 border-b border-emerald-200 pb-4">
          <span className="text-3xl">💡</span>
          <div>
            <h2 className="text-xl font-black text-emerald-950">
              Simple Guide for Students: What is DSU and How to Win It?
            </h2>
            <p className="text-xs text-emerald-800 font-medium">
              Read this carefully — no difficult terms, just simple facts you need to know.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-emerald-200 bg-card p-4">
            <h3 className="font-bold text-sm text-foreground flex items-center gap-2">
              <span className="text-lg">💰</span> 1. What do you actually get?
            </h3>
            <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
              • <strong>100% Free Tuition</strong> (saves €1,000 to €4,000 every year).<br/>
              • <strong>€7,500 to €8,500 Cash</strong> sent directly into your Italian bank account.<br/>
              • <strong>1 Free Hot Meal Every Day</strong> in the university cafeteria.<br/>
              • Free or heavily subsidized student dorm room.
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-card p-4">
            <h3 className="font-bold text-sm text-foreground flex items-center gap-2">
              <span className="text-lg">🎯</span> 2. Do you need high CGPA?
            </h3>
            <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
              <strong>NO!</strong> DSU is <strong>100% Need-Based</strong> (based on family income), not merit-based! Even if your GPA is 2.8 or 3.0, you qualify. As long as you are admitted to an Italian public university, you can win the DSU scholarship.
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-card p-4">
            <h3 className="font-bold text-sm text-foreground flex items-center gap-2">
              <span className="text-lg">📄</span> 3. What is ISEE Parificato?
            </h3>
            <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
              It is simply a financial score calculated from your Bangladeshi family income and property. In Italy, the scholarship ceiling is <strong>€25,000 to €27,000</strong> per year. Almost every Bangladeshi family qualifies easily!
            </p>
          </div>
        </div>
      </div>

      {/* 4 MANDATORY PAPERS CHECKLIST */}
      <section className="mt-8 rounded-3xl border bg-card p-6 shadow-soft md:p-8">
        <div className="flex items-center gap-3 border-b pb-4">
          <span className="text-2xl">📋</span>
          <div>
            <h2 className="text-xl font-bold text-foreground">The 4 Papers You Need from Bangladesh</h2>
            <p className="text-xs text-muted-foreground">
              These 4 documents are mandatory for every DSU agency in Italy (ER.GO, LazioDiSCo, EDISU, ESU, DSU Toscana, etc.).
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border bg-muted/30 p-4">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">1</span>
            <h3 className="mt-2 font-bold text-sm text-foreground">Family Certificate (FRC)</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Official Family Registration Certificate showing your father, mother, and unmarried siblings.
            </p>
          </div>

          <div className="rounded-2xl border bg-muted/30 p-4">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">2</span>
            <h3 className="mt-2 font-bold text-sm text-foreground">Income Certificate</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Gross annual salary certificate or trade license profit certificate showing annual family income for the previous year.
            </p>
          </div>

          <div className="rounded-2xl border bg-muted/30 p-4">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">3</span>
            <h3 className="mt-2 font-bold text-sm text-foreground">Property Valuation / Deed</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Deed or valuation of family residential house with exact square meters, or registered house rent agreement if living on rent.
            </p>
          </div>

          <div className="rounded-2xl border bg-muted/30 p-4">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">4</span>
            <h3 className="mt-2 font-bold text-sm text-foreground">Bank Balance (Dec 31)</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Bank balance certificate for all adult family members showing bank balance specifically as of December 31.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-xs">
          <p className="text-muted-foreground">
            ⚡ <strong>Process:</strong> Attest at Ministry of Foreign Affairs (MOFA) → Translate into Italian → Legalize at Italian Embassy → Submit to Italian CAF office online.
          </p>
          <a
            href={`${BRAND.whatsappUrl}?text=${encodeURIComponent("Hello! I need help preparing my 4 DSU scholarship documents and ISEE Parificato.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-primary hover:underline"
          >
            Ask Helpline on WhatsApp ↗
          </a>
        </div>
      </section>

      {/* Search Input */}
      <div className="mt-10">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Filter scholarships by agency (e.g. ER.GO, LazioDiSCo, EDISU), region or university…"
          className="w-full rounded-full border bg-card px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
        />
      </div>

      {/* Scholarship Cards Grid */}
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {rows.map((s) => {
          const st = callStatus(s);
          const left = daysLeft(s.close_date);
          return (
            <div key={s.id} className={`flex flex-col justify-between rounded-3xl border bg-card p-6 shadow-soft transition hover:shadow-md ${st === "closed" ? "opacity-60" : ""}`}>
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-bold text-foreground">{s.agency}</h2>
                    <p className="text-xs font-semibold uppercase tracking-wider text-olive">{s.region}</p>
                  </div>
                  <StatusBadge status={st} />
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-muted/30 p-3 text-xs">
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
                  <p className="mt-2 text-xs font-bold text-status-open">
                    🔥 {left} days left to submit online application
                  </p>
                )}

                <div className="mt-4">
                  <p className="text-xs font-semibold text-muted-foreground">Universities Covered:</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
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
              </div>

              <div className="mt-6 pt-4 border-t flex items-center justify-between">
                <span className="text-[11px] text-muted-foreground">Max Grant: ~€7,800/yr</span>
                {s.portal_url && (
                  <a
                    href={s.portal_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-primary px-4 py-1.5 text-xs font-bold text-primary-foreground hover:opacity-90 transition shadow-sm"
                  >
                    Official Agency Portal ↗
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
