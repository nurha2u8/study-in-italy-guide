import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { scholarshipsQuery, type ScholarshipRow } from "@/lib/scholarships";
import { sortCalls, callStatus, daysLeft } from "@/lib/deadlines";
import { StatusBadge } from "@/components/CallCard";
import { bySlug } from "@/data/universities";

export const Route = createFileRoute("/scholarships")({
  head: () => ({
    meta: [
      { title: "Regional scholarships (DSU) in Italy – portals, opening dates & deadlines" },
      { name: "description", content: "Every Italian regional scholarship agency with its portal, opening date, deadline and live open/closed status." },
      { property: "og:title", content: "Italian regional scholarships – open & upcoming" },
      { property: "og:description", content: "DSU agency portals with opening dates and deadlines." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(scholarshipsQuery),
  component: Page,
});

const fmt = (d: string | null) => (d ? new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "TBA");

function Page() {
  const { data } = useSuspenseQuery(scholarshipsQuery);
  const rows = sortCalls(data.map((s) => ({ ...s, university_slug: "", call_name: "", level: "", fee: null }))) as unknown as ScholarshipRow[];
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-4xl font-bold">Regional scholarships</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">Need-based DSU scholarships give a yearly grant, tuition waiver, housing and meals. Open portals are on top, closed ones at the bottom.</p>
      <Link to="/guides/$slug" params={{ slug: "scholarship-dsu" }} className="mt-4 inline-block rounded-full bg-primary px-5 py-2 font-semibold text-primary-foreground">How to apply – step by step →</Link>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {rows.map((s) => {
          const st = callStatus(s);
          const left = daysLeft(s.close_date);
          return (
            <div key={s.id} className={`rounded-xl border bg-card p-5 shadow-soft ${st === "closed" ? "opacity-60" : ""}`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-semibold">{s.agency}</h2>
                  <p className="text-sm text-muted-foreground">{s.region}</p>
                </div>
                <StatusBadge status={st} />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <div><p className="text-xs text-muted-foreground">Opens</p><p className="font-semibold">{fmt(s.open_date)}</p></div>
                <div><p className="text-xs text-muted-foreground">Deadline</p><p className="font-semibold">{fmt(s.close_date)}</p></div>
              </div>
              {st === "open" && left !== null && <p className="mt-2 text-xs font-semibold text-status-open">{left} days left</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                {s.university_slugs.map((slug) => bySlug(slug) && (
                  <Link key={slug} to="/universities/$slug" params={{ slug }} className="rounded-full bg-muted px-2 py-1 text-xs hover:text-primary">{bySlug(slug)!.name}</Link>
                ))}
              </div>
              {s.notes && <p className="mt-2 text-xs text-muted-foreground">{s.notes}</p>}
              {s.portal_url && <a href={s.portal_url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-xs font-semibold text-primary underline">Scholarship portal ↗</a>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
