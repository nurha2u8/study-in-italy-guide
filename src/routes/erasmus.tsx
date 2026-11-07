import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/erasmus")({
  head: () => ({
    meta: [
      { title: "Erasmus Mundus & Erasmus+ scholarships for Italy" },
      { name: "description", content: "Erasmus Mundus Joint Masters, Erasmus+ exchange and Italian government scholarships: portals, eligibility, documents and timeline." },
      { property: "og:title", content: "Erasmus scholarships for studying in Italy" },
      { property: "og:description", content: "Portals, requirements and timeline for Erasmus Mundus and Erasmus+." },
    ],
  }),
  component: Page,
});

const programmes = [
  {
    t: "Erasmus Mundus Joint Masters (EMJM)", who: "Students from any country with a bachelor's degree",
    what: "Fully funded master's (tuition, travel, monthly allowance ~€1,400) taught by a consortium of universities — many include Italian partners such as Bologna, Padua, PoliMi, PoliTo, Pisa, Trento and Sapienza.",
    when: "Applications usually open October–November, deadlines January–March for the next September.",
    url: "https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en", label: "Erasmus Mundus catalogue",
  },
  {
    t: "Erasmus+ student exchange", who: "Students already enrolled at an Italian university",
    what: "Study 3–12 months at a partner university in Europe with a monthly Erasmus grant. Apply through your Italian university's International Office.",
    when: "Internal calls normally open January–March for the next academic year.",
    url: "https://erasmus-plus.ec.europa.eu/", label: "Erasmus+ official site",
  },
  {
    t: "Erasmus+ International Credit Mobility (KA171)", who: "Students at partner universities outside Europe",
    what: "Your home university may have an exchange agreement with an Italian university — study one semester in Italy with a grant.",
    when: "Ask your home university's international office; calls vary.",
    url: "https://erasmus-plus.ec.europa.eu/", label: "Erasmus+ programme guide",
  },
  {
    t: "Italian Government (MAECI) scholarships", who: "Foreign students applying to Italian universities",
    what: "Monthly grant, tuition exemption and health insurance for master's and PhD students.",
    when: "Usually opens around February–March, deadline around May–June.",
    url: "https://studyinitaly.esteri.it/", label: "Study in Italy – scholarships",
  },
];

function Page() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="text-4xl font-bold">Erasmus & other scholarships</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">Beyond the <Link to="/scholarships" className="text-primary underline">regional DSU scholarships</Link>, these programmes can fund your studies in Italy.</p>
      <div className="mt-8 grid gap-5">
        {programmes.map((p) => (
          <div key={p.t} className="rounded-2xl border bg-card p-6 shadow-soft">
            <h2 className="text-2xl font-bold">{p.t}</h2>
            <p className="mt-1 text-sm font-semibold text-olive">{p.who}</p>
            <p className="mt-3">{p.what}</p>
            <p className="mt-2 text-sm text-muted-foreground">🗓 {p.when}</p>
            <a href={p.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground">{p.label} ↗</a>
          </div>
        ))}
      </div>
      <section className="prose-guide mt-12">
        <h2>How to apply for Erasmus Mundus</h2>
        <ol>
          <li>Search the catalogue by subject (e.g. Data Science, Engineering, Economics, Public Health, Environment).</li>
          <li>Open each programme website and check: eligible degrees, CGPA, English level (IELTS 6.5 / TOEFL 90 is common), and the deadline.</li>
          <li>Prepare: Europass CV, motivation letter specific to the programme, 2 recommendation letters, transcripts & degree, passport, English certificate.</li>
          <li>Apply directly on the programme's own portal (not on the EU site). You can apply to up to 3 EMJM programmes.</li>
          <li>Results arrive March–April. Scholarship holders then follow the visa process of the first country of study.</li>
        </ol>
        <p>Tip: Use our <Link to="/guides/$slug" params={{ slug: "europass-cv" }}>Europass CV</Link> and <Link to="/guides/$slug" params={{ slug: "cover-letter-offer-letter" }}>motivation letter</Link> guides.</p>
      </section>
    </div>
  );
}
