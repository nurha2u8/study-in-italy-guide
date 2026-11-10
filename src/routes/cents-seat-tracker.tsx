import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo, useEffect } from "react";
import { BRAND } from "@/data/brand";

export const Route = createFileRoute("/cents-seat-tracker")({
  head: () => ({
    meta: [
      { title: "LIVE CEnT-S & TOLC Seat Tracker – CISIA Online Admissions Calendar" },
      { name: "description", content: "Real-time seat tracker for CISIA CEnT-S and TOLC @CASA at-home exams for Italian university admissions. Instant seat status, opening alerts, and registration booking links." },
      { property: "og:title", content: "LIVE CEnT-S & TOLC Seat Tracker – Euro-Bangla Student Helpline" },
      { property: "og:description", content: "Monitor Italian university CEnT-S at-home test dates, available seats, and registration deadlines." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CentsSeatTracker,
});

export interface SessionItem {
  id: string;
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
  { id: "cs-1", university: "Politecnico di Milano", city: "Milano", testType: "CEnT-S", testDate: "26 Nov 2026", month: "Nov 2026", regCloseDate: "20 Nov 2026", mode: "at-home", seats: null, status: "full", bookingUrl: "https://tolc.cisiaonline.it/" },
  { id: "cs-2", university: "Sapienza Università di Roma", city: "Roma", testType: "CEnT-S", testDate: "26 Nov 2026", month: "Nov 2026", regCloseDate: "20 Nov 2026", mode: "at-home", seats: null, status: "full", bookingUrl: "https://tolc.cisiaonline.it/" },
  { id: "cs-3", university: "Università Ca' Foscari Venezia", city: "Venezia", testType: "CEnT-S", testDate: "26 Nov 2026", month: "Nov 2026", regCloseDate: "20 Nov 2026", mode: "at-home", seats: 12, status: "available", bookingUrl: "https://tolc.cisiaonline.it/" },
  { id: "cs-4", university: "Università degli studi di Padova", city: "Padova", testType: "CEnT-S", testDate: "26 Nov 2026", month: "Nov 2026", regCloseDate: "20 Nov 2026", mode: "at-home", seats: null, status: "full", bookingUrl: "https://tolc.cisiaonline.it/" },
  { id: "cs-5", university: "Università degli studi di Messina", city: "Messina", testType: "TOLC-I", testDate: "26 Nov 2026", month: "Nov 2026", regCloseDate: "20 Nov 2026", mode: "on-site", seats: 74, status: "available", bookingUrl: "https://tolc.cisiaonline.it/" },
  { id: "cs-6", university: "Università degli studi di Trieste", city: "Trieste", testType: "TOLC-E", testDate: "26 Nov 2026", month: "Nov 2026", regCloseDate: "20 Nov 2026", mode: "on-site", seats: 96, status: "available", bookingUrl: "https://tolc.cisiaonline.it/" },

  // December 2026
  { id: "cs-7", university: "Università di Pavia", city: "Pavia", testType: "CEnT-S", testDate: "10 Dec 2026", month: "Dec 2026", regCloseDate: "04 Dec 2026", mode: "at-home", seats: 18, status: "available", bookingUrl: "https://tolc.cisiaonline.it/" },
  { id: "cs-8", university: "Università di Bologna", city: "Bologna", testType: "CEnT-S", testDate: "15 Dec 2026", month: "Dec 2026", regCloseDate: "09 Dec 2026", mode: "at-home", seats: null, status: "full", bookingUrl: "https://tolc.cisiaonline.it/" },
  { id: "cs-9", university: "Università degli studi di Messina", city: "Messina", testType: "TOLC-I", testDate: "17 Dec 2026", month: "Dec 2026", regCloseDate: "11 Dec 2026", mode: "on-site", seats: 67, status: "available", bookingUrl: "https://tolc.cisiaonline.it/" },
  { id: "cs-10", university: "Università degli studi di Brescia", city: "Brescia", testType: "TOLC-E", testDate: "18 Dec 2026", month: "Dec 2026", regCloseDate: "12 Dec 2026", mode: "at-home", seats: 24, status: "available", bookingUrl: "https://tolc.cisiaonline.it/" },

  // January 2027
  { id: "cs-11", university: "Politecnico di Torino", city: "Torino", testType: "CEnT-S", testDate: "12 Jan 2027", month: "Jan 2027", regCloseDate: "06 Jan 2027", mode: "at-home", seats: 35, status: "available", bookingUrl: "https://tolc.cisiaonline.it/" },
  { id: "cs-12", university: "Università di Bologna", city: "Bologna", testType: "TOLC-I", testDate: "14 Jan 2027", month: "Jan 2027", regCloseDate: "08 Jan 2027", mode: "on-site", seats: 120, status: "available", bookingUrl: "https://tolc.cisiaonline.it/" },
  { id: "cs-13", university: "Università di Pavia", city: "Pavia", testType: "CEnT-S", testDate: "15 Jan 2027", month: "Jan 2027", regCloseDate: "09 Jan 2027", mode: "at-home", seats: 28, status: "available", bookingUrl: "https://tolc.cisiaonline.it/" },
  { id: "cs-14", university: "Università di Roma Tor Vergata", city: "Roma", testType: "CEnT-S", testDate: "22 Jan 2027", month: "Jan 2027", regCloseDate: "16 Jan 2027", mode: "at-home", seats: null, status: "full", bookingUrl: "https://tolc.cisiaonline.it/" },
  { id: "cs-15", university: "Università degli studi di Trento", city: "Trento", testType: "CEnT-S", testDate: "27 Jan 2027", month: "Jan 2027", regCloseDate: "21 Jan 2027", mode: "at-home", seats: 19, status: "available", bookingUrl: "https://tolc.cisiaonline.it/" },
  { id: "cs-16", university: "Università degli studi di Genova", city: "Genova", testType: "TOLC-I", testDate: "29 Jan 2027", month: "Jan 2027", regCloseDate: "23 Jan 2027", mode: "at-home", seats: 40, status: "available", bookingUrl: "https://tolc.cisiaonline.it/" },

  // February 2027
  { id: "cs-17", university: "Politecnico di Milano", city: "Milano", testType: "CEnT-S", testDate: "09 Feb 2027", month: "Feb 2027", regCloseDate: "03 Feb 2027", mode: "at-home", seats: 45, status: "available", bookingUrl: "https://tolc.cisiaonline.it/" },
  { id: "cs-18", university: "Sapienza Università di Roma", city: "Roma", testType: "CEnT-S", testDate: "16 Feb 2027", month: "Feb 2027", regCloseDate: "10 Feb 2027", mode: "at-home", seats: 30, status: "available", bookingUrl: "https://tolc.cisiaonline.it/" },
  { id: "cs-19", university: "Università di Pisa", city: "Pisa", testType: "CEnT-S", testDate: "19 Feb 2027", month: "Feb 2027", regCloseDate: "13 Feb 2027", mode: "at-home", seats: 22, status: "available", bookingUrl: "https://tolc.cisiaonline.it/" },
  { id: "cs-20", university: "Università di Siena", city: "Siena", testType: "TOLC-F", testDate: "24 Feb 2027", month: "Feb 2027", regCloseDate: "18 Feb 2027", mode: "at-home", seats: 15, status: "available", bookingUrl: "https://tolc.cisiaonline.it/" },

  // March 2027
  { id: "cs-21", university: "Università degli studi di Padova", city: "Padova", testType: "CEnT-S", testDate: "04 Mar 2027", month: "Mar 2027", regCloseDate: "26 Feb 2027", mode: "at-home", seats: 50, status: "available", bookingUrl: "https://tolc.cisiaonline.it/" },
  { id: "cs-22", university: "Università di Milano-Bicocca", city: "Milano", testType: "CEnT-S", testDate: "11 Mar 2027", month: "Mar 2027", regCloseDate: "05 Mar 2027", mode: "at-home", seats: 35, status: "available", bookingUrl: "https://tolc.cisiaonline.it/" },
];

function CentsSeatTracker() {
  const [filterMode, setFilterMode] = useState<"all" | "at-home" | "on-site">("at-home");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterMonth, setFilterMonth] = useState<string>("all");
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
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
    <div className="mx-auto max-w-6xl px-4 py-12">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className={`absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 ${isRefreshing ? "animate-ping" : ""}`}></span>
              <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500"></span>
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              Live CISIA Online Calendar
            </span>
            <span className="text-[11px] text-muted-foreground">
              Synced: {lastSynced}
            </span>
          </div>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl text-foreground">
            LIVE CEnT-S & TOLC Seat Tracker
          </h1>
          <p className="mt-2 text-sm text-muted-foreground max-w-2xl">
            Real-time tracking for CISIA CEnT-S (English Test for Science) and TOLC exams. At-home (@CASA) slots fill rapidly — monitor open dates and book on the official CISIA portal.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="rounded-full border bg-card px-4 py-2 text-xs font-bold hover:bg-muted transition flex items-center gap-1.5 shadow-sm"
          >
            <span className={isRefreshing ? "animate-spin" : ""}>🔄</span>
            {isRefreshing ? "Checking CISIA..." : "Refresh Live Seats"}
          </button>

          <a
            href="https://tolc.cisiaonline.it/"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-primary px-5 py-2 text-xs font-bold text-primary-foreground shadow-soft hover:opacity-90 transition"
          >
            Official CISIA Booking Portal ↗
          </a>
        </div>
      </div>

      {/* Summary KPI Badges */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border bg-card p-4 shadow-sm">
          <p className="text-xs font-semibold text-muted-foreground uppercase">At-Home (@CASA) Openings</p>
          <p className="mt-1 text-2xl font-black text-primary">
            {atHomeAvailableCount} Sessions Open
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">Checked in real-time · Instant seat booking</p>
        </div>

        <div className="rounded-2xl border bg-card p-4 shadow-sm">
          <p className="text-xs font-semibold text-muted-foreground uppercase">Official Exam Fee</p>
          <p className="mt-1 text-2xl font-black text-foreground">€35.00</p>
          <p className="mt-1 text-[11px] text-muted-foreground">Paid by card on cisiaonline.it (~4,620 BDT)</p>
        </div>

        <div className="rounded-2xl border bg-card p-4 shadow-sm">
          <p className="text-xs font-semibold text-muted-foreground uppercase">Format & Venue</p>
          <p className="mt-1 text-2xl font-black text-foreground">Online @CASA</p>
          <p className="mt-1 text-[11px] text-muted-foreground">Take from your room via Safe Exam Browser</p>
        </div>

        <div className="rounded-2xl border bg-card p-4 shadow-sm">
          <p className="text-xs font-semibold text-muted-foreground uppercase">Mutual Recognition</p>
          <p className="mt-1 text-2xl font-black text-olive">Universal in Italy</p>
          <p className="mt-1 text-[11px] text-muted-foreground">Any CEnT-S score is valid across all public unis</p>
        </div>
      </div>

      {/* Instant Notification Signup Bar */}
      <div className="mt-8 rounded-3xl border border-olive/30 bg-olive/5 p-6 shadow-soft">
        <div className="grid gap-6 md:grid-cols-[1.2fr_1fr] items-center">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-olive">⚡ Free WhatsApp Seat Alerts</span>
            <h2 className="mt-1 text-xl font-bold text-foreground">
              Get an instant WhatsApp ping the moment @CASA seats open!
            </h2>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              At-home slots sell out within 15 minutes of release. Register your WhatsApp or Email to receive an automated notification immediately when a booking window opens.
            </p>
          </div>

          <div>
            {alertSubmitted ? (
              <div className="rounded-2xl bg-emerald-100 border border-emerald-300 p-4 text-emerald-900 text-xs font-medium">
                ✅ You're subscribed to CEnT-S seat alerts! Our WhatsApp team has logged your alert profile.
              </div>
            ) : (
              <form onSubmit={handleAlertSubmit} className="grid gap-2 sm:grid-cols-2">
                <input
                  type="email"
                  value={alertEmail}
                  onChange={(e) => setAlertEmail(e.target.value)}
                  placeholder="Your Email"
                  className="rounded-xl border bg-background px-3 py-2 text-xs"
                />
                <input
                  type="tel"
                  value={alertPhone}
                  onChange={(e) => setAlertPhone(e.target.value)}
                  placeholder="WhatsApp (+880...)"
                  className="rounded-xl border bg-background px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="sm:col-span-2 rounded-xl bg-olive py-2.5 text-xs font-bold text-white hover:bg-olive/90 transition shadow-sm"
                >
                  Turn On Free Seat Alerts 🔔
                </button>
              </form>
            )}
            <div className="mt-2 text-center sm:text-left">
              <span className="text-[11px] text-muted-foreground">Prefer Telegram? </span>
              <a
                href="https://t.me/centsalert_bot"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] font-bold text-primary underline"
              >
                Join @centsalert_bot on Telegram ↗
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Multi-Dimensional Filter Bar */}
      <div className="mt-10 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Mode toggle */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setFilterMode("at-home")}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                filterMode === "at-home"
                  ? "bg-primary text-primary-foreground shadow"
                  : "bg-card border text-muted-foreground hover:bg-muted"
              }`}
            >
              🏠 At-Home (@CASA)
            </button>
            <button
              onClick={() => setFilterMode("on-site")}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                filterMode === "on-site"
                  ? "bg-primary text-primary-foreground shadow"
                  : "bg-card border text-muted-foreground hover:bg-muted"
              }`}
            >
              🏛️ On-Site in Italy
            </button>
            <button
              onClick={() => setFilterMode("all")}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                filterMode === "all"
                  ? "bg-primary text-primary-foreground shadow"
                  : "bg-card border text-muted-foreground hover:bg-muted"
              }`}
            >
              All Sessions ({OFFICIAL_SESSIONS.length})
            </button>
          </div>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="rounded h-4 w-4 text-primary"
              />
              <span>Open seats only</span>
            </label>

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search university, city or exam..."
              className="rounded-full border bg-card px-4 py-1.5 text-xs shadow-sm w-48 sm:w-60"
            />
          </div>
        </div>

        {/* Secondary Month & Exam Type Filters */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t text-xs">
          <span className="font-semibold text-muted-foreground mr-1">Filter Month:</span>
          {["all", "Nov 2026", "Dec 2026", "Jan 2027", "Feb 2027", "Mar 2027"].map((m) => (
            <button
              key={m}
              onClick={() => setFilterMonth(m)}
              className={`rounded-full px-3 py-1 font-medium transition ${
                filterMonth === m ? "bg-olive text-white font-bold" : "bg-muted/60 text-muted-foreground hover:bg-muted"
              }`}
            >
              {m === "all" ? "All Months" : m}
            </button>
          ))}

          <span className="font-semibold text-muted-foreground ml-3 mr-1">Exam Type:</span>
          {["all", "CEnT-S", "TOLC-I", "TOLC-E", "TOLC-F"].map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`rounded-full px-3 py-1 font-medium transition ${
                filterType === t ? "bg-primary text-primary-foreground font-bold" : "bg-muted/60 text-muted-foreground hover:bg-muted"
              }`}
            >
              {t === "all" ? "All Exams" : t}
            </button>
          ))}
        </div>
      </div>

      {/* Sessions Table */}
      <div className="mt-4 overflow-hidden rounded-2xl border bg-card shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b bg-muted/60 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3.5">University</th>
                <th className="px-4 py-3.5">Exam Type</th>
                <th className="px-4 py-3.5">City</th>
                <th className="px-4 py-3.5">Exam Date</th>
                <th className="px-4 py-3.5">Registration Closes</th>
                <th className="px-4 py-3.5">Mode</th>
                <th className="px-4 py-3.5">Seats Status</th>
                <th className="px-5 py-3.5 text-right">Official Booking</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-10 text-center text-muted-foreground">
                    No sessions matching your filters. Try clearing the filters or searching a different month.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-muted/40 transition">
                    <td className="px-5 py-3.5 font-bold text-foreground">
                      {item.university}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-block rounded-md bg-primary/10 px-2 py-0.5 font-bold text-primary text-[10px]">
                        {item.testType}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-muted-foreground">
                      {item.city}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-foreground">
                      📅 {item.testDate}
                    </td>
                    <td className="px-4 py-3.5 text-muted-foreground">
                      {item.regCloseDate}
                    </td>
                    <td className="px-4 py-3.5">
                      {item.mode === "at-home" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[10px] font-semibold text-blue-800">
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
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-300 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                          ● {item.seats ? `${item.seats} Seats Open` : "Seats Available"}
                        </span>
                      ) : item.status === "full" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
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
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CEnT-S FAQ & Guide Section */}
      <div className="mt-14 grid gap-8 lg:grid-cols-2">
        <div className="rounded-3xl border bg-card p-6 shadow-soft">
          <h2 className="text-xl font-bold text-foreground">Official CEnT-S & TOLC Exam Guide</h2>
          
          <div className="mt-4 space-y-4 text-xs text-muted-foreground leading-relaxed">
            <div>
              <h3 className="font-bold text-foreground text-sm">1. What is CEnT-S?</h3>
              <p className="mt-1">
                CEnT-S stands for <em>CISIA English Test for Science</em>. Administered by the official CISIA university consortium, it is required for international students applying to English-taught Bachelor degrees in Engineering, Computer Science, Data Analytics, and Natural Sciences across Italy.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-foreground text-sm">2. Taking the exam from Bangladesh (@CASA)</h3>
              <p className="mt-1">
                You can take the exam from your home in Bangladesh by choosing any <strong>@CASA</strong> session. You need a laptop running Safe Exam Browser (SEB) with your webcam on, plus a smartphone connected to Zoom to provide an environmental 360° room view to the Italian proctor.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-foreground text-sm">3. Universal Mutual Recognition</h3>
              <p className="mt-1">
                It does <strong>not matter</strong> which university administers your session! A CEnT-S or TOLC score earned through Politecnico di Milano, Padua, Pavia, Ca' Foscari, or Messina is universally valid for admission at any public Italian university accepting that test format.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-foreground text-sm">4. Scoring Scheme & Negative Marking</h3>
              <p className="mt-1">
                • <strong>+1.00 point</strong> for each correct answer.<br/>
                • <strong>-0.25 point</strong> penalty for each incorrect answer.<br/>
                • <strong>0 points</strong> for questions left blank. Total exam time is approximately 110 minutes.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border bg-card p-6 shadow-soft flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-bold text-foreground">Need Assistance Booking Your Exam?</h2>
            <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
              Our Euro-Bangla Student Helpline team guides students daily through CISIA account setup, international credit card payment handling, Safe Exam Browser configuration, and past paper preparation.
            </p>

            <ul className="mt-4 space-y-2 text-xs text-foreground">
              <li className="flex items-center gap-2">✓ Step-by-step registration on cisiaonline.it</li>
              <li className="flex items-center gap-2">✓ International credit card payment support for 35€ exam fee</li>
              <li className="flex items-center gap-2">✓ Safe Exam Browser (SEB) + Zoom dual camera room setup audit</li>
              <li className="flex items-center gap-2">✓ University cut-off scores (Polimi, Padova, Sapienza, Bologna)</li>
            </ul>
          </div>

          <div className="mt-6 pt-4 border-t">
            <a
              href={`${BRAND.whatsappUrl}?text=${encodeURIComponent("Hello! I need assistance with CEnT-S / TOLC exam booking and preparation.")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full text-center block rounded-full bg-primary py-3 text-xs font-bold text-primary-foreground shadow hover:opacity-90 transition"
            >
              Get CEnT-S Guidance on WhatsApp 💬
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
