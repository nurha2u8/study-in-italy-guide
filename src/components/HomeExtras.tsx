import { Link } from "@tanstack/react-router";
import { BRAND } from "@/data/brand";
import {
  WhatsAppIcon,
  GraduationCap,
  Calendar,
  Flame,
  Check,
  Search,
  CheckSquare,
  Coins,
  MapPin,
  Globe2,
  BookOpen,
  Sparkles,
  ArrowRight,
  ChevronDown,
} from "@/components/Icons";

export function HeroCtas({ openCount }: { openCount: number }) {
  return (
    <>
      <div className="mt-8 flex flex-wrap gap-3.5">
        <Link
          to="/consultation"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 font-bold text-primary-foreground shadow-lg hover:bg-primary/90 transition-all btn-interactive"
        >
          <GraduationCap className="h-5 w-5" />
          <span>Book a free consultation</span>
        </Link>

        <a
          href={`${BRAND.whatsappUrl}?text=${encodeURIComponent("Hi, I want to study in Italy. Can you guide me?")}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full wa-brand-btn px-6 py-3.5 font-bold transition-all btn-interactive"
        >
          <WhatsAppIcon className="h-5 w-5 fill-current" />
          <span>WhatsApp us</span>
        </a>

        <Link
          to="/deadlines"
          className="inline-flex items-center gap-2 rounded-full border border-cream/70 bg-cream/10 backdrop-blur-xs px-6 py-3.5 font-bold text-cream hover:bg-cream/20 transition-all btn-interactive"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
          </span>
          <span>{openCount} calls open now</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold opacity-95 text-cream">
        {["Admission", "CIMEA", "Scholarship", "Visa", "Arrival in Italy"].map((t) => (
          <li key={t} className="inline-flex items-center gap-1.5">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
              <Check className="h-3 w-3 stroke-[3]" />
            </span>
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

const ELIGIBILITY = [
  {
    t: "Bachelor's degree",
    icon: GraduationCap,
    d: "After HSC / A-levels (12 years of schooling). Many Italian bachelor's programmes in English also ask for an entrance test such as SAT, TOLC or the university's own test.",
    to: "/finder",
  },
  {
    t: "Master's degree",
    icon: BookOpen,
    d: "After a bachelor's degree in a related field. Universities check your subjects and credits, CGPA and English (IELTS, TOEFL or sometimes a Medium of Instruction letter).",
    to: "/finder",
  },
  {
    t: "PhD & beyond",
    icon: Sparkles,
    d: "100% fully funded doctoral research (Dottorato di Ricerca) with €1,200–€1,650/month tax-free stipends, PNRR calls, research proposals and supervisor outreach.",
    to: "/guides/phd-in-italy",
    badge: "100% FUNDED",
  },
] as const;

const TOOLS = [
  {
    t: "Programme Finder",
    icon: Search,
    d: "Describe what you want to study — get matching English-taught programmes with official links.",
    to: "/finder",
  },
  {
    t: "My Checklist",
    icon: CheckSquare,
    d: "A personalised step-by-step plan from application to arrival, with sources.",
    to: "/checklist",
  },
  {
    t: "Live deadlines",
    icon: Calendar,
    d: "1st, 2nd and 3rd calls sorted by open, opening soon and closed.",
    to: "/deadlines",
  },
  {
    t: "Regional scholarships",
    icon: Coins,
    d: "DSU portals for every region with opening dates and status.",
    to: "/scholarships",
  },
  {
    t: "University map",
    icon: MapPin,
    d: "See every university by city and region across Italy.",
    to: "/map",
  },
  {
    t: "Erasmus & MAECI",
    icon: Globe2,
    d: "Fully funded options beyond regional scholarships.",
    to: "/erasmus",
  },
] as const;

const STEPS = [
  ["Free consultation", "We listen to your goals, budget and background — online on WhatsApp or in Khulna & Rajshahi."],
  ["Profile assessment", "CGPA, English test, gaps and documents — we tell you honestly where you stand."],
  ["University selection", "A shortlist of public universities that fit your subject, budget and deadlines."],
  ["Applications & CIMEA", "Portal applications, CV, cover letter, CIMEA and Universitaly pre-enrolment."],
  ["Scholarship & visa", "Regional (DSU) scholarship file, visa documents, financial proof and embassy appointment."],
  ["Arrival in Italy", "Codice fiscale, permit of stay, SIM, transport card, housing and part-time work rules."],
] as const;

const FAQ = [
  ["Is the first consultation really free?", "Yes. The first consultation is free and there is no obligation to continue."],
  ["Can I get guidance online?", "Yes. Most students talk to us on WhatsApp, phone or Facebook — you don't need to visit an office."],
  ["Do you guarantee admission or a visa?", "No honest consultant can. Universities decide admission and the Italian embassy decides visas. We make sure your file is complete, correct and on time."],
  ["Can I apply with a low CGPA?", "Often yes. Many Italian universities assess your whole profile, and requirements differ by programme. Check the entry requirements on each university page or ask us."],
  ["Is IELTS compulsory?", "Not always. Some universities accept a Medium of Instruction (MOI) letter, but the embassy or scholarship may still prefer a test. Each university page shows what is published."],
  ["How much money do I need?", "Public universities often charge low, income-based fees, and regional scholarships can cover fees, housing and a yearly grant. For the visa you must show proof of funds — the amount is set each year by the Italian authorities."],
] as const;

export function HomeExtras() {
  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pt-16">
        <h2 className="text-3xl font-bold">Can you apply?</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {ELIGIBILITY.map((e) => {
            const Icon = e.icon;
            return (
              <Link
                key={e.t}
                to={e.to}
                className="group rounded-2xl border bg-card p-5 card-hover-lift"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors shrink-0">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex items-center justify-between gap-2 flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">{e.t}</h3>
                    {"badge" in e && Boolean(e.badge) && (
                      <span className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 text-[9px] font-extrabold tracking-wider whitespace-nowrap">
                        {e.badge}
                      </span>
                    )}
                  </div>
                </div>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{e.d}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16">
        <h2 className="text-3xl font-bold">Free tools no other consultant gives you</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {TOOLS.map((t) => {
            const Icon = t.icon;
            return (
              <Link
                key={t.t}
                to={t.to}
                className="group rounded-2xl border border-border/60 bg-card p-5 card-hover-lift"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary text-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                </div>
                <h3 className="mt-3 font-bold text-foreground group-hover:text-primary transition-colors">{t.t}</h3>
                <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{t.d}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16">
        <h2 className="text-3xl font-bold">How we help, start to finish</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="rounded-2xl border bg-card p-5 card-hover-lift">
              <span className="font-display text-3xl font-bold text-olive">{i + 1}</span>
              <h3 className="mt-1 font-bold">{t}</h3>
              <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border/80 bg-gradient-to-r from-card via-background to-card p-6 sm:p-8 shadow-soft">
          <div>
            <h2 className="text-2xl font-bold">Read what students say</h2>
            <p className="mt-1 text-sm text-muted-foreground">Real reviews from students who used this site — or leave your own.</p>
          </div>
          <Link
            to="/reviews"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground shadow-soft transition-all btn-interactive"
          >
            <span>Student reviews</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 pt-16">
        <h2 className="text-3xl font-bold text-center">Frequently asked questions</h2>
        <div className="mt-6 divide-y rounded-3xl border bg-card shadow-soft overflow-hidden">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group p-5 transition-colors hover:bg-muted/30">
              <summary className="flex cursor-pointer items-center justify-between font-bold text-foreground group-open:text-primary list-none">
                <span>{q}</span>
                <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform duration-200 group-open:rotate-180 shrink-0 ml-2" />
              </summary>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
