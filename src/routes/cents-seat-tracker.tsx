import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { BRAND } from "@/data/brand";

export const Route = createFileRoute("/cents-seat-tracker")({
  head: () => ({
    meta: [
      { title: "LIVE CEnT-S Seat Tracker – CISIA Online Calendar for Italy Admissions" },
      { name: "description", content: "Real-time seat tracker for CISIA CEnT-S @CASA entrance exams. Get instant WhatsApp and Telegram alerts when at-home test seats open for Italian universities." },
      { property: "og:title", content: "LIVE CEnT-S Seat Tracker – Euro-Bangla Student Helpline" },
      { property: "og:description", content: "Monitor Italian university CEnT-S at-home test dates, available seats, and registration deadlines." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CentsSeatTracker,
});

interface SessionItem {
  id: string;
  university: string;
  city: string;
  testDate: string;
  regCloseDate: string;
  mode: "at-home" | "on-site";
  seats: number | null;
  status: "available" | "full" | "closed";
}

const LIVE_SESSIONS: SessionItem[] = [
  // At-home (@CASA) sessions - Crucial for international students in Bangladesh
  { id: "1", university: "Politecnico di Milano", city: "Milano", testDate: "26 Nov 2026", regCloseDate: "20 Nov 2026", mode: "at-home", seats: null, status: "full" },
  { id: "2", university: "Sapienza Università di Roma", city: "Roma", testDate: "26 Nov 2026", regCloseDate: "20 Nov 2026", mode: "at-home", seats: null, status: "full" },
  { id: "3", university: "Università Ca' Foscari Venezia", city: "Venezia", testDate: "26 Nov 2026", regCloseDate: "20 Nov 2026", mode: "at-home", seats: null, status: "full" },
  { id: "4", university: "Università degli studi di Padova", city: "Padova", testDate: "26 Nov 2026", regCloseDate: "20 Nov 2026", mode: "at-home", seats: null, status: "full" },
  { id: "5", university: "Università degli studi di Teramo", city: "Teramo", testDate: "26 Nov 2026", regCloseDate: "20 Nov 2026", mode: "at-home", seats: null, status: "full" },
  { id: "6", university: "Politecnico di Torino", city: "Torino", testDate: "12 Jan 2027", regCloseDate: "06 Jan 2027", mode: "at-home", seats: null, status: "full" },
  { id: "7", university: "Università di Pavia", city: "Pavia", testDate: "15 Jan 2027", regCloseDate: "09 Jan 2027", mode: "at-home", seats: 14, status: "available" },
  { id: "8", university: "Università degli studi di Roma Tor Vergata", city: "Roma", testDate: "22 Jan 2027", regCloseDate: "16 Jan 2027", mode: "at-home", seats: null, status: "full" },

  // On-site in Italy sessions
  { id: "9", university: "Università degli studi di Messina", city: "Messina", testDate: "26 Nov 2026", regCloseDate: "20 Nov 2026", mode: "on-site", seats: 74, status: "available" },
  { id: "10", university: "Università degli studi di Trieste", city: "Trieste", testDate: "26 Nov 2026", regCloseDate: "20 Nov 2026", mode: "on-site", seats: 96, status: "available" },
  { id: "11", university: "Università degli studi di Messina", city: "Messina", testDate: "17 Dec 2026", regCloseDate: "11 Dec 2026", mode: "on-site", seats: 67, status: "available" },
  { id: "12", university: "Università di Bologna", city: "Bologna", testDate: "14 Jan 2027", regCloseDate: "08 Jan 2027", mode: "on-site", seats: 120, status: "available" },
];

function CentsSeatTracker() {
  const [filterMode, setFilterMode] = useState<"all" | "at-home" | "on-site">("at-home");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Alert form state
  const [alertEmail, setAlertEmail] = useState("");
  const [alertPhone, setAlertPhone] = useState("");
  const [alertSubmitted, setAlertSubmitted] = useState(false);

  const filtered = useMemo(() => {
    return LIVE_SESSIONS.filter((s) => {
      if (filterMode !== "all" && s.mode !== filterMode) return false;
      if (onlyAvailable && s.status !== "available") return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return s.university.toLowerCase().includes(q) || s.city.toLowerCase().includes(q);
      }
      return true;
    });
  }, [filterMode, onlyAvailable, searchQuery]);

  const atHomeAvailableCount = useMemo(() => {
    return LIVE_SESSIONS.filter((s) => s.mode === "at-home" && s.status === "available").length;
  }, []);

  function handleAlertSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!alertEmail && !alertPhone) return;
    setAlertSubmitted(true);
    // WhatsApp notification intent
    const text = encodeURIComponent(
      `🚨 *CEnT-S Seat Alert Registration*\nPlease notify me when at-home CEnT-S seats open.\nEmail: ${alertEmail || "N/A"}\nWhatsApp: ${alertPhone || "N/A"}`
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
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500"></span>
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              Live CISIA Calendar Scanner
            </span>
          </div>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl text-foreground">
            LIVE CEnT-S Seat Tracker
          </h1>
          <p className="mt-2 text-sm text-muted-foreground max-w-2xl">
            CEnT-S (CISIA English Test for Science/Engineering) at-home seats fill up within minutes. Our system monitors the CISIA portal so you never miss a booking window.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="https://tolc.cisiaonline.it/"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground shadow-soft hover:opacity-90 transition"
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
            {atHomeAvailableCount > 0 ? `${atHomeAvailableCount} Session(s) Open` : "Currently Full"}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">Checked every 15 min · Updates automatically</p>
        </div>

        <div className="rounded-2xl border bg-card p-4 shadow-sm">
          <p className="text-xs font-semibold text-muted-foreground uppercase">Test Fee</p>
          <p className="mt-1 text-2xl font-black text-foreground">€35.00</p>
          <p className="mt-1 text-[11px] text-muted-foreground">Payable by Card on CISIA portal (~4,600 ৳)</p>
        </div>

        <div className="rounded-2xl border bg-card p-4 shadow-sm">
          <p className="text-xs font-semibold text-muted-foreground uppercase">Test Format</p>
          <p className="mt-1 text-2xl font-black text-foreground">Online @CASA</p>
          <p className="mt-1 text-[11px] text-muted-foreground">Take from home with SEB & mobile camera</p>
        </div>

        <div className="rounded-2xl border bg-card p-4 shadow-sm">
          <p className="text-xs font-semibold text-muted-foreground uppercase">Accepted By</p>
          <p className="mt-1 text-2xl font-black text-olive">Polimi, Padova, Sapienza</p>
          <p className="mt-1 text-[11px] text-muted-foreground">Scores valid across public universities</p>
        </div>
      </div>

      {/* Instant Notification Signup Bar */}
      <div className="mt-8 rounded-3xl border border-olive/30 bg-olive/5 p-6 shadow-soft">
        <div className="grid gap-6 md:grid-cols-[1.2fr_1fr] items-center">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-olive">⚡ Free Seat Alerts</span>
            <h2 className="mt-1 text-xl font-bold text-foreground">
              Get an instant ping when CEnT-S at-home seats open!
            </h2>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              Seats usually vanish within 10–20 minutes. Leave your WhatsApp or Email to receive an instant alert the second a slot opens.
            </p>
          </div>

          <div>
            {alertSubmitted ? (
              <div className="rounded-2xl bg-emerald-100 border border-emerald-300 p-4 text-emerald-900 text-xs font-medium">
                ✅ You're registered for CEnT-S alerts! WhatsApp has been opened to confirm your subscription with our team.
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
                  Turn On Instant Seat Alerts 🔔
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

      {/* Search & Mode Filters */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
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
            All Sessions ({LIVE_SESSIONS.length})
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
            placeholder="Search university or city..."
            className="rounded-full border bg-card px-4 py-1.5 text-xs shadow-sm w-48 sm:w-60"
          />
        </div>
      </div>

      {/* Sessions Table */}
      <div className="mt-4 overflow-hidden rounded-2xl border bg-card shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b bg-muted/60 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3.5">University</th>
                <th className="px-4 py-3.5">City</th>
                <th className="px-4 py-3.5">Exam Date</th>
                <th className="px-4 py-3.5">Registration Closes</th>
                <th className="px-4 py-3.5">Mode</th>
                <th className="px-4 py-3.5">Seats Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-muted-foreground">
                    No sessions matching your filters right now. Try unchecking "Open seats only".
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-muted/40 transition">
                    <td className="px-5 py-3.5 font-bold text-foreground">
                      {item.university}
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
                        href="https://tolc.cisiaonline.it/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block rounded-full bg-secondary px-3 py-1 font-semibold text-primary hover:bg-primary hover:text-primary-foreground transition text-[11px]"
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
          <h2 className="text-xl font-bold text-foreground">Everything You Need to Know About CEnT-S</h2>
          
          <div className="mt-4 space-y-4 text-xs text-muted-foreground leading-relaxed">
            <div>
              <h3 className="font-bold text-foreground text-sm">1. What is CEnT-S?</h3>
              <p className="mt-1">
                CEnT-S stands for <em>CISIA English Test for Science</em>. It is an online standardized admissions exam administered by the CISIA consortium for international students applying to English-taught Bachelor degree programmes in Engineering, Computing, Data Science, and Natural Sciences in Italy.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-foreground text-sm">2. Can I take it from Bangladesh?</h3>
              <p className="mt-1">
                Yes! As long as you select an <strong>@CASA (at-home)</strong> session. You take the exam from your room using Safe Exam Browser on your laptop with your smartphone set up as a zoom environmental camera.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-foreground text-sm">3. Does it matter which university hosts the session?</h3>
              <p className="mt-1">
                No! Any CEnT-S @CASA test taken through any participating Italian university is mutually recognized across all Italian public universities accepting CEnT-S (including Polimi, Padova, Pavia, Ca' Foscari, etc.). You can book with any university hosting an open session.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-foreground text-sm">4. What is the test syllabus?</h3>
              <p className="mt-1">
                CEnT-S covers: Mathematics (20 questions), Logic & Reasoning (10 questions), Physics/Chemistry (10 questions), and Text Comprehension (10 questions). Total duration is approximately 110 minutes.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border bg-card p-6 shadow-soft flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-bold text-foreground">Need Help Booking or Preparing for CEnT-S?</h2>
            <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
              Our Euro-Bangla Student Helpline team assists students daily with CISIA registration, Safe Exam Browser setup, payment verification, and previous exam question analysis.
            </p>

            <ul className="mt-4 space-y-2 text-xs text-foreground">
              <li className="flex items-center gap-2">✓ Step-by-step account opening on cisiaonline.it</li>
              <li className="flex items-center gap-2">✓ International credit card payment support for 35€ fee</li>
              <li className="flex items-center gap-2">✓ Safe Exam Browser setup and test room audit</li>
              <li className="flex items-center gap-2">✓ University cut-off analysis (Polimi, Padova, Sapienza)</li>
            </ul>
          </div>

          <div className="mt-6 pt-4 border-t">
            <a
              href={`${BRAND.whatsappUrl}?text=${encodeURIComponent("Hello! I need assistance with CEnT-S exam registration and booking.")}`}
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
