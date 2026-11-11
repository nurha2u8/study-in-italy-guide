import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { callsQuery } from "@/lib/calls";
import {
  sortCalls,
  callStatus,
  STATUS_LABEL,
  parseFee,
  daysLeft,
  isClosingSoon,
  type CallRow,
  type CallStatus,
} from "@/lib/deadlines";
import { CallCard, StatusBadge } from "@/components/CallCard";
import { bySlug } from "@/data/universities";
import {
  ExternalLink,
  ShieldCheck,
  Search,
  Filter,
  Flame,
  Check,
  Building2,
  Calendar,
  Coins,
  ArrowRight,
  BookOpen,
} from "@/components/Icons";

export const Route = createFileRoute("/deadlines")({
  head: () => ({
    meta: [
      { title: "Italian University Deadlines & Fees (AY 2026/27 - 2027/28) – Live Admission Calls Tracker" },
      {
        name: "description",
        content:
          "Official tracker of Italian public university admission calls: 84 verified intake rounds, open dates, closing deadlines, application fees, IELTS/MOI certificates, and direct application portal links.",
      },
      { property: "og:title", content: "Italian University Deadlines & Application Fees" },
      {
        property: "og:description",
        content: "Track open, upcoming and closing Italian university admission calls, verified with AbroadWithShariar and university portals.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(callsQuery),
  component: Page,
});

export function Page() {
  const { data } = useSuspenseQuery(callsQuery);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "upcoming" | "closed">("all");
  const [callRoundFilter, setCallRoundFilter] = useState<string>("all");
  const [feeFilter, setFeeFilter] = useState<"all" | "free" | "low" | "high">("all");
  const [certFilter, setCertFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");

  // Calls closing within 10 days
  const closingSoonList = useMemo(() => {
    return (data || []).filter((c) => isClosingSoon(c, 10));
  }, [data]);

  const filtered = useMemo(() => {
    return (data || []).filter((c) => {
      const u = bySlug(c.university_slug);
      const uniName = c.university_name || u?.name || c.university_slug;
      const city = u?.city || "";
      const text = `${uniName} ${city} ${c.call_name} ${c.certificate || ""} ${c.fee || ""}`.toLowerCase();

      if (q.trim() && !text.includes(q.toLowerCase().trim())) {
        return false;
      }

      const st = callStatus(c);
      if (statusFilter === "open" && st !== "open") return false;
      if (statusFilter === "upcoming" && st !== "upcoming" && st !== "soon") return false;
      if (statusFilter === "closed" && st !== "closed") return false;

      if (callRoundFilter !== "all") {
        if (!c.call_name.toLowerCase().includes(callRoundFilter.toLowerCase())) {
          return false;
        }
      }

      // Fee filtering
      const { isFree, numFee } = parseFee(c.fee);
      if (feeFilter === "free" && !isFree) return false;
      if (feeFilter === "low" && (isFree || numFee > 30)) return false;
      if (feeFilter === "high" && numFee < 35) return false;

      // Certificate filtering
      if (certFilter !== "all") {
        const cert = (c.certificate || u?.english || "").toLowerCase();
        if (certFilter === "moi" && !cert.includes("moi") && !cert.includes("proficiency")) return false;
        if (certFilter === "ielts" && !cert.includes("ielts")) return false;
      }

      return true;
    });
  }, [data, q, statusFilter, callRoundFilter, feeFilter, certFilter]);

  const sorted = useMemo(() => sortCalls(filtered), [filtered]);

  const allCalls = data || [];
  const totalCount = allCalls.length;
  const openCount = allCalls.filter((c) => callStatus(c) === "open").length;
  const upcomingCount = allCalls.filter((c) => callStatus(c) === "upcoming" || callStatus(c) === "soon").length;
  const closedCount = allCalls.filter((c) => callStatus(c) === "closed").length;
  const freeCount = allCalls.filter((c) => parseFee(c.fee).isFree).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-black uppercase tracking-wider text-emerald-800">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600"></span>
            </span>
            <span>Live Academic Year Intake Registry</span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            Italian University Admission Deadlines & Fees
          </h1>
          <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
            Real-time verified tracker of 84 Italian public university intake rounds. Cross-checked with official university admission portals, Universitaly, and Abroad With Shariar registry for Bangladesh & international applicants.
          </p>
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center gap-2 self-start rounded-2xl border border-border bg-card p-1 shadow-2xs">
          <button
            type="button"
            onClick={() => setViewMode("table")}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              viewMode === "table"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <span>Table View</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              viewMode === "grid"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <span>Cards View</span>
          </button>
        </div>
      </div>

      {/* Stats Counter Bar */}
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-border/80 bg-card p-4 text-center shadow-xs card-hover-lift">
          <p className="text-3xl font-extrabold text-foreground">{totalCount}</p>
          <p className="mt-1 text-xs font-semibold text-muted-foreground">Total University Calls</p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 text-center shadow-xs card-hover-lift">
          <div className="flex items-center justify-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <p className="text-3xl font-extrabold text-emerald-700">{openCount}</p>
          </div>
          <p className="mt-1 text-xs font-bold text-emerald-800">Open Now (Applying)</p>
        </div>
        <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-4 text-center shadow-xs card-hover-lift">
          <p className="text-3xl font-extrabold text-blue-700">{upcomingCount}</p>
          <p className="mt-1 text-xs font-bold text-blue-800">Upcoming Rounds</p>
        </div>
        <div className="rounded-2xl border border-border/80 bg-card p-4 text-center shadow-xs card-hover-lift">
          <p className="text-3xl font-extrabold text-muted-foreground">{closedCount}</p>
          <p className="mt-1 text-xs font-semibold text-muted-foreground">Closed / Next TBA</p>
        </div>
      </div>

      {/* Urgent 10-Day Alert */}
      {closingSoonList.length > 0 && (
        <div className="mt-6 rounded-3xl border-2 border-red-300 bg-red-50/60 p-5 shadow-xs">
          <div className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-red-600 animate-bounce" />
            <h2 className="text-base font-black text-red-900">
              Urgent Intake Alert: {closingSoonList.length} Call(s) Closing within 10 Days
            </h2>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {closingSoonList.map((c) => {
              const u = bySlug(c.university_slug);
              const left = daysLeft(c.close_date);
              return (
                <div
                  key={c.id}
                  className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-card px-3 py-1.5 text-xs shadow-2xs"
                >
                  <span className="font-bold text-foreground">{c.university_name || u?.name}</span>
                  <span className="rounded-md bg-red-600 text-white px-2 py-0.5 text-[10px] font-black uppercase">
                    {left === 0 ? "Closes Today!" : `${left}d Left`}
                  </span>
                  <a
                    href={c.portal_url || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-red-700 hover:underline font-bold"
                  >
                    Apply ↗
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filter and Search Controls */}
      <div className="mt-8 rounded-3xl border border-border/80 bg-card p-5 shadow-xs">
        <div className="grid gap-3 md:grid-cols-12">
          {/* Search Box */}
          <div className="relative md:col-span-4">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search university, call, certificate or city…"
              className="w-full rounded-2xl border border-border bg-background pl-10 pr-4 py-2.5 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary shadow-2xs"
            />
          </div>

          {/* Status Filter */}
          <div className="md:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full rounded-2xl border border-border bg-background px-3 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary shadow-2xs"
            >
              <option value="all">All Statuses ({totalCount})</option>
              <option value="open">Open Now ({openCount})</option>
              <option value="upcoming">Upcoming ({upcomingCount})</option>
              <option value="closed">Closed ({closedCount})</option>
            </select>
          </div>

          {/* Call Round Filter */}
          <div className="md:col-span-2">
            <select
              value={callRoundFilter}
              onChange={(e) => setCallRoundFilter(e.target.value)}
              className="w-full rounded-2xl border border-border bg-background px-3 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary shadow-2xs"
            >
              <option value="all">All Calls</option>
              <option value="1st Call">1st Call</option>
              <option value="2nd Call">2nd Call</option>
              <option value="3rd Call">3rd Call</option>
              <option value="4th Call">4th Call</option>
            </select>
          </div>

          {/* Fee Filter */}
          <div className="md:col-span-2">
            <select
              value={feeFilter}
              onChange={(e) => setFeeFilter(e.target.value as any)}
              className="w-full rounded-2xl border border-border bg-background px-3 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary shadow-2xs"
            >
              <option value="all">All Fees</option>
              <option value="free">Free Only (€0)</option>
              <option value="low">Low Fee (€10 – €30)</option>
              <option value="high">€35 and above</option>
            </select>
          </div>

          {/* Certificate Filter */}
          <div className="md:col-span-2">
            <select
              value={certFilter}
              onChange={(e) => setCertFilter(e.target.value)}
              className="w-full rounded-2xl border border-border bg-background px-3 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary shadow-2xs"
            >
              <option value="all">All Certificates</option>
              <option value="moi">MOI / English Prof.</option>
              <option value="ielts">IELTS Required</option>
            </select>
          </div>
        </div>

        {/* Quick Summary Pill Row */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs border-t border-border/60 pt-3">
          <div className="flex items-center gap-2 text-muted-foreground">
            <span>Showing <strong className="text-foreground">{sorted.length}</strong> of {totalCount} university intake rounds</span>
            {(q || statusFilter !== "all" || callRoundFilter !== "all" || feeFilter !== "all" || certFilter !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  setStatusFilter("all");
                  setCallRoundFilter("all");
                  setFeeFilter("all");
                  setCertFilter("all");
                }}
                className="text-primary hover:underline font-bold ml-2"
              >
                Reset filters
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 text-[11px] text-muted-foreground font-semibold">
            <span className="flex items-center gap-1 text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block"></span>
              Open: Applying active
            </span>
            <span className="flex items-center gap-1 text-blue-700 ml-2">
              <span className="h-2 w-2 rounded-full bg-blue-500 inline-block"></span>
              Upcoming: Opening soon
            </span>
          </div>
        </div>
      </div>

      {/* Main Content: Table View vs Grid Card View */}
      {viewMode === "table" ? (
        <div className="mt-8 overflow-hidden rounded-3xl border border-border/80 bg-card shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-border bg-muted/60 text-[11px] font-black uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3.5 text-center w-12">#</th>
                  <th className="px-4 py-3.5">Universities</th>
                  <th className="px-4 py-3.5 text-center">Apply Link</th>
                  <th className="px-4 py-3.5 text-center">Tutorial</th>
                  <th className="px-4 py-3.5 text-center">Fees (EUR)</th>
                  <th className="px-4 py-3.5">Certificate</th>
                  <th className="px-4 py-3.5">Open Date</th>
                  <th className="px-4 py-3.5">Deadline</th>
                  <th className="px-4 py-3.5">Application Call</th>
                  <th className="px-4 py-3.5 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {sorted.map((c, idx) => {
                  const u = bySlug(c.university_slug);
                  const st = callStatus(c);
                  const { isFree, label: feeLabel } = parseFee(c.fee);
                  const uniTitle = c.university_name || u?.name || c.university_slug;

                  return (
                    <tr
                      key={c.id || idx}
                      className="transition-colors hover:bg-muted/40 group"
                    >
                      {/* # Number */}
                      <td className="px-4 py-3 text-center font-bold text-muted-foreground">
                        {c.num || idx + 1}
                      </td>

                      {/* University Name */}
                      <td className="px-4 py-3">
                        <div className="flex flex-col">
                          {u ? (
                            <a
                              href={`/blog/${u.slug}`}
                              className="font-bold text-foreground group-hover:text-primary transition-colors text-xs sm:text-sm"
                            >
                              {uniTitle}
                            </a>
                          ) : (
                            <span className="font-bold text-foreground text-xs sm:text-sm">
                              {uniTitle}
                            </span>
                          )}
                          <span className="text-[11px] text-muted-foreground">
                            {u?.city ? `${u.city} · ` : ""}{c.level}
                          </span>
                        </div>
                      </td>

                      {/* Apply Link */}
                      <td className="px-4 py-3 text-center">
                        {c.portal_url && c.portal_url !== "—" ? (
                          <a
                            href={c.portal_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-xl bg-primary/10 hover:bg-primary text-primary hover:text-primary-foreground px-3 py-1.5 text-xs font-bold transition btn-interactive"
                          >
                            <span>Apply</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          <span className="text-muted-foreground text-xs">—</span>
                        )}
                      </td>

                      {/* Tutorial Link */}
                      <td className="px-4 py-3 text-center">
                        {c.tutorial_url ? (
                          <a
                            href={c.tutorial_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-xl border border-border px-2.5 py-1 text-[11px] font-bold text-primary hover:bg-primary/5 transition"
                          >
                            <BookOpen className="h-3 w-3" />
                            <span>Guide</span>
                          </a>
                        ) : (
                          <span className="text-muted-foreground text-xs">—</span>
                        )}
                      </td>

                      {/* Fees (EUR) */}
                      <td className="px-4 py-3 text-center font-bold">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] ${
                            isFree ? "bg-olive/15 text-olive font-black" : "bg-muted text-foreground"
                          }`}
                        >
                          {isFree ? "€0 Free" : `€${c.fee}`}
                        </span>
                      </td>

                      {/* Certificate */}
                      <td className="px-4 py-3 text-xs">
                        <span className="inline-flex items-center gap-1 font-semibold text-foreground/90">
                          {c.certificate?.includes("MOI") ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          ) : null}
                          <span>{c.certificate || "MOI / IELTS"}</span>
                        </span>
                      </td>

                      {/* Open Date */}
                      <td className="px-4 py-3 text-xs font-medium text-foreground">
                        {c.open_date_str || c.open_date || "—"}
                      </td>

                      {/* Deadline */}
                      <td className="px-4 py-3 text-xs font-bold text-foreground">
                        <span className={st === "open" ? "text-emerald-700" : ""}>
                          {c.deadline_str || c.close_date || "—"}
                        </span>
                      </td>

                      {/* Application Call */}
                      <td className="px-4 py-3 text-xs font-semibold text-muted-foreground">
                        {c.call_name}
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            st === "open"
                              ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                              : st === "upcoming"
                              ? "bg-blue-100 text-blue-800 border border-blue-200"
                              : "bg-muted text-muted-foreground border border-border/60"
                          }`}
                        >
                          {st === "open" && (
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
                          )}
                          <span>
                            {st === "open"
                              ? c.days_left != null && c.days_left >= 0
                                ? `Open · ${c.days_left === 0 ? "closes today" : `${c.days_left}d left`}`
                                : "Open"
                              : st === "upcoming"
                              ? c.days_left != null
                                ? `Opens in ${c.days_left}d`
                                : "Upcoming"
                              : "Closed"}
                          </span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Grid Card View */
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {sorted.map((c) => (
            <CallCard key={c.id} call={c} />
          ))}
        </div>
      )}

      {/* Trust & Source Verification Banner */}
      <div className="mt-12 rounded-3xl border border-border/80 bg-muted/40 p-6 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground">Verified Data Provenance</h3>
              <p className="text-xs text-muted-foreground">
                Intake dates, fees, and requirements are continuously verified with official university portals, Universitaly, and Abroad With Shariar registry.
              </p>
            </div>
          </div>
          <a
            href="https://wa.me/8801410005623?text=Hi!%20I%20need%20help%20checking%20Italian%20university%20admission%20deadlines."
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-full wa-brand-btn px-5 py-2.5 text-xs font-bold shadow-xs whitespace-nowrap btn-interactive"
          >
            <span>Ask Admissions Helpline</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
