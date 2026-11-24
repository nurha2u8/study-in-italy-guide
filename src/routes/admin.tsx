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
import logo from "@/assets/euro-bangla-logo.png";
import { sortCalls, callStatus, STATUS_LABEL, type CallRow } from "@/lib/deadlines";
import {
  StudentStore,
  type PaidStudent,
  type CoAdminUser,
  type UniversityApplicationCredential,
  type StudentActivityLog,
  type CimeaRequest,
  type StudentDocumentItem,
  DEFAULT_DOCUMENT_CHECKLIST,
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
  FileText,
  WhatsAppIcon,
  RotateCcw,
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
  const navigate = useNavigate();
  const [staffSession, setStaffSession] = useState<CoAdminUser | null>(null);
  const [supabaseUser, setSupabaseUser] = useState<SupabaseAuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    // Verify Server-Side Session via /api/portal/me
    fetch("/api/portal/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (!data || !data.ok || data.role === "student") {
          window.location.replace("/login");
          return;
        }

        setStaffSession({
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
          role: data.user.role || "Super Admin",
          phone: data.user.phone || "",
          status: "Active",
          createdAt: "",
        });

        // Background sync students from D1
        StudentStore.syncWithServer().catch(() => {});
        setLoading(false);
      })
      .catch(() => {
        if (active) window.location.replace("/login");
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
          <span className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></span>
          <span>Verifying administrative authorization...</span>
        </div>
      </div>
    );
  }

  // If not logged in as staff or admin, show secure redirect screen
  if (!staffSession && !supabaseUser) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
        <div className="rounded-3xl border border-border/80 bg-card p-8 sm:p-12 text-center shadow-soft max-w-md w-full animate-in fade-in-50">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive mb-4">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h2 className="text-xl font-extrabold text-foreground">Restricted Administrative Area</h2>
          <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
            This control center requires verified counselor or administrator authentication. Redirecting to the secure login gateway...
          </p>
          <div className="mt-6">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-2xl bg-primary text-primary-foreground px-6 py-2.5 text-xs font-bold shadow-soft hover:opacity-90 transition btn-interactive"
            >
              <span>Go to Portal Login</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminDashboard
      staff={staffSession}
      supabaseUser={supabaseUser}
      onLogout={async () => {
        try {
          await fetch("/api/portal/logout", { method: "POST" });
        } catch {
          // Ignore
        }
        StudentStore.staffLogout();
        setStaffSession(null);
        setSupabaseUser(null);
        window.location.replace("/login");
      }}
    />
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

  // Load reactive store data for top KPI stats
  const [allStudents, setAllStudents] = useState<PaidStudent[]>([]);
  const [allCoAdmins, setAllCoAdmins] = useState<CoAdminUser[]>([]);

  useEffect(() => {
    const loadData = () => {
      setAllStudents(StudentStore.getStudents());
      setAllCoAdmins(StudentStore.getCoAdmins());
    };
    loadData();
    window.addEventListener("eb_store_updated", loadData);
    return () => window.removeEventListener("eb_store_updated", loadData);
  }, []);

  const totalRevenue = useMemo(
    () => allStudents.reduce((acc, s) => acc + (s.financials?.totalPaid || 0), 0),
    [allStudents]
  );
  const totalReceivable = useMemo(
    () => allStudents.reduce((acc, s) => acc + (s.financials?.totalDue || 0), 0),
    [allStudents]
  );
  const totalPortals = useMemo(
    () => allStudents.reduce((acc, s) => acc + (s.universityCredentials?.length || 0), 0),
    [allStudents]
  );
  const pendingCimeaCount = useMemo(
    () =>
      allStudents.filter(
        (s) => s.cimeaRequest?.status === "Requested" || s.cimeaRequest?.status === "Payment Pending"
      ).length,
    [allStudents]
  );

  // Calls query for Deadlines tab
  const calls = useQuery({
    queryKey: ["admin-calls"],
    queryFn: async () => ((await supabase.from("application_calls").select("*")).data ?? []) as CallRow[],
  });

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-slate-900 antialiased">
      {/* Professional Portal Top Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 px-3 sm:px-6 py-3 shadow-2xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={logo}
              alt="Euro-Bangla"
              className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl object-contain border border-slate-200 shadow-2xs shrink-0 bg-white p-0.5"
            />
            <div className="flex items-center gap-2 min-w-0">
              <h1 className="font-extrabold text-sm sm:text-base text-slate-900 truncate">
                Admin Control Center
              </h1>
              <span className="rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 sm:px-2.5 py-0.5 text-[10px] sm:text-xs font-bold shrink-0">
                {staff?.role || "Administrator"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/student"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 min-h-[40px] text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-2xs"
            >
              <span>View Student Portal</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
            <button
              type="button"
              onClick={onLogout}
              className="rounded-xl border border-slate-200 hover:border-red-300 bg-white hover:bg-red-50 text-slate-700 hover:text-red-700 px-3.5 py-1.5 min-h-[40px] text-xs font-bold transition shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 py-6 pb-28 lg:pb-16 space-y-6">
        {/* KPI & Navigation Shell */}
        <div className="rounded-3xl border border-border/80 bg-card p-4 sm:p-6 shadow-soft">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="text-xs text-muted-foreground">
                Authorized Session: <strong className="text-foreground">{staff?.name || supabaseUser?.email}</strong> ({staff?.email || "Super Admin"})
              </p>
            </div>
          </div>

          {/* TOP KPI SUMMARY STRIP */}
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
            <div className="rounded-2xl border border-border/80 bg-background/80 p-3 sm:p-4 shadow-2xs">
              <div className="flex items-center justify-between text-muted-foreground mb-1">
                <span className="text-[10px] font-black uppercase tracking-wider">Paid Students</span>
                <GraduationCap className="h-3.5 w-3.5 text-primary" />
              </div>
              <p className="text-lg sm:text-xl font-black text-foreground tabular-nums truncate">{allStudents.length}</p>
              <p className="text-[10px] text-emerald-600 font-bold mt-0.5 truncate">Enrolled Dossiers</p>
            </div>

            <div className="rounded-2xl border border-emerald-300 bg-emerald-50/50 dark:bg-emerald-950/30 p-3 sm:p-4 shadow-2xs">
              <div className="flex items-center justify-between text-emerald-800 dark:text-emerald-300 mb-1">
                <span className="text-[10px] font-black uppercase tracking-wider">Total Revenue</span>
                <Coins className="h-3.5 w-3.5" />
              </div>
              <p className="text-lg sm:text-xl font-black text-emerald-700 dark:text-emerald-300 tabular-nums truncate">
                ৳{totalRevenue.toLocaleString()}
              </p>
              <p className="text-[10px] text-emerald-700/80 font-bold mt-0.5 truncate">Collected Total</p>
            </div>

            <div className="rounded-2xl border border-amber-300 bg-amber-50/50 dark:bg-amber-950/30 p-3 sm:p-4 shadow-2xs">
              <div className="flex items-center justify-between text-amber-900 dark:text-amber-300 mb-1">
                <span className="text-[10px] font-black uppercase tracking-wider">Receivables</span>
                <Clock className="h-3.5 w-3.5" />
              </div>
              <p className="text-lg sm:text-xl font-black text-amber-800 dark:text-amber-300 tabular-nums truncate">
                ৳{totalReceivable.toLocaleString()}
              </p>
              <p className="text-[10px] text-amber-700 font-bold mt-0.5 truncate">Pending Dues</p>
            </div>

            <div className="rounded-2xl border border-border/80 bg-background/80 p-3 sm:p-4 shadow-2xs">
              <div className="flex items-center justify-between text-muted-foreground mb-1">
                <span className="text-[10px] font-black uppercase tracking-wider">Portals</span>
                <Lock className="h-3.5 w-3.5 text-purple-600" />
              </div>
              <p className="text-lg sm:text-xl font-black text-foreground tabular-nums truncate">{totalPortals}</p>
              <p className="text-[10px] text-purple-600 font-bold mt-0.5 truncate">Credentials Vault</p>
            </div>

            <div className="rounded-2xl border border-border/80 bg-background/80 p-3 sm:p-4 shadow-2xs">
              <div className="flex items-center justify-between text-muted-foreground mb-1">
                <span className="text-[10px] font-black uppercase tracking-wider">CIMEA Actions</span>
                <ShieldCheck className="h-3.5 w-3.5 text-amber-600" />
              </div>
              <p className="text-lg sm:text-xl font-black text-foreground tabular-nums truncate">{pendingCimeaCount}</p>
              <p className="text-[10px] text-amber-600 font-bold mt-0.5 truncate">Pending Review</p>
            </div>

            <div className="rounded-2xl border border-border/80 bg-background/80 p-3 sm:p-4 shadow-2xs">
              <div className="flex items-center justify-between text-muted-foreground mb-1">
                <span className="text-[10px] font-black uppercase tracking-wider">Staff Team</span>
                <User className="h-3.5 w-3.5 text-blue-600" />
              </div>
              <p className="text-lg sm:text-xl font-black text-foreground tabular-nums truncate">{allCoAdmins.length}</p>
              <p className="text-[10px] text-blue-600 font-bold mt-0.5 truncate">Active Counselors</p>
            </div>
          </div>

          {/* Horizontally scrollable single pill bar */}
          <div className="mt-6 flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth pb-1 pt-4 border-t border-border/60">
          <button
            type="button"
            onClick={() => setActiveTab("students")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition shrink-0 whitespace-nowrap btn-interactive ${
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
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition shrink-0 whitespace-nowrap btn-interactive ${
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
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition shrink-0 whitespace-nowrap btn-interactive ${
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
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition shrink-0 whitespace-nowrap btn-interactive ${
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
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition shrink-0 whitespace-nowrap btn-interactive ${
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
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition shrink-0 whitespace-nowrap btn-interactive ${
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

  // Lock body scroll when modal is open
  useEffect(() => {
    if (editingStudent || selectedStudentForDetails) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [editingStudent, selectedStudentForDetails]);

  // Password visibility & copy state
  const [visiblePassMap, setVisiblePassMap] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const togglePassVisibility = (id: string) => {
    setVisiblePassMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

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

              {/* Dedicated Application Gmail & Password Card */}
              <div className="mt-3 rounded-2xl border border-border/80 bg-background/80 p-3 text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                    <Mail className="h-3 w-3 text-primary" />
                    <span>Dedicated Application Gmail</span>
                  </span>
                  {s.applicationEmail ? (
                    <span className="rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.2 text-[9px] font-black">
                      SUBMITTED
                    </span>
                  ) : (
                    <span className="rounded-full bg-amber-100 text-amber-800 px-2 py-0.2 text-[9px] font-black">
                      AWAITING STUDENT
                    </span>
                  )}
                </div>
                {s.applicationEmail ? (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono font-bold text-foreground truncate">{s.applicationEmail}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(s.applicationEmail, `email-${s.id}`)}
                        className="p-1 hover:text-primary transition"
                        title="Copy Application Gmail"
                      >
                        {copiedKey === `email-${s.id}` ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                    {s.applicationEmailPassword && (
                      <div className="flex items-center justify-between gap-1 text-[11px] text-muted-foreground">
                        <span className="font-mono">
                          Pass: {visiblePassMap[s.id] ? s.applicationEmailPassword : "••••••••••••"}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => togglePassVisibility(s.id)}
                            className="p-1 hover:text-foreground"
                          >
                            {visiblePassMap[s.id] ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopy(s.applicationEmailPassword, `pass-${s.id}`)}
                            className="p-1 hover:text-primary"
                            title="Copy Password"
                          >
                            {copiedKey === `pass-${s.id}` ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-[11px] text-muted-foreground italic">
                    Student hasn't provided dedicated Gmail yet (Provided from student's "About Me" tab).
                  </p>
                )}
              </div>

              {/* CIMEA Verification Status */}
              {s.cimeaRequest && s.cimeaRequest.status !== "Not Requested" && (
                <div className="mt-2.5 flex items-center justify-between rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-3 py-1.5 text-xs">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-amber-600" />
                    <span className="font-bold text-amber-900 dark:text-amber-300">
                      CIMEA ({s.cimeaRequest.serviceType === "urgent" ? "Urgent €400" : "Normal €300"}):
                    </span>
                  </div>
                  <span className="font-black text-amber-800 dark:text-amber-200">
                    {s.cimeaRequest.status}
                  </span>
                </div>
              )}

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
            <div className="mt-4 pt-3 border-t border-border/60 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedStudentForDetails(s)}
                  className="text-primary font-bold hover:underline"
                >
                  Manage Credentials & Logs ({s.universityCredentials?.length || 0}) →
                </button>
                <button
                  type="button"
                  onClick={() => {
                    StudentStore.saveStudentSession(s);
                    window.location.href = "/student";
                  }}
                  className="text-emerald-700 font-bold hover:underline flex items-center gap-1"
                  title="Switch session and preview Student Portal"
                >
                  <span>Portal View</span>
                  <ExternalLink className="h-3 w-3" />
                </button>
              </div>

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
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-3xl border border-border bg-card p-4 sm:p-6 shadow-2xl animate-in zoom-in-95 max-h-[90dvh] overflow-y-auto">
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
  const [activeSubTab, setActiveSubTab] = useState<
    "credentials" | "cimea" | "documents" | "gmail" | "logs" | "dossier"
  >("credentials");

  // Credential Inline Edit State
  const [editingCredId, setEditingCredId] = useState<string | null>(null);
  const [editCredForm, setEditCredForm] = useState<Partial<UniversityApplicationCredential>>({});

  // Show/Hide Password Map & Copied feedback
  const [visiblePassMap, setVisiblePassMap] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const togglePassVisibility = (id: string) => {
    setVisiblePassMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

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

  // Dedicated Gmail Form
  const [gmailEmail, setGmailEmail] = useState(student.applicationEmail || "");
  const [gmailPassword, setGmailPassword] = useState(student.applicationEmailPassword || "");
  const [showGmailPass, setShowGmailPass] = useState(false);

  // CIMEA Form
  const [cimeaStatus, setCimeaStatus] = useState<CimeaRequest["status"]>(
    student.cimeaRequest?.status || "Not Requested"
  );
  const [cimeaServiceType, setCimeaServiceType] = useState<"normal" | "urgent">(
    student.cimeaRequest?.serviceType || "normal"
  );
  const [cimeaNotes, setCimeaNotes] = useState(student.cimeaRequest?.notes || "");
  const [cimeaReceipt, setCimeaReceipt] = useState(student.cimeaRequest?.receiptNumber || "");

  // New Log Form
  const [newLog, setNewLog] = useState<Partial<StudentActivityLog>>({
    title: "",
    description: "",
    category: "application",
  });

  // 1. ADD CREDENTIAL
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
      portalLink: newCred.portalLink || `https://${newCred.universitySlug || "uni"}.it`,
      userId: newCred.userId || "",
      password: newCred.password || "",
      status: (newCred.status as any) || "Submitted",
      applicationFeeEur: Number(newCred.applicationFeeEur || 0),
      deadline: newCred.deadline || "TBA",
      notes: newCred.notes || "",
      updatedAt: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    };

    const newLogItem: StudentActivityLog = {
      id: `log-${Date.now()}`,
      title: `Credential Configured: ${cred.universityName}`,
      description: `Official credentials and portal link created for ${cred.subjectName}.`,
      timestamp: new Date().toLocaleDateString("en-GB") + " · Admin Update",
      category: "application",
    };

    const updated: PaidStudent = {
      ...student,
      universityCredentials: [...(student.universityCredentials || []), cred],
      selectedUniversities: student.selectedUniversities.some((u) => u.slug === cred.universitySlug)
        ? student.selectedUniversities
        : [
            ...student.selectedUniversities,
            { slug: cred.universitySlug, universityName: cred.universityName, subjectName: cred.subjectName },
          ],
      activityLogs: [newLogItem, ...(student.activityLogs || [])],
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

  // 2. START EDITING AN EXISTING CREDENTIAL
  const handleStartEditCred = (cred: UniversityApplicationCredential) => {
    setEditingCredId(cred.id);
    setEditCredForm({ ...cred });
  };

  // 3. SAVE EDITED CREDENTIAL
  const handleSaveEditCred = (credId: string) => {
    const updatedCredentials = (student.universityCredentials || []).map((c) => {
      if (c.id === credId) {
        return {
          ...c,
          ...editCredForm,
          updatedAt: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
        } as UniversityApplicationCredential;
      }
      return c;
    });

    const target = updatedCredentials.find((c) => c.id === credId);
    const newLogItem: StudentActivityLog = {
      id: `log-${Date.now()}`,
      title: `Updated Credentials: ${target?.universityName || "University"}`,
      description: `Portal User ID and status updated (${target?.status || "Updated"}).`,
      timestamp: new Date().toLocaleDateString("en-GB") + " · Admin Update",
      category: "application",
    };

    const updated: PaidStudent = {
      ...student,
      universityCredentials: updatedCredentials,
      activityLogs: [newLogItem, ...(student.activityLogs || [])],
    };

    onUpdated(updated);
    setEditingCredId(null);
    setEditCredForm({});
  };

  // 4. DELETE CREDENTIAL
  const handleDeleteCredential = (id: string) => {
    if (!confirm("Are you sure you want to delete this credential card?")) return;
    const cred = student.universityCredentials.find((c) => c.id === id);
    const updated: PaidStudent = {
      ...student,
      universityCredentials: student.universityCredentials.filter((c) => c.id !== id),
      activityLogs: [
        {
          id: `log-${Date.now()}`,
          title: `Removed Credential: ${cred?.universityName || "University"}`,
          description: `Application portal record removed by administrator.`,
          timestamp: new Date().toLocaleDateString("en-GB") + " · Removed",
          category: "application",
        },
        ...(student.activityLogs || []),
      ],
    };
    onUpdated(updated);
  };

  // 5. UPDATE GMAIL
  const handleSaveGmail = (e: React.FormEvent) => {
    e.preventDefault();
    const newLogItem: StudentActivityLog = {
      id: `log-${Date.now()}`,
      title: "Application Gmail Credentials Updated",
      description: `Official application email recorded as ${gmailEmail}.`,
      timestamp: new Date().toLocaleDateString("en-GB") + " · Verified",
      category: "system",
    };
    const updated: PaidStudent = {
      ...student,
      applicationEmail: gmailEmail,
      applicationEmailPassword: gmailPassword,
      activityLogs: [newLogItem, ...(student.activityLogs || [])],
    };
    onUpdated(updated);
    alert("Application Gmail credentials saved successfully!");
  };

  // 6. UPDATE CIMEA
  const handleSaveCimea = (e: React.FormEvent) => {
    e.preventDefault();
    const fee = cimeaServiceType === "urgent" ? 400 : 300;
    const newReq: CimeaRequest = {
      status: cimeaStatus,
      serviceType: cimeaServiceType,
      feeEur: fee,
      requestedAt: student.cimeaRequest?.requestedAt || new Date().toLocaleDateString("en-GB"),
      receiptNumber: cimeaReceipt,
      notes: cimeaNotes,
    };
    const newLogItem: StudentActivityLog = {
      id: `log-${Date.now()}`,
      title: `CIMEA Status Updated: ${cimeaStatus}`,
      description: `CIMEA (${cimeaServiceType.toUpperCase()} - €${fee}) updated. Receipt: ${cimeaReceipt || "N/A"}.`,
      timestamp: new Date().toLocaleDateString("en-GB") + " · Counselor Action",
      category: "cimea",
    };
    const updated: PaidStudent = {
      ...student,
      cimeaRequest: newReq,
      activityLogs: [newLogItem, ...(student.activityLogs || [])],
    };
    onUpdated(updated);
    alert("CIMEA Request status updated!");
  };

  // 7. TOGGLE DOCUMENT VERIFICATION
  const handleToggleDocStatus = (docId: string, currentStatus: string) => {
    const newStatus = currentStatus === "Verified" ? "Pending" : "Verified";
    const docs = student.documentsChecklist || DEFAULT_DOCUMENT_CHECKLIST;
    const updatedDocs = docs.map((d) => (d.id === docId ? { ...d, status: newStatus as any } : d));
    const targetDoc = docs.find((d) => d.id === docId);

    const newLogItem: StudentActivityLog = {
      id: `log-${Date.now()}`,
      title: `Document ${newStatus}: ${targetDoc?.title || "Item"}`,
      description: `Document status updated by counselor.`,
      timestamp: new Date().toLocaleDateString("en-GB") + " · Verified",
      category: "application",
    };

    const updated: PaidStudent = {
      ...student,
      documentsChecklist: updatedDocs,
      activityLogs: [newLogItem, ...(student.activityLogs || [])],
    };
    onUpdated(updated);
  };

  // 8. ADD LOG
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

  // 9. DELETE LOG
  const handleDeleteLog = (id: string) => {
    const updated: PaidStudent = {
      ...student,
      activityLogs: student.activityLogs.filter((l) => l.id !== id),
    };
    onUpdated(updated);
  };

  const docsList = student.documentsChecklist || DEFAULT_DOCUMENT_CHECKLIST;
  const verifiedCount = docsList.filter((d) => d.status === "Verified").length;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto">
      <div className="w-full max-w-5xl rounded-3xl border border-border bg-card p-4 sm:p-6 shadow-2xl animate-in zoom-in-95 max-h-[90dvh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border/60 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-foreground">
                {student.name} ({student.id})
              </h3>
              <span className="rounded-full bg-primary/10 text-primary border border-primary/20 px-2.5 py-0.5 text-xs font-bold">
                {student.degreeLevel} Applicant
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Admin & Counselor Dossier Control Center · Live Synchronization with Student Portal
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-muted/60 hover:bg-muted p-2 text-muted-foreground hover:text-foreground text-sm font-bold transition"
          >
            ✕ Close
          </button>
        </div>

        {/* QUICK ACCESS: DEDICATED APPLICATION GMAIL & PASSWORD BANNER */}
        <div className="mt-3 rounded-2xl border border-primary/20 bg-primary/5 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold shadow-2xs">
              <Mail className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">
                Dedicated Application Gmail (Provided by Student in About Me)
              </p>
              {student.applicationEmail ? (
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="font-mono font-bold text-foreground">{student.applicationEmail}</span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(student.applicationEmail, "modal-gmail")}
                    className="p-1 text-muted-foreground hover:text-primary transition"
                    title="Copy Gmail"
                  >
                    {copiedKey === "modal-gmail" ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                  </button>
                </div>
              ) : (
                <p className="text-amber-700 font-semibold mt-0.5">
                  ⚠️ Awaiting student to submit dedicated Gmail in "About Me" section
                </p>
              )}
            </div>
          </div>

          {student.applicationEmailPassword && (
            <div className="flex items-center gap-2 rounded-xl bg-background border border-border px-3 py-1.5 self-start sm:self-center font-mono">
              <span className="text-muted-foreground text-[10px] font-bold">Password:</span>
              <span className="font-bold text-foreground">
                {showGmailPass ? student.applicationEmailPassword : "••••••••••••"}
              </span>
              <button
                type="button"
                onClick={() => setShowGmailPass(!showGmailPass)}
                className="p-1 hover:text-foreground"
              >
                {showGmailPass ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
              </button>
              <button
                type="button"
                onClick={() => copyToClipboard(student.applicationEmailPassword, "modal-pass")}
                className="p-1 hover:text-primary"
                title="Copy Password"
              >
                {copiedKey === "modal-pass" ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
              </button>
            </div>
          )}
        </div>

        {/* Sub-tab Navigation */}
        <div className="mt-4 flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth pb-3 border-b border-border/40 sm:flex-wrap">
          <button
            type="button"
            onClick={() => setActiveSubTab("credentials")}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition shrink-0 whitespace-nowrap ${
              activeSubTab === "credentials"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Applied Credentials ({student.universityCredentials?.length || 0})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("cimea")}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition shrink-0 whitespace-nowrap ${
              activeSubTab === "cimea"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>CIMEA Desk</span>
            <span
              className={`rounded-full px-1.5 py-0.2 text-[9px] font-black ${
                student.cimeaRequest?.status === "Statement Issued"
                  ? "bg-emerald-500 text-white"
                  : student.cimeaRequest?.status === "Payment Pending"
                  ? "bg-amber-500 text-stone-900"
                  : "bg-muted-foreground/20 text-muted-foreground"
              }`}
            >
              {student.cimeaRequest?.status || "Not Requested"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("documents")}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition shrink-0 whitespace-nowrap ${
              activeSubTab === "documents"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Document Checklist</span>
            <span className="rounded-full bg-blue-100 text-blue-800 border border-blue-200 px-1.5 py-0.2 text-[9px] font-black">
              {verifiedCount}/{docsList.length} Verified
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("gmail")}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition shrink-0 whitespace-nowrap ${
              activeSubTab === "gmail"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            <Mail className="h-3.5 w-3.5" />
            <span>Application Gmail</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("logs")}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition shrink-0 whitespace-nowrap ${
              activeSubTab === "logs"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            <span>Activity Logs ({student.activityLogs?.length || 0})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("dossier")}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition shrink-0 whitespace-nowrap ${
              activeSubTab === "dossier"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            <User className="h-3.5 w-3.5" />
            <span>Student Full Dossier</span>
          </button>
        </div>

        {/* ============================================================== */}
        {/* SUBTAB 1: CREDENTIALS (INLINE EDIT & ADD NEW)                 */}
        {/* ============================================================== */}
        {activeSubTab === "credentials" && (
          <div className="mt-4 space-y-6">
            {/* Existing Credentials List with Inline Editor */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Active University Portal Credentials & Student Selections ({student.universityCredentials?.length || 0})
                </h4>
                <p className="text-[11px] text-muted-foreground">
                  Click <strong>Edit Credentials</strong> to fill in username/password for student selections.
                </p>
              </div>

              {(!student.universityCredentials || student.universityCredentials.length === 0) && (
                <div className="rounded-2xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                  No university credentials registered yet. Use the form below or have the student choose in their portal.
                </div>
              )}

              {student.universityCredentials?.map((cred) => {
                const isEditing = editingCredId === cred.id;
                const isPassVisible = visiblePassMap[cred.id] ?? false;

                if (isEditing) {
                  return (
                    <div
                      key={cred.id}
                      className="rounded-3xl border-2 border-primary/40 bg-card p-5 shadow-soft space-y-4 animate-in fade-in-50"
                    >
                      <div className="flex items-center justify-between border-b border-border/60 pb-2">
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-primary" />
                          <h5 className="text-sm font-bold text-foreground">
                            Editing: {cred.universityName} — {cred.subjectName}
                          </h5>
                        </div>
                        <span className="text-xs text-muted-foreground font-mono">ID: {cred.id}</span>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-bold text-foreground mb-1">
                            User ID / Username / Matricola
                          </label>
                          <input
                            type="text"
                            value={editCredForm.userId ?? cred.userId}
                            onChange={(e) => setEditCredForm({ ...editCredForm, userId: e.target.value })}
                            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground font-semibold"
                            placeholder="e.g. 2198034 or student@uni.it"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-foreground mb-1">Portal Password</label>
                          <input
                            type="text"
                            value={editCredForm.password ?? cred.password}
                            onChange={(e) => setEditCredForm({ ...editCredForm, password: e.target.value })}
                            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground font-semibold font-mono"
                            placeholder="e.g. Pass1234!"
                          />
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-3">
                        <div>
                          <label className="block text-xs font-bold text-foreground mb-1">Official Portal Link</label>
                          <input
                            type="url"
                            value={editCredForm.portalLink ?? cred.portalLink}
                            onChange={(e) => setEditCredForm({ ...editCredForm, portalLink: e.target.value })}
                            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground font-mono"
                            placeholder="https://apply.university.it"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-foreground mb-1">Application Status</label>
                          <select
                            value={editCredForm.status ?? cred.status}
                            onChange={(e) => setEditCredForm({ ...editCredForm, status: e.target.value as any })}
                            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground font-semibold"
                          >
                            <option value="Draft">Draft / Pending</option>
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
                          <label className="block text-xs font-bold text-foreground mb-1">Application Fee (€)</label>
                          <input
                            type="number"
                            value={editCredForm.applicationFeeEur ?? cred.applicationFeeEur ?? 0}
                            onChange={(e) =>
                              setEditCredForm({ ...editCredForm, applicationFeeEur: Number(e.target.value) })
                            }
                            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground font-semibold"
                          />
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-bold text-foreground mb-1">Intake Deadline</label>
                          <input
                            type="text"
                            value={editCredForm.deadline ?? cred.deadline}
                            onChange={(e) => setEditCredForm({ ...editCredForm, deadline: e.target.value })}
                            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                            placeholder="e.g. 15 Jan 2027"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-foreground mb-1">Counselor Notes</label>
                          <input
                            type="text"
                            value={editCredForm.notes ?? cred.notes}
                            onChange={(e) => setEditCredForm({ ...editCredForm, notes: e.target.value })}
                            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                            placeholder="e.g. Documents uploaded, awaiting results."
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/60">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCredId(null);
                            setEditCredForm({});
                          }}
                          className="rounded-xl border border-border px-4 py-2 text-xs font-bold text-muted-foreground hover:bg-muted"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveEditCred(cred.id)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-primary text-primary-foreground px-5 py-2 text-xs font-bold shadow-soft hover:opacity-90"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>Save Credential Updates</span>
                        </button>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={cred.id}
                    className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-3xl border border-border bg-card p-4 shadow-2xs card-hover-lift"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Building2 className="h-4 w-4 text-primary" />
                        <h5 className="font-extrabold text-foreground text-sm">{cred.universityName}</h5>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider ${
                            cred.status === "Admitted" || cred.status === "Visa Approved"
                              ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                              : cred.status === "Submitted"
                              ? "bg-blue-100 text-blue-800 border border-blue-300"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {cred.status}
                        </span>
                        {cred.applicationFeeEur ? (
                          <span className="rounded-md bg-stone-100 text-stone-700 px-2 py-0.2 text-[10px] font-bold">
                            Fee: €{cred.applicationFeeEur}
                          </span>
                        ) : null}
                      </div>

                      <p className="text-xs font-semibold text-primary">{cred.subjectName}</p>

                      {/* Credentials Row */}
                      <div className="flex flex-wrap items-center gap-3 text-xs bg-muted/40 rounded-xl p-2.5 font-mono">
                        <div className="flex items-center gap-1">
                          <span className="text-muted-foreground font-sans text-[11px]">User:</span>
                          <span className="font-bold text-foreground">{cred.userId || "Not Configured"}</span>
                          {cred.userId && cred.userId !== "Pending Admin Entry" && (
                            <button
                              type="button"
                              onClick={() => copyToClipboard(cred.userId, `user-${cred.id}`)}
                              className="text-muted-foreground hover:text-foreground p-0.5 ml-1"
                              title="Copy User ID"
                            >
                              {copiedKey === `user-${cred.id}` ? (
                                <Check className="h-3 w-3 text-emerald-600" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                            </button>
                          )}
                        </div>

                        <span>•</span>

                        <div className="flex items-center gap-1">
                          <span className="text-muted-foreground font-sans text-[11px]">Pass:</span>
                          <span className="font-bold text-foreground">
                            {isPassVisible ? cred.password : "••••••••"}
                          </span>
                          <button
                            type="button"
                            onClick={() => togglePassVisibility(cred.id)}
                            className="text-muted-foreground hover:text-foreground p-0.5 ml-1"
                            title="Toggle Password"
                          >
                            {isPassVisible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                          </button>
                          {cred.password && cred.password !== "Pending Admin Entry" && (
                            <button
                              type="button"
                              onClick={() => copyToClipboard(cred.password, `pass-${cred.id}`)}
                              className="text-muted-foreground hover:text-foreground p-0.5 ml-0.5"
                              title="Copy Password"
                            >
                              {copiedKey === `pass-${cred.id}` ? (
                                <Check className="h-3 w-3 text-emerald-600" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                            </button>
                          )}
                        </div>

                        {cred.portalLink && (
                          <>
                            <span>•</span>
                            <a
                              href={cred.portalLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] text-primary font-bold hover:underline font-sans"
                            >
                              <span>Official Portal</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </>
                        )}
                      </div>

                      {cred.notes && (
                        <p className="text-[11px] text-muted-foreground italic">
                          Counselor Note: {cred.notes}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 self-start md:self-center">
                      <button
                        type="button"
                        onClick={() => handleStartEditCred(cred)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-primary/30 bg-primary/10 hover:bg-primary/20 text-primary px-3 py-1.5 text-xs font-bold transition"
                      >
                        <Edit className="h-3.5 w-3.5" />
                        <span>Edit Credentials</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCredential(cred.id)}
                        className="rounded-xl border border-destructive/20 text-destructive hover:bg-destructive/10 p-2 transition"
                        title="Delete Credential"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Add New Credential Form */}
            <form onSubmit={handleAddCredential} className="rounded-3xl border border-border bg-muted/30 p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Plus className="h-4 w-4 text-primary" />
                <p className="text-xs font-black uppercase text-foreground">
                  Register Additional University Application Credential
                </p>
              </div>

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
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground font-semibold"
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
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground font-mono"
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
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground font-semibold"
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
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground font-mono"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">Application Status</label>
                  <select
                    value={newCred.status}
                    onChange={(e) => setNewCred({ ...newCred, status: e.target.value as any })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground font-semibold"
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
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground font-semibold"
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
                className="inline-flex items-center gap-2 rounded-xl bg-primary text-primary-foreground px-5 py-2.5 text-xs font-bold shadow-soft hover:opacity-90"
              >
                <Plus className="h-4 w-4" />
                <span>+ Add Credential to Student Vault</span>
              </button>
            </form>
          </div>
        )}

        {/* ============================================================== */}
        {/* SUBTAB 2: CIMEA VERIFICATION DESK                              */}
        {/* ============================================================== */}
        {activeSubTab === "cimea" && (
          <div className="mt-4 space-y-5">
            <div className="rounded-3xl border border-border bg-muted/30 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-extrabold text-foreground">
                    CIMEA Statement of Comparability Management
                  </h4>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Process and track student CIMEA applications (Normal €300 / Urgent Fast-Track €400).
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-black ${
                    cimeaStatus === "Statement Issued"
                      ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                      : cimeaStatus === "Payment Pending"
                      ? "bg-amber-100 text-amber-800 border border-amber-300"
                      : "bg-blue-100 text-blue-800 border border-blue-300"
                  }`}
                >
                  Status: {cimeaStatus}
                </span>
              </div>

              <form onSubmit={handleSaveCimea} className="space-y-4 pt-2">
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">Service Type</label>
                    <select
                      value={cimeaServiceType}
                      onChange={(e) => setCimeaServiceType(e.target.value as any)}
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground font-semibold"
                    >
                      <option value="normal">Normal Processing (€300 · 30-60 working days)</option>
                      <option value="urgent">Urgent Fast-Track (€400 · 15-20 working days)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">CIMEA Status</label>
                    <select
                      value={cimeaStatus}
                      onChange={(e) => setCimeaStatus(e.target.value as any)}
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground font-semibold"
                    >
                      <option value="Not Requested">Not Requested</option>
                      <option value="Payment Pending">Payment Pending (Student yet to pay)</option>
                      <option value="Payment Verified">Payment Verified (Fee Confirmed)</option>
                      <option value="Dossier Submitted">Dossier Submitted to DiploMe</option>
                      <option value="Under Evaluation">Under Evaluation by CIMEA</option>
                      <option value="Statement Issued">Statement Issued (Completed)</option>
                      <option value="Rejected">Rejected / Clarification Needed</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">
                      DiploMe Dossier / Receipt No
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. DIP-2026-98124"
                      value={cimeaReceipt}
                      onChange={(e) => setCimeaReceipt(e.target.value)}
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">Counselor / Admin Notes</label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Payment receipt verified. Scans uploaded to DiploMe portal."
                    value={cimeaNotes}
                    onChange={(e) => setCimeaNotes(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                  />
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCimeaStatus("Payment Verified");
                        setCimeaNotes("Fee payment verified by admissions accounts desk.");
                      }}
                      className="rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-800 px-3 py-1.5 text-xs font-bold hover:bg-emerald-100"
                    >
                      ✓ Quick Mark Payment Verified
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCimeaStatus("Statement Issued");
                        setCimeaNotes("Official Statement of Comparability issued and received.");
                      }}
                      className="rounded-xl border border-primary/30 bg-primary/10 text-primary px-3 py-1.5 text-xs font-bold hover:bg-primary/20"
                    >
                      ★ Mark Statement Issued
                    </button>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-primary text-primary-foreground px-5 py-2 text-xs font-bold shadow-soft hover:opacity-90"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Save CIMEA Changes</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* SUBTAB 3: DOCUMENT CHECKLIST (14 ITEMS)                       */}
        {/* ============================================================== */}
        {activeSubTab === "documents" && (
          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Official Document Verification Checklist ({verifiedCount}/{docsList.length} Verified)
                </h4>
                <p className="text-[11px] text-muted-foreground">
                  Click on any status pill to toggle verification status for this student.
                </p>
              </div>

              <a
                href={`${student.phone ? `https://wa.me/${student.phone.replace(/[^0-9]/g, "")}` : "https://wa.me/393934754740"}?text=${encodeURIComponent(`Hi ${student.name}, Euro-Bangla Admissions Team here. Please review your missing documents in the student portal.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full wa-brand-btn px-3 py-1.5 text-xs font-bold shadow-2xs"
              >
                <WhatsAppIcon className="h-3.5 w-3.5 fill-current" />
                <span>WhatsApp Student About Docs</span>
              </a>
            </div>

            <div className="divide-y divide-border/60 rounded-3xl border border-border bg-card overflow-hidden">
              {docsList.map((doc) => {
                const isVerified = doc.status === "Verified";
                const isSubmitted = doc.status === "Submitted";

                return (
                  <div
                    key={doc.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 hover:bg-muted/20 transition"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-primary" />
                        <span className="font-bold text-foreground text-xs">{doc.title}</span>
                        <span className="rounded-md bg-muted px-1.5 py-0.2 text-[9px] font-bold uppercase text-muted-foreground">
                          {doc.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground">{doc.description}</p>
                      {doc.fileName && (
                        <p className="text-[10px] text-primary font-mono">
                          File: {doc.fileName} · Submitted: {doc.submittedAt || "Recent"}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-center">
                      <button
                        type="button"
                        onClick={() => handleToggleDocStatus(doc.id, doc.status)}
                        className={`rounded-full px-3 py-1 text-xs font-bold transition flex items-center gap-1.5 ${
                          isVerified
                            ? "bg-emerald-100 text-emerald-800 border border-emerald-300 hover:bg-emerald-200"
                            : isSubmitted
                            ? "bg-blue-100 text-blue-800 border border-blue-300 hover:bg-blue-200"
                            : "bg-amber-100 text-amber-800 border border-amber-300 hover:bg-amber-200"
                        }`}
                      >
                        {isVerified ? (
                          <>
                            <Check className="h-3 w-3" />
                            <span>Verified (Click to Revoke)</span>
                          </>
                        ) : isSubmitted ? (
                          <>
                            <Clock className="h-3 w-3" />
                            <span>Submitted (Click to Verify)</span>
                          </>
                        ) : (
                          <>
                            <AlertCircle className="h-3 w-3" />
                            <span>Pending (Click to Verify)</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* SUBTAB 4: DEDICATED APPLICATION GMAIL                          */}
        {/* ============================================================== */}
        {activeSubTab === "gmail" && (
          <div className="mt-4 space-y-5">
            <div className="rounded-3xl border border-border bg-muted/30 p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-primary" />
                <h4 className="text-sm font-extrabold text-foreground">
                  Student's Dedicated Application Gmail & Master Credentials
                </h4>
              </div>
              <p className="text-xs text-muted-foreground">
                Euro-Bangla requires a dedicated Gmail created specifically for official university portal
                registration to ensure 100% transparency between student and agency.
              </p>

              <form onSubmit={handleSaveGmail} className="space-y-4 pt-2">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">
                      Dedicated Application Gmail Address
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        required
                        value={gmailEmail}
                        onChange={(e) => setGmailEmail(e.target.value)}
                        placeholder="e.g. student.admissions@gmail.com"
                        className="w-full rounded-xl border border-border bg-background px-3 py-2 pr-10 text-xs text-foreground font-semibold font-mono"
                      />
                      {gmailEmail && (
                        <button
                          type="button"
                          onClick={() => copyToClipboard(gmailEmail, "gmail-email")}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1"
                          title="Copy Email"
                        >
                          {copiedKey === "gmail-email" ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">
                      Gmail Password / App Password
                    </label>
                    <div className="relative">
                      <input
                        type={showGmailPass ? "text" : "password"}
                        required
                        value={gmailPassword}
                        onChange={(e) => setGmailPassword(e.target.value)}
                        placeholder="e.g. MasterPass2026!"
                        className="w-full rounded-xl border border-border bg-background px-3 py-2 pr-16 text-xs text-foreground font-semibold font-mono"
                      />
                      <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setShowGmailPass(!showGmailPass)}
                          className="text-muted-foreground hover:text-foreground p-1"
                          title="Show/Hide Password"
                        >
                          {showGmailPass ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        </button>
                        {gmailPassword && (
                          <button
                            type="button"
                            onClick={() => copyToClipboard(gmailPassword, "gmail-pass")}
                            className="text-muted-foreground hover:text-foreground p-1"
                            title="Copy Password"
                          >
                            {copiedKey === "gmail-pass" ? (
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-primary text-primary-foreground px-5 py-2 text-xs font-bold shadow-soft hover:opacity-90"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Save Application Gmail</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* SUBTAB 5: ACTIVITY LOGS TIMELINE                               */}
        {/* ============================================================== */}
        {activeSubTab === "logs" && (
          <div className="mt-4 space-y-6">
            {/* Add Log Form */}
            <form onSubmit={handleAddLog} className="rounded-3xl border border-border bg-muted/30 p-4 space-y-3">
              <p className="text-xs font-black uppercase text-foreground">Record Action in Student Timeline</p>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-foreground mb-1">Action Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Politecnico di Milano Pre-enrollment Approved"
                    value={newLog.title}
                    onChange={(e) => setNewLog({ ...newLog, title: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">Category</label>
                  <select
                    value={newLog.category}
                    onChange={(e) => setNewLog({ ...newLog, category: e.target.value as any })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground font-semibold"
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
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary text-primary-foreground px-5 py-2 text-xs font-bold shadow-soft hover:opacity-90"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>+ Post to Activity Log</span>
              </button>
            </form>

            {/* Existing Logs */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Recorded Activity Timeline ({student.activityLogs?.length || 0})
              </h4>
              {student.activityLogs?.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start justify-between rounded-2xl border border-border p-3.5 bg-card hover:bg-muted/10 transition"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-muted-foreground font-mono">{log.timestamp}</span>
                      <span className="rounded-md bg-muted px-2 py-0.2 text-[10px] font-black uppercase text-foreground">
                        {log.category}
                      </span>
                    </div>
                    <p className="font-bold text-foreground text-xs">{log.title}</p>
                    <p className="text-xs text-muted-foreground">{log.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteLog(log.id)}
                    className="text-destructive hover:bg-destructive/10 p-1.5 rounded-lg transition"
                    title="Delete Log"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* SUBTAB 6: STUDENT FULL DOSSIER OVERVIEW                         */}
        {/* ============================================================== */}
        {activeSubTab === "dossier" && (
          <div className="mt-4 space-y-5">
            {/* Academic Snapshot */}
            <div className="rounded-3xl border border-border bg-muted/30 p-5 space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-muted-foreground">
                Academic Background & Test Scores
              </h4>
              <div className="grid gap-3 sm:grid-cols-3 text-xs">
                <div className="rounded-2xl bg-card p-3 border border-border">
                  <p className="text-[10px] text-muted-foreground">Degree Level & Year</p>
                  <p className="font-bold text-foreground text-sm">
                    {student.degreeLevel} · {student.targetYear}
                  </p>
                </div>
                <div className="rounded-2xl bg-card p-3 border border-border">
                  <p className="text-[10px] text-muted-foreground">Prior Academic Result</p>
                  <p className="font-bold text-foreground text-sm">
                    {student.academicBackground.resultType}: {student.academicBackground.resultGpa}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {student.academicBackground.institution} ({student.academicBackground.passingYear})
                  </p>
                </div>
                <div className="rounded-2xl bg-card p-3 border border-border">
                  <p className="text-[10px] text-muted-foreground">IELTS Academic (NBLT)</p>
                  <p className="font-bold text-primary text-sm">
                    Overall {student.academicBackground.ieltsOverall}
                  </p>
                  <p className="text-[11px] text-muted-foreground font-mono">
                    L:{student.academicBackground.ieltsNblt.listening} R:{student.academicBackground.ieltsNblt.reading} W:{student.academicBackground.ieltsNblt.writing} S:{student.academicBackground.ieltsNblt.speaking}
                  </p>
                </div>
              </div>
            </div>

            {/* Financial Overview 4-Column Box */}
            <div className="rounded-3xl border border-border bg-card p-5 space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-muted-foreground">
                Financial Tracking (Currency: {student.financials.currency})
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="rounded-2xl bg-muted/40 p-3">
                  <p className="text-[10px] text-muted-foreground font-bold">Total Service Fee</p>
                  <p className="text-base font-black text-foreground">
                    ৳{student.financials.totalServiceFee.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3">
                  <p className="text-[10px] text-emerald-800 font-bold">Total Paid</p>
                  <p className="text-base font-black text-emerald-700">
                    ৳{student.financials.totalPaid.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3">
                  <p className="text-[10px] text-amber-800 font-bold">Total Due</p>
                  <p className="text-base font-black text-amber-700">
                    ৳{student.financials.totalDue.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3">
                  <p className="text-[10px] text-rose-800 font-bold">Current Due</p>
                  <p className="text-base font-black text-rose-700">
                    ৳{student.financials.currentDue.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Selected Universities */}
            <div className="rounded-3xl border border-border bg-muted/30 p-5 space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-muted-foreground">
                Selected Universities ({student.selectedUniversities?.length || 0})
              </h4>
              <div className="grid gap-2 sm:grid-cols-2">
                {student.selectedUniversities?.map((u, i) => (
                  <div key={i} className="rounded-2xl bg-card border border-border p-3 text-xs">
                    <p className="font-bold text-foreground">{u.universityName}</p>
                    <p className="text-primary font-semibold">{u.subjectName}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Saved Living Expense Budget (if any) */}
            {student.savedExpenseBudget && (
              <div className="rounded-3xl border border-border bg-card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase tracking-wider text-muted-foreground">
                    Student Living Expense & Budget Calculator Estimate
                  </h4>
                  <span className="text-[10px] text-muted-foreground font-mono">
                    Saved: {student.savedExpenseBudget.updatedAt}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
                  <div className="rounded-2xl bg-muted/30 p-2.5">
                    <p className="text-[10px] text-muted-foreground">Rent / Room</p>
                    <p className="font-bold text-foreground">€{student.savedExpenseBudget.rentEur}/mo</p>
                  </div>
                  <div className="rounded-2xl bg-muted/30 p-2.5">
                    <p className="text-[10px] text-muted-foreground">Food & Groceries</p>
                    <p className="font-bold text-foreground">€{student.savedExpenseBudget.foodEur}/mo</p>
                  </div>
                  <div className="rounded-2xl bg-primary/10 border border-primary/20 p-2.5">
                    <p className="text-[10px] text-primary font-bold">Total Monthly Living</p>
                    <p className="font-black text-primary text-sm">€{student.savedExpenseBudget.totalMonthlyEur}/mo</p>
                  </div>
                  <div className="rounded-2xl bg-muted/40 p-2.5">
                    <p className="text-[10px] text-muted-foreground font-bold">One-Time Pre-departure</p>
                    <p className="font-black text-foreground text-sm">€{student.savedExpenseBudget.totalOneTimeEur}</p>
                  </div>
                </div>
              </div>
            )}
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
      <div className="rounded-3xl border border-border/80 bg-card p-4 sm:p-6 shadow-xs">
        <h3 className="text-sm font-black uppercase tracking-wider text-primary mb-4">
          1. Paid Students: Portal Logins & Dedicated Application Gmails
        </h3>

        {/* Desktop / Tablet Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[640px] text-xs text-left">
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

        {/* Mobile Stacked Card View */}
        <div className="md:hidden space-y-3">
          {filteredStudents.map((s) => {
            const isStudentPassVisible = visibleMap[`sp-${s.id}`];
            const isGmailPassVisible = visibleMap[`gp-${s.id}`];

            return (
              <div key={s.id} className="rounded-2xl border border-border/80 bg-background p-4 text-xs space-y-3 shadow-2xs">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-foreground text-sm">{s.name}</h4>
                    <span className="font-mono text-[10px] text-muted-foreground">{s.id}</span>
                  </div>
                  <span className="rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 py-0.5 text-[10px] font-black">
                    {s.degreeLevel}
                  </span>
                </div>

                <div className="space-y-2 pt-1 border-t border-border/50">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">Portal ID</span>
                    <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold">
                      <span className="max-w-[170px] truncate">{s.email}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(s.email, `copy-se-${s.id}`)}
                        className="p-1 text-muted-foreground hover:text-foreground"
                        aria-label="Copy portal email"
                      >
                        {copiedKey === `copy-se-${s.id}` ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">Portal Password</span>
                    <div className="flex items-center gap-1.5 font-mono text-[11px]">
                      <span>{isStudentPassVisible ? s.password : "••••••••"}</span>
                      <button
                        type="button"
                        onClick={() => toggleVisibility(`sp-${s.id}`)}
                        className="p-1 text-muted-foreground hover:text-foreground"
                        aria-label="Toggle student password"
                      >
                        {isStudentPassVisible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy(s.password, `copy-sp-${s.id}`)}
                        className="p-1 text-muted-foreground hover:text-foreground"
                        aria-label="Copy student password"
                      >
                        {copiedKey === `copy-sp-${s.id}` ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">Application Gmail</span>
                    <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold">
                      <span className="max-w-[170px] truncate">{s.applicationEmail || "Pending Creation"}</span>
                      {s.applicationEmail && (
                        <button
                          type="button"
                          onClick={() => handleCopy(s.applicationEmail, `copy-ge-${s.id}`)}
                          className="p-1 text-muted-foreground hover:text-foreground"
                          aria-label="Copy application email"
                        >
                          {copiedKey === `copy-ge-${s.id}` ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                        </button>
                      )}
                    </div>
                  </div>

                  {s.applicationEmailPassword && (
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-muted-foreground uppercase">Gmail Password</span>
                      <div className="flex items-center gap-1.5 font-mono text-[11px]">
                        <span>{isGmailPassVisible ? s.applicationEmailPassword : "••••••••"}</span>
                        <button
                          type="button"
                          onClick={() => toggleVisibility(`gp-${s.id}`)}
                          className="p-1 text-muted-foreground hover:text-foreground"
                          aria-label="Toggle gmail password"
                        >
                          {isGmailPassVisible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopy(s.applicationEmailPassword, `copy-gp-${s.id}`)}
                          className="p-1 text-muted-foreground hover:text-foreground"
                          aria-label="Copy gmail password"
                        >
                          {copiedKey === `copy-gp-${s.id}` ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. All University Application Portals Credentials */}
      <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-xs">
        <h3 className="text-sm font-black uppercase tracking-wider text-primary mb-4">
          2. Applied University Admission Portals Credentials
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-xs text-left">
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
          <table className="w-full min-w-[640px] text-xs text-left">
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
                          onClick={() => handleCopy(a.password || "", `cp-${a.id}`)}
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

  // Lock body scroll when editing admin modal is open
  useEffect(() => {
    if (editingAdmin) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [editingAdmin]);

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
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-4 sm:p-6 shadow-2xl animate-in zoom-in-95 max-h-[90dvh] overflow-y-auto">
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
        <table className="w-full min-w-[640px] text-xs text-left">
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
