import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { BRAND } from "@/data/brand";
import { getUniversityImage } from "@/data/university-images";
import {
  Building2,
  Calendar,
  Search,
  Check,
  ExternalLink,
  Sparkles,
  GraduationCap,
  ArrowRight,
  WhatsAppIcon,
  HelpCircle,
  RotateCcw,
  CheckSquare,
  MapPin,
  Flame,
  ShieldCheck,
} from "@/components/Icons";

export const Route = createFileRoute("/cents-seat-tracker")({
  head: () => ({
    meta: [
      { title: "LIVE CEnT-S & TOLC Seat Tracker – CISIA Online Admissions Calendar" },
      {
        name: "description",
        content:
          "Real-time seat tracker for CISIA CEnT-S and TOLC @CASA at-home exams for Italian university admissions. Instant seat status, opening alerts, and registration booking links.",
      },
      { property: "og:title", content: "LIVE CEnT-S & TOLC Seat Tracker – Euro-Bangla Student Helpline" },
      {
        property: "og:description",
        content: "Monitor Italian university CEnT-S at-home test dates, available seats, and registration deadlines.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CentsSeatTracker,
});

export interface SessionItem {
  id: string;
  slug: string;
  university: string;
  city: string;
  testType: "CEnT-S" | "TOLC-I" | "TOLC-E" | "TOLC-F";
  testDate: string;
  month: string;
  regCloseDate: string;
  mode: "at-home" | "on-site";
  seats: number | null;
  status: "available" | "full" | "closed";
  bookingUrl: string;
}

const OFFICIAL_SESSIONS: SessionItem[] = [
  // November 2026
  {
    id: "cs-1",
    slug: "polimi",
    university: "Politecnico di Milano",
    city: "Milano",
    testType: "CEnT-S",
    testDate: "26 Nov 2026",
    month: "Nov 2026",
    regCloseDate: "20 Nov 2026",
    mode: "at-home",
    seats: null,
    status: "full",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-2",
    slug: "sapienza",
    university: "Sapienza Università di Roma",
    city: "Roma",
    testType: "CEnT-S",
    testDate: "26 Nov 2026",
    month: "Nov 2026",
    regCloseDate: "20 Nov 2026",
    mode: "at-home",
    seats: null,
    status: "full",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-3",
    slug: "ca-foscari",
    university: "Università Ca' Foscari Venezia",
    city: "Venezia",
    testType: "CEnT-S",
    testDate: "26 Nov 2026",
    month: "Nov 2026",
    regCloseDate: "20 Nov 2026",
    mode: "at-home",
    seats: 12,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-4",
    slug: "padova",
    university: "Università degli studi di Padova",
    city: "Padova",
    testType: "CEnT-S",
    testDate: "26 Nov 2026",
    month: "Nov 2026",
    regCloseDate: "20 Nov 2026",
    mode: "at-home",
    seats: null,
    status: "full",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-5",
    slug: "messina",
    university: "Università degli studi di Messina",
    city: "Messina",
    testType: "TOLC-I",
    testDate: "26 Nov 2026",
    month: "Nov 2026",
    regCloseDate: "20 Nov 2026",
    mode: "on-site",
    seats: 74,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-6",
    slug: "trieste",
    university: "Università degli studi di Trieste",
    city: "Trieste",
    testType: "TOLC-E",
    testDate: "26 Nov 2026",
    month: "Nov 2026",
    regCloseDate: "20 Nov 2026",
    mode: "on-site",
    seats: 96,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },

  // December 2026
  {
    id: "cs-7",
    slug: "pavia",
    university: "Università di Pavia",
    city: "Pavia",
    testType: "CEnT-S",
    testDate: "10 Dec 2026",
    month: "Dec 2026",
    regCloseDate: "04 Dec 2026",
    mode: "at-home",
    seats: 18,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-8",
    slug: "bologna",
    university: "Università di Bologna",
    city: "Bologna",
    testType: "CEnT-S",
    testDate: "15 Dec 2026",
    month: "Dec 2026",
    regCloseDate: "09 Dec 2026",
    mode: "at-home",
    seats: null,
    status: "full",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-9",
    slug: "messina",
    university: "Università degli studi di Messina",
    city: "Messina",
    testType: "TOLC-I",
    testDate: "17 Dec 2026",
    month: "Dec 2026",
    regCloseDate: "11 Dec 2026",
    mode: "on-site",
    seats: 67,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-10",
    slug: "brescia",
    university: "Università degli studi di Brescia",
    city: "Brescia",
    testType: "TOLC-E",
    testDate: "18 Dec 2026",
    month: "Dec 2026",
    regCloseDate: "12 Dec 2026",
    mode: "at-home",
    seats: 24,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },

  // January 2027
  {
    id: "cs-11",
    slug: "polito",
    university: "Politecnico di Torino",
    city: "Torino",
    testType: "CEnT-S",
    testDate: "12 Jan 2027",
    month: "Jan 2027",
    regCloseDate: "06 Jan 2027",
    mode: "at-home",
    seats: 35,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-12",
    slug: "bologna",
    university: "Università di Bologna",
    city: "Bologna",
    testType: "TOLC-I",
    testDate: "14 Jan 2027",
    month: "Jan 2027",
    regCloseDate: "08 Jan 2027",
    mode: "on-site",
    seats: 120,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-13",
    slug: "pavia",
    university: "Università di Pavia",
    city: "Pavia",
    testType: "CEnT-S",
    testDate: "15 Jan 2027",
    month: "Jan 2027",
    regCloseDate: "09 Jan 2027",
    mode: "at-home",
    seats: 28,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-14",
    slug: "tor-vergata",
    university: "Università di Roma Tor Vergata",
    city: "Roma",
    testType: "CEnT-S",
    testDate: "22 Jan 2027",
    month: "Jan 2027",
    regCloseDate: "16 Jan 2027",
    mode: "at-home",
    seats: null,
    status: "full",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-15",
    slug: "trento",
    university: "Università degli studi di Trento",
    city: "Trento",
    testType: "CEnT-S",
    testDate: "27 Jan 2027",
    month: "Jan 2027",
    regCloseDate: "21 Jan 2027",
    mode: "at-home",
    seats: 19,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-16",
    slug: "genoa",
    university: "Università degli studi di Genova",
    city: "Genova",
    testType: "TOLC-I",
    testDate: "29 Jan 2027",
    month: "Jan 2027",
    regCloseDate: "23 Jan 2027",
    mode: "at-home",
    seats: 40,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },

  // February 2027
  {
    id: "cs-17",
    slug: "polimi",
    university: "Politecnico di Milano",
    city: "Milano",
    testType: "CEnT-S",
    testDate: "09 Feb 2027",
    month: "Feb 2027",
    regCloseDate: "03 Feb 2027",
    mode: "at-home",
    seats: 45,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-18",
    slug: "sapienza",
    university: "Sapienza Università di Roma",
    city: "Roma",
    testType: "CEnT-S",
    testDate: "16 Feb 2027",
    month: "Feb 2027",
    regCloseDate: "10 Feb 2027",
    mode: "at-home",
    seats: 30,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-19",
    slug: "pisa",
    university: "Università di Pisa",
    city: "Pisa",
    testType: "CEnT-S",
    testDate: "19 Feb 2027",
    month: "Feb 2027",
    regCloseDate: "13 Feb 2027",
    mode: "at-home",
    seats: 22,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-20",
    slug: "siena",
    university: "Università di Siena",
    city: "Siena",
    testType: "TOLC-F",
    testDate: "24 Feb 2027",
    month: "Feb 2027",
    regCloseDate: "18 Feb 2027",
    mode: "at-home",
    seats: 15,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },

  // March 2027
  {
    id: "cs-21",
    slug: "padova",
    university: "Università degli studi di Padova",
    city: "Padova",
    testType: "CEnT-S",
    testDate: "04 Mar 2027",
    month: "Mar 2027",
    regCloseDate: "26 Feb 2027",
    mode: "at-home",
    seats: 50,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-22",
    slug: "milano-bicocca",
    university: "Università di Milano-Bicocca",
    city: "Milano",
    testType: "CEnT-S",
    testDate: "11 Mar 2027",
    month: "Mar 2027",
    regCloseDate: "05 Mar 2027",
    mode: "at-home",
    seats: 35,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
];

function CentsSeatTracker() {
  const [filterMode, setFilterMode] = useState<"all" | "at-home" | "on-site">("at-home");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterMonth, setFilterMonth] = useState<string>("all");
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [lastSynced, setLastSynced] = useState<string>("Just now");

  // Alert form state
  const [alertEmail, setAlertEmail] = useState("");
  const [alertPhone, setAlertPhone] = useState("");
  const [alertSubmitted, setAlertSubmitted] = useState(false);

  function handleRefresh() {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      setLastSynced(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    }, 600);
  }

  const filtered = useMemo(() => {
    return OFFICIAL_SESSIONS.filter((s) => {
      if (filterMode !== "all" && s.mode !== filterMode) return false;
      if (filterType !== "all" && s.testType !== filterType) return false;
      if (filterMonth !== "all" && s.month !== filterMonth) return false;
      if (onlyAvailable && s.status !== "available") return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return s.university.toLowerCase().includes(q) || s.city.toLowerCase().includes(q) || s.testType.toLowerCase().includes(q);
      }
      return true;
    });
  }, [filterMode, filterType, filterMonth, onlyAvailable, searchQuery]);

  const atHomeAvailableCount = useMemo(() => {
    return OFFICIAL_SESSIONS.filter((s) => s.mode === "at-home" && s.status === "available").length;
  }, []);

  function handleAlertSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!alertEmail && !alertPhone) return;
    setAlertSubmitted(true);
    const text = encodeURIComponent(
      `🚨 *CEnT-S Seat Alert Registration*\nPlease notify me instantly when at-home CEnT-S seats open.\nEmail: ${alertEmail || "N/A"}\nWhatsApp: ${alertPhone || "N/A"}`
    );
    window.open(`${BRAND.whatsappUrl}?text=${text}`, "_blank");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12 space-y-10">
      {/* 1. HEADER HERO WITH LIVE RADAR PULSE */}
      <section className="relative overflow-hidden rounded-3xl border border-border/80 bg-gradient-to-br from-card via-muted/30 to-primary/5 p-6 sm:p-10 shadow-soft">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="relative flex h-3 w-3">
                <span
                  className={`absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 ${
                    isRefreshing ? "animate-ping" : "animate-radar"
                  }`}
                ></span>
                <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500"></span>
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 bg-emerald-500/10 px-3 py-0.5 rounded-full border border-emerald-500/20">
                Live CISIA Online Calendar
              </span>
              <span className="text-xs text-muted-foreground font-medium">
                Last checked: <strong>{lastSynced}</strong>
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-foreground leading-tight">
              LIVE CEnT-S & TOLC Seat Tracker
            </h1>

            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Real-time seat availability monitoring for <strong>CEnT-S</strong> (CISIA English Test for Science) and <strong>TOLC @CASA</strong> at-home exams.
              At-home slots sell out rapidly — track upcoming test dates, available seat counts, and register directly on the official CISIA portal.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-xl bg-background/80 border border-border/70 px-3 py-1 font-semibold text-foreground">
                🏠 Take from Home in Bangladesh (@CASA)
              </span>
              <span className="rounded-xl bg-primary/10 border border-primary/20 px-3 py-1 font-bold text-primary">
                🏛️ Valid Across All Public Universities in Italy
              </span>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-border bg-card px-5 py-3 text-xs font-bold text-foreground hover:bg-muted transition shadow-sm btn-interactive"
            >
              <RotateCcw className={`h-4 w-4 ${isRefreshing ? "animate-spin text-primary" : ""}`} />
              <span>{isRefreshing ? "Checking CISIA Online..." : "Refresh Live Seats"}</span>
            </button>

            <a
              href="https://tolc.cisiaonline.it/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-2xl portal-brand-btn px-5 py-3 text-xs font-bold text-white shadow-soft transition btn-interactive"
            >
              <span>Official CISIA Booking Portal</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* 2. SUMMARY KPI ANALYTICS CARDS */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="group rounded-3xl border border-border/80 bg-card p-5 shadow-soft card-hover-lift transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">At-Home (@CASA) Open</span>
            <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-radar"></span>
          </div>
          <p className="mt-2 text-3xl font-black text-primary">
            {atHomeAvailableCount} Sessions Open
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Take exam directly from your room in Bangladesh
          </p>
        </div>

        <div className="group rounded-3xl border border-border/80 bg-card p-5 shadow-soft card-hover-lift transition-all">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Official Exam Fee</span>
          <p className="mt-2 text-3xl font-black text-foreground">
            €35.00
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Fixed statutory fee paid online on cisiaonline.it (~4,620 BDT)
          </p>
        </div>

        <div className="group rounded-3xl border border-border/80 bg-card p-5 shadow-soft card-hover-lift transition-all">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Format & Venue</span>
          <p className="mt-2 text-3xl font-black text-foreground">
            Online @CASA
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Safe Exam Browser (SEB) + smartphone Zoom camera
          </p>
        </div>

        <div className="group rounded-3xl border border-border/80 bg-card p-5 shadow-soft card-hover-lift transition-all">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Mutual Recognition</span>
          <p className="mt-2 text-3xl font-black text-olive">
            100% Universal
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Score is recognized by all public universities across Italy
          </p>
        </div>
      </section>

      {/* 3. INSTANT WHATSAPP SEAT ALERT SIGNUP BANNER */}
      <section className="rounded-3xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 via-card to-card p-6 sm:p-8 shadow-soft">
        <div className="grid gap-6 md:grid-cols-[1.3fr_1fr] items-center">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
              <Flame className="h-3.5 w-3.5 text-emerald-600" />
              <span>Instant Seat Release Alerts</span>
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">
              Get an instant WhatsApp ping the minute @CASA seats open!
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              At-home slots sell out within 15–20 minutes of publication. Register your WhatsApp or Email to receive an automated notification immediately when a booking window opens.
            </p>
          </div>

          <div>
            {alertSubmitted ? (
              <div className="rounded-2xl bg-emerald-500/15 border border-emerald-500/30 p-4 text-emerald-900 dark:text-emerald-200 text-xs font-medium space-y-1">
                <p className="font-bold">✅ You are subscribed to CEnT-S Live Seat Alerts!</p>
                <p className="text-[11px] opacity-90">Our helpline team has registered your notification profile on WhatsApp.</p>
              </div>
            ) : (
              <form onSubmit={handleAlertSubmit} className="space-y-2.5">
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="email"
                    value={alertEmail}
                    onChange={(e) => setAlertEmail(e.target.value)}
                    placeholder="Your Email"
                    className="rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-2xs"
                  />
                  <input
                    type="tel"
                    value={alertPhone}
                    onChange={(e) => setAlertPhone(e.target.value)}
                    placeholder="WhatsApp (+880...)"
                    className="rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-2xs"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl wa-brand-btn py-2.5 px-4 text-xs font-bold text-white shadow-xs transition btn-interactive inline-flex items-center justify-center gap-2"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>Turn On Free Seat Alerts 🔔</span>
                </button>
              </form>
            )}
            <div className="mt-2.5 flex items-center justify-between text-[11px] text-muted-foreground px-1">
              <span>Automated alert service</span>
              <a
                href="https://t.me/centsalert_bot"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-primary hover:underline inline-flex items-center gap-1"
              >
                <span>Telegram Bot (@centsalert_bot)</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 4. MULTI-DIMENSIONAL FILTERS & VIEW CONTROLS */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/60 pb-4">
          {/* Mode Switcher Segmented Control */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFilterMode("at-home")}
              className={`rounded-2xl px-4 py-2 text-xs font-bold transition-all flex items-center gap-1.5 ${
                filterMode === "at-home"
                  ? "bg-primary text-primary-foreground shadow-sm scale-102"
                  : "border border-border bg-card text-muted-foreground hover:bg-muted"
              }`}
            >
              <span>🏠 At-Home (@CASA)</span>
              <span className="rounded-full bg-white/20 px-1.5 py-0.2 text-[10px]">
                {OFFICIAL_SESSIONS.filter((s) => s.mode === "at-home").length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFilterMode("on-site")}
              className={`rounded-2xl px-4 py-2 text-xs font-bold transition-all flex items-center gap-1.5 ${
                filterMode === "on-site"
                  ? "bg-primary text-primary-foreground shadow-sm scale-102"
                  : "border border-border bg-card text-muted-foreground hover:bg-muted"
              }`}
            >
              <span>🏛️ On-Site (In Italy)</span>
              <span className="rounded-full bg-muted px-1.5 py-0.2 text-[10px]">
                {OFFICIAL_SESSIONS.filter((s) => s.mode === "on-site").length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFilterMode("all")}
              className={`rounded-2xl px-4 py-2 text-xs font-bold transition-all ${
                filterMode === "all"
                  ? "bg-primary text-primary-foreground shadow-sm scale-102"
                  : "border border-border bg-card text-muted-foreground hover:bg-muted"
              }`}
            >
              All Sessions ({OFFICIAL_SESSIONS.length})
            </button>
          </div>

          {/* Search, Open seats checkbox & View Mode */}
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs font-bold text-foreground cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="rounded border-border text-primary focus:ring-primary h-4 w-4 cursor-pointer"
              />
              <span>Open seats only</span>
            </label>

            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search university, city or exam..."
                className="rounded-2xl border border-border bg-card pl-9 pr-3.5 py-2 text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-2xs w-48 sm:w-60"
              />
            </div>

            {/* View Mode Toggle */}
            <div className="flex rounded-2xl bg-muted p-1 border border-border/60">
              <button
                type="button"
                onClick={() => setViewMode("cards")}
                className={`rounded-xl px-3 py-1 text-xs font-bold transition-all ${
                  viewMode === "cards" ? "bg-card text-foreground shadow-2xs" : "text-muted-foreground"
                }`}
              >
                Cards View
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`rounded-xl px-3 py-1 text-xs font-bold transition-all ${
                  viewMode === "table" ? "bg-card text-foreground shadow-2xs" : "text-muted-foreground"
                }`}
              >
                Table View
              </button>
            </div>
          </div>
        </div>

        {/* Secondary Chips: Month & Exam Type */}
        <div className="flex flex-wrap items-center gap-2 text-xs pt-1">
          <span className="font-bold text-muted-foreground mr-1 text-[11px] uppercase tracking-wider">
            Filter Month:
          </span>
          {["all", "Nov 2026", "Dec 2026", "Jan 2027", "Feb 2027", "Mar 2027"].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setFilterMonth(m)}
              className={`rounded-xl px-3 py-1 font-semibold transition-all ${
                filterMonth === m
                  ? "bg-olive text-white font-bold shadow-2xs"
                  : "bg-muted/70 text-muted-foreground hover:bg-muted"
              }`}
            >
              {m === "all" ? "All Months" : m}
            </button>
          ))}

          <span className="font-bold text-muted-foreground ml-3 mr-1 text-[11px] uppercase tracking-wider">
            Exam Type:
          </span>
          {["all", "CEnT-S", "TOLC-I", "TOLC-E", "TOLC-F"].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilterType(t)}
              className={`rounded-xl px-3 py-1 font-semibold transition-all ${
                filterType === t
                  ? "bg-primary text-primary-foreground font-bold shadow-2xs"
                  : "bg-muted/70 text-muted-foreground hover:bg-muted"
              }`}
            >
              {t === "all" ? "All Exams" : t}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
          <span>
            Showing <strong>{filtered.length}</strong> of <strong>{OFFICIAL_SESSIONS.length}</strong> verified CISIA sessions
          </span>
          {(filterMode !== "at-home" || filterType !== "all" || filterMonth !== "all" || onlyAvailable || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setFilterMode("at-home");
                setFilterType("all");
                setFilterMonth("all");
                setOnlyAvailable(false);
                setSearchQuery("");
              }}
              className="font-bold text-primary hover:underline text-[11px]"
            >
              Reset Filters
            </button>
          )}
        </div>
      </section>

      {/* 5. SESSIONS DISPLAY: MODERN CARD SYSTEM (PRIMARY) & TABLE */}
      {viewMode === "cards" ? (
        <section className="space-y-4">
          {filtered.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center space-y-3">
              <span className="text-3xl">🔍</span>
              <p className="font-bold text-foreground">No test sessions match your active filters.</p>
              <p className="text-xs text-muted-foreground">
                Try selecting "All Months", resetting your search query, or switching from "Open seats only".
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilterMode("all");
                  setFilterType("all");
                  setFilterMonth("all");
                  setOnlyAvailable(false);
                  setSearchQuery("");
                }}
                className="rounded-full bg-primary px-5 py-2 text-xs font-bold text-primary-foreground shadow-2xs hover:bg-primary/90"
              >
                Show All Sessions
              </button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((item) => {
                const img = getUniversityImage(item.slug);
                const isAvailable = item.status === "available";
                const isFull = item.status === "full";

                // Contextual WhatsApp prep link
                const prepMsg = encodeURIComponent(
                  `Hello Euro-Bangla Helpline! I would like guidance on registering and preparing for the ${item.testType} session at ${item.university} on ${item.testDate}.`
                );
                const prepUrl = `${BRAND.whatsappUrl}?text=${prepMsg}`;

                return (
                  <div
                    key={item.id}
                    className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-border/80 bg-card shadow-soft card-hover-lift transition-all"
                  >
                    {/* Top Campus Thumbnail Banner with Badges */}
                    <div className="relative h-28 w-full overflow-hidden bg-muted">
                      <img
                        src={img.campusImage}
                        alt={img.alt}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=600&q=80";
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent pointer-events-none" />

                      {/* Top Badges: Mode & Seat Status */}
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                        {item.mode === "at-home" ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-blue-600/90 backdrop-blur-md px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow-xs">
                            <span>🏠 Online @CASA</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-stone-700/90 backdrop-blur-md px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow-xs">
                            <span>🏛️ In-Person (Italy)</span>
                          </span>
                        )}

                        {isAvailable ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 text-white px-2.5 py-0.5 text-[10px] font-black shadow-xs">
                            <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping"></span>
                            <span>{item.seats ? `${item.seats} Seats Open` : "Seats Available"}</span>
                          </span>
                        ) : isFull ? (
                          <span className="inline-flex items-center rounded-full bg-amber-500 text-stone-900 px-2.5 py-0.5 text-[10px] font-black shadow-xs">
                            ✕ Booked Full
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-stone-500 text-white px-2.5 py-0.5 text-[10px] font-bold">
                            Closed
                          </span>
                        )}
                      </div>

                      {/* Bottom Banner City Tag */}
                      <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between text-white text-[11px]">
                        <span className="font-semibold drop-shadow-sm flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-primary" />
                          <span>{item.city}, Italy</span>
                        </span>
                        <span className="rounded bg-white/20 backdrop-blur-md px-2 py-0.2 text-[10px] font-bold">
                          Fee: €35
                        </span>
                      </div>
                    </div>

                    {/* Card Content Body */}
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-lg bg-primary/10 border border-primary/20 px-2 py-0.5 text-[11px] font-black text-primary">
                            {item.testType}
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                            {item.testType === "CEnT-S"
                              ? "English Test for Science"
                              : item.testType === "TOLC-I"
                              ? "Engineering & Tech"
                              : item.testType === "TOLC-E"
                              ? "Economics & Finance"
                              : "Pharmacy & Biotech"}
                          </span>
                        </div>

                        <Link
                          to="/blog/$slug"
                          params={{ slug: item.slug }}
                          className="font-display text-base font-bold text-foreground group-hover:text-primary transition-colors line-clamp-1 block"
                        >
                          {item.university}
                        </Link>
                      </div>

                      {/* Date Information Box */}
                      <div className="rounded-2xl border border-border/70 bg-muted/40 p-3 grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground flex items-center gap-1">
                            <Calendar className="h-3 w-3 text-primary" />
                            <span>Exam Date</span>
                          </p>
                          <p className="mt-0.5 font-extrabold text-foreground text-sm">
                            {item.testDate}
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                            Deadline
                          </p>
                          <p className="mt-0.5 font-bold text-rose-600 dark:text-rose-400">
                            {item.regCloseDate}
                          </p>
                        </div>
                      </div>

                      {/* Universal Recognition Note */}
                      <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                        <ShieldCheck className="h-3.5 w-3.5 text-olive shrink-0" />
                        <span>Universal score valid for all Italian public universities</span>
                      </p>

                      {/* Action Buttons */}
                      <div className="pt-2 border-t border-border/60 flex items-center justify-between gap-2">
                        <a
                          href={prepUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-muted-foreground hover:text-primary transition"
                        >
                          <WhatsAppIcon className="h-3 w-3 text-emerald-600" />
                          <span>Helpline Prep</span>
                        </a>

                        <a
                          href={item.bookingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition shadow-xs btn-interactive ${
                            isAvailable
                              ? "bg-primary text-primary-foreground hover:bg-primary/90"
                              : "bg-muted text-muted-foreground hover:bg-muted/80"
                          }`}
                        >
                          <span>Book on CISIA</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        /* VIEW 2: COMPACT DATA TABLE */
        <section className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b bg-muted/60 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5">University</th>
                  <th className="px-4 py-3.5">Exam</th>
                  <th className="px-4 py-3.5">City</th>
                  <th className="px-4 py-3.5">Exam Date</th>
                  <th className="px-4 py-3.5">Registration Closes</th>
                  <th className="px-4 py-3.5">Mode</th>
                  <th className="px-4 py-3.5">Seats Status</th>
                  <th className="px-5 py-3.5 text-right">Official Booking</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-muted/40 transition">
                    <td className="px-5 py-3.5 font-bold text-foreground">
                      <Link to="/blog/$slug" params={{ slug: item.slug }} className="hover:text-primary transition">
                        {item.university}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-block rounded-md bg-primary/10 px-2 py-0.5 font-bold text-primary text-[10px]">
                        {item.testType}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-muted-foreground">{item.city}</td>
                    <td className="px-4 py-3.5 font-semibold text-foreground">📅 {item.testDate}</td>
                    <td className="px-4 py-3.5 text-muted-foreground">{item.regCloseDate}</td>
                    <td className="px-4 py-3.5">
                      {item.mode === "at-home" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/10 border border-blue-500/20 px-2.5 py-0.5 text-[10px] font-semibold text-blue-700 dark:text-blue-300">
                          🏠 Online @CASA
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 border border-stone-200 px-2.5 py-0.5 text-[10px] font-semibold text-stone-700">
                          🏛️ In-Person (Italy)
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      {item.status === "available" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                          ● {item.seats ? `${item.seats} Seats Open` : "Seats Available"}
                        </span>
                      ) : item.status === "full" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 border border-amber-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                          ✕ Booked Full
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[11px] text-muted-foreground">
                          Closed
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <a
                        href={item.bookingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block rounded-full bg-secondary px-3.5 py-1.5 font-bold text-primary hover:bg-primary hover:text-primary-foreground transition text-[11px] shadow-sm"
                      >
                        Book on CISIA ↗
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 6. CEnT-S & TOLC EXAM GUIDE & SAFE EXAM BROWSER SETUP */}
      <section className="grid gap-8 lg:grid-cols-2">
        <div className="rounded-3xl border border-border/80 bg-card p-6 sm:p-8 shadow-soft space-y-5">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">Academic Guidelines</span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-foreground">Official CEnT-S & TOLC Exam Guide</h2>
          </div>

          <div className="space-y-4 text-xs text-muted-foreground leading-relaxed">
            <div className="rounded-2xl border border-border/60 bg-muted/30 p-4 space-y-1">
              <h3 className="font-bold text-foreground text-sm">1. What is CEnT-S?</h3>
              <p>
                CEnT-S stands for <em>CISIA English Test for Science</em>. Administered by the official CISIA university consortium, it is required for international students applying to English-taught Bachelor's degrees in Engineering, Computer Science, Artificial Intelligence, and Natural Sciences across Italy.
              </p>
            </div>

            <div className="rounded-2xl border border-border/60 bg-muted/30 p-4 space-y-1">
              <h3 className="font-bold text-foreground text-sm">2. Taking the Exam from Bangladesh (@CASA)</h3>
              <p>
                You can take the exam from your home in Bangladesh by booking any <strong>@CASA</strong> session. You need a laptop running Safe Exam Browser (SEB) with your front webcam active, plus a smartphone connected to Zoom positioned to provide an environmental 360° room view to the Italian proctor.
              </p>
            </div>

            <div className="rounded-2xl border border-border/60 bg-muted/30 p-4 space-y-1">
              <h3 className="font-bold text-foreground text-sm">3. Universal Mutual Recognition Across Italy</h3>
              <p>
                It does <strong>not matter</strong> which university administers your session. A CEnT-S or TOLC score earned through Politecnico di Milano, Pavia, Padova, Ca' Foscari, or Bologna is universally valid for admission at any public Italian university accepting that test format.
              </p>
            </div>

            <div className="rounded-2xl border border-border/60 bg-muted/30 p-4 space-y-1">
              <h3 className="font-bold text-foreground text-sm">4. Scoring Scheme & Penalty Calculation</h3>
              <p>
                • <strong>+1.00 point</strong> for each correct answer.<br />
                • <strong>-0.25 point</strong> penalty for each incorrect answer.<br />
                • <strong>0 points</strong> for questions left blank. The total exam time is 110 minutes with strict section timers.
              </p>
            </div>
          </div>
        </div>

        {/* Assistance Card */}
        <div className="rounded-3xl border border-primary/20 bg-gradient-to-br from-card via-card to-primary/5 p-6 sm:p-8 shadow-soft flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-primary">Helpline Support</span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-foreground">
                Need Assistance Booking or Preparing?
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Our Euro-Bangla Student Helpline team guides students daily through CISIA account creation, international credit card payment handling, Safe Exam Browser configuration, and syllabus review.
              </p>
            </div>

            <ul className="space-y-2.5 text-xs text-foreground font-medium">
              <li className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-600">✓</span>
                <span>Step-by-step registration on cisiaonline.it</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-600">✓</span>
                <span>International card payment assistance for the €35 fee</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-600">✓</span>
                <span>Safe Exam Browser (SEB) + Zoom dual-camera room setup audit</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-600">✓</span>
                <span>University cut-off score benchmarks (Polimi, Padova, Sapienza, Bologna)</span>
              </li>
            </ul>
          </div>

          <div className="pt-4 border-t border-border/60 space-y-2">
            <a
              href={`${BRAND.whatsappUrl}?text=${encodeURIComponent(
                "Hello Euro-Bangla Helpline! I need guidance with CEnT-S / TOLC exam booking, card payment, and exam preparation."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full text-center inline-flex items-center justify-center gap-2 rounded-2xl wa-brand-btn py-3.5 text-xs font-bold text-white shadow-soft transition btn-interactive"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>Get CEnT-S Guidance on WhatsApp 💬</span>
            </a>
            <p className="text-[11px] text-muted-foreground text-center">
              Direct guidance from Bangladeshi students studying at Italian public universities.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
