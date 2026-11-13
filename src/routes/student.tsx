import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import {
  StudentStore,
  type PaidStudent,
  type UniversityApplicationCredential,
  type StudentActivityLog,
  type StudentProfileDetails,
} from "@/lib/student-store";
import fallbackCalls from "@/data/calls.json";
import { CallCard } from "@/components/CallCard";
import { bySlug } from "@/data/universities";
import { decodeHtmlEntities, type CallRow } from "@/lib/deadlines";
import {
  ShieldCheck,
  GraduationCap,
  Calendar,
  Coins,
  CheckCircle2,
  Clock,
  ExternalLink,
  Copy,
  Check,
  Eye,
  EyeOff,
  User,
  Mail,
  Lock,
  Building2,
  FileText,
  AlertCircle,
  HelpCircle,
  Sparkles,
  ArrowRight,
  Send,
} from "@/components/Icons";

export const Route = createFileRoute("/student")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Paid Student Admission Portal – Euro-Bangla Student Helpline" },
      { name: "description", content: "Personalized portal for enrolled students: track university credentials, application statuses, financial installments, and deadlines." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: StudentPortalPage,
});

type TabType = "overview" | "credentials" | "deadlines" | "activity" | "profile";

function StudentPortalPage() {
  const navigate = useNavigate();
  const [student, setStudent] = useState<PaidStudent | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [loading, setLoading] = useState(true);

  // Password visibility states
  const [showGmailPass, setShowGmailPass] = useState(false);
  const [visiblePassMap, setVisiblePassMap] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Profile edit state
  const [profileForm, setProfileForm] = useState<StudentProfileDetails>({
    passportNumber: "",
    passportExpiry: "",
    dateOfBirth: "",
    fatherName: "",
    motherName: "",
    presentAddress: "",
    permanentAddress: "",
    emergencyContact: "",
    documentsSubmitted: [],
    notes: "",
  });
  const [profileSaved, setProfileSaved] = useState(false);

  // Sync session & data
  const loadStudentSession = () => {
    const s = StudentStore.getStudentSession();
    setStudent(s);
    if (s) {
      setProfileForm(s.profile);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadStudentSession();
    const handleUpdate = () => loadStudentSession();
    window.addEventListener("eb_store_updated", handleUpdate);
    return () => window.removeEventListener("eb_store_updated", handleUpdate);
  }, []);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const togglePassVisibility = (id: string) => {
    setVisiblePassMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleLogout = () => {
    StudentStore.studentLogout();
    navigate({ to: "/login" });
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!student) return;
    const updated: PaidStudent = {
      ...student,
      profile: profileForm,
    };
    StudentStore.saveStudent(updated);
    setStudent(updated);
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  const toggleDocumentCheck = (doc: string) => {
    setProfileForm((prev) => {
      const exists = prev.documentsSubmitted.includes(doc);
      return {
        ...prev,
        documentsSubmitted: exists
          ? prev.documentsSubmitted.filter((d) => d !== doc)
          : [...prev.documentsSubmitted, doc],
      };
    });
  };

  // Filter deadline calls matching this student's selected universities
  const studentCalls = useMemo(() => {
    if (!student || !student.selectedUniversities) return [];
    const selectedSlugs = new Set(student.selectedUniversities.map((u) => u.slug.toLowerCase()));
    const all = (fallbackCalls as CallRow[]) || [];
    return all.filter((c) => selectedSlugs.has(c.university_slug?.toLowerCase()));
  }, [student]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center">
          <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-3 text-sm font-bold text-muted-foreground">Loading your student portal...</p>
        </div>
      </div>
    );
  }

  // Not Logged In View: Protected Access Banner
  if (!student) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-border/80 bg-card p-8 sm:p-12 text-center shadow-soft">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-primary/10 text-primary mb-6">
            <Lock className="h-8 w-8" />
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800 mb-4">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Euro-Bangla Paid Student Access Only</span>
          </div>
          <h1 className="text-3xl font-extrabold text-foreground sm:text-4xl">
            Student Application Credentials Portal
          </h1>
          <p className="mt-3 text-sm text-muted-foreground max-w-xl mx-auto leading-relaxed">
            This protected dashboard provides 100% transparency for our enrolled students. Sign in to view your dedicated application Gmail, university portal passwords, admission progress, and payment installments.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3 text-sm font-bold shadow-soft transition btn-interactive"
            >
              <span>Sign In to Student Portal</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="https://wa.me/8801410005623?text=Hi%20Euro-Bangla%2C%20I%20am%20an%20enrolled%20student%20and%20need%20my%20login%20credentials."
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl border border-border bg-background px-6 py-3 text-sm font-bold text-foreground hover:bg-muted transition"
            >
              <span>Request Credentials on WhatsApp</span>
            </a>
          </div>

          {/* Quick Demo Test Logins */}
          <div className="mt-10 rounded-2xl bg-muted/40 border border-border/60 p-5 text-left max-w-lg mx-auto">
            <p className="text-xs font-black uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              <span>Instant Demo Test Logins (1-Click)</span>
            </p>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  StudentStore.studentLogin("EB-2026-001", "Student@2026");
                  loadStudentSession();
                }}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-card border border-border text-xs font-semibold hover:border-primary transition"
              >
                <div>
                  <p className="font-bold text-foreground">Tanvir Ahmed · Master's (Polimi & Padova)</p>
                  <p className="text-[10px] text-muted-foreground">ID: EB-2026-001 · Pass: Student@2026</p>
                </div>
                <span className="text-primary font-bold">1-Click Test ↗</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  StudentStore.studentLogin("EB-2026-002", "Student@2026");
                  loadStudentSession();
                }}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-card border border-border text-xs font-semibold hover:border-primary transition"
              >
                <div>
                  <p className="font-bold text-foreground">Sumaiya Jahan · Bachelor's (Bologna & Sapienza)</p>
                  <p className="text-[10px] text-muted-foreground">ID: EB-2026-002 · Pass: Student@2026</p>
                </div>
                <span className="text-primary font-bold">1-Click Test ↗</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Enrolled Paid Student Logged-in View
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Student Header Card */}
      <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-soft">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground font-black text-xl shadow-md">
              {student.name.charAt(0)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">{student.name}</h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 text-xs font-black">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>{student.id}</span>
                </span>
                <span className="inline-flex items-center rounded-full bg-primary/10 text-primary border border-primary/20 px-2.5 py-0.5 text-xs font-bold">
                  🎓 {student.degreeLevel} Applicant · {student.targetYear}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">
                  {student.academicBackground.resultType}: {student.academicBackground.resultGpa}
                </span>
                <span>•</span>
                <span>{student.academicBackground.institution}</span>
                <span>•</span>
                <span className="inline-flex items-center gap-1 font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                  IELTS {student.academicBackground.ieltsOverall} (L:{student.academicBackground.ieltsNblt.listening} R:{student.academicBackground.ieltsNblt.reading} W:{student.academicBackground.ieltsNblt.writing} S:{student.academicBackground.ieltsNblt.speaking})
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start md:self-center">
            <a
              href={`https://wa.me/8801410005623?text=Hi%20Euro-Bangla%2C%20I%20am%20${encodeURIComponent(student.name)}%20(ID:%20${student.id}).`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full wa-brand-btn px-4 py-2 text-xs font-bold shadow-xs whitespace-nowrap btn-interactive"
            >
              <span>Admissions Desk WhatsApp</span>
            </a>
            <button
              onClick={handleLogout}
              className="rounded-full border border-border bg-background px-4 py-2 text-xs font-bold text-muted-foreground hover:text-destructive hover:border-destructive transition"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Tab Navigation Menu */}
        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-border/60 pt-4">
          <button
            type="button"
            onClick={() => setActiveTab("overview")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition btn-interactive ${
              activeTab === "overview"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Coins className="h-4 w-4" />
            <span>Dashboard & Financials</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("credentials")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition btn-interactive ${
              activeTab === "credentials"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Lock className="h-4 w-4" />
            <span>University Credentials ({student.universityCredentials?.length || 0})</span>
            <span className="rounded-full bg-emerald-500 text-white px-1.5 py-0.2 text-[9px] font-black">
              100% Transparent
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("deadlines")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition btn-interactive ${
              activeTab === "deadlines"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Calendar className="h-4 w-4" />
            <span>My Deadlines Card View ({student.selectedUniversities?.length || 0})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("activity")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition btn-interactive ${
              activeTab === "activity"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>Activity Log ({student.activityLogs?.length || 0})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition btn-interactive ${
              activeTab === "profile"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <User className="h-4 w-4" />
            <span>About Me & Documents</span>
          </button>
        </div>
      </div>

      {/* TAB 1: OVERVIEW & FINANCIALS */}
      {activeTab === "overview" && (
        <div className="mt-8 space-y-6">
          {/* Key Financial Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-3xl border border-emerald-200 bg-emerald-50/60 p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">Total Paid</span>
                <span className="rounded-full bg-emerald-200 text-emerald-900 px-2 py-0.5 text-[10px] font-black">
                  Verified
                </span>
              </div>
              <p className="mt-2 text-3xl font-black text-emerald-900">
                ৳{student.financials.totalPaid.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-emerald-700">
                Last payment: {student.financials.lastPaymentDate || "Verified"}
              </p>
            </div>

            <div className="rounded-3xl border border-border/80 bg-card p-5 shadow-xs">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Total Service Fee</span>
              <p className="mt-2 text-3xl font-black text-foreground">
                ৳{student.financials.totalServiceFee.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Package: Full Admission + CIMEA + Visa Dossier
              </p>
            </div>

            <div className="rounded-3xl border border-amber-200 bg-amber-50/60 p-5 shadow-xs">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-800">Total Due</span>
              <p className="mt-2 text-3xl font-black text-amber-900">
                ৳{student.financials.totalDue.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-amber-700">Payable across application milestones</p>
            </div>

            <div className="rounded-3xl border-2 border-rose-300 bg-rose-50/60 p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-rose-800">Current Due</span>
                {student.financials.currentDue > 0 ? (
                  <span className="rounded-full bg-rose-200 text-rose-900 px-2 py-0.5 text-[10px] font-black animate-pulse">
                    Action Needed
                  </span>
                ) : (
                  <span className="rounded-full bg-emerald-200 text-emerald-900 px-2 py-0.5 text-[10px] font-black">
                    Clear
                  </span>
                )}
              </div>
              <p className="mt-2 text-3xl font-black text-rose-900">
                ৳{student.financials.currentDue.toLocaleString()}
              </p>
              <div className="mt-2">
                <a
                  href={`https://wa.me/8801410005623?text=Hi%20Euro-Bangla%2C%20I%20am%20${encodeURIComponent(student.name)}%20(ID:%20${student.id}).%20I%20want%20to%20clear%20my%20current%20installment%20of%20৳${student.financials.currentDue}.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-rose-800 hover:underline inline-flex items-center gap-1"
                >
                  <span>Pay via bKash / Bank ↗</span>
                </a>
              </div>
            </div>
          </div>

          {/* Quick Metrics Grid */}
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl border border-border/80 bg-card p-5 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Building2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">Applied Universities</h3>
                  <p className="text-2xl font-extrabold text-foreground">{student.universityCredentials?.length || 0}</p>
                </div>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">Portals registered and managed by consultancy</p>
            </div>

            <div className="rounded-3xl border border-border/80 bg-card p-5 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-100 text-purple-800">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">Selected Degree Track</h3>
                  <p className="text-lg font-extrabold text-foreground">{student.degreeLevel}'s Degree</p>
                </div>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                {student.degreeLevel === "Bachelor"
                  ? "Requires 12-Year GPA + Mandatory IELTS Academic 6.0"
                  : "Requires 180 ECTS CGPA + Visa IELTS 6.0"}
              </p>
            </div>

            <div className="rounded-3xl border border-border/80 bg-card p-5 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                  <Coins className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">DSU Scholarship Target</h3>
                  <p className="text-lg font-extrabold text-foreground">100% Tuition + ~€7,500/yr</p>
                </div>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">ISEE Parificato dossier preparation in progress</p>
            </div>
          </div>

          {/* Academic Profile & Rules Guarantee */}
          <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-xs">
            <h3 className="text-base font-bold text-foreground flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
              <span>Verified Educational Eligibility & Embassy Rule Compliance</span>
            </h3>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl bg-muted/40 p-4 border border-border/60">
                <p className="text-xs font-black uppercase text-muted-foreground">Academic Records</p>
                <div className="mt-2 space-y-1.5 text-xs">
                  <p><span className="text-muted-foreground">Degree Level:</span> <strong className="text-foreground">{student.degreeLevel}</strong></p>
                  <p><span className="text-muted-foreground">Prior Qualification:</span> <strong className="text-foreground">{student.academicBackground.resultType} ({student.academicBackground.passingYear})</strong></p>
                  <p><span className="text-muted-foreground">Institution:</span> <strong className="text-foreground">{student.academicBackground.institution}</strong></p>
                  <p><span className="text-muted-foreground">Result Score:</span> <strong className="text-primary font-bold">{student.academicBackground.resultGpa}</strong></p>
                </div>
              </div>

              <div className="rounded-2xl bg-muted/40 p-4 border border-border/60">
                <p className="text-xs font-black uppercase text-muted-foreground">IELTS Academic Score & NBLT</p>
                <div className="mt-2 space-y-1.5 text-xs">
                  <p><span className="text-muted-foreground">Overall Band:</span> <strong className="text-primary font-black text-sm">{student.academicBackground.ieltsOverall}</strong></p>
                  <div className="grid grid-cols-4 gap-2 pt-1">
                    <div className="rounded-xl bg-card border border-border p-2 text-center">
                      <p className="text-[10px] text-muted-foreground">Listening</p>
                      <p className="font-bold text-foreground">{student.academicBackground.ieltsNblt.listening}</p>
                    </div>
                    <div className="rounded-xl bg-card border border-border p-2 text-center">
                      <p className="text-[10px] text-muted-foreground">Reading</p>
                      <p className="font-bold text-foreground">{student.academicBackground.ieltsNblt.reading}</p>
                    </div>
                    <div className="rounded-xl bg-card border border-border p-2 text-center">
                      <p className="text-[10px] text-muted-foreground">Writing</p>
                      <p className="font-bold text-foreground">{student.academicBackground.ieltsNblt.writing}</p>
                    </div>
                    <div className="rounded-xl bg-card border border-border p-2 text-center">
                      <p className="text-[10px] text-muted-foreground">Speaking</p>
                      <p className="font-bold text-foreground">{student.academicBackground.ieltsNblt.speaking}</p>
                    </div>
                  </div>
                  <p className="text-[11px] font-semibold text-emerald-700 pt-1 flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Meets Italian Embassy Dhaka minimum requirement (IELTS 6.0 Academic).</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Payment History Table */}
          <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-xs">
            <h3 className="text-base font-bold text-foreground mb-4">Official Payment History & Receipts</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-muted text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2.5 rounded-l-xl">Date</th>
                    <th className="px-4 py-2.5">Amount</th>
                    <th className="px-4 py-2.5">Method</th>
                    <th className="px-4 py-2.5">Receipt #</th>
                    <th className="px-4 py-2.5 rounded-r-xl">Purpose / Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {student.financials.paymentHistory?.map((pay) => (
                    <tr key={pay.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3 font-semibold text-foreground">{pay.date}</td>
                      <td className="px-4 py-3 font-extrabold text-emerald-700">৳{pay.amount.toLocaleString()}</td>
                      <td className="px-4 py-3 text-muted-foreground">{pay.method}</td>
                      <td className="px-4 py-3">
                        <span className="rounded-md bg-muted px-2 py-1 font-mono text-[10px] font-bold text-foreground">
                          {pay.receiptNumber}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{pay.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: APPLIED UNIVERSITY CREDENTIALS (100% TRANSPARENCY) */}
      {activeTab === "credentials" && (
        <div className="mt-8 space-y-6">
          {/* Dedicated Application Gmail Box */}
          <div className="rounded-3xl border-2 border-primary/30 bg-primary/5 p-6 shadow-xs">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                  <Mail className="h-6 w-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-foreground">Dedicated Application Gmail Account</h3>
                    <span className="rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-black">
                      100% Student Transparency
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground max-w-2xl leading-relaxed">
                    This official email was created specifically for your Italian university applications. All university verification emails, portal account setups, and official admission letters arrive here. You own this account.
                  </p>
                </div>
              </div>

              <a
                href="https://mail.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-2xl bg-primary text-primary-foreground px-4 py-2 text-xs font-bold shadow-xs whitespace-nowrap btn-interactive"
              >
                <span>Open Gmail Inbox</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            {/* Email & Password credential pills */}
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-2xl bg-card border border-border p-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Application Email</p>
                  <p className="text-xs font-mono font-bold text-foreground mt-0.5">{student.applicationEmail}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(student.applicationEmail, "gmail-email")}
                  className="rounded-lg p-2 text-muted-foreground hover:text-foreground hover:bg-muted"
                  title="Copy Email"
                >
                  {copiedKey === "gmail-email" ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-card border border-border p-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Gmail Password</p>
                  <p className="text-xs font-mono font-bold text-foreground mt-0.5">
                    {showGmailPass ? student.applicationEmailPassword : "••••••••••••••••"}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setShowGmailPass(!showGmailPass)}
                    className="rounded-lg p-2 text-muted-foreground hover:text-foreground hover:bg-muted"
                    title={showGmailPass ? "Hide Password" : "Show Password"}
                  >
                    {showGmailPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(student.applicationEmailPassword, "gmail-pass")}
                    className="rounded-lg p-2 text-muted-foreground hover:text-foreground hover:bg-muted"
                    title="Copy Password"
                  >
                    {copiedKey === "gmail-pass" ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Applied University Portal Credentials List */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-foreground">Applied University Portals & Credentials</h3>
                <p className="text-xs text-muted-foreground">
                  Direct login credentials for every university admission portal where Euro-Bangla submitted your application.
                </p>
              </div>
              <span className="text-xs font-bold text-muted-foreground">
                Total: {student.universityCredentials?.length || 0} Universities
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {student.universityCredentials?.map((cred) => {
                const isPassVisible = visiblePassMap[cred.id];
                const statusStyles: Record<string, string> = {
                  Submitted: "bg-blue-100 text-blue-900 border-blue-200",
                  "Under Evaluation": "bg-amber-100 text-amber-900 border-amber-200",
                  Pre_enrolled: "bg-purple-100 text-purple-900 border-purple-200",
                  Admitted: "bg-emerald-100 text-emerald-900 border-emerald-200",
                  Draft: "bg-stone-100 text-stone-800 border-stone-200",
                };

                return (
                  <div
                    key={cred.id}
                    className="flex flex-col justify-between rounded-3xl border border-border/80 bg-card p-5 shadow-soft card-hover-lift"
                  >
                    <div>
                      {/* University Name & Status Badge */}
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h4 className="text-base font-bold text-foreground">{cred.universityName}</h4>
                          <p className="text-xs font-semibold text-primary">{cred.subjectName}</p>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-black border ${
                            statusStyles[cred.status] || "bg-muted text-foreground border-border"
                          }`}
                        >
                          {cred.status}
                        </span>
                      </div>

                      {/* Credentials Box */}
                      <div className="mt-4 rounded-2xl bg-muted/40 p-3.5 border border-border/60 space-y-2.5 text-xs">
                        {/* User ID */}
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground font-semibold">User ID / Username:</span>
                          <div className="flex items-center gap-1.5 font-mono font-bold text-foreground">
                            <span>{cred.userId}</span>
                            <button
                              type="button"
                              onClick={() => handleCopy(cred.userId, `uid-${cred.id}`)}
                              className="text-muted-foreground hover:text-foreground"
                              title="Copy User ID"
                            >
                              {copiedKey === `uid-${cred.id}` ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                            </button>
                          </div>
                        </div>

                        {/* Password */}
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground font-semibold">Portal Password:</span>
                          <div className="flex items-center gap-1.5 font-mono font-bold text-foreground">
                            <span>{isPassVisible ? cred.password : "••••••••••••"}</span>
                            <button
                              type="button"
                              onClick={() => togglePassVisibility(cred.id)}
                              className="text-muted-foreground hover:text-foreground"
                              title={isPassVisible ? "Hide" : "Show"}
                            >
                              {isPassVisible ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCopy(cred.password, `pw-${cred.id}`)}
                              className="text-muted-foreground hover:text-foreground"
                              title="Copy Password"
                            >
                              {copiedKey === `pw-${cred.id}` ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                            </button>
                          </div>
                        </div>

                        {/* Application Fee & Deadline */}
                        <div className="flex items-center justify-between pt-1 border-t border-border/40 text-[11px]">
                          <span className="text-muted-foreground">App Fee: €{cred.applicationFeeEur ?? "0"}</span>
                          <span className="text-muted-foreground">Deadline: {cred.deadline ?? "TBA"}</span>
                        </div>
                      </div>

                      {/* Counselor Notes */}
                      {cred.notes && (
                        <p className="mt-3 text-xs text-muted-foreground leading-relaxed italic">
                          "{cred.notes}"
                        </p>
                      )}
                    </div>

                    {/* Portal Link Footer */}
                    <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-xs">
                      <span className="text-[11px] text-muted-foreground">Updated: {cred.updatedAt}</span>
                      <a
                        href={cred.portalLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full portal-brand-btn px-3.5 py-1.5 font-bold text-white shadow-xs btn-interactive"
                      >
                        <span>Official Portal Login</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SELECTED UNIVERSITIES & DEADLINES (CARD VIEW) */}
      {activeTab === "deadlines" && (
        <div className="mt-8 space-y-6">
          <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-xs">
            <div className="max-w-2xl">
              <h3 className="text-lg font-bold text-foreground">Your Selected Universities & Deadlines</h3>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                Below are the official admission calls and deadline cards for the specific universities selected for your profile. Intake rounds, fees, and IELTS requirements match official university portals.
              </p>
            </div>
          </div>

          {/* Render Call Cards */}
          {studentCalls.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {studentCalls.map((call) => (
                <CallCard key={call.id} call={call} />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center shadow-xs">
              <Building2 className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
              <h4 className="mt-3 text-base font-bold text-foreground">No Admission Calls Found</h4>
              <p className="mt-1 text-xs text-muted-foreground">
                Your selected universities may not have active published calls right now or are pending calendar updates.
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: SUBJECT SELECTION & CONSULTANCY ACTIVITY LOG */}
      {activeTab === "activity" && (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Selected Universities List */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-xs">
              <h3 className="text-base font-bold text-foreground mb-1">Your Target Universities & Subjects</h3>
              <p className="text-xs text-muted-foreground mb-4">
                Curated based on your educational background and career goals.
              </p>

              <div className="space-y-3">
                {student.selectedUniversities?.map((u, i) => (
                  <div key={i} className="rounded-2xl border border-border bg-muted/30 p-3.5">
                    <p className="text-xs font-bold text-foreground">{u.universityName}</p>
                    <p className="text-xs text-primary font-semibold mt-0.5">{u.subjectName}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 rounded-2xl bg-primary/5 border border-primary/20 p-4 text-xs text-muted-foreground">
                <p className="font-bold text-foreground mb-1">Want to add another university?</p>
                <p>Contact your dedicated counselor to evaluate curriculum alignment and TOLC/admission test dates.</p>
                <a
                  href={`https://wa.me/8801410005623?text=Hi%20Euro-Bangla%2C%20I%20am%20${encodeURIComponent(student.name)}%20(ID:%20${student.id}).%20I%20want%20to%20add%20a%20new%20university%20to%20my%20list.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                >
                  <span>Request University Addition on WhatsApp ↗</span>
                </a>
              </div>
            </div>
          </div>

          {/* Activity Log Timeline */}
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-xs">
              <h3 className="text-base font-bold text-foreground mb-1">Consultancy Activity & Work Log</h3>
              <p className="text-xs text-muted-foreground mb-6">
                Chronological timeline of all admission tasks, document attestations, and portal submissions completed by Euro-Bangla staff on your behalf.
              </p>

              <div className="relative pl-6 border-l-2 border-primary/30 space-y-6">
                {student.activityLogs?.map((log) => {
                  const categoryBadge: Record<string, string> = {
                    application: "bg-blue-100 text-blue-900",
                    cimea: "bg-purple-100 text-purple-900",
                    financial: "bg-emerald-100 text-emerald-900",
                    dsu: "bg-amber-100 text-amber-900",
                    visa: "bg-rose-100 text-rose-900",
                    system: "bg-stone-100 text-stone-800",
                  };

                  return (
                    <div key={log.id} className="relative">
                      {/* Timeline dot */}
                      <span className="absolute -left-[31px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-background bg-primary"></span>
                      
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold text-muted-foreground">{log.timestamp}</span>
                        <span className={`rounded-full px-2 py-0.2 text-[10px] font-black uppercase ${categoryBadge[log.category] || "bg-muted text-foreground"}`}>
                          {log.category}
                        </span>
                      </div>
                      <h4 className="mt-1 text-sm font-bold text-foreground">{log.title}</h4>
                      <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{log.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: ABOUT ME & DOCUMENT VAULT */}
      {activeTab === "profile" && (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Personal Info Form */}
          <div className="lg:col-span-7">
            <form onSubmit={handleSaveProfile} className="rounded-3xl border border-border/80 bg-card p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-border/60 pb-3">
                <h3 className="text-base font-bold text-foreground">Student Profile & Personal Dossier</h3>
                {profileSaved && (
                  <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Saved to your profile!</span>
                  </span>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">Passport Number</label>
                  <input
                    type="text"
                    value={profileForm.passportNumber}
                    onChange={(e) => setProfileForm({ ...profileForm, passportNumber: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:ring-2 focus:ring-primary shadow-2xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">Passport Expiry Date</label>
                  <input
                    type="text"
                    placeholder="e.g. 18 Jun 2031"
                    value={profileForm.passportExpiry}
                    onChange={(e) => setProfileForm({ ...profileForm, passportExpiry: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:ring-2 focus:ring-primary shadow-2xs"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">Date of Birth</label>
                  <input
                    type="text"
                    placeholder="e.g. 14 Aug 2001"
                    value={profileForm.dateOfBirth}
                    onChange={(e) => setProfileForm({ ...profileForm, dateOfBirth: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:ring-2 focus:ring-primary shadow-2xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">Emergency Contact Phone</label>
                  <input
                    type="text"
                    value={profileForm.emergencyContact}
                    onChange={(e) => setProfileForm({ ...profileForm, emergencyContact: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:ring-2 focus:ring-primary shadow-2xs"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">Father's Name</label>
                  <input
                    type="text"
                    value={profileForm.fatherName}
                    onChange={(e) => setProfileForm({ ...profileForm, fatherName: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:ring-2 focus:ring-primary shadow-2xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">Mother's Name</label>
                  <input
                    type="text"
                    value={profileForm.motherName}
                    onChange={(e) => setProfileForm({ ...profileForm, motherName: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:ring-2 focus:ring-primary shadow-2xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1">Present Address in Bangladesh</label>
                <input
                  type="text"
                  value={profileForm.presentAddress}
                  onChange={(e) => setProfileForm({ ...profileForm, presentAddress: e.target.value })}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:ring-2 focus:ring-primary shadow-2xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1">Permanent Address</label>
                <input
                  type="text"
                  value={profileForm.permanentAddress}
                  onChange={(e) => setProfileForm({ ...profileForm, permanentAddress: e.target.value })}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:ring-2 focus:ring-primary shadow-2xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1">Counselor / Student Notes</label>
                <textarea
                  rows={2}
                  value={profileForm.notes}
                  onChange={(e) => setProfileForm({ ...profileForm, notes: e.target.value })}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:ring-2 focus:ring-primary shadow-2xs"
                />
              </div>

              <button
                type="submit"
                className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2.5 text-xs font-bold shadow-soft transition btn-interactive"
              >
                Save Profile Details
              </button>
            </form>
          </div>

          {/* Document Checklist & WhatsApp Upload */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-xs">
              <h3 className="text-base font-bold text-foreground mb-1">Required Documents Checklist</h3>
              <p className="text-xs text-muted-foreground mb-4">
                Mark the documents you have submitted to our team for processing:
              </p>

              <div className="space-y-2">
                {[
                  "Passport Scan (Main Page)",
                  "SSC Certificate & Marksheet",
                  "HSC Certificate & Marksheet",
                  "BSc Degree Certificate (For Master's)",
                  "BSc Complete Academic Transcript (For Master's)",
                  "IELTS Academic Official TRF (Mandatory IELTS 6.0)",
                  "Curriculum Vitae (Europass Format)",
                  "Statement of Purpose (SOP)",
                  "Two Academic Recommendation Letters",
                  "Birth Certificate (Attested)",
                  "DSU ISEE Parificato Family Income Documents",
                ].map((docName) => {
                  const isChecked = profileForm.documentsSubmitted?.includes(docName);
                  return (
                    <label
                      key={docName}
                      className="flex items-center gap-2.5 p-2 rounded-xl border border-border/60 bg-muted/20 hover:bg-muted/40 cursor-pointer text-xs"
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleDocumentCheck(docName)}
                        className="rounded border-border text-primary focus:ring-primary h-4 w-4"
                      />
                      <span className={isChecked ? "font-bold text-foreground line-through opacity-80" : "text-foreground"}>
                        {docName}
                      </span>
                    </label>
                  );
                })}
              </div>

              {/* Direct WhatsApp Document Submission Action */}
              <div className="mt-6 rounded-2xl bg-emerald-50 border border-emerald-200 p-4">
                <h4 className="text-xs font-black uppercase tracking-wider text-emerald-800">
                  Ready to send new documents?
                </h4>
                <p className="mt-1 text-xs text-emerald-900 leading-relaxed">
                  Send your scanned PDF files directly to your assigned counselor on WhatsApp for attestation and portal upload.
                </p>
                <a
                  href={`https://wa.me/8801410005623?text=Hello%20Euro-Bangla%20Team%2C%20I%20am%20${encodeURIComponent(student.name)}%20(Student%20ID%3A%20${student.id}).%20I%20am%20submitting%20my%20documents%20for%20Italian%20university%20admission.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-xl wa-brand-btn py-2.5 text-xs font-bold text-white shadow-xs btn-interactive"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Send Documents via WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
