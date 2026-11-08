import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { bySlug } from "@/data/universities";
import { callsQuery } from "@/lib/calls";
import { sortCalls } from "@/lib/deadlines";
import { CallCard } from "@/components/CallCard";
import { ItalyMap } from "@/components/ItalyMap";
import { Requirements } from "@/components/Requirements";
import { ReportProgram } from "@/components/ProgramReports";

export const Route = createFileRoute("/universities/$slug")({
  loader: async ({ params, context }) => {
    const u = bySlug(params.slug);
    if (!u) throw notFound();
    await context.queryClient.ensureQueryData(callsQuery);
    return { u };
  },
  head: ({ loaderData }) => {
    const u = loaderData?.u;
    const t = u ? `${u.name} – admissions, programmes & deadlines` : "University not found";
    const d = u ? `${u.name} in ${u.city}: English-taught programmes, application calls, fees and requirements.` : "Unavailable";
    return { meta: [{ title: t }, { name: "description", content: d }, { property: "og:title", content: t }, { property: "og:description", content: d }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, ...(u ? [] : [{ name: "robots", content: "noindex" }])] };
  },
  component: Page,
});

function Page() {
  const { u } = Route.useLoaderData();
  const { data } = useSuspenseQuery(callsQuery);
  const calls = sortCalls(data.filter((c) => c.university_slug === u.slug));
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <Link to="/universities" className="text-sm text-primary">← All universities</Link>
      <p className="mt-4 text-sm font-bold uppercase tracking-wider text-olive">{u.city} · {u.region}</p>
      <h1 className="mt-1 text-4xl font-bold md:text-5xl">{u.name}</h1>
      <Link to="/blog/$slug" params={{ slug: u.slug }} className="mt-2 inline-block text-sm text-primary underline">Student life in {u.city}: housing, transport, jobs →</Link>
      <div className="mt-6 grid gap-3 md:grid-cols-4">
        {[["Application fee", /\d/.test(u.fee) ? `€${u.fee}` : u.fee], ["English", u.english], ["CGPA", u.cgpa], ["Website", "Official portal ↗"]].map(([k, v], i) => (
          <div key={k} className="rounded-xl border bg-card p-4">
            <p className="text-xs text-muted-foreground">{k}</p>
            {i === 3 ? <a href={u.website} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline">{v}</a> : <p className="font-semibold">{v}</p>}
          </div>
        ))}
      </div>

      <h2 className="mt-12 text-2xl font-bold">Application calls</h2>
      {calls.length ? (
        <div className="mt-4 grid gap-4 md:grid-cols-2">{calls.map((c) => <CallCard key={c.id} call={c} showUni={false} />)}</div>
      ) : (
        <p className="mt-3 text-muted-foreground">No calls published yet. Check the official portal.</p>
      )}

      {u.source_url && (
        <p className="mt-12 rounded-xl bg-muted p-4 text-sm text-muted-foreground">
          English-taught programmes checked on the <a href={u.source_url} target="_blank" rel="noopener noreferrer" className="text-primary underline">official programme list ↗</a>{u.verified ? ` (${u.verified})` : ""}. Programmes can change every year — confirm before applying.
        </p>
      )}
      <div className="mt-8 grid gap-8 md:grid-cols-3">
        {[["Bachelor's programmes", u.bachelors], ["Master's programmes", u.masters], ["PhD programmes", u.phd ?? []]].map(([t, list]) => (
          <div key={t as string}>
            <h2 className="text-2xl font-bold">{t as string}</h2>
            {(list as string[]).length ? (
              <ul className="mt-4 grid gap-2">{(list as string[]).map((p) => <li key={p} className="rounded-lg border bg-card px-4 py-2 text-sm">{p}</li>)}</ul>
            ) : <p className="mt-3 text-sm text-muted-foreground">See the official website for the current list.</p>}
          </div>
        ))}
      </div>

      <Requirements slug={u.slug} cgpa={u.cgpa} english={u.english} />
      <ReportProgram slug={u.slug} />

      <h2 className="mt-12 text-2xl font-bold">Location</h2>
      <div className="mt-4"><ItalyMap items={[u]} height={360} /></div>
    </div>
  );
}
