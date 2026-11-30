import { ConsultationForm } from "@/components/Consultation";
import { createFileRoute, Link } from "@tanstack/react-router";
import { buildFaqPageJsonLd } from "@/data/faq";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import hero from "@/assets/hero-italy.jpg";
import { universities, byCity, byRegion, allSubjects } from "@/data/universities";
import { guides } from "@/data/guides";
import { callsQuery } from "@/lib/calls";
import { cmsConfigQuery, DEFAULT_CMS_CONFIG } from "@/lib/cms-store";
import { sortCalls, callStatus } from "@/lib/deadlines";
import { CallCard } from "@/components/CallCard";
import { HomeExtras, HeroCtas } from "@/components/HomeExtras";
import {
  Building2,
  MapPin,
  Coins,
  GraduationCap,
  ArrowRight,
  Sparkles,
} from "@/components/Icons";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Study in Italy – Admissions & Scholarships | Euro-Bangla" },
      {
        name: "description",
        content:
          "Official guide to study in Italy: compare 47 public universities, live admission deadlines, up to 100% DSU tuition waiver & annual stipend (based on regional ISEE eligibility), and visa requirements.",
      },
      { property: "og:title", content: "Study in Italy Admissions Guide | Euro-Bangla" },
      {
        property: "og:description",
        content:
          "Compare 47 Italian public universities, live admission deadlines, DSU scholarships, CEnT-S seat tracker and student visa guidance.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(buildFaqPageJsonLd()),
      },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(callsQuery),
  component: Index,
});

function Index() {
  const { data } = useSuspenseQuery(callsQuery);
  const { data: cmsData } = useQuery(cmsConfigQuery);
  const cms = cmsData ?? DEFAULT_CMS_CONFIG;
  const sorted = sortCalls(data);
  const openCount = data.filter((c) => callStatus(c) === "open").length;
  const defaultStats = [
    { icon: Building2, desc: "Across 20 Italian Regions" },
    { icon: MapPin, desc: "North, Central & Southern Italy" },
    { icon: Coins, desc: "100% Tuition Waivers & Grants" },
    { icon: GraduationCap, desc: "Bachelor's, Master's & PhD" },
  ];
  const heroStats = (cms.homepageHero.stats.length > 0 ? cms.homepageHero.stats : DEFAULT_CMS_CONFIG.homepageHero.stats).slice(0, 4);

  return (
    <>
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden">
        <img
          src={hero}
          alt="Historic Italian university architecture at sunset"
          width={1600}
          height={912}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-hero-gradient" />
        <div className="relative mx-auto max-w-6xl px-4 py-20 text-cream sm:py-28 md:py-36 space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-cream/15 backdrop-blur-md px-3.5 py-1 text-xs font-bold text-cream border border-cream/25 shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
            </span>
            <span>{cms.homepageHero.badgeText}</span>
          </div>

          <h1 className="max-w-3xl text-3xl sm:text-5xl md:text-6xl font-black tracking-tight leading-tight text-cream">
            {cms.homepageHero.headline}
          </h1>

          <p className="max-w-2xl text-base sm:text-lg opacity-90 leading-relaxed font-medium">
            {cms.homepageHero.subheadline}
          </p>

          <HeroCtas
            openCount={openCount}
            primaryCtaText={cms.homepageHero.primaryCtaText}
            secondaryCtaText={cms.homepageHero.secondaryCtaText}
            whatsappNumber={cms.branding.whatsappNumber}
          />
        </div>
      </section>

      {/* 2. STATS OVERVIEW CARDS */}
      <section className="mx-auto -mt-10 grid max-w-6xl grid-cols-2 gap-3.5 px-4 md:grid-cols-4">
        {heroStats.map((st, idx) => {
          const meta = defaultStats[idx] ?? defaultStats[0]!;
          const Icon = meta.icon;
          return (
            <div
              key={`${st.label}-${idx}`}
              className="group relative rounded-3xl border border-border/80 bg-card p-5 text-center shadow-soft card-hover-lift transition-all"
            >
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-2 group-hover:scale-110 transition-transform">
                <Icon className="h-5 w-5" />
              </div>
              <p className="font-display text-3xl sm:text-4xl font-black text-foreground">{st.value}</p>
              <p className="mt-0.5 text-xs sm:text-sm font-bold text-foreground">{st.label}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{meta.desc}</p>
            </div>
          );
        })}
      </section>

      {/* 3. LIVE ADMISSION CALLS & DEADLINES */}
      <section className="mx-auto max-w-6xl px-4 pt-16">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-primary">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600"></span>
              </span>
              <span>Live Admission Rounds · A.Y. 2026/27 Intake</span>
            </div>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Active University Deadlines & Calls
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
              Verified intake rounds open for international students: Bachelor's and Master's admissions, fees, and requirements.
            </p>
          </div>
          <Link
            to="/deadlines"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-primary hover:underline btn-interactive whitespace-nowrap"
          >
            <span>Explore All Deadlines ({data.length})</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {sorted.slice(0, 6).map((c) => (
            <CallCard key={c.id} call={c} />
          ))}
        </div>
      </section>

      {/* 4. 100% FULLY FUNDED ITALIAN PHD RESEARCH SECTION */}
      <section className="mx-auto max-w-6xl px-4 pt-16">
        <div className="relative overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-card via-card to-primary/5 p-6 sm:p-8 md:p-10 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-primary">
                <GraduationCap className="h-3.5 w-3.5" />
                100% Fully Funded · Statutory Research Fellowship
              </span>
              <h2 className="mt-3 text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground">
                PhD in Italy (Dottorato di Ricerca)
              </h2>
              <p className="mt-2 max-w-2xl text-sm sm:text-base text-muted-foreground leading-relaxed">
                Italian public universities offer prestigious 3-year doctoral positions with guaranteed tax-free monthly stipends, zero tuition fees, and complete research funding.
              </p>
            </div>
            <Link
              to="/guides/$slug"
              params={{ slug: "phd-in-italy" }}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-xs sm:text-sm font-bold text-primary-foreground shadow-soft hover:bg-primary/90 transition btn-interactive shrink-0"
            >
              <span>Explore Step-by-Step PhD Guide</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-border/80 bg-background/60 p-4 backdrop-blur-xs card-hover-lift">
              <p className="text-xs font-bold uppercase tracking-wide text-primary">Monthly Stipend</p>
              <p className="mt-1 text-xl font-bold text-foreground">€1,200 – €1,650/mo</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Tax-free statutory stipend deposited directly into your bank under MUR Decree 247/2022.
              </p>
            </div>
            <div className="rounded-2xl border border-border/80 bg-background/60 p-4 backdrop-blur-xs card-hover-lift">
              <p className="text-xs font-bold uppercase tracking-wide text-olive">Research Abroad</p>
              <p className="mt-1 text-xl font-bold text-foreground">+50% Extra Bonus</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Monthly stipend increases by 50% (approx. +€600/mo) when conducting research abroad (up to 12 months).
              </p>
            </div>
            <div className="rounded-2xl border border-border/80 bg-background/60 p-4 backdrop-blur-xs card-hover-lift">
              <p className="text-xs font-bold uppercase tracking-wide text-amber-600">Research Budget</p>
              <p className="mt-1 text-xl font-bold text-foreground">€1,624/yr Allowance</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Dedicated annual budget for international conferences, journal publications, hardware, and travel.
              </p>
            </div>
            <div className="rounded-2xl border border-border/80 bg-background/60 p-4 backdrop-blur-xs card-hover-lift">
              <p className="text-xs font-bold uppercase tracking-wide text-purple-600">No Age Limit</p>
              <p className="mt-1 text-xl font-bold text-foreground">Zero Tuition Fees</p>
              <p className="mt-1 text-xs text-muted-foreground">
                100% tuition waiver, National Health Insurance (SSN) access, and open to graduating Master's students.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. OFFICIAL GUIDES & STEP-BY-STEP TUTORIALS */}
      <section className="mx-auto max-w-6xl px-4 pt-16">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-primary">
              <span className="h-2 w-2 rounded-full bg-primary inline-block"></span>
              <span>Official Guides & Step-by-Step Tutorials</span>
            </div>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Your Complete Pathway to Italy
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
              Verified, consular-aligned instructions for admissions, scholarships, legalisations, and student visas.
            </p>
          </div>
          <Link
            to="/guides"
            className="text-xs sm:text-sm font-bold text-primary hover:underline whitespace-nowrap btn-interactive inline-flex items-center gap-1"
          >
            <span>Explore All Guides ({guides.length})</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              guide: guides.find((g) => g.slug === "phd-in-italy"),
              badge: "100% FUNDED",
              badgeColor: "bg-emerald-100 text-emerald-900 border-emerald-200",
            },
            {
              guide: guides.find((g) => g.slug === "declaration-of-value-dov"),
              badge: "DOV vs CIMEA",
              badgeColor: "bg-blue-100 text-blue-900 border-blue-200",
            },
            {
              guide: guides.find((g) => g.slug === "student-visa"),
              badge: "IELTS 6.0 MANDATORY",
              badgeColor: "bg-rose-100 text-rose-900 border-rose-200",
            },
            {
              guide: guides.find((g) => g.slug === "scholarship-dsu"),
              badge: "€7k–€8.5k/YR + WAIVER",
              badgeColor: "bg-amber-100 text-amber-900 border-amber-200",
            },
            {
              guide: guides.find((g) => g.slug === "application-requirements-documents"),
              badge: "GPA / CGPA RULES",
              badgeColor: "bg-purple-100 text-purple-900 border-purple-200",
            },
            {
              guide: guides.find((g) => g.slug === "offer-letter"),
              badge: "ADMISSION CALLS",
              badgeColor: "bg-sky-100 text-sky-900 border-sky-200",
            },
          ]
            .filter((item): item is { guide: (typeof guides)[0]; badge: string; badgeColor: string } => Boolean(item.guide))
            .map(({ guide: g, badge, badgeColor }, i) => (
              <Link
                key={g.slug}
                to="/guides/$slug"
                params={{ slug: g.slug }}
                className="group rounded-3xl border border-border/80 bg-card p-5 transition-all card-hover-lift flex flex-col justify-between shadow-soft"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-olive">
                      {String(i + 1).padStart(2, "0")} · {g.category}
                    </p>
                    <span className={`rounded-full px-2 py-0.5 text-[9px] font-black border uppercase tracking-wide ${badgeColor}`}>
                      {badge}
                    </span>
                  </div>
                  <h3 className="mt-2 text-base sm:text-lg font-bold tracking-tight text-foreground group-hover:text-primary transition-colors leading-snug">
                    {g.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                    {g.summary}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3 text-xs">
                  <span className="font-semibold text-muted-foreground">Step-by-step tutorial</span>
                  <span className="inline-flex items-center font-bold text-primary group-hover:translate-x-1 transition-transform">
                    Read guide →
                  </span>
                </div>
              </Link>
            ))}
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/guides"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-6 py-2.5 text-xs font-bold text-foreground hover:bg-muted hover:border-primary/40 transition shadow-2xs btn-interactive"
          >
            <span>Explore all {guides.length} step-by-step guides (CIMEA, Visa, DOV, DSU, PhD, Permesso)</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* 6. EXTENDED FEATURES, TOOLS, ELIGIBILITY & FAQ */}
      <HomeExtras />

      {/* 7. CONSULTATION BOOKING SECTION */}
      <ConsultationForm />
    </>
  );
}
