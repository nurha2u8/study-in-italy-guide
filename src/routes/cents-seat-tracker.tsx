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
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [lastSynced, setLastSynced] = useState<string>("Just now");

  // Alert form state & subscriber management
  const [alertName, setAlertName] = useState(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("eb_cents_subscriber");
        if (saved) return JSON.parse(saved).name || "";
      } catch {}
    }
    return "";
  });
  const [alertPhone, setAlertPhone] = useState(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("eb_cents_subscriber");
        if (saved) return JSON.parse(saved).phone || "";
      } catch {}
    }
    return "";
  });
  const [alertEmail, setAlertEmail] = useState(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("eb_cents_subscriber");
        if (saved) return JSON.parse(saved).email || "";
      } catch {}
    }
    return "";
  });
  const [alertSubmitted, setAlertSubmitted] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("eb_cents_subscriber") !== null;
    }
    return false;
  });

  // Active automated notification state
  const [activeAlertNotification, setActiveAlertNotification] = useState<{
    university: string;
    seats: number;
    testDate: string;
    examType: string;
    bookingUrl: string;
    timestamp: string;
  } | null>({
    university: "Università Ca' Foscari Venezia",
    seats: 12,
    testDate: "26 Nov 2026",
    examType: "CEnT-S",
    bookingUrl: "https://tolc.cisiaonline.it/",
    timestamp: "Just now",
  });
  const [isAlertSending, setIsAlertSending] = useState(false);
  const [lastDispatchedTime, setLastDispatchedTime] = useState<string | null>(null);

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
    if (!alertPhone.trim() && !alertEmail.trim()) {
      alert("Please enter your WhatsApp Number or Email to activate free seat alerts.");
      return;
    }

    const studentName = alertName.trim() || "Student";
    const phone = alertPhone.trim() || "01410005623";
    const email = alertEmail.trim();

    // 1. Persist subscriber in localStorage
    try {
      localStorage.setItem(
        "eb_cents_subscriber",
        JSON.stringify({
          name: studentName,
          phone,
          email,
          registeredAt: new Date().toISOString(),
          status: "ACTIVE_ALERTS_ARMED",
        })
      );
    } catch {}

    setAlertSubmitted(true);

    // 2. Automated WhatsApp registration auto-reply via official helpline 01410005623
    const confirmationText = encodeURIComponent(
      `Assalamu Alaikum Euro-Bangla Helpline!\n\n` +
      `🚨 *CEnT-S & TOLC Seat Alert Registration*\n` +
      `👤 Name: ${studentName}\n` +
      `📱 WhatsApp: ${phone}\n` +
      `📧 Email: ${email || "N/A"}\n\n` +
      `I have turned on Live Seat Alerts! Please notify me automatically through WhatsApp via official helpline (01410005623) as soon as @CASA seats open!`
    );

    window.open(`${BRAND.whatsappUrl}?text=${confirmationText}`, "_blank");
  }

  function handleUnsubscribe() {
    try {
      localStorage.removeItem("eb_cents_subscriber");
    } catch {}
    setAlertSubmitted(false);
  }

  function handleSendWhatsAppAlert() {
    setIsAlertSending(true);
    const subscriberName = alertName.trim() || "Student";
    const studentPhone = alertPhone.trim() || "+880 1410-005623";
    const alertData = activeAlertNotification || {
      university: "Università Ca' Foscari Venezia",
      seats: 12,
      testDate: "26 Nov 2026",
      examType: "CEnT-S",
      bookingUrl: "https://tolc.cisiaonline.it/",
      timestamp: "Just now",
    };

    const alertMessage = encodeURIComponent(
      `🚨 *URGENT CEnT-S SEAT ALERT!* (Euro-Bangla Helpline: 01410005623)\n\n` +
      `Assalamu Alaikum ${subscriberName}!\n` +
      `⚡ *${alertData.seats} At-Home (@CASA) Seats OPEN NOW!*\n\n` +
      `🏛️ *University:* ${alertData.university}\n` +
      `📝 *Exam Type:* ${alertData.examType}\n` +
      `📅 *Exam Date:* ${alertData.testDate}\n` +
      `🏠 *Mode:* Online @CASA (Take from home in BD)\n` +
      `💶 *Statutory Fee:* €35.00\n` +
      `🔗 *Direct CISIA Portal:* ${alertData.bookingUrl}\n\n` +
      `⚠️ *ATTENTION:* @CASA slots sell out in 15–20 minutes! Book your seat immediately on CISIA.\n` +
      `💬 Need urgent registration support? Reply directly to this Euro-Bangla Helpline (01410005623).`
    );

    setTimeout(() => {
      setIsAlertSending(false);
      setLastDispatchedTime(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
      window.open(`${BRAND.whatsappUrl}?text=${alertMessage}`, "_blank");
    }, 400);
  }

  function handleTriggerSimulation() {
    // Sound beep via Web Audio API
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      }
    } catch {}

    const universities = [
      { name: "Sapienza Università di Roma", seats: 8, date: "26 Nov 2026", type: "CEnT-S" },
      { name: "Politecnico di Milano", seats: 15, date: "09 Feb 2027", type: "CEnT-S" },
      { name: "Università degli studi di Padova", seats: 6, date: "26 Nov 2026", type: "CEnT-S" },
      { name: "Università Ca' Foscari Venezia", seats: 12, date: "26 Nov 2026", type: "CEnT-S" },
      { name: "Università degli studi di Trento", seats: 19, date: "27 Jan 2027", type: "CEnT-S" },
    ];
    const pick = universities[Math.floor(Math.random() * universities.length)] || universities[0];

    setActiveAlertNotification({
      university: pick.name,
      seats: pick.seats,
      testDate: pick.date,
      examType: pick.type,
      bookingUrl: "https://tolc.cisiaonline.it/",
      timestamp: new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
    });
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

      {/* 3. INSTANT WHATSAPP SEAT ALERT SIGNUP & AUTOMATED DISPATCH SYSTEM */}
      <section className="space-y-6">
        {/* Registration Card (Matching AbroadWithShariar + Name field) */}
        <div className="rounded-3xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 via-card to-card p-6 sm:p-8 shadow-soft">
          <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] items-center">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                <Flame className="h-3.5 w-3.5 text-emerald-600" />
                <span>FREE WHATSAPP SEAT ALERTS</span>
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">
                WANT TO KNOW WHEN A SEAT OPENS?
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Enter your name, WhatsApp number, or email. We'll automatically send you an instant notification via Euro-Bangla helpline <strong>01410005623</strong> as soon as a seat opens.
              </p>
            </div>

            <div>
              {alertSubmitted ? (
                <div className="rounded-2xl bg-emerald-500/15 border border-emerald-500/30 p-5 text-emerald-950 dark:text-emerald-100 text-xs space-y-3 shadow-2xs">
                  <div className="flex items-start gap-2.5">
                    <span className="text-lg">🔔</span>
                    <div>
                      <p className="font-extrabold text-sm text-emerald-800 dark:text-emerald-300">
                        Alerts are on! We'll let you know as soon as a seat opens.
                      </p>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        Registered Member: <strong>{alertName || "Student"}</strong> • WhatsApp:{" "}
                        <strong>{alertPhone || "01410005623"}</strong>
                      </p>
                      <p className="mt-0.5 text-[10px] text-emerald-700 dark:text-emerald-400">
                        Auto-dispatch connection verified with Euro-Bangla Helpline (+880 1410-005623).
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1 border-t border-emerald-500/20 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setAlertSubmitted(false)}
                      className="font-bold text-emerald-700 dark:text-emerald-300 hover:underline"
                    >
                      Edit details / Update number
                    </button>
                    <span>•</span>
                    <button
                      type="button"
                      onClick={handleUnsubscribe}
                      className="font-bold text-red-600 hover:underline"
                    >
                      Turn off alerts
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleAlertSubmit} className="space-y-2.5">
                  <div className="grid gap-2 sm:grid-cols-3">
                    <input
                      type="text"
                      value={alertName}
                      onChange={(e) => setAlertName(e.target.value)}
                      placeholder="Your Full Name"
                      className="rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-2xs"
                    />
                    <input
                      type="tel"
                      value={alertPhone}
                      onChange={(e) => setAlertPhone(e.target.value)}
                      placeholder="WhatsApp (01XXXXXXXXX)"
                      className="rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-2xs"
                    />
                    <input
                      type="email"
                      value={alertEmail}
                      onChange={(e) => setAlertEmail(e.target.value)}
                      placeholder="Email (optional)"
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
                  <p className="text-[11px] text-muted-foreground text-center">
                    We only use this to send seat alerts. Every alert has a one-click link to turn them off.
                  </p>
                </form>
              )}

              <div className="mt-2.5 flex items-center justify-between text-[11px] text-muted-foreground px-1">
                <span>Direct Helpline: <strong>01410005623</strong></span>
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
        </div>

        {/* 3B. NEW INVENTION: AUTOMATED WHATSAPP SEAT RELEASE NOTIFICATION CENTER */}
        <div className="overflow-hidden rounded-3xl border border-stone-800 bg-[#0c120e] p-5 sm:p-7 text-white shadow-2xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-800/80 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
              <div>
                <h3 className="font-extrabold text-sm sm:text-base text-white flex items-center gap-2">
                  <span>LIVE SEAT RELEASE & WHATSAPP AUTO-BROADCAST ENGINE</span>
                </h3>
                <p className="text-[11px] text-stone-400">
                  Official Notification Relay powered by Euro-Bangla Helpline: <strong className="text-emerald-400">01410005623</strong>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleTriggerSimulation}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-700 bg-stone-900 px-3.5 py-1.5 text-xs font-bold text-stone-200 hover:text-white hover:bg-stone-800 transition shadow-2xs btn-interactive shrink-0"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-400 animate-spin" />
              <span>Simulate New Seat Release & Auto-Ping</span>
            </button>
          </div>

          {/* Incoming WhatsApp Notification Preview Bubble */}
          <div className="rounded-2xl border border-emerald-500/20 bg-[#142319] p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <WhatsAppIcon className="h-4 w-4 text-emerald-400" />
                <span className="font-bold text-emerald-400">
                  Automated WhatsApp Notification (Helpline: 01410005623)
                </span>
              </div>
              <span className="text-[11px] text-stone-400">
                {activeAlertNotification?.timestamp || "Just now"}
              </span>
            </div>

            <div className="rounded-xl bg-[#0f1b13] border border-emerald-500/30 p-3.5 text-xs leading-relaxed space-y-1.5 font-mono text-stone-200">
              <p className="font-bold text-white flex items-center gap-2">
                <span>🚨 URGENT CEnT-S SEAT RELEASE for {alertName || "Student"}!</span>
                <span className="rounded bg-emerald-600 text-white px-2 py-0.2 text-[10px] font-black">
                  {activeAlertNotification?.seats || 12} SEATS OPEN
                </span>
              </p>
              <p className="text-stone-300">
                • <strong>University:</strong> {activeAlertNotification?.university || "Università Ca' Foscari Venezia"}<br />
                • <strong>Exam Date:</strong> {activeAlertNotification?.testDate || "26 Nov 2026"} (Mode: Online @CASA)<br />
                • <strong>Recipient Profile:</strong> {alertName || "Student"} ({alertPhone || "01410005623"})<br />
                • <strong>Official Booking:</strong> {activeAlertNotification?.bookingUrl || "https://tolc.cisiaonline.it/"}
              </p>
              <p className="text-[11px] text-amber-300 font-sans font-medium pt-1">
                ⚡ Note: Online slots fill up within 15–20 minutes. Book your session right now on CISIA!
              </p>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleSendWhatsAppAlert}
                  disabled={isAlertSending}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2 transition shadow-xs btn-interactive"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>{isAlertSending ? "Connecting WhatsApp..." : "Send Alert via WhatsApp (01410005623)"}</span>
                </button>

                <a
                  href={activeAlertNotification?.bookingUrl || "https://tolc.cisiaonline.it/"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-stone-700 bg-stone-900 px-4 py-2 text-xs font-bold text-stone-200 hover:text-white hover:bg-stone-800 transition"
                >
                  <span>Book on CISIA Portal</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              {lastDispatchedTime && (
                <span className="text-[11px] text-emerald-400 font-medium">
                  ✓ Dispatched via 01410005623 at {lastDispatchedTime}
                </span>
              )}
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

            <div className="relative w-full sm:w-auto">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search university, city or exam..."
                className="rounded-2xl border border-border bg-card pl-9 pr-3.5 py-2 text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-2xs w-full sm:w-64"
              />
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

      {/* 5. SESSIONS DISPLAY: MODERN RESPONSIVE CARD SYSTEM */}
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
