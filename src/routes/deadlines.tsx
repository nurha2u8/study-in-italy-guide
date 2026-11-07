import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { callsQuery } from "@/lib/calls";
import { sortCalls, callStatus, STATUS_LABEL, type CallStatus } from "@/lib/deadlines";
import { CallCard } from "@/components/CallCard";
import { bySlug } from "@/data/universities";

export const Route = createFileRoute("/deadlines")({
  head: () => ({
    meta: [
      { title: "Italian university deadlines – open, opening soon & closed calls" },
      { name: "description", content: "Live list of Italian university admission calls: first, second and third calls with opening dates and deadlines." },
      { property: "og:title", content: "Italian university deadlines" },
      { property: "og:description", content: "See which Italian universities are open now, opening soon or closed." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(callsQuery),
  component: Page,
});

const ORDER: CallStatus[] = ["open", "soon", "upcoming", "tba", "closed"];

function Page() {
  const { data } = useSuspenseQuery(callsQuery);
  const [q, setQ] = useState("");
  const [onlyVerified, setOnlyVerified] = useState(false);
  const sorted = sortCalls(data).filter((c) => (bySlug(c.university_slug)?.name ?? c.university_slug).toLowerCase().includes(q.toLowerCase()) && (!onlyVerified || c.verified));
  const count = (st: CallStatus) => sorted.filter((c) => callStatus(c) === st).length;
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-4xl font-bold">Admission deadlines</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">Open calls are on top, calls opening soon in the middle, closed calls at the bottom. Most universities run a 1st, 2nd and 3rd call.</p>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by university…" className="mt-6 w-full rounded-full border bg-card px-5 py-3" />
      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
        {(["open", "soon", "closed"] as CallStatus[]).map((st) => (
          <a key={st} href={`#${st}`} className="rounded-full border bg-card px-4 py-2 font-semibold">{STATUS_LABEL[st]}: {count(st)}</a>
        ))}
        <label className="ml-auto flex items-center gap-2"><input type="checkbox" checked={onlyVerified} onChange={(e) => setOnlyVerified(e.target.checked)} /> Only portal-verified dates</label>
      </div>
      {ORDER.map((s) => {
        const list = sorted.filter((c) => callStatus(c) === s);
        if (!list.length) return null;
        return (
          <section key={s} id={s} className="mt-10 scroll-mt-20">
            <h2 className="text-2xl font-bold">{STATUS_LABEL[s]} <span className="text-base font-normal text-muted-foreground">({list.length})</span></h2>
            <div className="mt-4 grid gap-4 md:grid-cols-3">{list.map((c) => <CallCard key={c.id} call={c} />)}</div>
          </section>
        );
      })}
    </div>
  );
}
