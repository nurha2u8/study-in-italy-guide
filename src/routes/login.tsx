import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { StudentStore } from "@/lib/student-store";
import { supabase } from "@/integrations/supabase/client";
import {
  ShieldCheck,
  Lock,
  Mail,
  User,
  GraduationCap,
  Sparkles,
  ArrowRight,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Building2,
  ExternalLink,
} from "@/components/Icons";

export const Route = createFileRoute("/login")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Universal Portal Login – Euro-Bangla Student Helpline" },
      { name: "description", content: "Secure authentication portal for enrolled paid students and authorized staff counselors." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: LoginPage,
});

type LoginMode = "student" | "admin";

function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<LoginMode>("student");

  // Form states
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [honeyBot, setHoneyBot] = useState(""); // Anti-bot honeypot

  // Feedback & security
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState<number | null>(null);
  const [secondsRemaining, setSecondsRemaining] = useState(0);

  // Check if already authenticated
  useEffect(() => {
    const studentSession = StudentStore.getStudentSession();
    if (studentSession && mode === "student") {
      setSuccessMsg(`Active session found for ${studentSession.name} (${studentSession.id}). Redirecting...`);
      const timer = setTimeout(() => navigate({ to: "/student" }), 800);
      return () => clearTimeout(timer);
    }

    const staffSession = StudentStore.getStaffSession();
    if (staffSession && mode === "admin") {
      setSuccessMsg(`Active staff session found for ${staffSession.name}. Redirecting...`);
      const timer = setTimeout(() => navigate({ to: "/admin" }), 800);
      return () => clearTimeout(timer);
    }
  }, [mode, navigate]);

  // Lockout countdown timer
  useEffect(() => {
    if (!lockoutUntil) return;
    const interval = setInterval(() => {
      const diff = Math.ceil((lockoutUntil - Date.now()) / 1000);
      if (diff <= 0) {
        setLockoutUntil(null);
        setSecondsRemaining(0);
        setFailedAttempts(0);
      } else {
        setSecondsRemaining(diff);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [lockoutUntil]);

  const handleModeChange = (newMode: LoginMode) => {
    setMode(newMode);
    setErrorMsg("");
    setSuccessMsg("");
    setIdentifier("");
    setPassword("");
  };

  const handleQuickFill = (id: string, pass: string) => {
    setIdentifier(id);
    setPassword(pass);
    setErrorMsg("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Anti-bot honeypot trap: bots fill invisible fields
    if (honeyBot) {
      setErrorMsg("Security check failed. Automated bot submission detected.");
      return;
    }

    // Rate-limiting / brute force check
    if (lockoutUntil && Date.now() < lockoutUntil) {
      setErrorMsg(`Too many invalid attempts. Security cooling in progress. Try again in ${secondsRemaining}s.`);
      return;
    }

    setErrorMsg("");
    setSuccessMsg("");
    setLoading(true);

    try {
      if (mode === "student") {
        // Authenticate Paid Student
        const res = StudentStore.studentLogin(identifier, password);
        if (res.success && res.student) {
          setFailedAttempts(0);
          setSuccessMsg(`Welcome back, ${res.student.name}! Redirecting to your Student Portal...`);
          setTimeout(() => {
            navigate({ to: "/student" });
          }, 800);
        } else {
          const next = failedAttempts + 1;
          setFailedAttempts(next);
          if (next >= 5) {
            const until = Date.now() + 60 * 1000;
            setLockoutUntil(until);
            setSecondsRemaining(60);
            setErrorMsg("Too many failed login attempts. Security lock enabled for 60 seconds.");
          } else {
            setErrorMsg(res.error || "Invalid student credentials. Please verify your Student ID/Email and password.");
          }
        }
      } else {
        // Authenticate Staff / Admin
        // Try local verified Staff Store first
        const localRes = StudentStore.staffLogin(identifier, password);
        if (localRes.success && localRes.staff) {
          setFailedAttempts(0);
          setSuccessMsg(`Authorized staff access granted: ${localRes.staff.name} (${localRes.staff.role}). Redirecting...`);
          setTimeout(() => {
            navigate({ to: "/admin" });
          }, 800);
          return;
        }

        // Try Supabase Auth as secondary/fallback if configured
        try {
          const { data, error } = await supabase.auth.signInWithPassword({
            email: identifier.trim(),
            password: password,
          });
          if (!error && data.user) {
            setFailedAttempts(0);
            setSuccessMsg("Supabase Admin authenticated. Redirecting to Admin Control Center...");
            setTimeout(() => {
              navigate({ to: "/admin" });
            }, 800);
            return;
          }
        } catch {
          // Ignore supabase error and fall through to local error message
        }

        const next = failedAttempts + 1;
        setFailedAttempts(next);
        if (next >= 5) {
          const until = Date.now() + 60 * 1000;
          setLockoutUntil(until);
          setSecondsRemaining(60);
          setErrorMsg("Too many failed staff login attempts. Security lock active for 60 seconds.");
        } else {
          setErrorMsg(localRes.error || "Staff credentials not recognized. Contact the Super Administrator.");
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-lg">
        {/* Top Brand Identity */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 border border-primary/20 px-3.5 py-1 text-xs font-bold text-primary shadow-2xs">
            <ShieldCheck className="h-4 w-4" />
            <span>256-Bit SSL Encrypted Authentication</span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Euro-Bangla Portal Login
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-muted-foreground max-w-md mx-auto">
            Access your verified university application credentials, live admission tracking, and administrative control center.
          </p>
        </div>

        {/* Card Container */}
        <div className="rounded-3xl border border-border/80 bg-card/95 backdrop-blur-md p-6 sm:p-8 shadow-soft">
          {/* Segmented Mode Switcher */}
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-muted/60 p-1.5 border border-border/60">
            <button
              type="button"
              onClick={() => handleModeChange("student")}
              className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs sm:text-sm font-bold transition-all btn-interactive ${
                mode === "student"
                  ? "bg-background text-foreground shadow-xs border border-border/80"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <GraduationCap className={`h-4 w-4 ${mode === "student" ? "text-primary" : ""}`} />
              <span>Paid Student</span>
            </button>
            <button
              type="button"
              onClick={() => handleModeChange("admin")}
              className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs sm:text-sm font-bold transition-all btn-interactive ${
                mode === "admin"
                  ? "bg-background text-foreground shadow-xs border border-border/80"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <ShieldCheck className={`h-4 w-4 ${mode === "admin" ? "text-primary" : ""}`} />
              <span>Staff & Admin</span>
            </button>
          </div>

          {/* Heading Info */}
          <div className="mt-6 mb-4">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
              {mode === "student" ? (
                <>
                  <span>Paid Student Portal Access</span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    Enrolled Students
                  </span>
                </>
              ) : (
                <>
                  <span>Staff & Admin Control Center</span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                    Authorized Only
                  </span>
                </>
              )}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {mode === "student"
                ? "Enter your assigned Student ID (e.g. EB-2026-001) or Email & password provided by Euro-Bangla."
                : "Sign in with your authorized staff counselor or administrator email."}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Honeypot field (hidden from real users, catches bots) */}
            <div className="hidden" aria-hidden="true">
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeyBot}
                onChange={(e) => setHoneyBot(e.target.value)}
                placeholder="Leave blank"
              />
            </div>

            {/* Identifier input */}
            <div>
              <label className="block text-xs font-bold text-foreground mb-1.5">
                {mode === "student" ? "Student ID or Email" : "Staff Email"}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted-foreground">
                  {mode === "student" ? <User className="h-4 w-4" /> : <Mail className="h-4 w-4" />}
                </div>
                <input
                  type={mode === "student" ? "text" : "email"}
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={
                    mode === "student"
                      ? "EB-2026-001 or tanvir.student@eurobangla.com"
                      : "admin@eurobangla.com"
                  }
                  className="w-full rounded-2xl border border-border bg-background pl-10 pr-4 py-2.5 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary shadow-2xs transition"
                />
              </div>
            </div>

            {/* Password input */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-foreground">Password</label>
                {mode === "student" && (
                  <a
                    href="https://wa.me/8801410005623?text=Hi%20Euro-Bangla%2C%20I%20forgot%20my%20Student%20Portal%20password."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-bold text-primary hover:underline"
                  >
                    Forgot password?
                  </a>
                )}
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted-foreground">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={4}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full rounded-2xl border border-border bg-background pl-10 pr-10 py-2.5 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary shadow-2xs transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Feedback messages */}
            {errorMsg && (
              <div className="flex items-start gap-2.5 rounded-2xl bg-destructive/10 border border-destructive/20 p-3 text-xs font-semibold text-destructive animate-shake">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="flex items-start gap-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-bold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading || Boolean(lockoutUntil && secondsRemaining > 0)}
              className="w-full flex items-center justify-center gap-2 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground py-3 text-sm font-bold shadow-soft transition-all disabled:opacity-50 btn-interactive"
            >
              {loading ? (
                <span>Verifying credentials...</span>
              ) : lockoutUntil && secondsRemaining > 0 ? (
                <span>Locked for {secondsRemaining}s</span>
              ) : (
                <>
                  <span>{mode === "student" ? "Sign In to Student Portal" : "Enter Admin Control Center"}</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Test Logins (Enables instant testing without typing) */}
          <div className="mt-8 border-t border-border/60 pt-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                <span>Instant Demo Login (1-Click Fill)</span>
              </span>
              <span className="text-[10px] text-muted-foreground font-semibold">Test Profiles</span>
            </div>

            {mode === "student" ? (
              <div className="grid gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickFill("EB-2026-001", "Student@2026")}
                  className="w-full flex items-center justify-between text-left p-2.5 rounded-xl border border-border/80 bg-muted/40 hover:bg-muted text-xs font-semibold text-foreground transition group"
                >
                  <div className="flex items-center gap-2">
                    <span className="h-6 w-6 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">
                      TA
                    </span>
                    <div>
                      <p className="font-bold text-foreground group-hover:text-primary">
                        Tanvir Ahmed · Master's (Polimi / Padova)
                      </p>
                      <p className="text-[10px] text-muted-foreground">ID: EB-2026-001 · Pass: Student@2026</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-primary shrink-0">Auto-Fill ↗</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickFill("EB-2026-002", "Student@2026")}
                  className="w-full flex items-center justify-between text-left p-2.5 rounded-xl border border-border/80 bg-muted/40 hover:bg-muted text-xs font-semibold text-foreground transition group"
                >
                  <div className="flex items-center gap-2">
                    <span className="h-6 w-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">
                      SJ
                    </span>
                    <div>
                      <p className="font-bold text-foreground group-hover:text-primary">
                        Sumaiya Jahan · Bachelor's (Bologna / Sapienza)
                      </p>
                      <p className="text-[10px] text-muted-foreground">ID: EB-2026-002 · Pass: Student@2026</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-primary shrink-0">Auto-Fill ↗</span>
                </button>
              </div>
            ) : (
              <div className="grid gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickFill("admin@eurobangla.com", "Admin@EuroBangla2026")}
                  className="w-full flex items-center justify-between text-left p-2.5 rounded-xl border border-border/80 bg-muted/40 hover:bg-muted text-xs font-semibold text-foreground transition group"
                >
                  <div className="flex items-center gap-2">
                    <span className="h-6 w-6 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">
                      SA
                    </span>
                    <div>
                      <p className="font-bold text-foreground group-hover:text-primary">
                        Md Saiful Islam · Super Administrator
                      </p>
                      <p className="text-[10px] text-muted-foreground">admin@eurobangla.com · Full Access</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-primary shrink-0">Auto-Fill ↗</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickFill("nabil.counselor@eurobangla.com", "Counselor@2026")}
                  className="w-full flex items-center justify-between text-left p-2.5 rounded-xl border border-border/80 bg-muted/40 hover:bg-muted text-xs font-semibold text-foreground transition group"
                >
                  <div className="flex items-center gap-2">
                    <span className="h-6 w-6 rounded-lg bg-amber-100 text-amber-900 flex items-center justify-center text-xs font-bold">
                      KN
                    </span>
                    <div>
                      <p className="font-bold text-foreground group-hover:text-primary">
                        Kazi Nabil · Senior Counselor
                      </p>
                      <p className="text-[10px] text-muted-foreground">nabil.counselor@eurobangla.com · Student Mgmt</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-primary shrink-0">Auto-Fill ↗</span>
                </button>
              </div>
            )}
          </div>

          {/* Registration assistance */}
          <div className="mt-6 rounded-2xl bg-muted/30 border border-border/60 p-4 text-center">
            <p className="text-xs text-muted-foreground">
              Not enrolled yet? Get your profile evaluated and credentials assigned.
            </p>
            <div className="mt-2 flex items-center justify-center gap-3">
              <Link to="/consultation" className="text-xs font-bold text-primary hover:underline">
                Book Profile Evaluation
              </Link>
              <span className="text-muted-foreground">·</span>
              <a
                href="https://wa.me/8801410005623?text=Hi%20Euro-Bangla%2C%20I%20want%20to%20register%20as%20a%20paid%20student."
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-emerald-700 hover:underline inline-flex items-center gap-1"
              >
                <span>WhatsApp Admissions</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
