import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { bySlug } from "@/data/universities";
import { Requirements } from "@/components/Requirements";
import { ReportProgram } from "@/components/ProgramReports";
import { uniFacts, cityLife, NATIONAL, FACTS_CHECKED_ON } from "@/data/student-life";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const u = bySlug(params.slug);
    if (!u) throw notFound();
    return { u };
  },
  head: ({ loaderData }) => {
    const u = loaderData?.u;
    const t = u ? `Studying at ${u.name}: city life, housing & part-time jobs` : "Guide not found";
    const d = u ? `Living in ${u.city} as a student of ${u.name}: history, housing, transport pass, codice fiscale, permesso, SIM cards, insurance and jobs.` : "Unavailable";
    return { meta: [{ title: t }, { name: "description", content: d }, { property: "og:title", content: t }, { property: "og:description", content: d }, { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary" }] };
  },
  component: Page,
});

const Ext = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary underline">{children}</a>
);
const Sec = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="rounded-2xl border bg-card p-6">
    <h2 className="text-xl font-bold">{title}</h2>
    <div className="mt-3 space-y-2 text-sm leading-relaxed">{children}</div>
  </section>
);
const CHECKED = new Date(FACTS_CHECKED_ON + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };
/** Official sources + last-verified date shown at the bottom of each fact section. */
const Src = ({ links }: { links: (string | null | undefined)[] }) => {
  const list = [...new Set(links.filter((l): l is string => !!l))];
  return (
    <div className="mt-3 border-t pt-2 text-xs text-muted-foreground">
      {list.length ? <>Official source{list.length > 1 ? "s" : ""}: {list.map((l, i) => <span key={l}>{i ? " · " : ""}<a href={l} target="_blank" rel="noopener noreferrer" className="underline">{host(l)} ↗</a></span>)} · Last verified {CHECKED}. Rules and prices change — check the source before you rely on it.</>
        : <>No official source verified yet for this city — check with the university's international office.</>}
    </div>
  );
};
const Unknown = () => <p className="text-muted-foreground">Not yet verified from an official source – check locally.</p>;

function Page() {
  const { u } = Route.useLoaderData();
  const f = uniFacts(u.slug);
  const c = cityLife(u.city);
  return (
    <article className="mx-auto max-w-4xl px-4 py-12">
      <Link to="/universities" className="text-sm text-primary">← All universities</Link>
      <p className="mt-4 text-sm font-bold uppercase tracking-wider text-olive">{u.city} · {u.region}</p>
      <h1 className="mt-1 text-4xl font-bold md:text-5xl">Studying at {u.name}</h1>
      {f?.founded && <p className="mt-2 text-muted-foreground">Founded {f.founded}</p>}

      <div className="mt-8 grid gap-5">
        <Sec title="About the university">
          {f?.about ? <p>{f.about}</p> : <Unknown />}
          <p>
            <Ext href={u.website}>Official website</Ext>
            {f?.intl_office_url && <> · <Ext href={f.intl_office_url}>International students</Ext></>}
            {" · "}<Link to="/universities/$slug" params={{ slug: u.slug }} className="text-primary underline">Programmes & deadlines</Link>
          </p>
        </Sec>

        <Requirements slug={u.slug} cgpa={u.cgpa} english={u.english} />
        <ReportProgram slug={u.slug} />

        <Sec title={`Accommodation in ${u.city}`}>
          {c?.rent_range && <p>Typical single room: {c.rent_range}</p>}
          <p>Options: university / regional student residences (apply with the regional scholarship), shared flats, and private student halls. Never pay a deposit before seeing a contract.</p>
          {f?.housing_url ? <p><Ext href={f.housing_url}>Official housing page</Ext></p> : <p className="text-muted-foreground">Ask the university's international office for its housing service.</p>}
          <p><Link to="/scholarships" className="text-primary underline">Regional scholarship & residence calls →</Link></p>
          <Src links={[f?.housing_url]} />
        </Sec>

        <Sec title="Transport / student transit card">
          {c?.transit?.operator ? (
            <>
              <p>Local operator: <strong>{c.transit.operator}</strong>{c.transit.operator_url && <> – <Ext href={c.transit.operator_url}>tickets & passes</Ext></>}</p>
              {c.transit.student_pass && <p>Student pass: {c.transit.student_pass}</p>}
              {c.transit.how_to_get && <p>{c.transit.how_to_get}</p>}
            </>
          ) : <Unknown />}
          <Src links={[c?.transit?.operator_url]} />
        </Sec>

        <Sec title="Codice fiscale (tax code)">
          <p>You usually receive it with your visa application; otherwise request it free at the Agenzia delle Entrate with passport and form AA4/8. <Ext href={NATIONAL.codiceFiscaleUrl}>Official info</Ext></p>
          {c?.agenzia_entrate?.office && <p>Office in {u.city}: {c.agenzia_entrate.office}</p>}
          <Src links={[NATIONAL.codiceFiscaleUrl, c?.agenzia_entrate?.url]} />
        </Sec>

        <Sec title="Permesso di soggiorno (TRC)">
          <p>Within 8 days of arrival, collect the “kit” at a Poste Italiane Sportello Amico office, post it, then attend the fingerprint appointment at the Questura. <Ext href={NATIONAL.permessoUrl}>Portale Immigrazione</Ext></p>
          {c?.questura?.address && <p>Questura of {u.city}: {c.questura.address}{c.questura.url && <> – <Ext href={c.questura.url}>website</Ext></>}</p>}
          <p><Link to="/guides" className="text-primary underline">Step-by-step guide →</Link></p>
          <Src links={[NATIONAL.permessoUrl, c?.questura?.url]} />
        </Sec>

        <Sec title="Health insurance">
          <p>You need coverage for the permit: either a private policy valid in Italy, or voluntary enrolment in the national health service (SSN) at the local ASL, which gives you a family doctor. <Ext href={NATIONAL.ssnUrl}>Ministry of Health</Ext></p>
          <Src links={[NATIONAL.ssnUrl]} />
        </Sec>

        <Sec title="SIM card & mobile operators">
          <p>Bring your passport and codice fiscale to any operator store. Main operators:</p>
          <p className="flex flex-wrap gap-2">{NATIONAL.sim.map((s) => <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" className="rounded-full border px-3 py-1 hover:border-primary">{s.name}</a>)}</p>
          <p className="text-muted-foreground">Coverage varies by area – compare offers locally.</p>
        </Sec>

        <Sec title="Part-time jobs">
          <p>{NATIONAL.workRule}</p>
          {c?.part_time_jobs && <p>{c.part_time_jobs}</p>}
          <p>Common student jobs:</p>
          <ul className="list-disc pl-5">{NATIONAL.jobTypes.map((j) => <li key={j}>{j}</li>)}</ul>
        </Sec>

        {(f?.sources?.length || c?.sources?.length) ? (
          <p className="text-xs text-muted-foreground">
            Sources: {[...(f?.sources ?? []), ...(c?.sources ?? [])].map((s, i) => <span key={s}>{i ? ", " : ""}<a href={s} target="_blank" rel="noopener noreferrer" className="underline">{new URL(s).hostname}</a></span>)}. Information can change – confirm before you rely on it.
          </p>
        ) : null}
      </div>
    </article>
  );
}
