import { Link } from "@tanstack/react-router";
import { BRAND } from "@/data/brand";

export function HeroCtas({ openCount }: { openCount: number }) {
  return (
    <>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/consultation" className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground">Book a free consultation</Link>
        <a href={`${BRAND.whatsappUrl}?text=${encodeURIComponent("Hi, I want to study in Italy. Can you guide me?")}`} target="_blank" rel="noopener noreferrer" className="rounded-full border border-cream/60 px-6 py-3 font-semibold">WhatsApp us</a>
        <Link to="/deadlines" className="rounded-full border border-cream/60 px-6 py-3 font-semibold">{openCount} calls open now →</Link>
      </div>
      <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-1 text-sm opacity-90">
        {["Admission", "CIMEA", "Scholarship", "Visa", "Arrival in Italy"].map((t) => <li key={t}>✓ {t}</li>)}
      </ul>
    </>
  );
}

const ELIGIBILITY = [
  { t: "Bachelor's degree", d: "After HSC / A-levels (12 years of schooling). Many Italian bachelor's programmes in English also ask for an entrance test such as SAT, TOLC or the university's own test.", to: "/finder" },
  { t: "Master's degree", d: "After a bachelor's degree in a related field. Universities check your subjects and credits, CGPA and English (IELTS, TOEFL or sometimes a Medium of Instruction letter).", to: "/finder" },
  { t: "PhD & beyond", d: "After a master's degree. PhD calls are published once a year by each university with funded positions — check the university's own portal.", to: "/universities" },
] as const;

const TOOLS = [
  { t: "Programme Finder", d: "Describe what you want to study — get matching English-taught programmes with official links.", to: "/finder" },
  { t: "My Checklist", d: "A personalised step-by-step plan from application to arrival, with sources.", to: "/checklist" },
  { t: "Live deadlines", d: "1st, 2nd and 3rd calls sorted by open, opening soon and closed.", to: "/deadlines" },
  { t: "Regional scholarships", d: "DSU portals for every region with opening dates and status.", to: "/scholarships" },
  { t: "University map", d: "See every university by city and region across Italy.", to: "/map" },
  { t: "Erasmus & MAECI", d: "Fully funded options beyond regional scholarships.", to: "/erasmus" },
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
          {ELIGIBILITY.map((e) => (
            <Link key={e.t} to={e.to} className="rounded-2xl border bg-card p-5 transition hover:shadow-soft">
              <h3 className="text-lg font-semibold text-primary">{e.t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{e.d}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16">
        <h2 className="text-3xl font-bold">Free tools no other consultant gives you</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {TOOLS.map((t) => (
            <Link key={t.t} to={t.to} className="group rounded-2xl bg-secondary p-5 transition hover:-translate-y-1">
              <h3 className="font-semibold group-hover:text-primary">{t.t} →</h3>
              <p className="mt-1 text-sm text-muted-foreground">{t.d}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16">
        <h2 className="text-3xl font-bold">How we help, start to finish</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="rounded-2xl border bg-card p-5">
              <span className="font-display text-3xl font-bold text-olive">{i + 1}</span>
              <h3 className="mt-1 font-semibold">{t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-card p-6 shadow-soft">
          <div>
            <h2 className="text-2xl font-bold">Read what students say</h2>
            <p className="text-sm text-muted-foreground">Real reviews from students who used this site — or leave your own.</p>
          </div>
          <Link to="/reviews" className="rounded-full bg-primary px-5 py-2.5 font-semibold text-primary-foreground">Student reviews →</Link>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 pt-16">
        <h2 className="text-3xl font-bold">Frequently asked questions</h2>
        <div className="mt-6 divide-y rounded-2xl border bg-card">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group p-5">
              <summary className="cursor-pointer font-semibold group-open:text-primary">{q}</summary>
              <p className="mt-2 text-sm text-muted-foreground">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
