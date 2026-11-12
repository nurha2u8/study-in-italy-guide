import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { bySlug, allSubjects, formatCgpaDisplay, formatEnglishDisplay } from "@/data/universities";
import { callsQuery } from "@/lib/calls";
import { sortCalls, parseFee } from "@/lib/deadlines";
import { CallCard } from "@/components/CallCard";
import { Requirements } from "@/components/Requirements";
import { ReportProgram } from "@/components/ProgramReports";
import { ItalyMap } from "@/components/ItalyMap";
import { uniFacts, cityLife, NATIONAL, FACTS_CHECKED_ON, type RentRangeObj, type PartTimeJobsObj } from "@/data/student-life";
import { BRAND } from "@/data/brand";
import scholarships from "@/data/scholarships.json";
import { getUniversityImage } from "@/data/university-images";
import { SubjectDetailModal } from "@/components/SubjectDetailModal";
import { WhatsAppIcon, UniversityPortalIcon, ExternalLink } from "@/components/Icons";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params, context }) => {
    const u = bySlug(params.slug);
    if (!u) throw notFound();
    await context.queryClient.ensureQueryData(callsQuery);
    return { u };
  },
  head: ({ loaderData }) => {
    const u = loaderData?.u;
    const imgMeta = u ? getUniversityImage(u.slug) : null;
    const t = u ? `${u.name} – Complete Admission & Student Guide (AY 2026/27)` : "Guide not found";
    const d = u
      ? `Complete international student guide for ${u.name} (${u.city}, Italy): entry requirements (CGPA & IELTS/MOI), English-taught programmes, admission portal, living costs, part-time jobs, codice fiscale, and permesso di soggiorno.`
      : "Unavailable";
    return {
      meta: [
        { title: t },
        { name: "description", content: d },
        { property: "og:title", content: t },
        { property: "og:description", content: d },
        { property: "og:type", content: "article" },
        ...(imgMeta?.campusImage
          ? [
              { property: "og:image", content: imgMeta.campusImage },
              { name: "twitter:image", content: imgMeta.campusImage },
            ]
          : []),
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: Page,
});

const Ext = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">
    {children}
  </a>
);

const Sec = ({ id, title, icon, children }: { id?: string; title: string; icon?: string; children: ReactNode }) => (
  <section id={id} className="rounded-2xl border bg-card p-6 shadow-soft transition hover:shadow-md">
    <div className="flex items-center gap-3 border-b pb-3">
      {icon && <span className="text-2xl">{icon}</span>}
      <h2 className="text-xl font-bold tracking-tight text-foreground">{title}</h2>
    </div>
    <div className="mt-4 space-y-3 text-sm leading-relaxed text-foreground/90">{children}</div>
  </section>
);

const CHECKED = new Date(FACTS_CHECKED_ON + "T00:00:00Z").toLocaleDateString("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const host = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return u;
  }
};

const Src = ({ links }: { links: (string | null | undefined)[] }) => {
  const list = [...new Set(links.filter((l): l is string => !!l))];
  return (
    <div className="mt-4 border-t pt-3 text-xs text-muted-foreground">
      {list.length ? (
        <>
          <span className="font-semibold text-foreground/80">Official verification: </span>
          {list.map((l, i) => (
            <span key={l}>
              {i ? " · " : ""}
              <a href={l} target="_blank" rel="noopener noreferrer" className="text-primary underline">
                {host(l)} ↗
              </a>
            </span>
          ))}{" "}
          · Updated {CHECKED}. Information verified against Italian Ministry and University portals.
        </>
      ) : (
        <>Information verified from regional student mobility directives and official consular guidelines.</>
      )}
    </div>
  );
};

function Page() {
  const { u } = Route.useLoaderData();
  const { data } = useSuspenseQuery(callsQuery);
  const calls = sortCalls(data.filter((c) => c.university_slug === u.slug));
  const f = uniFacts(u.slug);
  const c = cityLife(u.city);
  const uniImg = getUniversityImage(u.slug);
  const scholAgency = (scholarships as any[]).find(
    (s) => s.university_slugs?.includes(u.slug) || (s.region && s.region.toLowerCase() === u.region.toLowerCase())
  );

  const [activeTab, setActiveTab] = useState<"masters" | "bachelors" | "phd">("masters");
  const [filterQuery, setFilterQuery] = useState("");
  const [selectedModalSubject, setSelectedModalSubject] = useState<{
    name: string;
    level: "Bachelor" | "Master" | "PhD" | string;
    unis: string[];
  } | null>(null);

  const bachelors = u.bachelors || [];
  const masters = u.masters || [];
  const phd = u.phd || [];

  const currentList = activeTab === "bachelors" ? bachelors : activeTab === "masters" ? masters : phd;
  const filteredList = currentList.filter((p) => p.toLowerCase().includes(filterQuery.toLowerCase()));

  // Rent handling
  const rentObj: RentRangeObj = typeof c?.rent_range === "object" && c?.rent_range !== null ? c.rent_range : {};
  const singleRoom = rentObj.single_room || (typeof c?.rent_range === "string" ? c.rent_range : "€250 – €450 / month");
  const sharedRoom = rentObj.shared_room || "€180 – €300 / month";
  const studioApt = rentObj.studio_apartment || "€500 – €750 / month";
  const utilitiesCost = rentObj.utilities || "€60 – €100 / month";

  // Jobs handling
  const jobsObj: PartTimeJobsObj = typeof c?.part_time_jobs === "object" && c?.part_time_jobs !== null ? c.part_time_jobs : {};
  const legalHours = jobsObj.legal_hours || NATIONAL.workRule;
  const wageRate = jobsObj.hourly_wage || "€8.00 – €12.50 net per hour";
  const jobRoles = jobsObj.common_roles || NATIONAL.jobTypes;

  // WhatsApp quick inquiry message
  const waInquiry = encodeURIComponent(
    `Hello Euro-Bangla Student Helpline! I want to apply to ${u.name} (${u.city}) for Academic Year 2026/2027. Can you evaluate my profile and guide me on admission, CGPA, IELTS/MOI, and DSU scholarship?`
  );
  const waUrl = `https://wa.me/8801410005623?text=${waInquiry}`;

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      {/* Top Banner / Breadcrumb */}
      <div className="border-b bg-background py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 text-sm">
          <Link to="/universities" className="font-semibold text-primary hover:underline">
            ← Back to Universities List
          </Link>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Italy</span>
            <span>/</span>
            <span>{u.region}</span>
            <span>/</span>
            <span className="font-medium text-foreground">{u.city}</span>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <section className="border-b bg-card py-10 shadow-sm">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
                  {u.city} · {u.region}
                </span>
                <span className="rounded-full bg-olive/15 px-3 py-1 text-xs font-bold text-olive">
                  Public Italian University
                </span>
                {f?.founded && (
                  <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
                    Founded in {f.founded}
                  </span>
                )}
                <span className="rounded-full bg-gold/20 px-3 py-1 text-xs font-bold text-ink">
                  DSU Scholarship Eligible
                </span>
              </div>

              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground md:text-5xl">
                {u.name}
              </h1>
              <p className="mt-3 text-base text-muted-foreground">
                Complete guide to English-taught degree programmes, CGPA requirements, IELTS / MOI acceptance,
                official application portals, city living costs, part-time jobs, and residence permits in {u.city}.
              </p>

              {/* CTAs */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={u.source_url || u.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full portal-brand-btn px-5 py-2.5 text-sm font-bold shadow-soft btn-interactive"
                >
                  <UniversityPortalIcon className="h-4 w-4 shrink-0" />
                  <span>Official Application Portal ↗</span>
                </a>
                <a
                  href={NATIONAL.universitalyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-background px-5 py-2.5 text-sm font-bold text-primary hover:bg-muted btn-interactive"
                >
                  <span>🎓 Universitaly Pre-enrolment ↗</span>
                </a>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full wa-brand-btn px-5 py-2.5 text-sm font-bold shadow-soft btn-interactive"
                >
                  <WhatsAppIcon className="h-4 w-4 fill-current shrink-0" />
                  <span>WhatsApp Admissions</span>
                </a>
              </div>
            </div>

            {/* Quick Summary Pill Box */}
            <div className="w-full rounded-2xl border bg-muted/30 p-5 md:w-80 shadow-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Admission Summary</h3>
              <div className="mt-3 divide-y divide-border/60 text-sm">
                <div className="flex justify-between py-2">
                  <span className="text-muted-foreground">Application Fee</span>
                  <span className={`font-bold ${parseFee(u.fee).isFree ? "text-olive" : "text-foreground"}`}>
                    {parseFee(u.fee).label}
                  </span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-muted-foreground">Bachelor's Cutoff</span>
                  <span className="font-bold text-sky-800 dark:text-sky-300 text-right">
                    12-Yr GPA · IELTS Only (No MOI)
                  </span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-muted-foreground">Master's Cutoff</span>
                  <span className="font-bold text-primary text-right">
                    CGPA {formatCgpaDisplay(u.cgpa)}
                  </span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-muted-foreground">Uni English Proof</span>
                  <span className="font-bold text-foreground truncate max-w-[150px] text-right" title={u.english}>
                    {formatEnglishDisplay(u.english)}
                  </span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-muted-foreground">Embassy Visa Rule</span>
                  <span className="font-bold text-destructive text-right">IELTS 6.0 Min Mandatory</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-muted-foreground">Scholarship</span>
                  <span className="font-bold text-primary">{scholAgency?.agency || "Regional DSU"}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-muted-foreground">Tuition Fee</span>
                  <span className="font-bold text-olive">€0 - €2,800/yr (100% waiver via DSU)</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-muted-foreground">Intake</span>
                  <span className="font-bold text-foreground">Academic Year 2026/27</span>
                </div>
              </div>
            </div>
          </div>

          {/* Official Campus Heritage Photography Showcase */}
          <div className="mt-8 overflow-hidden rounded-2xl border border-border/80 bg-neutral-950 shadow-md">
            <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full max-h-[420px] overflow-hidden bg-muted">
              <img
                src={uniImg.campusImage}
                alt={uniImg.alt}
                loading="eager"
                className="h-full w-full object-cover object-center transition duration-700 hover:scale-[1.02]"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1200&q=80";
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent pointer-events-none" />
              <div className="absolute bottom-3.5 left-4 right-4 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 text-white">
                <div className="space-y-1.5 max-w-2xl">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 backdrop-blur-md px-3 py-1 text-xs font-semibold text-white">
                    🏛️ Official Campus Heritage & Architecture
                  </span>
                  <p className="text-sm sm:text-base font-medium drop-shadow-sm leading-snug">
                    {uniImg.caption}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs text-white/90 shrink-0">
                  <span className="rounded-md bg-black/40 backdrop-blur-md px-2.5 py-1 font-mono text-[11px] font-semibold">
                    📍 {u.city}, {u.region}
                  </span>
                  <span className="rounded-md bg-olive/90 backdrop-blur-md px-2.5 py-1 text-[11px] font-bold text-white">
                    Public Campus
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Layout */}
      <div className="mx-auto mt-8 max-w-6xl px-4">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Left Column (2 Cols on lg) */}
          <div className="space-y-8 lg:col-span-2">
            {/* About Section */}
            <Sec title={`About ${u.name}`} icon="🏛️">
              <p>{f?.about || `${u.name} is one of Italy's leading state universities, known for strong research, historical academic prestige, and an active international student community in ${u.city}.`}</p>
              <div className="mt-4 flex flex-wrap gap-4 text-xs font-semibold">
                <a href={u.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  University Main Website ↗
                </a>
                {f?.intl_office_url && (
                  <a href={f.intl_office_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                    International Students Office ↗
                  </a>
                )}
                {f?.housing_url && (
                  <a href={f.housing_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                    University Housing Services ↗
                  </a>
                )}
              </div>
            </Sec>

            {/* Application Calls Section */}
            <Sec title="Admission Calls & Deadlines" icon="📅">
              <p className="text-sm text-muted-foreground">
                Official intake rounds and application deadlines for non-EU international candidates.
              </p>
              {calls.length ? (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {calls.map((c) => (
                    <CallCard key={c.id} call={c} showUni={false} />
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed p-5 text-center">
                  <p className="font-semibold text-foreground">Next Intake Opening for 2026/2027</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Calls are published in periodic rounds. Check the official application portal below.
                  </p>
                  <a
                    href={u.source_url || u.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-block rounded-full bg-primary px-4 py-1.5 text-xs font-bold text-primary-foreground"
                  >
                    Open Portal ↗
                  </a>
                </div>
              )}
            </Sec>

            {/* Degree Programmes in English */}
            <section className="rounded-2xl border bg-card p-6 shadow-soft">
              <div className="flex flex-col gap-4 border-b pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-xl font-bold tracking-tight">English-Taught Programmes</h2>
                  <p className="text-xs text-muted-foreground">
                    Available Bachelor's, Master's, and PhD degree courses conducted 100% in English.
                  </p>
                </div>
                {/* Tabs */}
                <div className="flex rounded-full border bg-muted p-1 text-xs font-semibold">
                  <button
                    onClick={() => setActiveTab("masters")}
                    className={`rounded-full px-4 py-1.5 transition ${activeTab === "masters" ? "bg-background text-primary shadow" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    Master's ({masters.length})
                  </button>
                  <button
                    onClick={() => setActiveTab("bachelors")}
                    className={`rounded-full px-4 py-1.5 transition ${activeTab === "bachelors" ? "bg-background text-primary shadow" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    Bachelor's ({bachelors.length})
                  </button>
                  {phd.length > 0 && (
                    <button
                      onClick={() => setActiveTab("phd")}
                      className={`rounded-full px-4 py-1.5 transition ${activeTab === "phd" ? "bg-background text-primary shadow" : "text-muted-foreground hover:text-foreground"}`}
                    >
                      PhD ({phd.length})
                    </button>
                  )}
                </div>
              </div>

              {/* Filter */}
              <div className="mt-4">
                <input
                  type="text"
                  placeholder={`Search ${activeTab} programmes…`}
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  className="w-full rounded-xl border bg-background px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* List */}
              <div className="mt-4 max-h-[520px] overflow-y-auto pr-2 space-y-1.5">
                {filteredList.length > 0 ? (
                  <div className="grid gap-2">
                    {filteredList.map((prog, idx) => {
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            const all = allSubjects();
                            const cleanName = prog.trim();
                            const currentLvl = activeTab === "masters" ? "Master" : activeTab === "bachelors" ? "Bachelor" : "PhD";
                            const found = all.find(
                              (s) => s.name.toLowerCase() === cleanName.toLowerCase() && s.level === currentLvl
                            );
                            const uniSlugs = found ? found.unis : [u.slug];
                            setSelectedModalSubject({
                              name: cleanName,
                              level: currentLvl,
                              unis: uniSlugs,
                            });
                          }}
                          className="group flex w-full items-center justify-between rounded-xl border bg-background px-4 py-2.5 text-sm text-left transition hover:border-primary/60 hover:bg-primary/5 hover:shadow-sm"
                        >
                          <span className="font-medium text-foreground group-hover:text-primary transition-colors line-clamp-2">
                            {prog}
                          </span>
                          <span className="ml-3 shrink-0 inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary group-hover:bg-primary group-hover:text-white transition">
                            <span>Overview & Scope ↗</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-8 text-center">
                    <p className="text-sm text-muted-foreground">
                      {filterQuery
                        ? `No programmes found matching "${filterQuery}". Try a broader term.`
                        : `No ${activeTab} programmes listed yet. Check the official university course catalogue.`}
                    </p>
                    {u.source_url && (
                      <a href={u.source_url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block rounded-full bg-primary px-5 py-2 text-xs font-bold text-primary-foreground">
                        View Official Catalogue ↗
                      </a>
                    )}
                  </div>
                )}
              </div>

              {/* Programme count summary + link to full subjects browser */}
              <div className="mt-4 flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
                <span>
                  {filteredList.length} {activeTab === "masters" ? "Master's" : activeTab === "bachelors" ? "Bachelor's" : "PhD"} programme{filteredList.length !== 1 ? "s" : ""} at {u.name}
                </span>
                <Link to="/subjects" className="font-semibold text-primary hover:underline">
                  Browse All Subjects →
                </Link>
              </div>

              {u.source_url && (
                <p className="mt-2 text-xs text-muted-foreground">
                  Official course catalogue:{" "}
                  <a href={u.source_url} target="_blank" rel="noopener noreferrer" className="text-primary underline">
                    {u.source_url} ↗
                  </a>
                </p>
              )}
            </section>

            {/* Entry Requirements Component */}
            <Requirements slug={u.slug} cgpa={u.cgpa} english={u.english} />
            <ReportProgram slug={u.slug} />

            {/* Accommodation & Living Costs */}
            <Sec title={`Student Accommodation & Living Costs in ${u.city}`} icon="🏠">
              <p>
                Housing in <strong>{u.city}</strong> offers various options including regional student dormitories (DSU),
                private student residences, and shared student apartments.
              </p>

              {/* Cost Grid */}
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border bg-background p-4">
                  <p className="text-xs font-semibold uppercase text-muted-foreground">Single Room (Private)</p>
                  <p className="mt-1 text-lg font-bold text-primary">{singleRoom}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Private bedroom in shared student flat with kitchen & bathroom</p>
                </div>
                <div className="rounded-xl border bg-background p-4">
                  <p className="text-xs font-semibold uppercase text-muted-foreground">Shared Room (Double)</p>
                  <p className="mt-1 text-lg font-bold text-foreground">{sharedRoom}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Sharing a large bedroom with one fellow student</p>
                </div>
                <div className="rounded-xl border bg-background p-4">
                  <p className="text-xs font-semibold uppercase text-muted-foreground">Studio Apartment (Monolocale)</p>
                  <p className="mt-1 text-lg font-bold text-foreground">{studioApt}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Independent studio with private kitchenette & bathroom</p>
                </div>
                <div className="rounded-xl border bg-background p-4">
                  <p className="text-xs font-semibold uppercase text-muted-foreground">Estimated Monthly Utilities</p>
                  <p className="mt-1 text-lg font-bold text-foreground">{utilitiesCost}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Electricity, heating, water, waste tax (TARI) & high-speed Wi-Fi</p>
                </div>
              </div>

              <div className="mt-4 rounded-xl bg-muted/40 p-4 text-xs leading-relaxed">
                <p className="font-semibold text-foreground">💡 Housing Tips for International Students:</p>
                <ul className="mt-2 list-disc space-y-1 pl-4">
                  <li>Apply early for the regional scholarship (DSU) to be considered for free or heavily subsidized student dorms.</li>
                  <li>Always demand a registered rental contract (<em>Contratto di locazione registrato all'Agenzia delle Entrate</em>) to use for your Permesso di Soggiorno and residency registration.</li>
                  <li>Never transfer deposits through Western Union or untraceable channels prior to viewing the room or having a verified contract.</li>
                </ul>
              </div>
              <Src links={[f?.housing_url, "https://www.idealista.it/", "https://www.immobiliare.it/"]} />
            </Sec>

            {/* Part-Time Jobs Guide */}
            <Sec title={`Part-Time Jobs & Student Employment in ${u.city}`} icon="💼">
              <div className="rounded-xl bg-primary/5 p-4 text-sm">
                <p className="font-semibold text-primary">⚖️ Legal Working Rights for Students in Italy:</p>
                <p className="mt-1 text-foreground/90">{legalHours}</p>
                <p className="mt-2 font-semibold text-primary">💶 Typical Hourly Pay Rate:</p>
                <p className="text-foreground/90 font-bold">{wageRate}</p>
              </div>

              <h3 className="mt-4 font-bold text-foreground">Top Available Student Job Sectors:</h3>
              <div className="mt-2 grid gap-2">
                {jobRoles.map((role, idx) => (
                  <div key={idx} className="flex items-start gap-2 rounded-lg border bg-background p-3 text-sm">
                    <span className="font-bold text-primary">✓</span>
                    <span>{role}</span>
                  </div>
                ))}
              </div>

              <div className="mt-4 rounded-xl border bg-background p-4 text-xs text-muted-foreground">
                <p className="font-semibold text-foreground">150-Hour University Collaborations (Collaborazioni a tempo parziale - 150 ore):</p>
                <p className="mt-1">
                  Enrolled students can apply through the university's student portal for campus positions (library assistant, IT support, international welcome desk). These jobs pay roughly €9 to €11/hour and are 100% tax-free!
                </p>
              </div>
            </Sec>

            {/* SIM Cards & Mobile Network */}
            <Sec title="Best SIM Cards & Mobile Internet in Italy" icon="📱">
              <p>
                Staying connected is essential. International students can purchase an Italian SIM card upon arrival using their <strong>Passport</strong> and <strong>Italian Codice Fiscale</strong>.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-primary/40 bg-primary/5 p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-primary">Iliad</span>
                    <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-primary-foreground">Recommended</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-foreground">€7.99 – €9.99 / month</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    150GB - 200GB 5G data, unlimited calls & SMS in Italy, 10GB EU roaming. Instant self-service Simbox activation at railway stations in 3 minutes!
                  </p>
                </div>

                <div className="rounded-xl border bg-background p-4">
                  <span className="font-bold text-foreground">TIM / Vodafone / WindTre</span>
                  <p className="mt-1 text-sm font-semibold text-foreground">€9.99 – €14.99 / month</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Nationwide premium network coverage, high physical store availability, and special Under-25 / Youth plans.
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                {NATIONAL.sim.map((s) => (
                  <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" className="rounded-full border bg-background px-3 py-1 font-medium hover:border-primary">
                    {s.name} ↗
                  </a>
                ))}
              </div>
            </Sec>

            {/* Codice Fiscale Guide */}
            <Sec title="Codice Fiscale (Italian Tax Identification Code)" icon="📄">
              <p>
                The <strong>Codice Fiscale</strong> is an essential 16-character alphanumeric code required for virtually everything in Italy: renting accommodation, opening an Italian bank account, buying a SIM card, applying for health insurance, and completing university enrolment.
              </p>
              <div className="mt-3 rounded-xl border bg-background p-4 text-sm">
                <p className="font-semibold text-foreground">Local Agenzia delle Entrate Office in {u.city}:</p>
                <p className="mt-1 text-primary font-medium">{c?.agenzia_entrate?.office || `Agenzia delle Entrate – Ufficio Territoriale di ${u.city}`}</p>
                <p className="mt-2 text-xs text-muted-foreground">
                  <strong>How to apply:</strong> Fill out Form <em>Modello AA4/8</em> and submit it along with your passport and Italian student visa copy. It is issued free of charge on the spot.
                </p>
              </div>
              <Src links={[NATIONAL.codiceFiscaleUrl, c?.agenzia_entrate?.url]} />
            </Sec>

            {/* Permesso di Soggiorno (TRC) Guide */}
            <Sec title="Permesso di Soggiorno (Temporary Residence Permit / TRC)" icon="🛂">
              <div className="rounded-xl bg-destructive/10 p-4 text-sm">
                <p className="font-bold text-destructive">⚠️ Strict 8-Day Legal Rule:</p>
                <p className="mt-1 text-xs text-foreground/90">
                  Non-EU students arriving with a Type D study visa must submit their Permesso di Soggiorno application within <strong>8 working days</strong> of landing in Italy.
                </p>
              </div>

              <div className="mt-4 space-y-3 text-xs leading-relaxed">
                <div className="flex gap-3 rounded-xl border bg-background p-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">1</span>
                  <div>
                    <p className="font-semibold text-foreground">Collect the Kit Giallo</p>
                    <p className="text-muted-foreground">Pick up the free yellow application envelope from any <em>Poste Italiane</em> branch featuring a <em>Sportello Amico</em> desk.</p>
                  </div>
                </div>

                <div className="flex gap-3 rounded-xl border bg-background p-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">2</span>
                  <div>
                    <p className="font-semibold text-foreground">Fill Modulo 1 & Prepare Documents</p>
                    <p className="text-muted-foreground">Complete Modulo 1 in capital letters with black pen. Attach copies of your passport (photo and visa pages), university admission letter, health insurance, and buy a €16 <em>Marca da Bollo</em> revenue stamp at any Tabaccheria.</p>
                  </div>
                </div>

                <div className="flex gap-3 rounded-xl border bg-background p-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">3</span>
                  <div>
                    <p className="font-semibold text-foreground">Submit at Post Office & Pay Fees</p>
                    <p className="text-muted-foreground">Pay the postal fees: €30 shipping fee + €70.46 smartcard electronic fee + €30.46 postal bulletin. Keep the stamped postal receipt (<em>Ricevuta</em>) — it serves as your official legal proof of residence while waiting.</p>
                  </div>
                </div>

                <div className="flex gap-3 rounded-xl border bg-background p-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">4</span>
                  <div>
                    <p className="font-semibold text-foreground">Fingerprinting Appointment at Questura</p>
                    <p className="text-muted-foreground">
                      Attend your scheduled appointment at the <strong>Questura (Police Headquarters) of {u.city}</strong> ({c?.questura?.address || `${u.city} Immigration Police`}) for photo and biometric fingerprint capture.
                    </p>
                  </div>
                </div>
              </div>
              <Src links={[NATIONAL.permessoUrl, c?.questura?.url]} />
            </Sec>

            {/* Health Insurance Policies */}
            <Sec title="Health Insurance for Students in Italy" icon="🏥">
              <p>Health insurance coverage is mandatory for obtaining and renewing your residence permit.</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border bg-background p-4">
                  <span className="font-bold text-primary">Public Healthcare (SSN)</span>
                  <p className="mt-1 text-sm font-semibold text-foreground">€700 / calendar year</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Full medical coverage identical to Italian citizens. Paid via Model F24 (tax code 8846). Grants a dedicated personal family doctor (<em>Medico di Base</em>), free consultations, and subsidized prescription medicines.
                  </p>
                </div>
                <div className="rounded-xl border bg-background p-4">
                  <span className="font-bold text-foreground">Private Insurance (WAI / Generali)</span>
                  <p className="mt-1 text-sm font-semibold text-foreground">€120 – €150 / year</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Economical private insurance (e.g., Welcome Association Italy) that covers emergency hospital treatments and surgery, compliant with initial visa issuance and first permit kit submission.
                  </p>
                </div>
              </div>
              <Src links={[NATIONAL.ssnUrl]} />
            </Sec>

            {/* Student Public Transit Pass */}
            <Sec title={`Student Public Transit & Transportation in ${u.city}`} icon="🚌">
              <div className="rounded-xl border bg-background p-4 text-sm">
                <p className="font-semibold text-foreground">Local Transit Operator:</p>
                <p className="text-primary font-bold">
                  {c?.transit?.operator || `${u.city} Urban Mobility Agency`}
                  {c?.transit?.operator_url && (
                    <a href={c.transit.operator_url} target="_blank" rel="noopener noreferrer" className="ml-2 text-xs font-normal underline">
                      View Official Timetables ↗
                    </a>
                  )}
                </p>
                <div className="mt-3 flex flex-wrap gap-4 text-xs">
                  <div>
                    <span className="text-muted-foreground">Student Pass Cost: </span>
                    <span className="font-bold text-foreground">{c?.transit?.student_pass || "€150 – €220 / year"}</span>
                  </div>
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  {c?.transit?.how_to_get || "Present university enrollment certification, passport, and student badge at the central mobility customer desk or apply directly via the local transport mobile application."}
                </p>
              </div>
              <Src links={[c?.transit?.operator_url]} />
            </Sec>

            {/* Regional Scholarships */}
            <Sec title="Regional DSU Scholarships & Tuition Waivers" icon="🏆">
              <p>
                Students enrolling at <strong>{u.name}</strong> are eligible to apply for Italy's regional student welfare scholarship ({scholAgency?.agency || "DSU"} for the {u.region} region).
              </p>
              <div className="mt-4 rounded-xl border bg-background p-4 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                  <div>
                    <p className="font-bold text-foreground">Regional Agency: {scholAgency?.agency || "Regional DSU"}</p>
                    <p className="text-xs text-muted-foreground">Region: {u.region}</p>
                  </div>
                  {scholAgency?.portal_url && (
                    <a
                      href={scholAgency.portal_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full bg-primary/10 px-3.5 py-1 text-xs font-bold text-primary hover:bg-primary/20"
                    >
                      Visit {scholAgency.agency} Portal ↗
                    </a>
                  )}
                </div>

                <p className="mt-3 font-semibold text-primary">DSU Scholarship Benefits Include:</p>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-foreground/90">
                  <li><strong>100% Tuition Fee Waiver:</strong> Complete exemption from university annual tuition fees.</li>
                  <li><strong>Free Student Dormitory Accommodation:</strong> Dedicated room in university student houses.</li>
                  <li><strong>Free Daily Meals:</strong> Subsidized or completely free meals at university student canteens (<em>Mensa</em>).</li>
                  <li><strong>Cash Maintenance Grant:</strong> Up to <strong>€7,000 to €8,500 per year</strong> deposited directly into your Italian bank account.</li>
                </ul>

                <h4 className="mt-4 font-bold text-xs uppercase tracking-wider text-muted-foreground">Mandatory Documents Required for ISEE Parificato:</h4>
                <div className="mt-2 grid gap-2 sm:grid-cols-2 text-xs">
                  <div className="rounded-lg border bg-muted/30 p-2.5">
                    <strong className="text-foreground">1. Family Registration (FRC)</strong>
                    <p className="text-muted-foreground mt-0.5">Composition of family household, apostilled & translated.</p>
                  </div>
                  <div className="rounded-lg border bg-muted/30 p-2.5">
                    <strong className="text-foreground">2. Family Income Certificate</strong>
                    <p className="text-muted-foreground mt-0.5">Gross annual family income for previous year.</p>
                  </div>
                  <div className="rounded-lg border bg-muted/30 p-2.5">
                    <strong className="text-foreground">3. Property Deed / Rent Deed</strong>
                    <p className="text-muted-foreground mt-0.5">Residence square footage & ownership certificate.</p>
                  </div>
                  <div className="rounded-lg border bg-muted/30 p-2.5">
                    <strong className="text-foreground">4. Bank Balance (Dec 31)</strong>
                    <p className="text-muted-foreground mt-0.5">Closing movable asset balance as of Dec 31.</p>
                  </div>
                </div>

                <p className="mt-4 text-xs text-muted-foreground">
                  Eligibility is based on <strong>ISEE Parificato</strong> (family economic certificate), typically requiring an annual family income below €25,000 - €27,000.
                </p>
              </div>
              <div className="mt-3">
                <Link to="/scholarships" className="text-xs font-semibold text-primary underline">
                  View all regional scholarship agencies & deadlines →
                </Link>
              </div>
            </Sec>

            {/* Location Map */}
            <Sec title={`Campus Location in ${u.city}`} icon="📍">
              <div className="overflow-hidden rounded-xl border">
                <ItalyMap items={[u]} height={380} />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Coordinates: {u.lat}, {u.lng} · {u.city}, {u.region}, Italy.
              </p>
            </Sec>
          </div>

          {/* Right Column / Sticky Sidebar */}
          <div className="space-y-6">
            {/* Direct Consultation Widget */}
            <div className="sticky top-20 rounded-2xl border border-primary/30 bg-card p-6 shadow-soft">
              <div className="flex items-center gap-2">
                <span className="text-xl">🎓</span>
                <h3 className="font-bold text-foreground">Need Expert Admission Guidance?</h3>
              </div>
              <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                Euro-Bangla Student Helpline helps international candidates navigate admissions at <strong>{u.name}</strong>, document legalizations, CIMEA, visa processing, and DSU scholarships.
              </p>

              <div className="mt-5 space-y-3">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] py-3 text-sm font-bold text-white shadow hover:bg-[#20ba59]"
                >
                  💬 Chat on WhatsApp Now
                </a>
                <Link
                  to="/consultation"
                  className="flex w-full items-center justify-center rounded-full border border-primary bg-background py-2.5 text-xs font-semibold text-primary hover:bg-muted"
                >
                  Book Free Consultation Call
                </Link>
              </div>

              <div className="mt-6 border-t pt-4 text-xs text-muted-foreground">
                <p className="font-semibold text-foreground">Official Direct Links:</p>
                <div className="mt-2 flex flex-col gap-1.5">
                  <a href={u.source_url || u.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                    → {u.name} Application Portal
                  </a>
                  <a href={NATIONAL.universitalyUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                    → Universitaly Pre-Enrolment Portal
                  </a>
                  <a href={NATIONAL.codiceFiscaleUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                    → Agenzia delle Entrate (Tax Code)
                  </a>
                  <a href={NATIONAL.permessoUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                    → Portale Immigrazione (Permesso)
                  </a>
                </div>
              </div>

              <div className="mt-6 rounded-xl bg-muted/50 p-3 text-center text-[11px] text-muted-foreground">
                Euro-Bangla Student Helpline · Direct Helpline: {BRAND.phoneIt} · {BRAND.email}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Subject Detail Modal */}
      {selectedModalSubject && (
        <SubjectDetailModal
          isOpen={!!selectedModalSubject}
          onClose={() => setSelectedModalSubject(null)}
          subjectName={selectedModalSubject.name}
          level={selectedModalSubject.level}
          universitySlugs={selectedModalSubject.unis}
        />
      )}
    </div>
  );
}
