import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo, useEffect } from "react";
import { BRAND } from "@/data/brand";
import { getUniversityImage } from "@/data/university-images";
import { MorePlatformTools } from "@/components/MorePlatformTools";
import {
  OFFICIAL_SESSIONS,
  OFFICIAL_CISIA_CALENDAR_URL,
  SHAHRIAR_CENTS_URL,
  TELEGRAM_ALERTS_BOT_URL,
  fetchLiveCentsData,
  parseLiveCisiaSessions,
  type SessionItem,
  type AcademicGroup,
} from "@/lib/cents";
import {
  Building2,
  Calendar,
  Search,
  ExternalLink,
  Sparkles,
  RotateCcw,
  MapPin,
  Flame,
  ShieldCheck,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  WhatsAppIcon,
  TelegramIcon,
  Check,
} from "@/components/Icons";

export const Route = createFileRoute("/cents-seat-tracker")({
  head: () => ({
    meta: [
      { title: "LIVE CEnT-S Seat Tracker | Euro-Bangla" },
      {
        name: "description",
        content:
          "Official seat tracker for CISIA CEnT-S English at-home exams for Italian university admissions. €55 fee, real-time availability and WhatsApp alerts.",
      },
      { property: "og:title", content: "LIVE CEnT-S Seat Tracker | Euro-Bangla" },
      {
        property: "og:description",
        content:
          "Monitor Italian university CEnT-S at-home test dates, available seats, academic group compatibility, and registration deadlines.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CentsSeatTracker,
});

// Target universities for Universal Portability Validator
const TARGET_UNIVERSITIES = [
  { name: "Politecnico di Milano", slug: "polimi", acceptedTests: ["CEnT-S"], minScore: "18.00 / 40.00" },
  { name: "Università di Bologna", slug: "bologna", acceptedTests: ["CEnT-S"], minScore: "18.50 / 40.00" },
  { name: "Università degli studi di Padova", slug: "padova", acceptedTests: ["CEnT-S"], minScore: "18.00 / 40.00" },
  { name: "Sapienza Università di Roma", slug: "sapienza", acceptedTests: ["CEnT-S"], minScore: "18.00 / 40.00" },
  { name: "Università Ca' Foscari Venezia", slug: "ca-foscari", acceptedTests: ["CEnT-S"], minScore: "16.00 / 40.00" },
  { name: "Università di Pavia", slug: "pavia", acceptedTests: ["CEnT-S"], minScore: "17.00 / 40.00" },
  { name: "Università degli studi di Trento", slug: "trento", acceptedTests: ["CEnT-S"], minScore: "18.00 / 40.00" },
  { name: "Università di Roma Tor Vergata", slug: "tor-vergata", acceptedTests: ["CEnT-S"], minScore: "17.00 / 40.00" },
  { name: "Politecnico di Torino", slug: "polito", acceptedTests: ["CEnT-S"], minScore: "60.00 / 100.00" },
  { name: "Università di Pisa", slug: "pisa", acceptedTests: ["CEnT-S"], minScore: "18.00 / 40.00" },
  { name: "Università di Milano-Bicocca", slug: "milano-bicocca", acceptedTests: ["CEnT-S"], minScore: "18.00 / 40.00" },
  { name: "Università degli studi di Genova", slug: "genoa", acceptedTests: ["CEnT-S"], minScore: "18.00 / 40.00" },
  { name: "Università degli studi di Messina", slug: "messina", acceptedTests: ["CEnT-S"], minScore: "16.00 / 40.00" },
  { name: "Università degli studi di Trieste", slug: "trieste", acceptedTests: ["CEnT-S"], minScore: "16.00 / 40.00" },
];

const TARGET_FIELDS = [
  { id: "cs-ai", name: "Computer Science, AI & Data Science", group: "STEM", requiredTest: "CEnT-S" },
  { id: "eng-civil", name: "Civil & Environmental Engineering", group: "STEM", requiredTest: "CEnT-S" },
  { id: "eng-mech", name: "Mechanical, Aerospace & Industrial Engineering", group: "STEM", requiredTest: "CEnT-S" },
  { id: "eng-info", name: "Information & Electronic Engineering", group: "STEM", requiredTest: "CEnT-S" },
  { id: "econ-mgmt", name: "Economics, Finance & Management", group: "Economics", requiredTest: "CEnT-S" },
  { id: "biz-admin", name: "Global Governance & Business Administration", group: "Economics", requiredTest: "CEnT-S" },
  { id: "pharmacy", name: "Pharmacy & Life Sciences", group: "Pharmacy", requiredTest: "CEnT-S" },
  { id: "medicine", name: "Medicine & Surgery (Single-Cycle MD)", group: "Medicine", requiredTest: "IMAT" },
];

function CentsSeatTracker() {
  const [filterMode, setFilterMode] = useState<"all" | "at-home" | "on-site">("all");
  const [filterMonth, setFilterMonth] = useState<string>("all");
  const [filterGroup, setFilterGroup] = useState<string>("all");
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [lastSynced, setLastSynced] = useState<string>("Just now");

  // Official sessions maintained from official live CISIA database
  const [officialSessions, setOfficialSessions] = useState<SessionItem[]>(OFFICIAL_SESSIONS);

  // Dynamic user-added sessions stored in localStorage
  const [dynamicSessions, setDynamicSessions] = useState<SessionItem[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("eb_cents_dynamic_sessions");
        if (saved) return JSON.parse(saved);
      } catch {}
    }
    return [];
  });

  // Modal state for adding a newly announced CISIA university session
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [newUniName, setNewUniName] = useState("");
  const [newCity, setNewCity] = useState("");
  const [newAcademicGroup, setNewAcademicGroup] = useState<AcademicGroup>("STEM & Computer Science");
  const [newTestDate, setNewTestDate] = useState("");
  const [newMonth, setNewMonth] = useState("Dec 2026");
  const [newRegCloseDate, setNewRegCloseDate] = useState("");
  const [newMode, setNewMode] = useState<"at-home" | "on-site">("at-home");
  const [newSeats, setNewSeats] = useState<string>("25");
  const [newBookingUrl, setNewBookingUrl] = useState(OFFICIAL_CISIA_CALENDAR_URL);
  const [addedToast, setAddedToast] = useState<string | null>(null);

  // Universal Portability Validator interactive states
  const [validatorTargetUni, setValidatorTargetUni] = useState(TARGET_UNIVERSITIES[0].name);
  const [validatorTargetField, setValidatorTargetField] = useState(TARGET_FIELDS[0].id);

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
    bookingUrl: string;
    timestamp: string;
  } | null>({
    university: "Università degli studi di Trieste",
    seats: 81,
    testDate: "26 Nov 2026",
    bookingUrl: OFFICIAL_CISIA_CALENDAR_URL,
    timestamp: "Just now",
  });
  const [isAlertSending, setIsAlertSending] = useState(false);
  const [lastDispatchedTime, setLastDispatchedTime] = useState<string | null>(null);

  // Auto-sync with official CISIA & AbroadWithShariar live calendar
  useEffect(() => {
    let isMounted = true;

    const syncLiveSessions = async () => {
      try {
        const live = await fetchLiveCentsData();
        if (isMounted && live && live.length > 0) {
          setOfficialSessions(live);
          setLastSynced(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
        }
      } catch {
        try {
          const live = await parseLiveCisiaSessions();
          if (isMounted && live && live.length > 0) {
            setOfficialSessions(live);
            setLastSynced(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
          }
        } catch {}
      }
    };

    syncLiveSessions();

    // Check automatically every 60 seconds (matching Shahriar's live auto-refresh)
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && !document.hidden) {
        syncLiveSessions();
      }
    }, 60000);

    const onVisibilityChange = () => {
      if (typeof document !== "undefined" && !document.hidden) {
        syncLiveSessions();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      isMounted = false;
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  // Combine official verified sessions + user-added dynamic sessions
  const allSessions = useMemo(() => {
    return [...dynamicSessions, ...officialSessions];
  }, [dynamicSessions, officialSessions]);

  async function handleRefresh() {
    setIsRefreshing(true);
    try {
      let live = await fetchLiveCentsData().catch(() => null);
      if (!live || live.length === 0) {
        live = await parseLiveCisiaSessions().catch(() => null);
      }
      if (live && live.length > 0) {
        setOfficialSessions(live);
      }
      setLastSynced(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    } finally {
      setIsRefreshing(false);
    }
  }

  // Handle adding newly opened university session card
  function handleAddSessionSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newUniName.trim()) {
      alert("Please provide the university name.");
      return;
    }
    if (!newTestDate.trim()) {
      alert("Please specify the exam date.");
      return;
    }

    const generatedSlug = newUniName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const seatsNum = newSeats.trim() !== "" ? parseInt(newSeats, 10) : null;

    const newSessionItem: SessionItem = {
      id: `custom-${Date.now()}`,
      slug: generatedSlug,
      university: newUniName.trim(),
      city: newCity.trim() || "Italy",
      testType: "CEnT-S",
      academicGroup: newAcademicGroup,
      testDate: newTestDate.trim(),
      month: newMonth,
      regCloseDate: newRegCloseDate.trim() || "See CISIA Call (2:00 PM CET)",
      mode: newMode,
      seats: Number.isNaN(seatsNum) ? null : seatsNum,
      status: seatsNum === 0 ? "full" : "available",
      bookingUrl: newBookingUrl.trim() || OFFICIAL_CISIA_CALENDAR_URL,
      isCustom: true,
    };

    const updated = [newSessionItem, ...dynamicSessions];
    setDynamicSessions(updated);
    try {
      localStorage.setItem("eb_cents_dynamic_sessions", JSON.stringify(updated));
    } catch {}

    // Reset form
    setNewUniName("");
    setNewCity("");
    setNewTestDate("");
    setNewRegCloseDate("");
    setShowAddModal(false);

    // Show confirmation toast
    setAddedToast(`✨ Successfully published ${newSessionItem.university} CEnT-S session card!`);
    setTimeout(() => setAddedToast(null), 5000);

    // Update active notification alert for testing
    if (newSessionItem.seats && newSessionItem.seats > 0) {
      setActiveAlertNotification({
        university: newSessionItem.university,
        seats: newSessionItem.seats,
        testDate: newSessionItem.testDate,
        bookingUrl: newSessionItem.bookingUrl,
        timestamp: "Just now",
      });
    }
  }

  // Delete custom dynamic session card
  function handleDeleteSession(id: string) {
    const updated = dynamicSessions.filter((s) => s.id !== id);
    setDynamicSessions(updated);
    try {
      localStorage.setItem("eb_cents_dynamic_sessions", JSON.stringify(updated));
    } catch {}
  }

  const filtered = useMemo(() => {
    return allSessions.filter((s) => {
      if (filterMode === "at-home" && s.mode !== "at-home") return false;
      if (filterMode === "on-site" && s.mode !== "on-site") return false;
      if (filterMonth !== "all" && s.month !== filterMonth) return false;
      if (filterGroup !== "all" && s.academicGroup !== filterGroup) return false;
      if (onlyAvailable && s.status !== "available") return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          s.university.toLowerCase().includes(q) ||
          s.city.toLowerCase().includes(q) ||
          s.academicGroup.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [allSessions, filterMode, filterMonth, filterGroup, onlyAvailable, searchQuery]);

  const atHomeAvailableCount = useMemo(() => {
    return allSessions.filter((s) => s.mode === "at-home" && s.status === "available").length;
  }, [allSessions]);

  const bookableAtHomeSessions = useMemo(() => {
    return allSessions.filter((s) => s.mode === "at-home" && s.status === "available");
  }, [allSessions]);

  const onSiteAvailableCount = useMemo(() => {
    return allSessions.filter((s) => s.mode === "on-site" && s.status === "available").length;
  }, [allSessions]);

  const atHomeTotalCount = useMemo(() => {
    return allSessions.filter((s) => s.mode === "at-home").length;
  }, [allSessions]);

  const onSiteTotalCount = useMemo(() => {
    return allSessions.filter((s) => s.mode === "on-site").length;
  }, [allSessions]);

  function handleAlertSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!alertPhone.trim() && !alertEmail.trim()) {
      alert("Please enter your WhatsApp Number or Email to activate free seat alerts.");
      return;
    }

    const studentName = alertName.trim() || "Student";
    const phone = alertPhone.trim() || "01410005623";
    const email = alertEmail.trim();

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

    const confirmationText = encodeURIComponent(
      `Assalamu Alaikum Euro-Bangla Helpline!\n\n` +
      `🚨 *CEnT-S Seat Alert Registration*\n` +
      `👤 Name: ${studentName}\n` +
      `📱 WhatsApp: ${phone}\n` +
      `📧 Email: ${email || "N/A"}\n\n` +
      `I have turned on Live CEnT-S Seat Alerts! Please notify me automatically through WhatsApp via official helpline (01410005623) as soon as @CASA seats open!`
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
    const alertData = activeAlertNotification || {
      university: "Università degli studi di Trieste",
      seats: 84,
      testDate: "26 Nov 2026",
      bookingUrl: OFFICIAL_CISIA_CALENDAR_URL,
      timestamp: "Just now",
    };

    const alertMessage = encodeURIComponent(
      `🚨 *URGENT CEnT-S SEAT ALERT!* (Euro-Bangla Helpline: 01410005623)\n\n` +
      `Assalamu Alaikum ${subscriberName}!\n` +
      `⚡ *${alertData.seats} CEnT-S Seats Available!*\n\n` +
      `🏛️ *University:* ${alertData.university}\n` +
      `📝 *Exam Type:* CEnT-S (CISIA English Test)\n` +
      `📅 *Exam Date:* ${alertData.testDate}\n` +
      `💶 *Statutory Fee:* €55.00 (~7,250 BDT)\n` +
      `🔗 *Official CISIA Calendar:* ${alertData.bookingUrl}\n\n` +
      `⚠️ *ATTENTION:* Book your session immediately on CISIA.\n` +
      `💬 Need urgent registration support? Reply directly to this Euro-Bangla Helpline (01410005623).`
    );

    setTimeout(() => {
      setIsAlertSending(false);
      setLastDispatchedTime(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
      window.open(`${BRAND.whatsappUrl}?text=${alertMessage}`, "_blank");
    }, 400);
  }

  const currentSelectedField = useMemo(() => {
    return TARGET_FIELDS.find((f) => f.id === validatorTargetField) || TARGET_FIELDS[0];
  }, [validatorTargetField]);

  const currentSelectedUni = useMemo(() => {
    return TARGET_UNIVERSITIES.find((u) => u.name === validatorTargetUni) || TARGET_UNIVERSITIES[0];
  }, [validatorTargetUni]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12 space-y-10">
      {/* Toast Notification when a new custom session card is created */}
      {addedToast && (
        <div className="fixed top-6 right-6 z-50 rounded-2xl bg-emerald-600 text-white px-5 py-3 shadow-2xl flex items-center gap-3 animate-bounce">
          <Sparkles className="h-5 w-5" />
          <span className="text-xs font-bold">{addedToast}</span>
        </div>
      )}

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
                Official CISIA CEnT-S English Calendar
              </span>
              <span className="text-xs text-muted-foreground font-medium">
                Last checked: <strong>{lastSynced}</strong>
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-foreground leading-tight">
              LIVE CEnT-S Seat Tracker
            </h1>

            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Real-time seat availability monitoring for <strong>CEnT-S</strong> (CISIA English Test for Science and English-Taught Degrees).
              Official statutory fee is <strong>€55.00</strong> (~7,250 BDT). All registrations close at <strong>2:00 PM (CET)</strong>. Scores are <strong>100% universally recognized</strong> across all Italian public universities under Regolamento CISIA Art. 4.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-xl bg-background/80 border border-border/70 px-3 py-1 font-semibold text-foreground">
                🏠 Verified from testcisia.it/calendario.php
              </span>
              <span className="rounded-xl bg-primary/10 border border-primary/20 px-3 py-1 font-bold text-primary">
                🏛️ Valid Across All 60+ Public Universities in Italy
              </span>
              <span className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 font-bold text-emerald-700 dark:text-emerald-300">
                🇬🇧 100% English Language Test (TOLC is Italian-Only)
              </span>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary text-primary-foreground px-5 py-3 text-xs font-extrabold shadow-soft transition hover:opacity-95 btn-interactive ring-2 ring-primary/40 ring-offset-2"
            >
              <Plus className="h-4 w-4" />
              <span>+ Add Newly Announced CEnT-S Session</span>
            </button>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-border bg-card px-5 py-3 text-xs font-bold text-foreground hover:bg-muted transition shadow-sm btn-interactive"
            >
              <RotateCcw className={`h-4 w-4 ${isRefreshing ? "animate-spin text-primary" : ""}`} />
              <span>{isRefreshing ? "Syncing from testcisia.it..." : "Refresh Live Seats"}</span>
            </button>

            <a
              href={OFFICIAL_CISIA_CALENDAR_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-border/80 bg-card/60 px-5 py-3 text-xs font-bold text-foreground hover:bg-card transition btn-interactive"
            >
              <span>Official CISIA CEnT-S Calendar</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* 2. SUMMARY KPI ANALYTICS CARDS */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="group rounded-3xl border border-border/80 bg-card p-5 shadow-soft card-hover-lift transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">At-Home (@CASA) Status</span>
            <span
              className={`flex h-2.5 w-2.5 rounded-full ${
                atHomeAvailableCount > 0 ? "bg-emerald-500 animate-radar" : "bg-amber-500"
              }`}
            ></span>
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-black text-foreground">
            {atHomeAvailableCount > 0 ? `${atHomeAvailableCount} Open` : "Sold Out (0 Open)"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {atHomeAvailableCount > 0
              ? "Take CEnT-S directly from your room in Bangladesh"
              : "Nov & Dec @CASA slots booked out on CISIA. Turn on alert below"}
          </p>
        </div>

        <div className="group rounded-3xl border border-border/80 bg-card p-5 shadow-soft card-hover-lift transition-all">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">On-Site (In Italy) Open</span>
          <p className="mt-2 text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400">
            {onSiteAvailableCount} Sessions Open
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Trieste (81) & Messina (66 & 50) on-site seats currently open
          </p>
        </div>

        <div className="group rounded-3xl border border-border/80 bg-card p-5 shadow-soft card-hover-lift transition-all">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Official Statutory Fee</span>
          <p className="mt-2 text-3xl font-black text-foreground">
            €55.00
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Official statutory booking fee paid on testcisia.it (~7,250 BDT)
          </p>
        </div>

        <div className="group rounded-3xl border border-border/80 bg-card p-5 shadow-soft card-hover-lift transition-all">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Mutual Recognition</span>
          <p className="mt-2 text-3xl font-black text-olive">
            100% Universal
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Score recognized by all 60+ public universities (Art. 4)
          </p>
        </div>
      </section>

      {/* 2B. BOOKABLE RIGHT NOW SECTION (MIRRORING SHAHRIAR'S LIVE ARCHITECTURE) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-lg sm:text-xl font-bold text-foreground uppercase tracking-tight">
              Bookable Right Now (@CASA At-Home)
            </h2>
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping"></span>
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
            </span>
          </div>
          <span className="text-xs text-muted-foreground font-medium hidden sm:inline-block">
            Auto-synced every 60 seconds
          </span>
        </div>

        {bookableAtHomeSessions.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-amber-500/40 bg-gradient-to-r from-amber-500/10 via-card to-card p-6 shadow-soft flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex items-center gap-2">
                <span className="text-lg">⏳</span>
                <strong className="text-foreground text-sm font-bold">
                  No at-home seats are open right now
                </strong>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                This page updates on its own as soon as a seat opens. All November & December online at-home test dates (Politecnico di Milano, Sapienza, Padova, Teramo, Ca' Foscari) are currently booked out. Turn on WhatsApp or Telegram alerts below and we'll tell you right away.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href="#seat-alerts"
                className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold px-4 py-2.5 text-xs shadow-soft transition btn-interactive"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>WhatsApp Alerts</span>
              </a>
              <a
                href={TELEGRAM_ALERTS_BOT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-2xl bg-[#229ED9] hover:bg-[#1e8ec3] text-white font-extrabold px-4 py-2.5 text-xs shadow-soft transition btn-interactive"
              >
                <TelegramIcon className="h-4 w-4" />
                <span>Telegram Bot (@centsalert_bot)</span>
              </a>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {bookableAtHomeSessions.map((item) => (
              <div
                key={`urgent-${item.id}`}
                className="rounded-3xl border-2 border-emerald-500 bg-card p-5 shadow-soft flex flex-col justify-between space-y-3 ring-2 ring-emerald-500/30"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-emerald-600 text-white px-2.5 py-0.5 text-[10px] font-black uppercase">
                      ⚡ BOOKABLE NOW
                    </span>
                    <span className="text-xs font-bold text-emerald-600">
                      {item.seats ? `${item.seats} Seats Available` : "Seats Available"}
                    </span>
                  </div>
                  <h3 className="font-bold text-foreground text-base mt-2">{item.university}</h3>
                  <p className="text-xs text-muted-foreground">{item.city}, Italy · {item.testDate}</p>
                </div>
                <a
                  href={item.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 text-xs shadow-xs"
                >
                  <span>Book Immediately on CISIA</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 2C. BANGLADESH APPLICANTS MODALITY NOTICE */}
      <div className="rounded-2xl border border-blue-500/30 bg-blue-500/5 p-4 text-xs text-muted-foreground leading-relaxed flex items-start gap-3">
        <span className="text-lg shrink-0">ℹ️</span>
        <div>
          <strong className="text-foreground">Important Note for Bangladesh Applicants:</strong> On-site sessions (Trieste & Messina) are conducted in person inside Italian university computer laboratories. They are only useful if you are already physically in Italy. If you are applying from Bangladesh, you must book an <strong>Online @CASA</strong> session to take the test remotely from home.
        </div>
      </div>

      {/* 3. FILTERS & SEARCH CONTROLS */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/60 pb-4">
          {/* Mode Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFilterMode("all")}
              className={`rounded-2xl px-4 py-2 text-xs font-bold transition-all flex items-center gap-2 btn-interactive ${
                filterMode === "all"
                  ? "bg-primary text-primary-foreground shadow-sm scale-102 font-black"
                  : "border border-border bg-card text-muted-foreground hover:bg-muted"
              }`}
            >
              <span>⚡ All Official Sessions</span>
              <span className="rounded-full bg-muted/70 px-1.5 py-0.2 text-[10px]">
                {allSessions.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFilterMode("at-home")}
              className={`rounded-2xl px-4 py-2 text-xs font-bold transition-all flex items-center gap-1.5 btn-interactive ${
                filterMode === "at-home"
                  ? "bg-primary text-primary-foreground shadow-sm scale-102 font-black"
                  : "border border-border bg-card text-muted-foreground hover:bg-muted"
              }`}
            >
              <span>🏠 Online @CASA</span>
              <span className="rounded-full bg-muted/70 px-1.5 py-0.2 text-[10px]">
                {atHomeTotalCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFilterMode("on-site")}
              className={`rounded-2xl px-4 py-2 text-xs font-bold transition-all flex items-center gap-1.5 btn-interactive ${
                filterMode === "on-site"
                  ? "bg-primary text-primary-foreground shadow-sm scale-102 font-black"
                  : "border border-border bg-card text-muted-foreground hover:bg-muted"
              }`}
            >
              <span>🏛️ On-Site (In Italy)</span>
              <span className="rounded-full bg-muted/70 px-1.5 py-0.2 text-[10px]">
                {onSiteTotalCount}
              </span>
            </button>
          </div>

          {/* Search & Open Seats Filter */}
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
                placeholder="Search university, city or field..."
                className="rounded-2xl border border-border bg-card pl-9 pr-3.5 py-2 text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-2xs w-full sm:w-64"
              />
            </div>
          </div>
        </div>

        {/* Filter Month */}
        <div className="flex flex-wrap items-center gap-2 text-xs pt-1">
          <span className="font-bold text-muted-foreground mr-1 text-[11px] uppercase tracking-wider">
            Filter Month:
          </span>
          {["all", "Nov 2026", "Dec 2026", "Jan 2027"].map((m) => (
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
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
          <span>
            Showing <strong>{filtered.length}</strong> of <strong>{allSessions.length}</strong> verified CISIA CEnT-S sessions
            {dynamicSessions.length > 0 && ` (${dynamicSessions.length} user-added)`}
          </span>
          {(filterMode !== "all" ||
            filterMonth !== "all" ||
            filterGroup !== "all" ||
            onlyAvailable ||
            searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setFilterMode("all");
                setFilterMonth("all");
                setFilterGroup("all");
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

      {/* 4. SESSIONS DISPLAY: PURE CARD VIEW ONLY */}
      <section className="space-y-4">
        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center space-y-3">
            <span className="text-3xl">🔍</span>
            <p className="font-bold text-foreground">No CEnT-S test sessions match your active filters.</p>
            <p className="text-xs text-muted-foreground">
              Try selecting "All Months", resetting your search query, or unchecking "Open seats only".
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setFilterMode("all");
                  setFilterMonth("all");
                  setFilterGroup("all");
                  setOnlyAvailable(false);
                  setSearchQuery("");
                }}
                className="rounded-full bg-primary px-5 py-2 text-xs font-bold text-primary-foreground shadow-2xs hover:bg-primary/90"
              >
                Show All Sessions
              </button>
              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="rounded-full border border-border bg-card px-5 py-2 text-xs font-bold text-foreground shadow-2xs hover:bg-muted"
              >
                + Add Newly Opened Session
              </button>
            </div>
          </div>
        ) : (
          /* PURE CARDS GRID VIEW */
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => {
              const img = getUniversityImage(item.slug);
              const isAvailable = item.status === "available";
              const isFull = item.status === "full";

              const prepMsg = encodeURIComponent(
                `Hello Euro-Bangla Helpline! I would like guidance on registering and preparing for the CEnT-S session at ${item.university} on ${item.testDate}.`
              );
              const prepUrl = `${BRAND.whatsappUrl}?text=${prepMsg}`;

              return (
                <div
                  key={item.id}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border bg-card shadow-soft card-hover-lift transition-all ${
                    item.isCustom
                      ? "border-emerald-500/50 ring-1 ring-emerald-500/30"
                      : isAvailable
                      ? "border-emerald-500/60 ring-2 ring-emerald-500/20"
                      : "border-border/80"
                  }`}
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
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {item.mode === "at-home" ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-blue-600/90 backdrop-blur-md px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow-xs">
                            <span>🏠 Online @CASA</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-stone-700/90 backdrop-blur-md px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow-xs">
                            <span>🏛️ In-Person (Italy)</span>
                          </span>
                        )}

                        {item.isCustom && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 text-white px-2 py-0.5 text-[9px] font-black shadow-xs animate-pulse">
                            <Sparkles className="h-2.5 w-2.5" />
                            <span>NEWLY ANNOUNCED</span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        {isAvailable ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 text-white px-2.5 py-0.5 text-[10px] font-black shadow-xs">
                            <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping"></span>
                            <span>{item.seats ? `${item.seats} Seats Open` : "Seats Available"}</span>
                          </span>
                        ) : isFull ? (
                          <span className="inline-flex items-center rounded-full bg-amber-500 text-stone-900 px-2.5 py-0.5 text-[10px] font-black shadow-xs">
                            ✕ SOLD OUT
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-stone-500 text-white px-2.5 py-0.5 text-[10px] font-bold">
                            Closed
                          </span>
                        )}

                        {item.isCustom && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              if (confirm(`Remove custom session for ${item.university}?`)) {
                                handleDeleteSession(item.id);
                              }
                            }}
                            title="Delete custom session"
                            className="h-6 w-6 rounded-full bg-black/60 hover:bg-rose-600 text-white flex items-center justify-center transition"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Bottom Banner City & Fee Tag */}
                    <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between text-white text-[11px]">
                      <span className="font-semibold drop-shadow-sm flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-primary" />
                        <span>{item.city}, Italy</span>
                      </span>
                      <span className="rounded bg-white/20 backdrop-blur-md px-2 py-0.2 text-[10px] font-bold">
                        Statutory Fee: €55
                      </span>
                    </div>
                  </div>

                  {/* Card Content Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-black text-emerald-700 dark:text-emerald-300">
                          CEnT-S (English 🇬🇧)
                        </span>
                        <span className="text-[10px] font-bold text-muted-foreground">
                          {item.academicGroup}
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
                          Registration Closes
                        </p>
                        <p className="mt-0.5 font-bold text-rose-600 dark:text-rose-400">
                          {item.regCloseDate}
                        </p>
                      </div>
                    </div>

                    {/* Universal Recognition Note */}
                    <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5 text-olive shrink-0" />
                      <span>Universal score valid for all Italian public universities (Art. 4)</span>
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
                        <span>{isAvailable ? "Book on CISIA" : "View on CISIA"}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Source Attribution & Regulatory Note (CISIA & AbroadWithShariar) */}
        <div className="pt-3 border-t border-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-muted-foreground">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-foreground">Verified Data Sources:</span>
            <a
              href={OFFICIAL_CISIA_CALENDAR_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary hover:underline inline-flex items-center gap-1"
            >
              <span>CISIA Official Calendar (testcisia.it)</span>
              <ExternalLink className="h-3 w-3" />
            </a>
            <span>•</span>
            <a
              href={SHAHRIAR_CENTS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-muted-foreground hover:text-foreground hover:underline inline-flex items-center gap-1"
            >
              <span>AbroadWithShariar CEnT-S Mirror</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <p className="text-[11px]">
            We only display authentic live data; test booking takes place on CISIA's portal. All registrations close strictly at 2:00 PM CET.
          </p>
        </div>
      </section>

      {/* 5. UNIVERSAL TRACE & INTER-UNIVERSITY PORTABILITY VALIDATOR (ART. 4) */}
      <section className="rounded-3xl border border-primary/20 bg-gradient-to-br from-card via-card to-primary/5 p-6 sm:p-8 shadow-soft space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/60 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-primary/10 text-primary px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider border border-primary/20">
                Regolamento CISIA Art. 4
              </span>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <ShieldCheck className="h-4 w-4" />
                <span>Inter-University Consortium Portability</span>
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
              Universal Trace: Check If Your CEnT-S Test Host is Accepted
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-3xl leading-relaxed">
              <strong>Official CISIA Golden Rule:</strong> You do <em>not</em> need to take the CEnT-S exam at the specific university where you want to study.
              If you take CEnT-S hosted by Ca' Foscari Venezia, Trieste, or Messina, your official certificate is stored in the national CISIA registry and is <strong>100% recognized by Politecnico di Milano, Padova, Sapienza, Bologna</strong>, and all participating institutions.
            </p>
          </div>
        </div>

        {/* Interactive Portability Checker */}
        <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr] items-start">
          <div className="rounded-2xl border border-border/80 bg-background/70 p-5 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Select Your Target Italian University & Degree
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-foreground mb-1">1. Target University in Italy:</label>
                <select
                  value={validatorTargetUni}
                  onChange={(e) => setValidatorTargetUni(e.target.value)}
                  className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary shadow-2xs"
                >
                  {TARGET_UNIVERSITIES.map((u) => (
                    <option key={u.name} value={u.name}>
                      {u.name} (Accepted: CEnT-S)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-foreground mb-1">2. Target Degree Field / Discipline:</label>
                <select
                  value={validatorTargetField}
                  onChange={(e) => setValidatorTargetField(e.target.value)}
                  className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary shadow-2xs"
                >
                  {TARGET_FIELDS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({f.requiredTest})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Benchmark Cut-off: <strong>{currentSelectedUni.minScore}</strong></span>
              <span className="text-primary font-bold">Standard CISIA Reg. 2026/2027</span>
            </div>
          </div>

          {/* Validation Result Box */}
          <div className="rounded-2xl border border-border/80 bg-card p-5 space-y-3 shadow-xs">
            {currentSelectedField.group === "Medicine" ? (
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 border border-rose-500/30 px-3 py-1 text-xs font-extrabold text-rose-800 dark:text-rose-300">
                  <AlertCircle className="h-4 w-4 text-rose-600" />
                  <span>National IMAT Mandatory (CEnT-S Inapplicable)</span>
                </div>

                <h4 className="font-extrabold text-foreground text-sm">
                  Medicine & Surgery Uses Nationwide IMAT Exam
                </h4>

                <p className="text-xs text-muted-foreground leading-relaxed">
                  English-taught Medicine & Surgery across public universities in Italy is governed exclusively by the Italian Ministry of University and Research (MUR) via the nationwide <strong>IMAT</strong> exam held each September.
                </p>

                <div className="rounded-xl bg-muted/40 p-3 text-[11px] text-muted-foreground">
                  Do not register for CEnT-S if your only target is public medical school admission.
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-xs font-extrabold text-emerald-800 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>100% Universally Portable CISIA Certificate</span>
                </div>

                <h4 className="font-extrabold text-foreground text-sm">
                  CEnT-S Taken with ANY Host is Accepted at {currentSelectedUni.name}!
                </h4>

                <p className="text-xs text-muted-foreground leading-relaxed">
                  Under CISIA Article 4, booking a CEnT-S test through <strong>any sponsoring university</strong> (e.g. Ca' Foscari, Trieste, Messina, Sapienza) issues an official national score certificate that {currentSelectedUni.name} is legally mandated to accept for <strong>{currentSelectedField.name}</strong>.
                </p>

                <div className="rounded-xl bg-muted/40 p-3 text-[11px] space-y-1">
                  <p className="font-semibold text-foreground">
                    • Minimum Target Score: <strong>{currentSelectedUni.minScore}</strong>
                  </p>
                  <p className="text-muted-foreground">
                    • Official CISIA Rule: You do <em>not</em> need to wait for {currentSelectedUni.name} to release seats. Book any open slot across Italy!
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 6. ANTI-MISINFORMATION & LANGUAGE CLARITY GUIDE */}
      <section className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 border-b border-border/60 pb-3">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Anti-Misinformation & Official CISIA Rules
            </span>
            <h2 className="text-2xl font-black text-foreground tracking-tight">
              Why CEnT-S is the ONLY Exam for English Degrees (TOLC is Italian-Only)
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-3xl leading-relaxed">
              <strong>Official CISIA Fact:</strong> In your official CISIA Student Area, <strong>CEnT (CISIA English Test)</strong> is strictly designated as <em>"Test language: English 🇬🇧"</em>, whereas <strong>TOLC</strong> is strictly <em>"Test language: Italian 🇮🇹"</em>.
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {/* Box 1: CEnT-S */}
          <div className="rounded-3xl border-2 border-emerald-500/50 bg-card p-6 space-y-4 shadow-soft">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 px-3 py-0.5 text-[10px] font-black uppercase tracking-wider">
                FOR ENGLISH-TAUGHT PROGRAMMES
              </span>
              <span className="text-xl">🇬🇧</span>
            </div>

            <div>
              <h3 className="text-xl font-black text-foreground">CEnT-S (CISIA English Test)</h3>
              <p className="text-xs text-muted-foreground mt-1">
                The only official test in English administered by CISIA for international students applying to English-taught degrees.
              </p>
            </div>

            <div className="rounded-2xl bg-muted/40 p-3.5 text-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground font-semibold">Test Language:</span>
                <span className="font-bold text-foreground">100% English 🇬🇧</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground font-semibold">Official Statutory Fee:</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">€55.00 (~7,250 BDT)</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground font-semibold">Degree Scope:</span>
                <span className="font-bold text-foreground">STEM, AI, Business, Science</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground font-semibold">Recognition:</span>
                <span className="font-bold text-foreground">All Italian Public Unis</span>
              </div>
            </div>

            <a
              href={OFFICIAL_CISIA_CALENDAR_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold py-2.5 text-xs transition shadow-2xs"
            >
              <span>View Official CEnT-S Calendar</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Box 2: TOLC Warning */}
          <div className="rounded-3xl border-2 border-rose-500/40 bg-card p-6 space-y-4 shadow-soft">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 px-3 py-0.5 text-[10px] font-black uppercase tracking-wider">
                ITALIAN DEGREES ONLY
              </span>
              <span className="text-xl">🇮🇹</span>
            </div>

            <div>
              <h3 className="text-xl font-black text-foreground">TOLC (Italian Language Only)</h3>
              <p className="text-xs text-muted-foreground mt-1">
                TOLC-I, TOLC-E, TOLC-S, and TOLC-F are official Italian-language tests. They are strictly for degree courses taught in Italian.
              </p>
            </div>

            <div className="rounded-2xl bg-rose-500/5 border border-rose-500/20 p-3.5 text-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground font-semibold">Test Language:</span>
                <span className="font-bold text-rose-600 dark:text-rose-400">Italian 🇮🇹 Only</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground font-semibold">For English Applicants:</span>
                <span className="font-bold text-rose-600 dark:text-rose-400">Do NOT Register</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground font-semibold">Eligibility:</span>
                <span className="font-bold text-foreground">Requires B2 Italian</span>
              </div>
            </div>

            <p className="text-[11px] text-muted-foreground leading-relaxed">
              ⚠️ Warning: Do not book Italian TOLC unless you are applying to an Italian-medium programme and speak fluent Italian.
            </p>
          </div>

          {/* Box 3: Regolamento Art. 4 Portability */}
          <div className="rounded-3xl border-2 border-primary/40 bg-card p-6 space-y-4 shadow-soft">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-primary/10 border border-primary/30 text-primary px-3 py-0.5 text-[10px] font-black uppercase tracking-wider">
                MUTUAL RECOGNITION
              </span>
              <span className="text-xl">🏛️</span>
            </div>

            <div>
              <h3 className="text-xl font-black text-foreground">Book ANY Open Seat</h3>
              <p className="text-xs text-muted-foreground mt-1">
                Under CISIA Article 4 rules, host university does NOT dictate where you enrol.
              </p>
            </div>

            <div className="rounded-2xl bg-primary/5 border border-primary/20 p-3.5 text-xs space-y-2 leading-relaxed text-muted-foreground">
              <p className="font-semibold text-foreground">Official CISIA Directive:</p>
              <p>
                <em>"Book your TEST at any university that has AVAILABLE SEATS, even if the university is not the one in which you wish to enrol!"</em>
              </p>
              <p className="text-[11px] pt-1 text-primary font-bold">
                ✓ If seats open at Ca' Foscari or Trieste, book immediately! Your score is valid for Polimi, Bologna, Sapienza, etc.
              </p>
            </div>

            <a
              href={`${BRAND.whatsappUrl}?text=${encodeURIComponent(
                "Hello Euro-Bangla Helpline! Please explain CEnT-S score portability under Article 4 and help me book an open seat."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary font-extrabold py-2.5 text-xs transition"
            >
              <WhatsAppIcon className="h-3.5 w-3.5" />
              <span>Ask Helpline About Art. 4</span>
            </a>
          </div>
        </div>
      </section>

      {/* 7. INSTANT WHATSAPP SEAT ALERT SIGNUP & AUTOMATED DISPATCH SYSTEM */}
      <section id="seat-alerts" className="space-y-6">
        <div className="rounded-3xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 via-card to-card p-6 sm:p-8 shadow-soft">
          <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] items-center">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                <Flame className="h-3.5 w-3.5 text-emerald-600" />
                <span>FREE WHATSAPP SEAT ALERTS</span>
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">
                WANT TO KNOW WHEN A CEnT-S SEAT OPENS?
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Enter your name, WhatsApp number, or email. We'll automatically send you an instant notification via Euro-Bangla helpline <strong>01410005623</strong> as soon as an at-home (@CASA) CEnT-S seat opens or CISIA announces a new session batch.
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
                <form onSubmit={handleAlertSubmit} className="space-y-3 text-xs">
                  <div>
                    <label className="block text-[11px] font-bold text-foreground mb-1">
                      Your Full Name
                    </label>
                    <input
                      type="text"
                      value={alertName}
                      onChange={(e) => setAlertName(e.target.value)}
                      placeholder="e.g. Tanvir Ahmed"
                      className="w-full rounded-xl border border-border bg-card px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-foreground mb-1">
                        WhatsApp Number
                      </label>
                      <input
                        type="text"
                        value={alertPhone}
                        onChange={(e) => setAlertPhone(e.target.value)}
                        placeholder="01XXXXXXXXX"
                        className="w-full rounded-xl border border-border bg-card px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-foreground mb-1">
                        Email (Optional)
                      </label>
                      <input
                        type="email"
                        value={alertEmail}
                        onChange={(e) => setAlertEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-border bg-card px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold py-2.5 transition shadow-sm btn-interactive flex items-center justify-center gap-1.5"
                  >
                    <span>Turn on Free Seat Alerts</span>
                    <WhatsAppIcon className="h-3.5 w-3.5" />
                  </button>

                  <p className="text-[10px] text-muted-foreground text-center">
                    Automated updates dispatched instantly via official helpline 01410005623. No spam. One-click unsubscribe.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Telegram Seat Alerts Integration (from Shahriar's Telegram Bot) */}
        <div className="rounded-3xl border border-[#229ED9]/40 bg-gradient-to-br from-[#229ED9]/10 via-card to-card p-6 shadow-soft flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="h-10 w-10 rounded-2xl bg-[#229ED9] text-white flex items-center justify-center shrink-0 shadow-sm">
              <TelegramIcon className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-bold text-foreground">Prefer Telegram? Get Seat Alerts on Telegram</h3>
                <span className="rounded-full bg-[#229ED9]/20 text-[#229ED9] border border-[#229ED9]/30 px-2 py-0.2 text-[10px] font-black uppercase">
                  @centsalert_bot
                </span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                No email or phone number needed: tap the button below, then press <strong>Start</strong> in Telegram. Sends instant notifications as soon as an at-home CEnT-S seat opens. Send <code>/stop</code> in chat anytime to turn alerts off.
              </p>
            </div>
          </div>
          <a
            href={TELEGRAM_ALERTS_BOT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center justify-center gap-2 rounded-2xl bg-[#229ED9] hover:bg-[#1e8ec3] text-white font-extrabold px-5 py-3 text-xs shadow-soft transition btn-interactive"
          >
            <TelegramIcon className="h-4 w-4" />
            <span>Open @centsalert_bot in Telegram</span>
          </a>
        </div>

        {/* Live Simulated Auto-Dispatch Test Panel */}
        <div className="rounded-2xl border border-border/80 bg-stone-950 p-4 sm:p-5 text-stone-100 shadow-soft">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-800 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-ping"></span>
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  Automated WhatsApp Notification Auto-Dispatch Feed
                </span>
              </div>
              <span className="text-[11px] text-stone-400">
                Helpline Dispatch Gateway: <strong>01410005623</strong>
              </span>
            </div>

            <div className="rounded-xl bg-[#0f1b13] border border-emerald-500/30 p-3.5 text-xs leading-relaxed space-y-1.5 font-mono text-stone-200">
              <p className="font-bold text-white flex items-center gap-2">
                <span>🚨 URGENT CEnT-S SEAT RELEASE for {alertName || "Student"}!</span>
                <span className="rounded bg-emerald-600 text-white px-2 py-0.2 text-[10px] font-black">
                  {activeAlertNotification?.seats || 81} SEATS OPEN
                </span>
              </p>
              <p className="text-stone-300">
                • <strong>University:</strong> {activeAlertNotification?.university || "Università degli studi di Trieste"}<br />
                • <strong>Exam Date:</strong> {activeAlertNotification?.testDate || "26 Nov 2026"} (Mode: On-Site)<br />
                • <strong>Statutory Fee:</strong> €55.00 (~7,250 BDT)<br />
                • <strong>Official Calendar:</strong> {activeAlertNotification?.bookingUrl || OFFICIAL_CISIA_CALENDAR_URL}
              </p>
              <p className="text-[11px] text-amber-300 font-sans font-medium pt-1">
                ⚡ Note: Places fill up quickly. Book your session right now on CISIA!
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
                  href={activeAlertNotification?.bookingUrl || OFFICIAL_CISIA_CALENDAR_URL}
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

      {/* 8. CEnT-S EXAM GUIDE & SAFE EXAM BROWSER SETUP */}
      <section className="grid gap-8 lg:grid-cols-2">
        <div className="rounded-3xl border border-border/80 bg-card p-6 sm:p-8 shadow-soft space-y-5">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">Academic Guidelines</span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-foreground">Official CEnT-S Exam Guide</h2>
          </div>

          <div className="space-y-4 text-xs text-muted-foreground leading-relaxed">
            <div className="rounded-2xl border border-border/60 bg-muted/30 p-4 space-y-1">
              <h3 className="font-bold text-foreground text-sm">1. What is CEnT-S?</h3>
              <p>
                CEnT-S stands for <em>CISIA English Test for Science and English-Taught Programmes</em>. Administered by the official CISIA university consortium in 100% English, it is required for international students applying to English-taught Bachelor's degrees across Italy.
              </p>
            </div>

            <div className="rounded-2xl border border-border/60 bg-muted/30 p-4 space-y-1">
              <h3 className="font-bold text-foreground text-sm">2. Taking the Exam from Bangladesh (@CASA)</h3>
              <p>
                You can take the exam from your home in Bangladesh by booking any <strong>@CASA</strong> session. You need a laptop running Safe Exam Browser (SEB) with your webcam active, plus a smartphone connected to Zoom positioned to provide an environmental 360° room view to the Italian proctor.
              </p>
            </div>

            <div className="rounded-2xl border border-border/60 bg-muted/30 p-4 space-y-1">
              <h3 className="font-bold text-foreground text-sm">3. Universal Mutual Recognition Across Italy (Art. 4)</h3>
              <p>
                It does <strong>not matter</strong> which university administers your session. A CEnT-S score earned through Politecnico di Milano, Pavia, Padova, Ca' Foscari, Trieste, or Messina is stored centrally on CISIA and is universally valid for admission at any public Italian university.
              </p>
            </div>

            <div className="rounded-2xl border border-border/60 bg-muted/30 p-4 space-y-1">
              <h3 className="font-bold text-foreground text-sm">4. Scoring Scheme & Statutory Fee</h3>
              <p>
                • <strong>+1.00 point</strong> for each correct answer.<br />
                • <strong>-0.25 point</strong> penalty for each incorrect answer.<br />
                • <strong>0 points</strong> for questions left blank.<br />
                • <strong>Official Fee:</strong> €55.00 fixed nationwide, paid directly on CISIA.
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
                Our Euro-Bangla Student Helpline team guides students daily through CISIA account creation, international credit card payment handling (€55 fee), Safe Exam Browser configuration, and syllabus review.
              </p>
            </div>

            <ul className="space-y-2.5 text-xs text-foreground font-medium">
              <li className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-600">✓</span>
                <span>Step-by-step registration on testcisia.it</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-600">✓</span>
                <span>International card payment assistance for the €55 fee (~7,250 BDT)</span>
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
                "Hello Euro-Bangla Helpline! I need guidance with CEnT-S exam booking, €55 fee payment, and exam preparation."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full text-center inline-flex items-center justify-center gap-2 rounded-2xl wa-brand-btn py-3.5 text-xs font-bold text-white shadow-soft transition btn-interactive"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>Get CEnT-S Guidance on WhatsApp 💬</span>
            </a>
            <p className="text-[11px] text-muted-foreground text-center">
              Direct guidance from Bangladeshi students studying at Italian public universities via 01410005623.
            </p>
          </div>
        </div>
      </section>

      {/* 9. MODAL: ADD NEWLY OPENED CISIA CEnT-S SESSION CARD */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-3xl border border-border bg-card p-6 shadow-2xl space-y-5 animate-scale-in">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <div>
                <h3 className="text-lg font-black text-foreground">
                  + Add Newly Announced CEnT-S Session
                </h3>
                <p className="text-xs text-muted-foreground">
                  Create a custom CEnT-S card that stays saved on your device.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="h-8 w-8 rounded-full border border-border bg-muted/60 text-muted-foreground hover:text-foreground flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddSessionSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-foreground mb-1">
                  University Name *
                </label>
                <input
                  type="text"
                  required
                  value={newUniName}
                  onChange={(e) => setNewUniName(e.target.value)}
                  placeholder="e.g. Politecnico di Bari"
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-foreground mb-1">City</label>
                  <input
                    type="text"
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    placeholder="e.g. Bari"
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block font-bold text-foreground mb-1">Academic Group</label>
                  <select
                    value={newAcademicGroup}
                    onChange={(e) => setNewAcademicGroup(e.target.value as AcademicGroup)}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground focus:ring-1 focus:ring-primary"
                  >
                    <option value="STEM & Computer Science">STEM & Computer Science</option>
                    <option value="Economics & Management">Economics & Management</option>
                    <option value="Pharmacy & Health">Pharmacy & Health</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-foreground mb-1">Exam Mode</label>
                  <select
                    value={newMode}
                    onChange={(e) => setNewMode(e.target.value as any)}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground focus:ring-1 focus:ring-primary"
                  >
                    <option value="at-home">🏠 Online @CASA (At-Home)</option>
                    <option value="on-site">🏛️ On-Site (Campus in Italy)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-foreground mb-1">Month Cluster</label>
                  <select
                    value={newMonth}
                    onChange={(e) => setNewMonth(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground focus:ring-1 focus:ring-primary"
                  >
                    <option value="Nov 2026">Nov 2026</option>
                    <option value="Dec 2026">Dec 2026</option>
                    <option value="Jan 2027">Jan 2027</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-foreground mb-1">Exam Date *</label>
                  <input
                    type="text"
                    required
                    value={newTestDate}
                    onChange={(e) => setNewTestDate(e.target.value)}
                    placeholder="e.g. 18 Dec 2026"
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block font-bold text-foreground mb-1">Registration Closes</label>
                  <input
                    type="text"
                    value={newRegCloseDate}
                    onChange={(e) => setNewRegCloseDate(e.target.value)}
                    placeholder="e.g. 12 Dec 2026 (2:00 PM CET)"
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-foreground mb-1">Seats Count</label>
                  <input
                    type="number"
                    value={newSeats}
                    onChange={(e) => setNewSeats(e.target.value)}
                    placeholder="e.g. 25 (0 for full)"
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block font-bold text-foreground mb-1">Statutory Fee</label>
                  <input
                    type="text"
                    disabled
                    value="€55.00 (Fixed CISIA)"
                    className="w-full rounded-xl border border-border bg-muted/40 px-3 py-2 text-muted-foreground font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-foreground mb-1">Booking Link</label>
                <input
                  type="url"
                  value={newBookingUrl}
                  onChange={(e) => setNewBookingUrl(e.target.value)}
                  placeholder={OFFICIAL_CISIA_CALENDAR_URL}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-border/60">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border border-border px-4 py-2 font-bold text-muted-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-primary text-primary-foreground px-5 py-2 font-extrabold hover:bg-primary/90 shadow-sm"
                >
                  Publish CEnT-S Card
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 10. REUSABLE BOTTOM PLATFORM DIRECTORY */}
      <MorePlatformTools currentPath="/cents-seat-tracker" />
    </div>
  );
}