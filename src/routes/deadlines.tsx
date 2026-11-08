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
      { title: "Italian University Deadlines & Fees (AY 2026/27) – Live Admission Calls" },
      { name: "description", content: "Complete live tracker of Italian university admission calls: opening dates, deadlines, application fees, IELTS/MOI requirements, and official portals." },
      { property: "og:title", content: "Italian University Deadlines & Application Fees" },
      { property: "og:description", content: "Track open, opening soon and upcoming Italian university calls with exact fees and English certificate rules." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(callsQuery),
  component: Page,
});

const ORDER: CallStatus[] = ["open", "soon", "upcoming", "tba", "closed"];

export function Page() {
  const { data } = useSuspenseQuery(callsQuery);
  const [q, setQ] = useState("");
  const [feeFilter, setFeeFilter] = useState<"all" | "free" | "low" | "high">("all");
  const [certFilter, setCertFilter] = useState<"all" | "moi" | "ielts">("all");
  const [onlyVerified, setOnlyVerified] = useState(false);

  const filtered = data.filter((c) => {
    const u = bySlug(c.university_slug);
    const textMatch = (u?.name ?? c.university_slug).toLowerCase().includes(q.toLowerCase()) ||
      (u?.city ?? "").toLowerCase().includes(q.toLowerCase()) ||
      c.call_name.toLowerCase().includes(q.toLowerCase());
    if (!textMatch) return false;

    if (onlyVerified && !c.verified) return false;

    // Fee filtering
    const isFree = !c.fee || c.fee.toLowerCase() === "no fee" || c.fee === "0";
    const numFee = parseInt(c.fee?.replace(/[^\d]/g, "") || "0", 10);
    if (feeFilter === "free" && !isFree) return false;
    if (feeFilter === "low" && (isFree || numFee > 30)) return false;
    if (feeFilter === "high" && numFee < 35) return false;

    // Certificate filtering
    const cert = (c.certificate || u?.english || "").toLowerCase();
    if (certFilter === "moi" && !cert.includes("moi") && !cert.includes("proficiency") && !cert.includes("no english")) return false;
    if (certFilter === "ielts" && !cert.includes("ielts")) return false;

    return true;
  });

  const sorted = sortCalls(filtered);
  const count = (st: CallStatus) => sorted.filter((c) => callStatus(c) === st).length;
  const freeCount = sorted.filter((c) => !c.fee || c.fee.toLowerCase() === "no fee" || c.fee === "0").length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="max-w-3xl">
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
          Academic Year 2026/2027
        </span>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight md:text-5xl">Admission Deadlines & Fees</h1>
        <p className="mt-3 text-base text-muted-foreground leading-relaxed">
          Live tracker of application intake rounds, deadlines, application fees, and English certificate requirements across Italian public universities.
        </p>
      </div>

      {/* Stats counter row */}
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border bg-card p-4 text-center shadow-soft">
          <p className="text-2xl font-bold text-primary">{sorted.length}</p>
          <p className="text-xs text-muted-foreground">Total Intake Calls</p>
        </div>
        <div className="rounded-2xl border bg-card p-4 text-center shadow-soft">
          <p className="text-2xl font-bold text-status-open">{count("open")}</p>
          <p className="text-xs text-muted-foreground">Open Now</p>
        </div>
        <div className="rounded-2xl border bg-card p-4 text-center shadow-soft">
          <p className="text-2xl font-bold text-olive">{freeCount}</p>
          <p className="text-xs text-muted-foreground">Free Application (€0)</p>
        </div>
        <div className="rounded-2xl border bg-card p-4 text-center shadow-soft">
          <p className="text-2xl font-bold text-ink">{count("soon")}</p>
          <p className="text-xs text-muted-foreground">Opening Soon</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="mt-8 grid gap-3 md:grid-cols-4">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search university, city or call…"
          className="rounded-full border bg-card px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary md:col-span-2"
        />

        <select
          value={feeFilter}
          onChange={(e) => setFeeFilter(e.target.value as any)}
          className="rounded-full border bg-card px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="all">All Application Fees</option>
          <option value="free">Free Only (€0 No Fee)</option>
          <option value="low">Low Fee (€10 – €30)</option>
          <option value="high">€35 and above</option>
        </select>

        <select
          value={certFilter}
          onChange={(e) => setCertFilter(e.target.value as any)}
          className="rounded-full border bg-card px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="all">All English Proofs</option>
          <option value="moi">MOI / English Proficiency Accepted</option>
          <option value="ielts">IELTS Required</option>
        </select>
      </div>

      {/* Quick Status Jump Pills */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          {(["open", "soon", "upcoming", "closed"] as CallStatus[]).map((st) => (
            <a
              key={st}
              href={`#${st}`}
              className="rounded-full border bg-card px-3 py-1.5 font-semibold transition hover:bg-muted"
            >
              {STATUS_LABEL[st]}: {count(st)}
            </a>
          ))}
        </div>
        <label className="flex items-center gap-2 cursor-pointer font-medium text-muted-foreground hover:text-foreground">
          <input
            type="checkbox"
            checked={onlyVerified}
            onChange={(e) => setOnlyVerified(e.target.checked)}
            className="rounded"
          />
          Only portal-verified dates
        </label>
      </div>

      {/* Call Cards Rendered by Status */}
      {ORDER.map((s) => {
        const list = sorted.filter((c) => callStatus(c) === s);
        if (!list.length) return null;
        return (
          <section key={s} id={s} className="mt-12 scroll-mt-20">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">
                {STATUS_LABEL[s]} Calls <span className="text-sm font-normal text-muted-foreground">({list.length})</span>
              </h2>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {list.map((c) => (
                <CallCard key={c.id} call={c} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
