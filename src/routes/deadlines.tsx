import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { callsQuery } from "@/lib/calls";
import { sortCalls, callStatus, STATUS_LABEL, parseFee, daysLeft, isClosingSoon, type CallStatus } from "@/lib/deadlines";
import { CallCard } from "@/components/CallCard";
import { bySlug } from "@/data/universities";

export const Route = createFileRoute("/deadlines")({
  head: () => ({
    meta: [
      { title: "Italian University Deadlines & Fees (AY 2026/27) – Live Admission Calls Tracker" },
      { name: "description", content: "Complete live tracker of Italian university admission calls: urgent closing deadlines within 10 days, opening dates, application fees, IELTS/MOI requirements, and official portals." },
      { property: "og:title", content: "Italian University Deadlines & Application Fees" },
      { property: "og:description", content: "Track open, opening soon and urgent Italian university calls closing within 10 days." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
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
  const [onlyClosingSoon, setOnlyClosingSoon] = useState(false);

  // Calls closing within 10 days
  const closingSoonList = useMemo(() => {
    return (data || []).filter((c) => isClosingSoon(c, 10));
  }, [data]);

  const filtered = (data || []).filter((c) => {
    const u = bySlug(c.university_slug);
    const textMatch = (u?.name ?? c.university_slug).toLowerCase().includes(q.toLowerCase()) ||
      (u?.city ?? "").toLowerCase().includes(q.toLowerCase()) ||
      c.call_name.toLowerCase().includes(q.toLowerCase());
    if (!textMatch) return false;

    if (onlyVerified && !c.verified) return false;
    if (onlyClosingSoon && !isClosingSoon(c, 10)) return false;

    // Fee filtering
    const { isFree, numFee } = parseFee(c.fee);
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
  const freeCount = sorted.filter((c) => parseFee(c.fee).isFree).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="max-w-3xl">
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
          Academic Year 2026/2027 Live Tracker
        </span>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight md:text-5xl">Admission Deadlines & Fees</h1>
        <p className="mt-3 text-base text-muted-foreground leading-relaxed">
          Real-time tracker of admission call openings, closing deadlines, application fees, and English certificate criteria across Italian public universities.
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
          <p className="text-2xl font-bold text-red-600">{closingSoonList.length}</p>
          <p className="text-xs text-muted-foreground">Closing in ≤ 10 Days</p>
        </div>
        <div className="rounded-2xl border bg-card p-4 text-center shadow-soft">
          <p className="text-2xl font-bold text-olive">{freeCount}</p>
          <p className="text-xs text-muted-foreground">Free Application (€0)</p>
        </div>
      </div>

      {/* URGENT 10-DAY DEADLINE ALERT SECTION */}
      {closingSoonList.length > 0 && (
        <div className="mt-8 rounded-3xl border-2 border-red-300 bg-red-50/50 p-6 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-red-200 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-3.5 w-3.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex h-3.5 w-3.5 rounded-full bg-red-600"></span>
              </span>
              <h2 className="text-lg font-black text-red-900">
                🚨 Urgent: {closingSoonList.length} University Intake(s) Closing Within 10 Days!
              </h2>
            </div>
            <span className="rounded-full bg-red-100 border border-red-300 px-3 py-1 text-xs font-bold text-red-800">
              Act Immediately · Submit Portals
            </span>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {closingSoonList.map((c) => {
              const u = bySlug(c.university_slug);
              const left = daysLeft(c.close_date);
              const { isFree, label } = parseFee(c.fee);
              return (
                <div key={c.id} className="rounded-2xl border border-red-200 bg-card p-4 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-red-600 text-white px-2.5 py-0.5 text-[11px] font-black uppercase animate-pulse">
                        🔥 {left === 0 ? "Closes Today!" : `${left} Days Left`}
                      </span>
                      <span className="text-[11px] font-bold text-muted-foreground">
                        {isFree ? "€0 Free" : label}
                      </span>
                    </div>

                    <h3 className="mt-2 text-sm font-bold text-foreground">
                      {u?.name || c.university_slug}
                    </h3>
                    <p className="text-xs text-muted-foreground">{c.call_name} · {u?.city}</p>
                    <p className="mt-2 text-xs font-semibold text-red-700">
                      Deadline: {c.close_date}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t flex items-center justify-between">
                    <span className="text-[10px] text-muted-foreground">
                      {c.certificate || "Check English proof"}
                    </span>
                    <a
                      href={c.portal_url || c.source_url || "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full bg-red-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-red-700 transition"
                    >
                      Apply Now ↗
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="mt-8 grid gap-3 md:grid-cols-4">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search university, city or intake round…"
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
          <button
            type="button"
            onClick={() => setOnlyClosingSoon(!onlyClosingSoon)}
            className={`rounded-full px-3 py-1.5 font-bold transition flex items-center gap-1.5 ${
              onlyClosingSoon
                ? "bg-red-600 text-white shadow"
                : "border bg-card text-red-700 hover:bg-red-50"
            }`}
          >
            <span>🔥 Closing in ≤ 10 Days ({closingSoonList.length})</span>
          </button>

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
