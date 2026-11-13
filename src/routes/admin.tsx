import type { AuthChangeEvent, Session, User as SupabaseAuthUser } from "@supabase/supabase-js";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { universities, bySlug } from "@/data/universities";
import { ScholarshipAdmin, ReviewAdmin } from "@/components/AdminExtras";
import { ProgramVerificationAdmin } from "@/components/ProgramVerificationAdmin";
import { ReportsAdmin } from "@/components/ProgramReports";
import { ConsultationAdmin } from "@/components/Consultation";
import { sortCalls, callStatus, STATUS_LABEL, type CallRow } from "@/lib/deadlines";
import {
  StudentStore,
  type PaidStudent,
  type CoAdminUser,
  type UniversityApplicationCredential,
  type StudentActivityLog,
} from "@/lib/student-store";
import {
  ShieldCheck,
  User,
  GraduationCap,
  Lock,
  Mail,
  Copy,
  Check,
  Eye,
  EyeOff,
  Coins,
  Calendar,
  Clock,
  Sparkles,
  ExternalLink,
  Plus,
  Trash2,
  Edit,
  Search,
  CheckCircle2,
  AlertCircle,
  Building2,
  ArrowRight,
} from "@/components/Icons";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Admin & Staff Control Center – Euro-Bangla Student Helpline" },
      { name: "description", content: "Administrative management portal: paid students manager, credentials vault, co-admin controls, and intake deadlines." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

type AdminTab = "students" | "vault" | "coadmins" | "deadlines" | "scholarships" | "consultations";

const emptyCall = {
  university_slug: universities[0]?.slug ?? "",
  call_name: "First Call",
  level: "Bachelor & Master",
  open_date: "",
  close_date: "",
  fee: "",
  portal_url: "",
  notes: "",
};

function AdminPage() {
  const [staffSession, setStaffSession] = useState<CoAdminUser | null>(null);
  const [supabaseUser, setSupabaseUser] = useState<SupabaseAuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check local staff session
    const staff = StudentStore.getStaffSession();
    setStaffSession(staff);

    // Check supabase
    supabase.auth.getUser().then(({ data }: { data: { user: SupabaseAuthUser | null } }) => {
      setSupabaseUser(data.user);
      setLoading(false);
    });

    const { data } = supabase.auth.onAuthStateChange((e: AuthChangeEvent, s: Session | null) => {
      if (e === "SIGNED_IN" || e === "SIGNED_OUT") {
        setSupabaseUser(s?.user ?? null);
      }
    });

    const handleUpdate = () => {
      setStaffSession(StudentStore.getStaffSession());
    };
    window.addEventListener("eb_store_updated", handleUpdate);

    return () => {
      data.subscription.unsubscribe();
      window.removeEventListener("eb_store_updated", handleUpdate);
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <p className="text-sm font-bold text-muted-foreground">Verifying staff authority...</p>
      </div>
    );
  }

  // If not logged in as staff or supabase admin
  if (!staffSession && !supabaseUser) {
    return <AdminSignIn onAuthenticated={() => setStaffSession(StudentStore.getStaffSession())} />;
  }

  return (
    <AdminDashboard
      staff={staffSession}
      supabaseUser={supabaseUser}
      onLogout={() => {
        StudentStore.staffLogout();
        supabase.auth.signOut();
        setStaffSession(null);
        setSupabaseUser(null);
      }}
    />
  );
}

function AdminSignIn({ onAuthenticated }: { onAuthenticated: () => void }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    setSubmitting(true);
    try {
      // 1. Check local staff credentials
      const res = StudentStore.staffLogin(email, pw);
      if (res.success && res.staff) {
        onAuthenticated();
        return;
      }

      // 2. Fallback to Supabase
      const { error } = await supabase.auth.signInWithPassword({ email, password: pw });
      if (!error) {
        onAuthenticated();
        return;
      }

      setMsg(res.error || error?.message || "Invalid staff credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-3xl border border-border/80 bg-card p-8 shadow-soft">
        <div className="flex items-center gap-2 rounded-full bg-primary/10 border border-primary/20 px-3 py-1 text-xs font-bold text-primary w-fit">
          <ShieldCheck className="h-4 w-4" />
          <span>Staff & Co-Admin Gateway</span>
        </div>
        <h1 className="mt-3 text-2xl font-black text-foreground">Sign In to Admin Portal</h1>
        <p className="mt-1 text-xs text-muted-foreground">Authorized staff counselors and management only.</p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-foreground mb-1">Staff Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@eurobangla.com"
              className="w-full rounded-2xl border border-border bg-background px-4 py-2.5 text-xs text-foreground focus:ring-2 focus:ring-primary shadow-2xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-foreground mb-1">Password</label>
            <input
              type="password"
              required
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              placeholder="••••••••••••"
              className="w-full rounded-2xl border border-border bg-background px-4 py-2.5 text-xs text-foreground focus:ring-2 focus:ring-primary shadow-2xs"
            />
          </div>

          {msg && (
            <div className="rounded-2xl bg-destructive/10 border border-destructive/20 p-3 text-xs font-bold text-destructive">
              {msg}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground py-3 text-xs font-bold shadow-soft transition disabled:opacity-50 btn-interactive"
          >
            {submitting ? "Authenticating..." : "Sign In to Admin Panel"}
          </button>
        </form>

        {/* Instant test demo accounts */}
        <div className="mt-6 border-t border-border/60 pt-4">
          <p className="text-[11px] font-black uppercase text-muted-foreground mb-2 flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            <span>Instant Demo Staff Logins</span>
          </p>
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => {
                StudentStore.staffLogin("admin@eurobangla.com", "Admin@EuroBangla2026");
                onAuthenticated();
              }}
              className="w-full text-left p-2.5 rounded-xl border border-border bg-muted/40 hover:bg-muted text-xs font-semibold text-foreground flex items-center justify-between"
            >
              <div>
                <p className="font-bold text-foreground">Md Saiful Islam (Super Admin)</p>
                <p className="text-[10px] text-muted-foreground">admin@eurobangla.com</p>
              </div>
              <span className="text-primary font-bold">1-Click Test ↗</span>
            </button>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link to="/login" className="text-xs text-primary font-bold hover:underline">
            ← Switch to Universal Login Page
          </Link>
        </div>
      </div>
    </div>
  );
}

function AdminDashboard({
  staff,
  supabaseUser,
  onLogout,
}: {
  staff: CoAdminUser | null;
  supabaseUser: SupabaseAuthUser | null;
  onLogout: () => void;
}) {
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState<AdminTab>("students");

  // Calls query for Deadlines tab
  const calls = useQuery({
    queryKey: ["admin-calls"],
    queryFn: async () => ((await supabase.from("application_calls").select("*")).data ?? []) as CallRow[],
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Header */}
      <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-soft">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <h1 className="text-2xl font-black text-foreground sm:text-3xl">Admin Control Center</h1>
              <span className="rounded-full bg-primary/10 text-primary border border-primary/20 px-2.5 py-0.5 text-xs font-bold">
                {staff?.role || "Administrator"}
              </span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Logged in as <strong className="text-foreground">{staff?.name || supabaseUser?.email}</strong> ({staff?.email || "Super Admin"})
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/student"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-2 text-xs font-bold text-foreground hover:bg-muted transition"
            >
              <span>View Student Portal</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              onClick={onLogout}
              className="rounded-full bg-destructive/10 text-destructive hover:bg-destructive/20 px-4 py-2 text-xs font-bold transition"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-border/60 pt-4">
          <button
            type="button"
            onClick={() => setActiveTab("students")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition btn-interactive ${
              activeTab === "students"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <GraduationCap className="h-4 w-4" />
            <span>Paid Students Manager</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("vault")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition btn-interactive ${
              activeTab === "vault"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Lock className="h-4 w-4" />
            <span>Credentials Vault</span>
            <span className="rounded-full bg-amber-500 text-stone-900 px-1.5 py-0.2 text-[9px] font-black">
              Master Admin
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("coadmins")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition btn-interactive ${
              activeTab === "coadmins"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <User className="h-4 w-4" />
            <span>Co-Admin & Staff</span>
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
            <span>Deadlines & Calls</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("scholarships")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition btn-interactive ${
              activeTab === "scholarships"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Coins className="h-4 w-4" />
            <span>Scholarships</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("consultations")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition btn-interactive ${
              activeTab === "consultations"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>Consultations & Reviews</span>
          </button>
        </div>
      </div>

      {/* TAB CONTENT */}
      <div className="mt-8">
        {activeTab === "students" && <PaidStudentsAdminView />}
        {activeTab === "vault" && <CredentialsVaultView />}
        {activeTab === "coadmins" && <CoAdminsAdminView />}
        {activeTab === "deadlines" && <DeadlinesAdminView callsQuery={calls} />}
        {activeTab === "scholarships" && (
          <div className="space-y-6">
            <ScholarshipAdmin />
            <ProgramVerificationAdmin />
          </div>
        )}
        {activeTab === "consultations" && (
          <div className="space-y-6">
            <ConsultationAdmin />
            <ReviewAdmin />
            <ReportsAdmin />
          </div>
        )}
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// 1. PAID STUDENTS MANAGER VIEW (Full CRUD + Credentials + Logs)
// -------------------------------------------------------------
function PaidStudentsAdminView() {
  const [students, setStudents] = useState<PaidStudent[]>([]);
  const [search, setSearch] = useState("");
  const [editingStudent, setEditingStudent] = useState<PaidStudent | null>(null);
  const [isNewStudent, setIsNewStudent] = useState(false);
  const [selectedStudentForDetails, setSelectedStudentForDetails] = useState<PaidStudent | null>(null);

  const loadStudents = () => {
    setStudents(StudentStore.getStudents());
  };

  useEffect(() => {
    loadStudents();
    const handleUpdate = () => loadStudents();
    window.addEventListener("eb_store_updated", handleUpdate);
    return () => window.removeEventListener("eb_store_updated", handleUpdate);
  }, []);

  const filtered = useMemo(() => {
    if (!search.trim()) return students;
    const q = search.toLowerCase();
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.phone.toLowerCase().includes(q)
    );
  }, [students, search]);

  const handleStartNew = () => {
    const newId = `EB-2026-00${students.length + 1}`;
    const empty: PaidStudent = {
      id: newId,
      name: "",
      email: `${newId.toLowerCase()}@eurobangla.com`,
      password: "Student@2026",
      phone: "+8801",
      degreeLevel: "Master",
      targetYear: "2026/2027",
      academicBackground: {
        resultType: "BSc",
        resultGpa: "CGPA 3.25 / 4.00",
        passingYear: "2024",
        institution: "",
        ieltsOverall: "6.5",
        ieltsNblt: {
          listening: "6.5",
          reading: "6.5",
          writing: "6.0",
          speaking: "6.5",
        },
      },
      financials: {
        totalServiceFee: 50000,
        totalPaid: 20000,
        totalDue: 30000,
        currentDue: 10000,
        currency: "BDT",
        lastPaymentDate: "Today",
        paymentHistory: [
          {
            id: `pay-${Date.now()}`,
            amount: 20000,
            date: "Today",
            method: "bKash / Bank",
            receiptNumber: `EB-REC-${Math.floor(1000 + Math.random() * 9000)}`,
            notes: "Initial registration installment",
          },
        ],
      },
      applicationEmail: "",
      applicationEmailPassword: "",
      selectedUniversities: [],
      universityCredentials: [],
      activityLogs: [
        {
          id: `log-${Date.now()}`,
          title: "Paid Student Profile Registered",
          description: "Student dossier created in Euro-Bangla portal.",
          timestamp: new Date().toLocaleDateString("en-GB") + " · Initial Setup",
          category: "system",
        },
      ],
      profile: {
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
      },
      createdAt: new Date().toLocaleDateString("en-GB"),
      updatedAt: new Date().toLocaleDateString("en-GB"),
    };
    setEditingStudent(empty);
    setIsNewStudent(true);
  };

  const handleSaveStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    StudentStore.saveStudent(editingStudent);
    setEditingStudent(null);
    setIsNewStudent(false);
    loadStudents();
  };

  const handleDeleteStudent = (id: string) => {
    if (confirm(`Are you sure you want to delete student ${id}? This action cannot be undone.`)) {
      StudentStore.deleteStudent(id);
      loadStudents();
    }
  };

  return (
    <div className="space-y-6">
      {/* Search & Actions Bar */}
      <div className="rounded-3xl border border-border/80 bg-card p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student by name, ID (e.g. EB-2026-001), email..."
            className="w-full rounded-2xl border border-border bg-background pl-10 pr-4 py-2.5 text-xs text-foreground focus:ring-2 focus:ring-primary shadow-2xs"
          />
        </div>

        <button
          type="button"
          onClick={handleStartNew}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2.5 text-xs font-bold shadow-soft transition btn-interactive"
        >
          <Plus className="h-4 w-4" />
          <span>Register New Paid Student</span>
        </button>
      </div>

      {/* Student List Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((s) => (
          <div
            key={s.id}
            className="flex flex-col justify-between rounded-3xl border border-border/80 bg-card p-5 shadow-soft card-hover-lift"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-foreground">{s.name}</h3>
                    <span className="rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 py-0.5 text-[10px] font-black">
                      {s.id}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{s.email} · {s.phone}</p>
                </div>

                <span className="rounded-full bg-primary/10 text-primary px-2.5 py-0.5 text-xs font-bold border border-primary/20">
                  {s.degreeLevel}
                </span>
              </div>

              {/* Financial & Academic Badges */}
              <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-muted/40 p-3 text-xs text-center">
                <div>
                  <p className="text-[10px] text-muted-foreground">Total Paid</p>
                  <p className="font-extrabold text-emerald-700">৳{s.financials.totalPaid.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground">Total Due</p>
                  <p className="font-extrabold text-amber-700">৳{s.financials.totalDue.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground">Current Due</p>
                  <p className="font-extrabold text-rose-700">৳{s.financials.currentDue.toLocaleString()}</p>
                </div>
              </div>

              {/* IELTS & Academic summary */}
              <div className="mt-3 text-xs space-y-1 text-muted-foreground">
                <p>
                  <strong className="text-foreground">{s.academicBackground.resultType}:</strong> {s.academicBackground.resultGpa} ({s.academicBackground.institution || "College/Uni"})
                </p>
                <p>
                  <strong className="text-foreground">IELTS Academic:</strong> {s.academicBackground.ieltsOverall} (L:{s.academicBackground.ieltsNblt.listening} R:{s.academicBackground.ieltsNblt.reading} W:{s.academicBackground.ieltsNblt.writing} S:{s.academicBackground.ieltsNblt.speaking})
                </p>
                <p>
                  <strong className="text-foreground">Applied Unis:</strong> {s.universityCredentials?.length || 0} Portals Registered
                </p>
              </div>
            </div>

            {/* Actions Bar */}
            <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => setSelectedStudentForDetails(s)}
                className="text-primary font-bold hover:underline"
              >
                Manage Credentials & Logs ({s.universityCredentials?.length || 0}) →
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingStudent(s);
                    setIsNewStudent(false);
                  }}
                  className="rounded-lg p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted"
                  title="Edit Student Info"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteStudent(s.id)}
                  className="rounded-lg p-1.5 text-muted-foreground hover:text-destructive hover:bg-muted"
                  title="Delete Student"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal / Form: Register or Edit Student */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-3xl border border-border bg-card p-6 shadow-2xl animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <h3 className="text-lg font-bold text-foreground">
                {isNewStudent ? "Register New Paid Student" : `Edit Student Profile (${editingStudent.id})`}
              </h3>
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="text-muted-foreground hover:text-foreground text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveStudent} className="mt-4 space-y-4">
              {/* Basic Info */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">Student Full Name</label>
                  <input
                    type="text"
                    required
                    value={editingStudent.name}
                    onChange={(e) => setEditingStudent({ ...editingStudent, name: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">Degree Level</label>
                  <select
                    value={editingStudent.degreeLevel}
                    onChange={(e) => setEditingStudent({ ...editingStudent, degreeLevel: e.target.value as any })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground font-semibold"
                  >
                    <option value="Bachelor">Bachelor (12-Year + GPA + IELTS 6.0 Mandatory)</option>
                    <option value="Master">Master (180 ECTS CGPA + IELTS 6.0 for Visa)</option>
                  </select>
                </div>
              </div>

              {/* Login Email & Password */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">Portal Login ID / Email</label>
                  <input
                    type="text"
                    required
                    value={editingStudent.email}
                    onChange={(e) => setEditingStudent({ ...editingStudent, email: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">Portal Login Password</label>
                  <input
                    type="text"
                    required
                    value={editingStudent.password}
                    onChange={(e) => setEditingStudent({ ...editingStudent, password: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                  />
                </div>
              </div>

              {/* Dedicated Application Gmail & Pass */}
              <div className="rounded-2xl bg-primary/5 border border-primary/20 p-4 space-y-3">
                <p className="text-xs font-black uppercase text-primary">Dedicated Application Gmail (For Transparency)</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">Application Gmail</label>
                    <input
                      type="email"
                      value={editingStudent.applicationEmail}
                      onChange={(e) => setEditingStudent({ ...editingStudent, applicationEmail: e.target.value })}
                      placeholder="student.italy@gmail.com"
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">Gmail Password</label>
                    <input
                      type="text"
                      value={editingStudent.applicationEmailPassword}
                      onChange={(e) => setEditingStudent({ ...editingStudent, applicationEmailPassword: e.target.value })}
                      placeholder="ItalyPass2026#"
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                    />
                  </div>
                </div>
              </div>

              {/* Academic Background */}
              <div className="border border-border/80 rounded-2xl p-4 space-y-3">
                <p className="text-xs font-black uppercase text-muted-foreground">Academic Qualification & Scores</p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">Result Type</label>
                    <select
                      value={editingStudent.academicBackground.resultType}
                      onChange={(e) =>
                        setEditingStudent({
                          ...editingStudent,
                          academicBackground: { ...editingStudent.academicBackground, resultType: e.target.value as any },
                        })
                      }
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                    >
                      <option value="HSC">HSC (Higher Secondary)</option>
                      <option value="BSc">BSc (Bachelor of Science)</option>
                      <option value="A-Levels">A-Levels</option>
                      <option value="Diploma">Polytechnic Diploma</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">Result GPA / CGPA</label>
                    <input
                      type="text"
                      value={editingStudent.academicBackground.resultGpa}
                      onChange={(e) =>
                        setEditingStudent({
                          ...editingStudent,
                          academicBackground: { ...editingStudent.academicBackground, resultGpa: e.target.value },
                        })
                      }
                      placeholder="e.g. GPA 4.85 / 5.00"
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">Passing Year</label>
                    <input
                      type="text"
                      value={editingStudent.academicBackground.passingYear}
                      onChange={(e) =>
                        setEditingStudent({
                          ...editingStudent,
                          academicBackground: { ...editingStudent.academicBackground, passingYear: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">Institution Name</label>
                  <input
                    type="text"
                    value={editingStudent.academicBackground.institution}
                    onChange={(e) =>
                      setEditingStudent({
                        ...editingStudent,
                        academicBackground: { ...editingStudent.academicBackground, institution: e.target.value },
                      })
                    }
                    placeholder="e.g. Dhaka College / AUST"
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                  />
                </div>

                {/* IELTS Breakdown */}
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">IELTS Academic Bands</label>
                  <div className="grid grid-cols-5 gap-2">
                    <div>
                      <span className="text-[10px] text-muted-foreground">Overall</span>
                      <input
                        type="text"
                        value={editingStudent.academicBackground.ieltsOverall}
                        onChange={(e) =>
                          setEditingStudent({
                            ...editingStudent,
                            academicBackground: { ...editingStudent.academicBackground, ieltsOverall: e.target.value },
                          })
                        }
                        className="w-full rounded-lg border border-border bg-background p-1.5 text-xs text-center font-bold"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground">Listening</span>
                      <input
                        type="text"
                        value={editingStudent.academicBackground.ieltsNblt.listening}
                        onChange={(e) =>
                          setEditingStudent({
                            ...editingStudent,
                            academicBackground: {
                              ...editingStudent.academicBackground,
                              ieltsNblt: { ...editingStudent.academicBackground.ieltsNblt, listening: e.target.value },
                            },
                          })
                        }
                        className="w-full rounded-lg border border-border bg-background p-1.5 text-xs text-center"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground">Reading</span>
                      <input
                        type="text"
                        value={editingStudent.academicBackground.ieltsNblt.reading}
                        onChange={(e) =>
                          setEditingStudent({
                            ...editingStudent,
                            academicBackground: {
                              ...editingStudent.academicBackground,
                              ieltsNblt: { ...editingStudent.academicBackground.ieltsNblt, reading: e.target.value },
                            },
                          })
                        }
                        className="w-full rounded-lg border border-border bg-background p-1.5 text-xs text-center"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground">Writing</span>
                      <input
                        type="text"
                        value={editingStudent.academicBackground.ieltsNblt.writing}
                        onChange={(e) =>
                          setEditingStudent({
                            ...editingStudent,
                            academicBackground: {
                              ...editingStudent.academicBackground,
                              ieltsNblt: { ...editingStudent.academicBackground.ieltsNblt, writing: e.target.value },
                            },
                          })
                        }
                        className="w-full rounded-lg border border-border bg-background p-1.5 text-xs text-center"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground">Speaking</span>
                      <input
                        type="text"
                        value={editingStudent.academicBackground.ieltsNblt.speaking}
                        onChange={(e) =>
                          setEditingStudent({
                            ...editingStudent,
                            academicBackground: {
                              ...editingStudent.academicBackground,
                              ieltsNblt: { ...editingStudent.academicBackground.ieltsNblt, speaking: e.target.value },
                            },
                          })
                        }
                        className="w-full rounded-lg border border-border bg-background p-1.5 text-xs text-center"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Financial Figures */}
              <div className="border border-border/80 rounded-2xl p-4 space-y-3">
                <p className="text-xs font-black uppercase text-muted-foreground">Financial Fee Tracking (BDT)</p>
                <div className="grid gap-3 sm:grid-cols-4">
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">Total Package</label>
                    <input
                      type="number"
                      value={editingStudent.financials.totalServiceFee}
                      onChange={(e) =>
                        setEditingStudent({
                          ...editingStudent,
                          financials: { ...editingStudent.financials, totalServiceFee: Number(e.target.value) },
                        })
                      }
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">Total Paid</label>
                    <input
                      type="number"
                      value={editingStudent.financials.totalPaid}
                      onChange={(e) =>
                        setEditingStudent({
                          ...editingStudent,
                          financials: { ...editingStudent.financials, totalPaid: Number(e.target.value) },
                        })
                      }
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">Total Due</label>
                    <input
                      type="number"
                      value={editingStudent.financials.totalDue}
                      onChange={(e) =>
                        setEditingStudent({
                          ...editingStudent,
                          financials: { ...editingStudent.financials, totalDue: Number(e.target.value) },
                        })
                      }
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">Current Due</label>
                    <input
                      type="number"
                      value={editingStudent.financials.currentDue}
                      onChange={(e) =>
                        setEditingStudent({
                          ...editingStudent,
                          financials: { ...editingStudent.financials, currentDue: Number(e.target.value) },
                        })
                      }
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="rounded-full px-5 py-2 text-xs font-bold text-muted-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2.5 text-xs font-bold shadow-soft transition"
                >
                  Save Student Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal / Detailed Credential & Log Manager for Selected Student */}
      {selectedStudentForDetails && (
        <StudentCredentialsAndLogModal
          student={selectedStudentForDetails}
          onClose={() => setSelectedStudentForDetails(null)}
          onUpdated={(updated) => {
            StudentStore.saveStudent(updated);
            setSelectedStudentForDetails(updated);
            loadStudents();
          }}
        />
      )}
    </div>
  );
}

// -------------------------------------------------------------
// MODAL: MANAGE CREDENTIALS & LOGS FOR A SPECIFIC STUDENT
// -------------------------------------------------------------
function StudentCredentialsAndLogModal({
  student,
  onClose,
  onUpdated,
}: {
  student: PaidStudent;
  onClose: () => void;
  onUpdated: (s: PaidStudent) => void;
}) {
  const [activeSubTab, setActiveSubTab] = useState<"credentials" | "logs">("credentials");

  // New Credential Form
  const [newCred, setNewCred] = useState<Partial<UniversityApplicationCredential>>({
    universityName: universities[0]?.name || "Politecnico di Milano",
    universitySlug: universities[0]?.slug || "polimi",
    subjectName: "",
    portalLink: "",
    userId: "",
    password: "",
    status: "Submitted",
    applicationFeeEur: 50,
    deadline: "",
    notes: "",
  });

  // New Log Form
  const [newLog, setNewLog] = useState<Partial<StudentActivityLog>>({
    title: "",
    description: "",
    category: "application",
  });

  const handleAddCredential = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCred.universityName || !newCred.subjectName || !newCred.userId || !newCred.password) {
      alert("Please fill all required credential fields.");
      return;
    }
    const cred: UniversityApplicationCredential = {
      id: `cred-${Date.now()}`,
      universityName: newCred.universityName || "University",
      universitySlug: newCred.universitySlug || "uni",
      subjectName: newCred.subjectName || "Subject",
      portalLink: newCred.portalLink || "https://universitaly.it",
      userId: newCred.userId || "",
      password: newCred.password || "",
      status: (newCred.status as any) || "Submitted",
      applicationFeeEur: Number(newCred.applicationFeeEur || 0),
      deadline: newCred.deadline || "TBA",
      notes: newCred.notes || "",
      updatedAt: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    };

    const updated: PaidStudent = {
      ...student,
      universityCredentials: [...(student.universityCredentials || []), cred],
      // Also ensure selectedUniversities includes this
      selectedUniversities: student.selectedUniversities.some((u) => u.slug === cred.universitySlug)
        ? student.selectedUniversities
        : [
            ...student.selectedUniversities,
            { slug: cred.universitySlug, universityName: cred.universityName, subjectName: cred.subjectName },
          ],
    };

    onUpdated(updated);
    setNewCred({
      universityName: universities[0]?.name || "",
      universitySlug: universities[0]?.slug || "",
      subjectName: "",
      portalLink: "",
      userId: "",
      password: "",
      status: "Submitted",
      applicationFeeEur: 50,
      deadline: "",
      notes: "",
    });
  };

  const handleDeleteCredential = (id: string) => {
    const updated: PaidStudent = {
      ...student,
      universityCredentials: student.universityCredentials.filter((c) => c.id !== id),
    };
    onUpdated(updated);
  };

  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLog.title || !newLog.description) return;
    const log: StudentActivityLog = {
      id: `log-${Date.now()}`,
      title: newLog.title || "",
      description: newLog.description || "",
      category: newLog.category || "application",
      timestamp: new Date().toLocaleDateString("en-GB") + " · Action Logged",
    };
    const updated: PaidStudent = {
      ...student,
      activityLogs: [log, ...(student.activityLogs || [])],
    };
    onUpdated(updated);
    setNewLog({ title: "", description: "", category: "application" });
  };

  const handleDeleteLog = (id: string) => {
    const updated: PaidStudent = {
      ...student,
      activityLogs: student.activityLogs.filter((l) => l.id !== id),
    };
    onUpdated(updated);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="w-full max-w-4xl rounded-3xl border border-border bg-card p-6 shadow-2xl animate-in zoom-in-95 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-border/60 pb-3">
          <div>
            <h3 className="text-lg font-bold text-foreground">
              {student.name} ({student.id}) · Application Controls
            </h3>
            <p className="text-xs text-muted-foreground">
              Manage applied university credentials and agency activity log.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground text-sm font-bold"
          >
            ✕ Close
          </button>
        </div>

        {/* Sub tabs */}
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => setActiveSubTab("credentials")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeSubTab === "credentials" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            }`}
          >
            Applied University Credentials ({student.universityCredentials?.length || 0})
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab("logs")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeSubTab === "logs" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            }`}
          >
            Activity Logs ({student.activityLogs?.length || 0})
          </button>
        </div>

        {/* SUBTAB 1: CREDENTIALS */}
        {activeSubTab === "credentials" && (
          <div className="mt-6 space-y-6">
            {/* Add Credential Form */}
            <form onSubmit={handleAddCredential} className="rounded-2xl border border-border bg-muted/30 p-4 space-y-3">
              <p className="text-xs font-black uppercase text-foreground">Add New University Application Credential</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">University Name</label>
                  <select
                    value={newCred.universitySlug}
                    onChange={(e) => {
                      const u = bySlug(e.target.value);
                      setNewCred({
                        ...newCred,
                        universitySlug: e.target.value,
                        universityName: u?.name || e.target.value,
                      });
                    }}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground font-semibold"
                  >
                    {universities.map((u) => (
                      <option key={u.slug} value={u.slug}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">Subject / Degree Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. MSc Data Science / BSc Economics"
                    value={newCred.subjectName}
                    onChange={(e) => setNewCred({ ...newCred, subjectName: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">Official Portal Link</label>
                  <input
                    type="url"
                    placeholder="https://apply.university.it"
                    value={newCred.portalLink}
                    onChange={(e) => setNewCred({ ...newCred, portalLink: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">User ID / Username</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 1098412 or email"
                    value={newCred.userId}
                    onChange={(e) => setNewCred({ ...newCred, userId: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">Password</label>
                  <input
                    type="text"
                    required
                    placeholder="Portal password"
                    value={newCred.password}
                    onChange={(e) => setNewCred({ ...newCred, password: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">Application Status</label>
                  <select
                    value={newCred.status}
                    onChange={(e) => setNewCred({ ...newCred, status: e.target.value as any })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                  >
                    <option value="Draft">Draft</option>
                    <option value="Submitted">Submitted</option>
                    <option value="Under Evaluation">Under Evaluation</option>
                    <option value="Pre-enrolled">Pre-enrolled</option>
                    <option value="Admitted">Admitted</option>
                    <option value="Waitlisted">Waitlisted</option>
                    <option value="Visa In-Progress">Visa In-Progress</option>
                    <option value="Visa Approved">Visa Approved</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">Fee (€)</label>
                  <input
                    type="number"
                    value={newCred.applicationFeeEur}
                    onChange={(e) => setNewCred({ ...newCred, applicationFeeEur: Number(e.target.value) })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">Intake Deadline</label>
                  <input
                    type="text"
                    placeholder="e.g. 15 Jan 2027"
                    value={newCred.deadline}
                    onChange={(e) => setNewCred({ ...newCred, deadline: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1">Counselor Notes</label>
                <input
                  type="text"
                  placeholder="e.g. Dossier uploaded, waiting for academic evaluation results."
                  value={newCred.notes}
                  onChange={(e) => setNewCred({ ...newCred, notes: e.target.value })}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                />
              </div>

              <button
                type="submit"
                className="rounded-xl bg-primary text-primary-foreground px-5 py-2 text-xs font-bold shadow-xs hover:opacity-90"
              >
                + Add University Credential
              </button>
            </form>

            {/* Existing Credentials List */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase text-muted-foreground">Current University Credentials</h4>
              {student.universityCredentials?.map((cred) => (
                <div key={cred.id} className="flex items-center justify-between rounded-2xl border border-border p-3.5 bg-card">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-foreground text-xs">{cred.universityName}</p>
                      <span className="rounded-md bg-primary/10 text-primary px-2 py-0.2 text-[10px] font-bold">
                        {cred.status}
                      </span>
                    </div>
                    <p className="text-xs text-primary font-semibold">{cred.subjectName}</p>
                    <p className="text-[11px] text-muted-foreground font-mono mt-1">
                      User: {cred.userId} | Pass: {cred.password} | Fee: €{cred.applicationFeeEur}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteCredential(cred.id)}
                    className="text-destructive hover:bg-destructive/10 p-2 rounded-lg"
                    title="Delete Credential"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SUBTAB 2: ACTIVITY LOGS */}
        {activeSubTab === "logs" && (
          <div className="mt-6 space-y-6">
            {/* Add Log Form */}
            <form onSubmit={handleAddLog} className="rounded-2xl border border-border bg-muted/30 p-4 space-y-3">
              <p className="text-xs font-black uppercase text-foreground">Record Action in Student Timeline</p>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-foreground mb-1">Action Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. DiploMe CIMEA Dossier Submitted"
                    value={newLog.title}
                    onChange={(e) => setNewLog({ ...newLog, title: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">Category</label>
                  <select
                    value={newLog.category}
                    onChange={(e) => setNewLog({ ...newLog, category: e.target.value as any })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                  >
                    <option value="application">Application</option>
                    <option value="cimea">CIMEA / Legalisation</option>
                    <option value="dsu">DSU Scholarship</option>
                    <option value="financial">Financial / Receipt</option>
                    <option value="visa">Visa Dossier</option>
                    <option value="system">System / Registration</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1">Details & Description</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Detailed description of what was done by the consultancy team..."
                  value={newLog.description}
                  onChange={(e) => setNewLog({ ...newLog, description: e.target.value })}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                />
              </div>

              <button
                type="submit"
                className="rounded-xl bg-primary text-primary-foreground px-5 py-2 text-xs font-bold shadow-xs hover:opacity-90"
              >
                + Post to Activity Log
              </button>
            </form>

            {/* Existing Logs */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase text-muted-foreground">Recorded Activity Timeline</h4>
              {student.activityLogs?.map((log) => (
                <div key={log.id} className="flex items-start justify-between rounded-2xl border border-border p-3.5 bg-card">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-muted-foreground">{log.timestamp}</span>
                      <span className="rounded-md bg-muted px-2 py-0.2 text-[10px] font-black uppercase text-foreground">
                        {log.category}
                      </span>
                    </div>
                    <p className="font-bold text-foreground text-xs mt-1">{log.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{log.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteLog(log.id)}
                    className="text-destructive hover:bg-destructive/10 p-2 rounded-lg"
                    title="Delete Log"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// 2. CREDENTIALS VAULT VIEW (Administrative Overview)
// -------------------------------------------------------------
function CredentialsVaultView() {
  const [students, setStudents] = useState<PaidStudent[]>([]);
  const [coAdmins, setCoAdmins] = useState<CoAdminUser[]>([]);
  const [search, setSearch] = useState("");
  const [visibleMap, setVisibleMap] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    setStudents(StudentStore.getStudents());
    setCoAdmins(StudentStore.getCoAdmins());
  }, []);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const toggleVisibility = (key: string) => {
    setVisibleMap((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const filteredStudents = useMemo(() => {
    if (!search.trim()) return students;
    const q = search.toLowerCase();
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.applicationEmail?.toLowerCase().includes(q)
    );
  }, [students, search]);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-amber-500" />
              <h2 className="text-lg font-bold text-foreground">Centralized Credentials Vault</h2>
              <span className="rounded-full bg-amber-100 text-amber-900 px-2.5 py-0.5 text-xs font-black">
                Confidential Staff Area
              </span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Master administrative directory of all Student Login IDs, Dedicated Application Gmails, University Application Portals, and Staff access accounts.
            </p>
          </div>

          <div className="relative max-w-xs w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search across all credentials..."
              className="w-full rounded-2xl border border-border bg-background pl-10 pr-4 py-2 text-xs text-foreground focus:ring-2 focus:ring-primary shadow-2xs"
            />
          </div>
        </div>
      </div>

      {/* 1. All Student Portal Logins & Application Gmails */}
      <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-xs">
        <h3 className="text-sm font-black uppercase tracking-wider text-primary mb-4">
          1. Paid Students: Portal Logins & Dedicated Application Gmails
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-muted text-muted-foreground">
              <tr>
                <th className="px-4 py-2.5 rounded-l-xl">Student</th>
                <th className="px-4 py-2.5">Portal Login ID</th>
                <th className="px-4 py-2.5">Portal Password</th>
                <th className="px-4 py-2.5">Dedicated Application Gmail</th>
                <th className="px-4 py-2.5 rounded-r-xl">Gmail Password</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filteredStudents.map((s) => {
                const isStudentPassVisible = visibleMap[`sp-${s.id}`];
                const isGmailPassVisible = visibleMap[`gp-${s.id}`];

                return (
                  <tr key={s.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <p className="font-bold text-foreground">{s.name}</p>
                      <span className="font-mono text-[10px] text-muted-foreground">{s.id}</span>
                    </td>

                    <td className="px-4 py-3 font-mono font-semibold text-foreground">
                      <div className="flex items-center gap-1.5">
                        <span>{s.email}</span>
                        <button
                          type="button"
                          onClick={() => handleCopy(s.email, `copy-se-${s.id}`)}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          {copiedKey === `copy-se-${s.id}` ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                        </button>
                      </div>
                    </td>

                    <td className="px-4 py-3 font-mono">
                      <div className="flex items-center gap-1.5">
                        <span>{isStudentPassVisible ? s.password : "••••••••"}</span>
                        <button
                          type="button"
                          onClick={() => toggleVisibility(`sp-${s.id}`)}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          {isStudentPassVisible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopy(s.password, `copy-sp-${s.id}`)}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          {copiedKey === `copy-sp-${s.id}` ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                        </button>
                      </div>
                    </td>

                    <td className="px-4 py-3 font-mono font-semibold text-foreground">
                      <div className="flex items-center gap-1.5">
                        <span>{s.applicationEmail || "Pending Creation"}</span>
                        {s.applicationEmail && (
                          <button
                            type="button"
                            onClick={() => handleCopy(s.applicationEmail, `copy-ge-${s.id}`)}
                            className="text-muted-foreground hover:text-foreground"
                          >
                            {copiedKey === `copy-ge-${s.id}` ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                          </button>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-3 font-mono">
                      <div className="flex items-center gap-1.5">
                        <span>{isGmailPassVisible ? s.applicationEmailPassword : "••••••••"}</span>
                        {s.applicationEmailPassword && (
                          <>
                            <button
                              type="button"
                              onClick={() => toggleVisibility(`gp-${s.id}`)}
                              className="text-muted-foreground hover:text-foreground"
                            >
                              {isGmailPassVisible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCopy(s.applicationEmailPassword, `copy-gp-${s.id}`)}
                              className="text-muted-foreground hover:text-foreground"
                            >
                              {copiedKey === `copy-gp-${s.id}` ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. All University Application Portals Credentials */}
      <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-xs">
        <h3 className="text-sm font-black uppercase tracking-wider text-primary mb-4">
          2. Applied University Admission Portals Credentials
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-muted text-muted-foreground">
              <tr>
                <th className="px-4 py-2.5 rounded-l-xl">Student</th>
                <th className="px-4 py-2.5">University & Degree</th>
                <th className="px-4 py-2.5">Portal User ID</th>
                <th className="px-4 py-2.5">Portal Password</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5 rounded-r-xl">Portal URL</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filteredStudents.flatMap((s) =>
                s.universityCredentials.map((cred) => {
                  const isVisible = visibleMap[`cp-${cred.id}`];
                  return (
                    <tr key={cred.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <span className="font-bold text-foreground">{s.name}</span>
                        <p className="text-[10px] text-muted-foreground font-mono">{s.id}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-bold text-foreground">{cred.universityName}</p>
                        <p className="text-primary font-semibold text-[11px]">{cred.subjectName}</p>
                      </td>
                      <td className="px-4 py-3 font-mono font-bold text-foreground">
                        <div className="flex items-center gap-1.5">
                          <span>{cred.userId}</span>
                          <button
                            type="button"
                            onClick={() => handleCopy(cred.userId, `u-${cred.id}`)}
                            className="text-muted-foreground hover:text-foreground"
                          >
                            {copiedKey === `u-${cred.id}` ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono">
                        <div className="flex items-center gap-1.5">
                          <span>{isVisible ? cred.password : "••••••••"}</span>
                          <button
                            type="button"
                            onClick={() => toggleVisibility(`cp-${cred.id}`)}
                            className="text-muted-foreground hover:text-foreground"
                          >
                            {isVisible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopy(cred.password, `p-${cred.id}`)}
                            className="text-muted-foreground hover:text-foreground"
                          >
                            {copiedKey === `p-${cred.id}` ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-primary/10 text-primary px-2 py-0.5 text-[10px] font-bold">
                          {cred.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <a
                          href={cred.portalLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-primary hover:underline font-bold"
                        >
                          <span>Open ↗</span>
                        </a>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Co-Admin & Staff Logins */}
      <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-xs">
        <h3 className="text-sm font-black uppercase tracking-wider text-primary mb-4">
          3. Staff & Co-Admin System Accounts
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-muted text-muted-foreground">
              <tr>
                <th className="px-4 py-2.5 rounded-l-xl">Staff Name</th>
                <th className="px-4 py-2.5">Staff Email</th>
                <th className="px-4 py-2.5">Staff Password</th>
                <th className="px-4 py-2.5">Assigned Role</th>
                <th className="px-4 py-2.5 rounded-r-xl">Account Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {coAdmins.map((a) => {
                const isVisible = visibleMap[`ap-${a.id}`];
                return (
                  <tr key={a.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-bold text-foreground">{a.name}</td>
                    <td className="px-4 py-3 font-mono">{a.email}</td>
                    <td className="px-4 py-3 font-mono">
                      <div className="flex items-center gap-1.5">
                        <span>{isVisible ? a.password : "••••••••"}</span>
                        <button
                          type="button"
                          onClick={() => toggleVisibility(`ap-${a.id}`)}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          {isVisible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopy(a.password, `cp-${a.id}`)}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          {copiedKey === `cp-${a.id}` ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-blue-100 text-blue-900 px-2 py-0.5 text-[10px] font-bold">
                        {a.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${a.status === "Active" ? "bg-emerald-100 text-emerald-900" : "bg-destructive/10 text-destructive"}`}>
                        {a.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// 3. CO-ADMIN & STAFF VIEW (Add / Edit Co-Admins)
// -------------------------------------------------------------
function CoAdminsAdminView() {
  const [coAdmins, setCoAdmins] = useState<CoAdminUser[]>([]);
  const [editingAdmin, setEditingAdmin] = useState<CoAdminUser | null>(null);
  const [isNew, setIsNew] = useState(false);

  const loadCoAdmins = () => {
    setCoAdmins(StudentStore.getCoAdmins());
  };

  useEffect(() => {
    loadCoAdmins();
  }, []);

  const handleStartNew = () => {
    const empty: CoAdminUser = {
      id: `admin-${Date.now()}`,
      name: "",
      email: "",
      password: "Counselor@2026",
      role: "Senior Counselor",
      phone: "+880 1",
      status: "Active",
      createdAt: new Date().toLocaleDateString("en-GB"),
    };
    setEditingAdmin(empty);
    setIsNew(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAdmin) return;
    StudentStore.saveCoAdmin(editingAdmin);
    setEditingAdmin(null);
    setIsNew(false);
    loadCoAdmins();
  };

  const handleDelete = (id: string) => {
    if (confirm("Delete this staff member?")) {
      StudentStore.deleteCoAdmin(id);
      loadCoAdmins();
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-border/80 bg-card p-5 shadow-xs flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-foreground">Euro-Bangla Staff & Co-Administrators</h2>
          <p className="text-xs text-muted-foreground">Manage authorized counselors, visa specialists, and admin roles.</p>
        </div>
        <button
          type="button"
          onClick={handleStartNew}
          className="inline-flex items-center gap-1.5 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2.5 text-xs font-bold shadow-soft transition btn-interactive"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Co-Admin / Staff</span>
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {coAdmins.map((a) => (
          <div key={a.id} className="rounded-3xl border border-border/80 bg-card p-5 shadow-soft">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-bold text-foreground text-sm">{a.name}</h3>
                <span className="rounded-full bg-primary/10 text-primary px-2 py-0.2 text-[10px] font-bold">
                  {a.role}
                </span>
              </div>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-black ${a.status === "Active" ? "bg-emerald-100 text-emerald-800" : "bg-destructive/10 text-destructive"}`}>
                {a.status}
              </span>
            </div>

            <div className="mt-4 space-y-1.5 text-xs text-muted-foreground font-mono">
              <p>Email: <span className="text-foreground">{a.email}</span></p>
              <p>Phone: <span className="text-foreground">{a.phone}</span></p>
              <p>Added: <span className="text-foreground">{a.createdAt}</span></p>
            </div>

            <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => {
                  setEditingAdmin(a);
                  setIsNew(false);
                }}
                className="text-primary font-bold hover:underline"
              >
                Edit Details
              </button>
              <button
                type="button"
                onClick={() => handleDelete(a.id)}
                className="text-destructive hover:underline"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {editingAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <h3 className="text-base font-bold text-foreground">
                {isNew ? "Add Staff / Co-Admin" : "Edit Staff Account"}
              </h3>
              <button onClick={() => setEditingAdmin(null)} className="text-xs font-bold text-muted-foreground">✕</button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-foreground mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={editingAdmin.name}
                  onChange={(e) => setEditingAdmin({ ...editingAdmin, name: e.target.value })}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1">Staff Email</label>
                <input
                  type="email"
                  required
                  value={editingAdmin.email}
                  onChange={(e) => setEditingAdmin({ ...editingAdmin, email: e.target.value })}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1">Password</label>
                <input
                  type="text"
                  required
                  value={editingAdmin.password}
                  onChange={(e) => setEditingAdmin({ ...editingAdmin, password: e.target.value })}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1">Role</label>
                <select
                  value={editingAdmin.role}
                  onChange={(e) => setEditingAdmin({ ...editingAdmin, role: e.target.value as any })}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground font-semibold"
                >
                  <option value="Super Admin">Super Admin</option>
                  <option value="Co-Admin">Co-Admin</option>
                  <option value="Senior Counselor">Senior Counselor</option>
                  <option value="Visa Specialist">Visa Specialist</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1">Phone</label>
                <input
                  type="text"
                  value={editingAdmin.phone}
                  onChange={(e) => setEditingAdmin({ ...editingAdmin, phone: e.target.value })}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1">Status</label>
                <select
                  value={editingAdmin.status}
                  onChange={(e) => setEditingAdmin({ ...editingAdmin, status: e.target.value as any })}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingAdmin(null)}
                  className="px-4 py-2 text-xs text-muted-foreground"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-primary text-primary-foreground px-5 py-2 text-xs font-bold shadow-soft"
                >
                  Save Staff Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// 4. DEADLINES & CALLS ADMIN VIEW (Keeps existing deadline CRUD)
// -------------------------------------------------------------
function DeadlinesAdminView({ callsQuery }: { callsQuery: any }) {
  const qc = useQueryClient();
  const [form, setForm] = useState<typeof emptyCall & { id?: string }>(emptyCall);
  const [err, setErr] = useState("");

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin-calls"] });
    qc.invalidateQueries({ queryKey: ["calls"] });
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    const row = {
      ...form,
      open_date: form.open_date || null,
      close_date: form.close_date || null,
      fee: form.fee || null,
      portal_url: form.portal_url || null,
      notes: form.notes || null,
    };
    const { id, ...rest } = row;
    const { error } = id
      ? await supabase.from("application_calls").update(rest).eq("id", id)
      : await supabase.from("application_calls").insert(rest);
    if (error) return setErr(error.message);
    setForm(emptyCall);
    refresh();
  };

  const del = async (id: string) => {
    if (confirm("Delete this admission call?")) {
      await supabase.from("application_calls").delete().eq("id", id);
      refresh();
    }
  };

  const set = (k: keyof typeof emptyCall) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [k]: e.target.value });

  return (
    <div className="space-y-6">
      <form onSubmit={save} className="grid gap-3 rounded-3xl border border-border/80 bg-card p-6 shadow-xs md:grid-cols-4">
        <label className="grid gap-1 text-xs font-bold text-foreground md:col-span-2">
          University
          <select value={form.university_slug} onChange={set("university_slug")} className="rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold">
            {universities.map((u) => (
              <option key={u.slug} value={u.slug}>{u.name}</option>
            ))}
          </select>
        </label>

        <label className="grid gap-1 text-xs font-bold text-foreground">
          Call Round
          <select value={form.call_name} onChange={set("call_name")} className="rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold">
            {["First Call", "Second Call", "Third Call", "Fourth Call", "Fifth Call", "Sixth Call", "Rolling"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>

        <label className="grid gap-1 text-xs font-bold text-foreground">
          Level / Degree
          <input value={form.level} onChange={set("level")} className="rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground" />
        </label>

        <label className="grid gap-1 text-xs font-bold text-foreground">
          Opens Date
          <input type="date" value={form.open_date} onChange={set("open_date")} className="rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground" />
        </label>

        <label className="grid gap-1 text-xs font-bold text-foreground">
          Deadline Date
          <input type="date" value={form.close_date} onChange={set("close_date")} className="rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground" />
        </label>

        <label className="grid gap-1 text-xs font-bold text-foreground">
          Application Fee (€)
          <input value={form.fee} onChange={set("fee")} placeholder="e.g. €50 or Free" className="rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground" />
        </label>

        <label className="grid gap-1 text-xs font-bold text-foreground">
          Official Portal Link
          <input type="url" value={form.portal_url} onChange={set("portal_url")} placeholder="https://..." className="rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground" />
        </label>

        <label className="grid gap-1 text-xs font-bold text-foreground md:col-span-3">
          Counselor & Requirements Notes
          <input value={form.notes} onChange={set("notes")} placeholder="e.g. MOI accepted for Master's. Dhaka Embassy requires IELTS 6.0." className="rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground" />
        </label>

        <div className="flex items-end gap-2">
          <button type="submit" className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2.5 text-xs font-bold shadow-soft transition">
            {form.id ? "Update Call" : "+ Add Call"}
          </button>
          {form.id && (
            <button type="button" onClick={() => setForm(emptyCall)} className="text-xs text-muted-foreground font-semibold">
              Cancel
            </button>
          )}
        </div>
        {err && <p className="text-xs font-bold text-destructive md:col-span-4">{err}</p>}
      </form>

      <div className="overflow-x-auto rounded-3xl border border-border/80 bg-card shadow-xs">
        <table className="w-full text-xs text-left">
          <thead className="bg-muted text-muted-foreground">
            <tr>
              {["University", "Call Round", "Opens", "Deadline", "Status", "Actions"].map((h) => (
                <th key={h} className="px-4 py-2.5 font-bold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {sortCalls(callsQuery.data ?? []).map((c) => (
              <tr key={c.id} className="hover:bg-muted/30">
                <td className="px-4 py-3 font-bold text-foreground">{bySlug(c.university_slug)?.name ?? c.university_slug}</td>
                <td className="px-4 py-3">{c.call_name} · {c.level}</td>
                <td className="px-4 py-3 text-muted-foreground">{c.open_date ?? "—"}</td>
                <td className="px-4 py-3 text-foreground font-semibold">{c.close_date ?? "—"}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-primary/10 text-primary px-2 py-0.5 text-[10px] font-bold">
                    {STATUS_LABEL[callStatus(c)]}
                  </span>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <button
                    onClick={() =>
                      setForm({
                        id: c.id,
                        university_slug: c.university_slug,
                        call_name: c.call_name,
                        level: c.level,
                        open_date: c.open_date ?? "",
                        close_date: c.close_date ?? "",
                        fee: c.fee ?? "",
                        portal_url: c.portal_url ?? "",
                        notes: c.notes ?? "",
                      })
                    }
                    className="text-primary font-bold hover:underline mr-3"
                  >
                    Edit
                  </button>
                  <button onClick={() => del(c.id)} className="text-destructive font-bold hover:underline">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
