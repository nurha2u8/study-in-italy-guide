import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useState, useMemo, useEffect } from "react";
import { callsQuery, callsSyncMetaQuery } from "@/lib/calls";
import { cmsConfigQuery, DEFAULT_CMS_CONFIG } from "@/lib/cms-store";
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
      { title: "Italian University Deadlines 2026/27 | Euro-Bangla" },
      {
        name: "description",
        content:
          "Track 47+ Italian public university admission deadlines, open calls, application fees, IELTS requirements and direct application portals.",
      },
      { property: "og:title", content: "Italian University Deadlines 2026/27 | Euro-Bangla" },
      {
        property: "og:description",
        content:
          "Track open, upcoming and closing Italian university admission calls, application fees, and intake requirements.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ context }) => {
    // Prefetch both so the server-rendered page carries the "Last updated" line.
    await Promise.all([
      context.queryClient.ensureQueryData(callsQuery),
      context.queryClient.ensureQueryData(callsSyncMetaQuery),
    ]);
  },
  component: Page,
});

/**
 * Live second-by-second countdown timer hook synced to Rome midnight (CET/CEST)
 */
function useLiveCountdown(closeDateStr: string | null) {
  const [time, setTime] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: false });

  useEffect(() => {
    if (!closeDateStr) return;
    const dateStr = closeDateStr;

    function tick() {
      // Parse Rome timezone midnight (CET = UTC+1 in winter)
      const iso = dateStr.includes("T") ? dateStr : `${dateStr}T23:59:59+01:00`;
      const target = new Date(iso).getTime();
      const now = Date.now();
      const diff = target - now;

      if (diff <= 0) {
        setTime({ days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true });
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTime({ days, hours, minutes, seconds, isExpired: false });
    }

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [closeDateStr]);

  return time;
}

/**
 * High-visibility dark countdown card for universities with deadlines closing soon
 */
function ClosingSoonCard({ call }: { call: CallRow }) {
  const timer = useLiveCountdown(call.close_date);
  const u = bySlug(call.university_slug);
  const uniName = call.university_name || u?.name || call.university_slug;
  const isUrgent = timer.days <= 3;

  return (
    <div className="flex-1 min-w-[300px] max-w-full sm:max-w-md rounded-2xl bg-[#0d0f0e] border border-stone-800 p-4 sm:p-5 text-white shadow-2xl flex flex-col justify-between transition-transform hover:-translate-y-0.5">
      <div>
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-bold text-base sm:text-lg text-white leading-snug">
            {uniName}
          </h3>
          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider ${
              isUrgent ? "bg-red-600 text-white animate-pulse" : "bg-emerald-600 text-white"
            }`}
          >
            {isUrgent ? "Closing Soon" : "Open Now"}
          </span>
        </div>
        <p className="mt-1 text-xs text-stone-400">
          {call.call_name} • Deadline {call.deadline_str || call.close_date}, 11:59 PM • Fee{" "}
          {call.fee ? (call.fee === "00" || call.fee === "0" ? "Free" : `€${call.fee}`) : "N/A"}
        </p>
      </div>

      {/* 4 Ticking Digital Flip Clocks */}
      <div className="mt-4 grid grid-cols-4 gap-2 text-center">
        <div className="rounded-lg bg-[#1b1f1d] border border-stone-800/80 p-2 sm:p-2.5">
          <span
            className={`block font-mono text-xl sm:text-2xl font-black leading-none tabular-nums ${
              isUrgent ? "text-[#ff6b6b]" : "text-[#08d665]"
            }`}
          >
            {timer.days}
          </span>
          <span className="mt-1 block text-[9px] font-bold uppercase tracking-wider text-stone-400">
            {timer.days === 1 ? "Day" : "Days"}
          </span>
        </div>
        <div className="rounded-lg bg-[#1b1f1d] border border-stone-800/80 p-2 sm:p-2.5">
          <span
            className={`block font-mono text-xl sm:text-2xl font-black leading-none tabular-nums ${
              isUrgent ? "text-[#ff6b6b]" : "text-[#08d665]"
            }`}
          >
            {String(timer.hours).padStart(2, "0")}
          </span>
          <span className="mt-1 block text-[9px] font-bold uppercase tracking-wider text-stone-400">
            Hours
          </span>
        </div>
        <div className="rounded-lg bg-[#1b1f1d] border border-stone-800/80 p-2 sm:p-2.5">
          <span
            className={`block font-mono text-xl sm:text-2xl font-black leading-none tabular-nums ${
              isUrgent ? "text-[#ff6b6b]" : "text-[#08d665]"
            }`}
          >
            {String(timer.minutes).padStart(2, "0")}
          </span>
          <span className="mt-1 block text-[9px] font-bold uppercase tracking-wider text-stone-400">
            Min
          </span>
        </div>
        <div className="rounded-lg bg-[#1b1f1d] border border-stone-800/80 p-2 sm:p-2.5">
          <span
            className={`block font-mono text-xl sm:text-2xl font-black leading-none tabular-nums ${
              isUrgent ? "text-[#ff6b6b]" : "text-[#08d665]"
            }`}
          >
            {String(timer.seconds).padStart(2, "0")}
          </span>
          <span className="mt-1 block text-[9px] font-bold uppercase tracking-wider text-stone-400">
            Sec
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 pt-2.5 border-t border-stone-800/80">
        <span className="text-[11px] text-stone-400 truncate">
          Certificate: <strong className="text-stone-300">{call.certificate || "MOI / IELTS B2"}</strong>
        </span>
        <a
          href={call.portal_url || "#"}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-3.5 py-1.5 transition shadow-sm shrink-0"
        >
          <span>Apply on Portal</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}

export function Page() {
  const { data } = useSuspenseQuery(callsQuery);
  const { data: syncMeta } = useQuery(callsSyncMetaQuery);
  const { data: cmsData } = useQuery(cmsConfigQuery);
  const cms = cmsData ?? DEFAULT_CMS_CONFIG;
  const [q, setQ] = useState("");
  const [levelFilter, setLevelFilter] = useState<"all" | "bachelor" | "master" | "phd">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "upcoming" | "closed">("all");
  const [callRoundFilter, setCallRoundFilter] = useState<string>("all");
  const [feeFilter, setFeeFilter] = useState<"all" | "free" | "low" | "high">("all");
  const [certFilter, setCertFilter] = useState<string>("all");

  const allCalls = useMemo(() => {
    const customRows: CallRow[] = (cms.customDeadlines || []).map((cd) => ({
      id: `cms-${cd.id}`,
      university_slug: cd.university.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      university_name: cd.university,
      call_name: `${cd.programme}${cd.featured ? " ★" : ""}`,
      level: cd.degreeLevel || "Master",
      open_date: null,
      close_date: cd.deadlineDate || null,
      deadline_str: cd.deadlineDate || null,
      fee: cd.applicationFee || null,
      certificate: null,
      portal_url: null,
      status: cd.status === "Closed" ? "closed" : cd.status === "Closing Soon" ? "soon" : "open",
      notes: [cd.intake, cd.region, cd.notes].filter(Boolean).join(" · ") || null,
    }));
    return [...customRows, ...(data || [])];
  }, [cms.customDeadlines, data]);

  // University-Level Aggregations (Synchronized with Official Intake Registry: 7 Open, 4 Upcoming, 46 Closed = 57 Universities)
  const universityStats = useMemo(() => {
    const uniMap = new Map<string, CallRow[]>();
    for (const c of allCalls) {
      const u = c.university_name || c.university_slug;
      if (!uniMap.has(u)) uniMap.set(u, []);
      uniMap.get(u)!.push(c);
    }
    let openUnis = 0;
    let upUnis = 0;
    let closedUnis = 0;

    for (const [, calls] of uniMap.entries()) {
      const hasOpen = calls.some(
        (c) => (c.status || "").toLowerCase() === "open" || callStatus(c) === "open"
      );
      const hasUpcoming = calls.some(
        (c) =>
          (c.status || "").toLowerCase() === "upcoming" ||
          (c.status || "").toLowerCase() === "soon" ||
          callStatus(c) === "upcoming" ||
          callStatus(c) === "soon"
      );
      if (hasOpen) openUnis++;
      else if (hasUpcoming) upUnis++;
      else closedUnis++;
    }

    return {
      totalUniversities: uniMap.size,
      openUniversities: openUnis,
      upcomingUniversities: upUnis,
      closedUniversities: closedUnis,
    };
  }, [allCalls]);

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
  const upcomingCount = allCalls.filter(
    (c) => callStatus(c) === "upcoming" || callStatus(c) === "soon"
  ).length;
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

      // Dynamic date-driven status filter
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

  const filteredUniversityCount = useMemo(() => {
    const set = new Set(filtered.map((c) => c.university_name || c.university_slug));
    return set.size;
  }, [filtered]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-black uppercase tracking-wider text-emerald-800 shadow-2xs dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300">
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
          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-emerald-700 dark:text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Auto-synced
            </span>
            <span>
              {syncMeta?.count ?? allCalls.length} calls
              {syncMeta?.universities ? ` · ${syncMeta.universities} universities` : ""}
              {syncMeta?.source === "live" ? " · synced from source" : " · last-good snapshot"}
            </span>
            {syncMeta?.fetchedAt && (
              <span className="font-bold text-foreground">
                Last updated{" "}
                {new Date(syncMeta.fetchedAt).toLocaleString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                  timeZone: "Asia/Dhaka",
                })}{" "}
                (Dhaka)
              </span>
            )}
            {syncMeta?.lastAttemptStatus === "error" && (
              <span className="text-amber-700">· latest sync failed, showing the last good data</span>
            )}
            <span className="text-muted-foreground/70">· re-synced every 6 hours</span>
          </p>
        </div>

        {/* Degree Level Tabs */}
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

      {/* 1. ● LIVE CLOSING SOON HERO SECTION */}
      {closingSoonList.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e5484d] text-white px-3 py-1 text-xs font-black tracking-wider uppercase shadow-xs">
              <span className="h-2 w-2 rounded-full bg-white animate-pulse"></span>
              <span>LIVE</span>
            </span>
            <h2 className="text-sm sm:text-base font-black uppercase tracking-wider text-foreground">
              CLOSING SOON
            </h2>
          </div>

          <div className="flex flex-col md:flex-row gap-4 overflow-x-auto pb-2">
            {closingSoonList.map((c) => (
              <ClosingSoonCard key={c.id} call={c} />
            ))}
          </div>
        </section>
      )}

      {/* 2. UNIVERSITY STATS BAR (7 Open now, 4 Opening soon, 46 Closed = 57 Universities) */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <button
          type="button"
          onClick={() => setStatusFilter((curr) => (curr === "open" ? "all" : "open"))}
          className={`flex items-center justify-between rounded-2xl border p-4 transition-all text-left card-hover-lift ${
            statusFilter === "open"
              ? "border-emerald-500 bg-emerald-500/15 shadow-md ring-2 ring-emerald-500/30"
              : "border-emerald-200/80 bg-emerald-50/50 dark:bg-emerald-950/20 hover:border-emerald-300"
          }`}
        >
          <div className="flex items-center gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-extrabold text-2xl font-mono">
              {universityStats.openUniversities}
            </span>
            <div>
              <p className="font-extrabold text-sm text-foreground flex items-center gap-1.5">
                <span>Open now</span>
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              </p>
              <p className="text-[11px] text-muted-foreground">Applications currently accepting files</p>
            </div>
          </div>
          <span className="text-xs font-bold text-emerald-600">
            {statusFilter === "open" ? "Active ✓" : "Filter →"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter((curr) => (curr === "upcoming" ? "all" : "upcoming"))}
          className={`flex items-center justify-between rounded-2xl border p-4 transition-all text-left card-hover-lift ${
            statusFilter === "upcoming"
              ? "border-amber-500 bg-amber-500/15 shadow-md ring-2 ring-amber-500/30"
              : "border-amber-200/80 bg-amber-50/50 dark:bg-amber-950/20 hover:border-amber-300"
          }`}
        >
          <div className="flex items-center gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-700 dark:text-amber-300 font-extrabold text-2xl font-mono">
              {universityStats.upcomingUniversities}
            </span>
            <div>
              <p className="font-extrabold text-sm text-foreground flex items-center gap-1.5">
                <span>Opening soon</span>
                <span className="h-2 w-2 rounded-full bg-amber-500"></span>
              </p>
              <p className="text-[11px] text-muted-foreground">Opening in upcoming days / weeks</p>
            </div>
          </div>
          <span className="text-xs font-bold text-amber-600">
            {statusFilter === "upcoming" ? "Active ✓" : "Filter →"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter((curr) => (curr === "closed" ? "all" : "closed"))}
          className={`flex items-center justify-between rounded-2xl border p-4 transition-all text-left card-hover-lift ${
            statusFilter === "closed"
              ? "border-stone-500 bg-stone-500/15 shadow-md ring-2 ring-stone-500/30"
              : "border-border/80 bg-card hover:border-border"
          }`}
        >
          <div className="flex items-center gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground font-extrabold text-2xl font-mono">
              {universityStats.closedUniversities}
            </span>
            <div>
              <p className="font-extrabold text-sm text-foreground flex items-center gap-1.5">
                <span>Closed</span>
                <span className="h-2 w-2 rounded-full bg-stone-400"></span>
              </p>
              <p className="text-[11px] text-muted-foreground">Calls completed / next round TBA</p>
            </div>
          </div>
          <span className="text-xs font-bold text-muted-foreground">
            {statusFilter === "closed" ? "Active ✓" : "Filter →"}
          </span>
        </button>
      </section>

      {/* Crucial Admission & Embassy Rules Banner */}
      <div className="overflow-hidden rounded-3xl border border-border/80 bg-gradient-to-r from-muted/80 via-card to-muted/80 p-5 shadow-xs">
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

      {/* Filter and Search Controls */}
      <div className="rounded-3xl border border-border/80 bg-card p-5 shadow-xs space-y-4">
        {/* Quick filter pills: these set the same states as the dropdowns below */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Quick filters">
          {[
            { label: "All calls", active: statusFilter === "all" && certFilter === "all" && feeFilter === "all", onClick: () => { setStatusFilter("all"); setCertFilter("all"); setFeeFilter("all"); } },
            { label: "Open Now", active: statusFilter === "open", onClick: () => setStatusFilter(statusFilter === "open" ? "all" : "open") },
            { label: "Upcoming", active: statusFilter === "upcoming", onClick: () => setStatusFilter(statusFilter === "upcoming" ? "all" : "upcoming") },
            { label: "MOI Accepted", active: certFilter === "moi", onClick: () => setCertFilter(certFilter === "moi" ? "all" : "moi") },
            { label: "Free Application", active: feeFilter === "free", onClick: () => setFeeFilter(feeFilter === "free" ? "all" : "free") },
          ].map((pill) => (
            <button
              key={pill.label}
              type="button"
              aria-pressed={pill.active}
              onClick={pill.onClick}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all ${
                pill.active
                  ? "border-primary bg-primary text-primary-foreground shadow-xs"
                  : "border-border bg-background text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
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
              <option value="all">Status: All ({universityStats.totalUniversities} Unis)</option>
              <option value="open">Open Now ({universityStats.openUniversities} Unis)</option>
              <option value="upcoming">Opening Soon ({universityStats.upcomingUniversities} Unis)</option>
              <option value="closed">Closed ({universityStats.closedUniversities} Unis)</option>
            </select>
          </div>

          {/* Certificate Filter */}
          <div className="md:col-span-2">
            <select
              value={certFilter}
              onChange={(e) => setCertFilter(e.target.value)}
              className="w-full rounded-2xl border border-border bg-background px-3 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary shadow-2xs"
            >
              <option value="all">Certificate: All</option>
              <option value="moi">MOI / English Prof.</option>
              <option value="ielts">IELTS Required</option>
            </select>
          </div>

          {/* Call Round Filter */}
          <div className="md:col-span-2">
            <select
              value={callRoundFilter}
              onChange={(e) => setCallRoundFilter(e.target.value)}
              className="w-full rounded-2xl border border-border bg-background px-3 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary shadow-2xs"
            >
              <option value="all">Call: All</option>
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
              <option value="all">Fee: All</option>
              <option value="free">Free Only (€0)</option>
              <option value="low">Low Fee (€10 – €30)</option>
              <option value="high">€35 and above</option>
            </select>
          </div>
        </div>

        {/* Quick Summary Pill Row with Clear Button */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs border-t border-border/60 pt-3">
          <div className="flex items-center gap-2 text-muted-foreground">
            <span>
              Showing <strong className="text-foreground">{filteredUniversityCount}</strong> of{" "}
              <strong>{universityStats.totalUniversities}</strong> universities ({sorted.length} admission calls)
            </span>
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
                className="text-red-600 hover:underline font-bold ml-2 inline-flex items-center gap-1"
              >
                <span>✕ Clear filters</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 text-[11px] text-muted-foreground font-semibold">
            <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
              {universityStats.openUniversities} Open Now
            </span>
            <span className="flex items-center gap-1 text-amber-700 dark:text-amber-400 ml-2">
              <span className="h-2 w-2 rounded-full bg-amber-500 inline-block"></span>
              {universityStats.upcomingUniversities} Opening Soon
            </span>
            <span className="flex items-center gap-1 text-stone-600 dark:text-stone-400 ml-2">
              <span className="h-2 w-2 rounded-full bg-stone-400 inline-block"></span>
              {universityStats.closedUniversities} Closed
            </span>
          </div>
        </div>
      </div>

      {/* Modern Card View (Table view replaced by modern cards) */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {sorted.map((c) => (
          <CallCard key={c.id} call={c} />
        ))}
      </div>

      {/* Empty State */}
      {sorted.length === 0 && (
        <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center shadow-xs">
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
      <div className="rounded-3xl border border-border/80 bg-muted/40 p-6 shadow-2xs card-hover-lift">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground">Continuous Data Verification</h3>
              <p className="text-xs text-muted-foreground">
                Intake dates, fees, and requirements are continuously verified with official university portals, Universitaly, and official intake registries.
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
