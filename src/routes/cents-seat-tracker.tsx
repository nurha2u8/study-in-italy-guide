import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo, useEffect, useRef } from "react";
import { BRAND } from "@/data/brand";
import { getUniversityImage, UNIVERSITY_IMAGES } from "@/data/university-images";
import { MorePlatformTools } from "@/components/MorePlatformTools";
import {
  OFFICIAL_SESSIONS,
  OFFICIAL_CISIA_CALENDAR_URL,
  SEAT_ALERTS_API_URL,
  fetchLiveCentsData,
  refreshLiveCentsData,
  filterOpenSessions,
  type SessionItem,
} from "@/lib/cents";
import { normalizeSeatAlertPhone, PHONE_FORMAT_HELP_TEXT } from "@/lib/seat-alerts-phone";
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
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  WhatsAppIcon,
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
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [lastSynced, setLastSynced] = useState<string>("Just now");
  const [liveSource, setLiveSource] = useState<string>("cisia");
  const [liveFetchedAt, setLiveFetchedAt] = useState<string | null>(null);
  const [autoNotice, setAutoNotice] = useState<string | null>(null);

  // Live @CASA sessions from CISIA calendar
  const [officialSessions, setOfficialSessions] = useState<SessionItem[]>(OFFICIAL_SESSIONS);
  const seenIdsRef = useRef<Set<string>>(new Set());

  // Universal Portability Validator interactive states
  const [validatorTargetUni, setValidatorTargetUni] = useState(TARGET_UNIVERSITIES[0]!.name);
  const [validatorTargetField, setValidatorTargetField] = useState(TARGET_FIELDS[0]!.id);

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
  const [alertFeedback, setAlertFeedback] = useState<{
    whatsappSent?: boolean | undefined;
    waLink?: string | undefined;
    message?: string | undefined;
  } | null>(() => {
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem("eb_cents_subscriber");
        if (raw) {
          const parsed = JSON.parse(raw);
          return {
            whatsappSent: parsed.whatsappSent ?? true,
            waLink: parsed.waLink,
            message: parsed.message,
          };
        }
      } catch {}
    }
    return null;
  });
  const [isSubmittingAlert, setIsSubmittingAlert] = useState(false);
  const [alertError, setAlertError] = useState<string | null>(null);
  const [isAlertSending, setIsAlertSending] = useState(false);
  const [lastDispatchedTime, setLastDispatchedTime] = useState<string | null>(null);

  // Automatically filter the session list so any session that is Full Booked / Sold Out (available_seats <= 0),
  // Closed, or Canceled is AUTOMATICALLY HIDDEN from the UI.
  const availableSessions = useMemo(() => {
    return filterOpenSessions(officialSessions);
  }, [officialSessions]);

  // Alert preview follows the first live at-home session with open seats
  const activeAlertNotification = availableSessions[0]
    ? {
        university: availableSessions[0].university,
        seats: availableSessions[0].seats ?? 0,
        testDate: availableSessions[0].testDate,
        bookingUrl: availableSessions[0].bookingUrl,
      }
    : null;

  // AUTO-DISCOVERY: read the official board, diff session IDs, publish new ones.
  useEffect(() => {
    let isMounted = true;

    try {
      const saved = localStorage.getItem("eb_cents_seen_sessions");
      if (saved) seenIdsRef.current = new Set(JSON.parse(saved) as string[]);
    } catch {}

    const syncLiveSessions = async () => {
      try {
        const result = await fetchLiveCentsData();
        const sessions = result.sessions;
        if (!isMounted || sessions.length === 0) return;

        const previous = seenIdsRef.current;
        const fresh = previous.size === 0 ? [] : sessions.filter((s) => !previous.has(s.id));
        seenIdsRef.current = new Set(sessions.map((s) => s.id));
        try {
          localStorage.setItem("eb_cents_seen_sessions", JSON.stringify([...seenIdsRef.current]));
        } catch {}

        setOfficialSessions(sessions);
        setLiveSource(result.source);
        setLiveFetchedAt(result.fetchedAt);
        setLastSynced(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));

        if (fresh.length > 0) {
          const openFresh = fresh.filter((s) => s.status === "available");
          if (openFresh.length > 0) {
            setAutoNotice(
              `🆕 Auto-detected ${openFresh.length} newly open @CASA session${openFresh.length > 1 ? "s" : ""}: ${openFresh
                .slice(0, 2)
                .map((s) => s.university)
                .join(", ")}${openFresh.length > 2 ? "…" : ""}`
            );
            setTimeout(() => setAutoNotice(null), 20000);
          }
        }
      } catch {
        // Keep the last good snapshot on screen; the next tick retries.
      }
    };

    syncLiveSessions();

    const interval = setInterval(() => {
      if (typeof document !== "undefined" && !document.hidden) syncLiveSessions();
    }, 60000);

    const onVisibilityChange = () => {
      if (typeof document !== "undefined" && !document.hidden) syncLiveSessions();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      isMounted = false;
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  async function handleRefresh() {
    setIsRefreshing(true);
    try {
      const result = await refreshLiveCentsData();
      if (result.sessions.length > 0) {
        const previous = seenIdsRef.current;
        const fresh = previous.size === 0 ? [] : result.sessions.filter((s) => !previous.has(s.id));
        seenIdsRef.current = new Set(result.sessions.map((s) => s.id));
        try {
          localStorage.setItem("eb_cents_seen_sessions", JSON.stringify([...seenIdsRef.current]));
        } catch {}
        setOfficialSessions(result.sessions);
        setLiveSource(result.source);
        setLiveFetchedAt(result.fetchedAt);
        const openFresh = fresh.filter((s) => s.status === "available");
        if (openFresh.length > 0) {
          setAutoNotice(`🆕 Auto-detected ${openFresh.length} newly available @CASA session(s)`);
          setTimeout(() => setAutoNotice(null), 20000);
        }
      }
      setLastSynced(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    } catch {
      // Refresh failure leaves the existing snapshot untouched.
    } finally {
      setIsRefreshing(false);
    }
  }

  // Handle Form Submission: Normalize phone, register on D1 via API, and activate WhatsApp confirmation flow
  async function handleAlertSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAlertError(null);

    const normalized = normalizeSeatAlertPhone(alertPhone);
    if (!normalized.ok) {
      setAlertError(normalized.error);
      return;
    }

    const studentName = alertName.trim() || "Student";
    const phone = normalized.phone;
    const email = alertEmail.trim();
    setAlertPhone(phone);

    setIsSubmittingAlert(true);
    try {
      const res = await fetch("/api/seat-alerts/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: studentName,
          name: studentName,
          phone,
          email,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        phone?: string;
        message?: string;
        whatsapp_sent?: boolean;
        wa_sent?: boolean;
        wa_link?: string;
      };

      if (!res.ok || !data.ok) {
        const fallbackErr =
          res.status >= 500
            ? `Helpline server error (${res.status}). Please try again in a moment.`
            : "Failed to register for alerts. Please verify your details and try again.";
        throw new Error(data.error || fallbackErr);
      }

      const savedPhone = data.phone || phone;
      setAlertPhone(savedPhone);
      const whatsappSent = data.whatsapp_sent ?? data.wa_sent ?? true;
      const waLink = data.wa_link || (whatsappSent ? undefined : "https://wa.me/8801410005623?text=START");
      const message = data.message;
      const feedback = { whatsappSent, waLink, message };

      setAlertFeedback(feedback);

      try {
        localStorage.setItem(
          "eb_cents_subscriber",
          JSON.stringify({
            name: studentName,
            phone: savedPhone,
            email,
            registeredAt: new Date().toISOString(),
            status: "ACTIVE_ALERTS_ARMED",
            whatsappSent,
            waLink,
            message,
          })
        );
      } catch {}

      setAlertSubmitted(true);
    } catch (err: any) {
      const errorMsg =
        err?.message === "Failed to fetch"
          ? "Unable to reach the helpline server. Please check your connection and try again."
          : (err?.message || "Failed to connect to helpline server. Please try again.");
      setAlertError(errorMsg);
    } finally {
      setIsSubmittingAlert(false);
    }
  }

  async function handleUnsubscribe() {
    try {
      const normalized = normalizeSeatAlertPhone(alertPhone);
      const phoneToStop = normalized.ok ? normalized.phone : alertPhone.trim();
      if (phoneToStop) {
        fetch("/api/seat-alerts/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone: phoneToStop, action: "unsubscribe" }),
        }).catch(() => {});
      }
      localStorage.removeItem("eb_cents_subscriber");
    } catch {}
    setAlertFeedback(null);
    setAlertSubmitted(false);
  }

  function handleSendWhatsAppAlert() {
    const alertData = activeAlertNotification;
    if (!alertData) {
      setAutoNotice("No at-home seats are open right now — alerts resume automatically when CISIA publishes one.");
      setTimeout(() => setAutoNotice(null), 8000);
      return;
    }

    setIsAlertSending(true);
    const subscriberName = alertName.trim() || "Student";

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

  // Dynamic validator university list
  const validatorUniversities = useMemo(() => {
    const map = new Map<string, { name: string; slug: string; acceptedTests: string[]; minScore: string }>();
    TARGET_UNIVERSITIES.forEach((u) => map.set(u.name, u));
    return Array.from(map.values());
  }, []);

  const currentSelectedField = useMemo(() => {
    return TARGET_FIELDS.find((f) => f.id === validatorTargetField) ?? TARGET_FIELDS[0]!;
  }, [validatorTargetField]);

  const currentSelectedUni = useMemo(() => {
    return validatorUniversities.find((u) => u.name === validatorTargetUni) ?? validatorUniversities[0]!;
  }, [validatorTargetUni, validatorUniversities]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-10 space-y-8 sm:space-y-10">
      {/* Auto-discovery toast: newly opened CISIA @CASA sessions appear without admin action */}
      {autoNotice && (
        <div className="fixed top-6 right-6 z-50 max-w-sm rounded-2xl bg-emerald-600 text-white px-5 py-3 shadow-2xl flex items-start gap-3 animate-bounce">
          <Sparkles className="h-5 w-5 shrink-0" />
          <span className="text-xs font-bold leading-relaxed">{autoNotice}</span>
        </div>
      )}

      {/* COMPACT TOP HEADER */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border/60 pb-5">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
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
            <span
              className="text-xs text-muted-foreground font-medium"
              title={liveFetchedAt ? `Source fetched at ${new Date(liveFetchedAt).toLocaleString("en-GB")}` : undefined}
            >
              Last checked: <strong>{lastSynced}</strong>
              {liveSource !== "cisia" && (
                <span> · via {liveSource === "shariar" ? "mirror API" : "last-good snapshot"}</span>
              )}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            LIVE CEnT-S Seat Tracker
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Official statutory fee: <strong>€55.00</strong> (~7,250 BDT) · All registrations close at <strong>2:00 PM (CET)</strong> · 100% Recognized across all Italian public universities
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 rounded-2xl border border-border bg-card px-4 py-2.5 text-xs font-bold text-foreground hover:bg-muted transition shadow-sm btn-interactive"
          >
            <RotateCcw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin text-primary" : ""}`} />
            <span>{isRefreshing ? "Syncing..." : "Refresh Live Seats"}</span>
          </button>
          <a
            href={OFFICIAL_CISIA_CALENDAR_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-2xl border border-border/80 bg-card/60 px-4 py-2.5 text-xs font-bold text-foreground hover:bg-card transition btn-interactive"
          >
            <span>Official CISIA Calendar</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* =========================================================================
          1ST (VERY TOP — ABOVE THE FOLD): FREE WHATSAPP SEAT ALERTS REGISTRATION CARD
          ========================================================================= */}
      <section id="seat-alerts" className="rounded-3xl border-2 border-emerald-500/40 bg-gradient-to-br from-emerald-500/15 via-card to-card p-6 sm:p-8 shadow-soft">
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
              Enter your name and WhatsApp number. We'll automatically send you an instant alert via official Euro-Bangla helpline <strong>+880 1410-005623</strong> (01410005623) as soon as an at-home (@CASA) CEnT-S seat opens or CISIA announces newly available dates.
            </p>
          </div>

          <div>
            {alertSubmitted ? (
              alertFeedback?.whatsappSent === false ? (
                <div className="rounded-2xl bg-emerald-500/15 border border-emerald-500/30 p-5 text-emerald-950 dark:text-emerald-100 text-xs space-y-3 shadow-2xs">
                  <div className="flex items-start gap-2.5">
                    <span className="text-xl">✅</span>
                    <div className="space-y-1.5 flex-1">
                      <p className="font-extrabold text-sm text-emerald-800 dark:text-emerald-300">
                        Registration saved! One-tap WhatsApp activation required:
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Registered Member: <strong>{alertName || "Student"}</strong> • WhatsApp:{" "}
                        <strong>{alertPhone || "01410005623"}</strong>
                      </p>
                      <p className="text-[11px] text-foreground leading-relaxed">
                        Meta requires first-time numbers to send a message to our business helpline first. Tap below to send <strong>START</strong> to <strong>+880 1410-005623</strong> so instant alerts reach you:
                      </p>
                      <div className="pt-1.5">
                        <a
                          href={alertFeedback.waLink || "https://wa.me/8801410005623?text=START"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold px-4 py-2 text-xs shadow-sm transition btn-interactive"
                        >
                          <WhatsAppIcon className="h-4 w-4" />
                          <span>Open WhatsApp & Send START</span>
                        </a>
                      </div>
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
                <div className="rounded-2xl bg-emerald-500/15 border border-emerald-500/30 p-5 text-emerald-950 dark:text-emerald-100 text-xs space-y-3 shadow-2xs">
                  <div className="flex items-start gap-2.5">
                    <span className="text-lg">🔔</span>
                    <div>
                      <p className="font-extrabold text-sm text-emerald-800 dark:text-emerald-300">
                        Alerts are on! Instant confirmation sent to WhatsApp.
                      </p>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        Registered Member: <strong>{alertName || "Student"}</strong> • WhatsApp:{" "}
                        <strong>{alertPhone || "01410005623"}</strong>
                      </p>
                      <p className="mt-0.5 text-[10px] text-emerald-700 dark:text-emerald-400">
                        ✓ Connected to official helpline (+880 1410-005623). Send <code>/stop</code> on WhatsApp anytime to cancel.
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
              )
            ) : (
              <form onSubmit={handleAlertSubmit} className="space-y-3 text-xs">
                {alertError && (
                  <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-2.5 text-xs text-red-600 dark:text-red-400 font-semibold">
                    {alertError}
                  </div>
                )}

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
                      placeholder={PHONE_FORMAT_HELP_TEXT}
                      required
                      className="w-full rounded-xl border border-border bg-card px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      {PHONE_FORMAT_HELP_TEXT}
                    </p>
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
                  disabled={isSubmittingAlert}
                  className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-extrabold py-2.5 transition shadow-sm btn-interactive flex items-center justify-center gap-1.5"
                >
                  <span>{isSubmittingAlert ? "Registering on Helpline..." : "Turn on Free Seat Alerts"}</span>
                  <WhatsAppIcon className="h-3.5 w-3.5" />
                </button>

                <p className="text-[10px] text-muted-foreground text-center">
                  Automated updates dispatched instantly via official helpline 01410005623. No spam. One-click unsubscribe.
                </p>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* =========================================================================
          2ND (RIGHT BELOW REGISTRATION): CEnT-S LIVE SEAT UPDATES (BOOKABLE RIGHT NOW — @CASA AT-HOME)
          ========================================================================= */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-lg sm:text-xl font-bold text-foreground uppercase tracking-tight">
              BOOKABLE RIGHT NOW — @CASA AT-HOME
            </h2>
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping"></span>
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
            </span>
          </div>
          <span className="text-xs text-muted-foreground font-medium hidden sm:inline-block">
            Auto-synced from official CISIA calendar
          </span>
        </div>

        {availableSessions.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-amber-500/40 bg-gradient-to-r from-amber-500/10 via-card to-card p-6 sm:p-8 shadow-soft flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2">
                <span className="text-2xl">⏳</span>
                <strong className="text-foreground text-base sm:text-lg font-bold">
                  No at-home seats are open right now
                </strong>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Every at-home (@CASA) date currently published by CISIA is closed or sold out. This page updates in real-time as soon as a seat opens. Turn on WhatsApp alerts above to get notified immediately.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href="#seat-alerts"
                className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold px-5 py-3 text-xs shadow-soft transition btn-interactive"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>Turn on WhatsApp Alerts Above</span>
              </a>
            </div>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {availableSessions.map((item) => {
              const img = getUniversityImage(item.slug);
              return (
                <div
                  key={`session-${item.id}`}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border-2 border-emerald-500/60 bg-card p-5 shadow-soft ring-2 ring-emerald-500/20 card-hover-lift transition-all space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-600 text-white px-2.5 py-0.5 text-[10px] font-extrabold">
                        🏠 Online @CASA
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 text-white px-2.5 py-0.5 text-[10px] font-black">
                        <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping"></span>
                        <span>{item.seats ? `${item.seats} Seats Open` : "Seats Available"}</span>
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                        {item.university}
                      </h3>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                        <MapPin className="h-3 w-3 text-primary shrink-0" />
                        <span>{item.city}, Italy</span>
                      </p>
                    </div>

                    <div className="rounded-2xl bg-muted/40 p-3.5 text-xs space-y-1.5">
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Exam Date:</span>
                        <span className="font-bold text-foreground">{item.testDate}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Registration Closes:</span>
                        <span className="font-semibold text-rose-600 dark:text-rose-400">{item.regCloseDate}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Statutory Fee:</span>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">€55.00 (~7,250 BDT)</span>
                      </div>
                    </div>
                  </div>

                  <a
                    href={item.bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 text-xs shadow-xs transition"
                  >
                    <span>Book Immediately on CISIA</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* =========================================================================
          3RD (AT THE BOTTOM): KPI SUMMARY CARDS, UNIVERSITY INFO, AND GUIDE SECTIONS
          ========================================================================= */}

      {/* 3A. SUMMARY KPI ANALYTICS CARDS */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="group rounded-3xl border border-border/80 bg-card p-5 shadow-soft card-hover-lift transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">At-Home (@CASA) Status</span>
            <span
              className={`flex h-2.5 w-2.5 rounded-full ${
                availableSessions.length > 0 ? "bg-emerald-500 animate-radar" : "bg-amber-500"
              }`}
            ></span>
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-black text-foreground">
            {availableSessions.length > 0 ? `${availableSessions.length} Open` : "Sold Out (0 Open)"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {availableSessions.length > 0
              ? "Take CEnT-S remotely from home — book on CISIA now."
              : "Every at-home session published by CISIA is full or closed. Turn on alerts above."}
          </p>
        </div>

        <div className="group rounded-3xl border border-border/80 bg-card p-5 shadow-soft card-hover-lift transition-all">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Official Statutory Fee</span>
          <p className="mt-2 text-3xl font-black text-foreground">
            €55.00
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Official statutory booking fee paid directly on testcisia.it (~7,250 BDT).
          </p>
        </div>

        <div className="group rounded-3xl border border-border/80 bg-card p-5 shadow-soft card-hover-lift transition-all">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Mutual Recognition</span>
          <p className="mt-2 text-3xl font-black text-olive">
            100% Universal
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Score recognized by all 60+ public Italian universities under Regolamento Art. 4.
          </p>
        </div>

        <div className="group rounded-3xl border border-border/80 bg-card p-5 shadow-soft card-hover-lift transition-all">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Direct CISIA Sync</span>
          <p className="mt-2 text-3xl font-black text-emerald-600 dark:text-emerald-400">
            100% Live
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Real-time parser monitoring testcisia.it calendar with automated WhatsApp notifications.
          </p>
        </div>
      </section>

      {/* 3B. UNIVERSAL PORTABILITY VALIDATOR */}
      <section className="rounded-3xl border border-primary/20 bg-gradient-to-br from-card via-card to-primary/5 p-6 sm:p-8 shadow-soft space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xl">🏛️</span>
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Regolamento CISIA Art. 4 Mutual Recognition
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
            Universal Portability Validator (60+ Public Universities)
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-3xl leading-relaxed">
            Select your desired Italian university and academic program below to verify how a CEnT-S score taken through <strong>ANY</strong> sponsoring university (e.g. Ca' Foscari, Trieste, Messina, Sapienza) transfers seamlessly to your target university under CISIA mutual recognition bylaws.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 items-start">
          {/* Controls */}
          <div className="space-y-4 rounded-2xl bg-muted/30 border border-border/80 p-5">
            <div className="space-y-1.5">
              <label htmlFor="validator-uni" className="text-xs font-bold text-foreground">
                Target Italian Public University:
              </label>
              <select
                id="validator-uni"
                value={validatorTargetUni}
                onChange={(e) => setValidatorTargetUni(e.target.value)}
                className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary shadow-2xs"
              >
                {validatorUniversities.map((u) => (
                  <option key={u.name} value={u.name}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="validator-field" className="text-xs font-bold text-foreground">
                Target Degree Programme / Academic Field:
              </label>
              <select
                id="validator-field"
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

      {/* 3C. ANTI-MISINFORMATION & LANGUAGE CLARITY GUIDE */}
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

      {/* 3D. CEnT-S EXAM GUIDE & SAFE EXAM BROWSER SETUP */}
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

      {/* 3E. REUSABLE BOTTOM PLATFORM DIRECTORY */}
      <MorePlatformTools currentPath="/cents-seat-tracker" />
    </div>
  );
}
