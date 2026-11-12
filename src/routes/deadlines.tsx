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
} from "@/lib/deadlines";
import { CallCard } from "@/components/CallCard";
import { bySlug } from "@/data/universities";
import {
  ShieldCheck,
  Search,
  Flame,
  Building2,
  ArrowRight,
  GraduationCap,
  Sparkles,
} from "@/components/Icons";

export const Route = createFileRoute("/deadlines")({
  head: () => ({
    meta: [
      { title: "Italian University Deadlines & Fees (AY 2026/27 - 2027/28) – Live Admission Calls Tracker" },
      {
        name: "description",
        content:
          "Official tracker of Italian public university admission calls: 84 verified intake rounds, open dates, closing deadlines, application fees, IELTS/MOI certificates, and direct application portal links. Separate Bachelor's and Master's intake deadlines.",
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
  const [levelFilter, setLevelFilter] = useState<"all" | "bachelor" | "master" | "phd">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "upcoming" | "closed">("all");
  const [callRoundFilter, setCallRoundFilter] = useState<string>("all");
  const [feeFilter, setFeeFilter] = useState<"all" | "free" | "low" | "high">("all");
  const [certFilter, setCertFilter] = useState<string>("all");

  const allCalls = data || [];

  // Degree Level Counts
  const totalCount = allCalls.length;
  const bachelorCount = useMemo(
    () => allCalls.filter((c) => c.level?.toLowerCase().includes("bachelor")).length,
    [allCalls]
  );
  const masterCount = useMemo(
    () => allCalls.filter((c) => c.level?.toLowerCase().includes("master")).length,
    [allCalls]
  );
  const openCount = allCalls.filter((c) => callStatus(c) === "open").length;
  const upcomingCount = allCalls.filter((c) => callStatus(c) === "upcoming" || callStatus(c) === "soon").length;
  const closedCount = allCalls.filter((c) => callStatus(c) === "closed").length;

  // Calls closing within 10 days
  const closingSoonList = useMemo(() => {
    return allCalls.filter((c) => isClosingSoon(c, 10));
  }, [allCalls]);

  const filtered = useMemo(() => {
    return allCalls.filter((c) => {
      const u = bySlug(c.university_slug);
      const uniName = c.university_name || u?.name || c.university_slug;
      const city = u?.city || "";
      const text = `${uniName} ${city} ${c.call_name} ${c.certificate || ""} ${c.fee || ""}`.toLowerCase();

      if (q.trim() && !text.includes(q.toLowerCase().trim())) {
        return false;
      }

      // Level filter (Bachelor vs Master separation)
      const lvl = (c.level || "").toLowerCase();
      if (levelFilter === "bachelor" && !lvl.includes("bachelor")) {
        return false;
      }
      if (levelFilter === "master" && !lvl.includes("master")) {
        return false;
      }
      if (levelFilter === "phd" && !lvl.includes("phd") && !c.call_name.toLowerCase().includes("phd")) {
        return false;
      }

      // Status filter
      const st = callStatus(c);
      if (statusFilter === "open" && st !== "open") return false;
      if (statusFilter === "upcoming" && st !== "upcoming" && st !== "soon") return false;
      if (statusFilter === "closed" && st !== "closed") return false;

      // Call round filter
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
  }, [allCalls, q, levelFilter, statusFilter, callRoundFilter, feeFilter, certFilter]);

  const sorted = useMemo(() => sortCalls(filtered), [filtered]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-black uppercase tracking-wider text-emerald-800 shadow-2xs">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600"></span>
            </span>
            <span>Live Academic Year Intake Registry · AY 2026/27</span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            Italian University Admission Deadlines & Fees
          </h1>
          <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
            Verified intake tracker for Italian public universities. Check separate intake deadlines for Bachelor's and Master's programmes, application fees, official portal links, and embassy visa requirements.
          </p>
        </div>

        {/* Degree Level Tabs (Separate Bachelor vs Master Deadlines) */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-border bg-card p-1.5 shadow-soft">
          <button
            type="button"
            onClick={() => setLevelFilter("all")}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all btn-interactive ${
              levelFilter === "all"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            <span>All ({totalCount})</span>
          </button>
          <button
            type="button"
            onClick={() => setLevelFilter("bachelor")}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all btn-interactive ${
              levelFilter === "bachelor"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            <span>🎓 Bachelor's ({bachelorCount})</span>
          </button>
          <button
            type="button"
            onClick={() => setLevelFilter("master")}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all btn-interactive ${
              levelFilter === "master"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            <span>🏛️ Master's ({masterCount})</span>
          </button>
          <button
            type="button"
            onClick={() => setLevelFilter("phd")}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all btn-interactive ${
              levelFilter === "phd"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            <span>🔬 PhD Calls</span>
          </button>
        </div>
      </div>

      {/* Crucial Admission & Embassy Rules Banner (Prevention of Misinformation) */}
      <div className="mt-6 overflow-hidden rounded-3xl border border-border/80 bg-gradient-to-r from-muted/80 via-card to-muted/80 p-5 shadow-xs">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-primary">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>Mandatory Requirements Notice (Italian Universities & Embassy in Dhaka)</span>
            </div>
            <div className="grid gap-3 text-xs leading-relaxed sm:grid-cols-2">
              <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-3.5 text-sky-950 dark:bg-sky-950/20 dark:text-sky-200">
                <p className="font-extrabold text-sm text-sky-900 dark:text-sky-300 flex items-center gap-1.5">
                  <span>🎓 Bachelor's (Undergraduate / 12-Year Entry)</span>
                </p>
                <ul className="mt-1.5 space-y-1">
                  <li>• <strong>Academic Metric:</strong> Evaluated on <strong>High School GPA</strong> (12-Year SSC + HSC / A-Levels) — <em>not CGPA</em>.</li>
                  <li>• <strong>English Requirement:</strong> <strong>IELTS Academic is strictly MANDATORY</strong> (Minimum 5.5–6.0 overall). <strong>MOI is NOT accepted</strong> for Bachelor's degrees.</li>
                  <li>• <strong>Entrance Test:</strong> CISIA English TOLC (TOLC-E, TOLC-I, TOLC-F), SAT, or IMAT for Medicine.</li>
                </ul>
              </div>

              <div className="rounded-2xl border border-purple-200 bg-purple-50/70 p-3.5 text-purple-950 dark:bg-purple-950/20 dark:text-purple-200">
                <p className="font-extrabold text-sm text-purple-900 dark:text-purple-300 flex items-center gap-1.5">
                  <span>🏛️ Master's (Postgraduate / 2-Year Laurea Magistrale)</span>
                </p>
                <ul className="mt-1.5 space-y-1">
                  <li>• <strong>Academic Metric:</strong> Evaluated on <strong>University CGPA</strong> (Bachelor's Degree) + curriculum match.</li>
                  <li>• <strong>English Requirement:</strong> University admissions frequently accept <strong>Medium of Instruction (MOI)</strong> for admission offer letters.</li>
                  <li>• <strong>Embassy Visa Rule:</strong> <strong>IELTS Academic (Minimum 6.0) is STRICTLY MANDATORY</strong> for the Embassy of Italy in Dhaka student visa.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Counter Bar */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-border/80 bg-card p-4 text-center shadow-xs card-hover-lift">
          <p className="text-3xl font-extrabold text-foreground">{totalCount}</p>
          <p className="mt-1 text-xs font-semibold text-muted-foreground">Total Intake Calls</p>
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
                  className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-card px-3 py-1.5 text-xs shadow-2xs card-hover-lift"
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
      <div className="mt-6 rounded-3xl border border-border/80 bg-card p-5 shadow-xs">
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
              <option value="all">All Intake Calls</option>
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
            <span>Showing <strong className="text-foreground">{sorted.length}</strong> of {totalCount} admission calls</span>
            {(q || levelFilter !== "all" || statusFilter !== "all" || callRoundFilter !== "all" || feeFilter !== "all" || certFilter !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  setLevelFilter("all");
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
              Open: Active Applications
            </span>
            <span className="flex items-center gap-1 text-blue-700 ml-2">
              <span className="h-2 w-2 rounded-full bg-blue-500 inline-block"></span>
              Upcoming: Round Opening Soon
            </span>
          </div>
        </div>
      </div>

      {/* Modern Card View (Table view hidden as requested) */}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {sorted.map((c) => (
          <CallCard key={c.id} call={c} />
        ))}
      </div>

      {/* Empty State */}
      {sorted.length === 0 && (
        <div className="mt-8 rounded-3xl border border-dashed border-border bg-card p-12 text-center shadow-xs">
          <Building2 className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
          <h3 className="mt-3 text-base font-bold text-foreground">No matching admission calls found</h3>
          <p className="mt-1 text-xs text-muted-foreground max-w-md mx-auto">
            We couldn't find any admission calls matching your selected degree level or criteria. Try resetting your search or filters.
          </p>
          <button
            onClick={() => {
              setQ("");
              setLevelFilter("all");
              setStatusFilter("all");
              setCallRoundFilter("all");
              setFeeFilter("all");
              setCertFilter("all");
            }}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-5 py-2.5 text-xs font-bold text-primary hover:bg-primary/20 transition btn-interactive"
          >
            Reset all filters
          </button>
        </div>
      )}

      {/* Trust & Source Verification Banner */}
      <div className="mt-12 rounded-3xl border border-border/80 bg-muted/40 p-6 shadow-2xs card-hover-lift">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground">Continuous Data Verification</h3>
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
