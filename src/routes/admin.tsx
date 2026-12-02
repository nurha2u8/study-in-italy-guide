import type { User as SupabaseAuthUser } from "@supabase/supabase-js";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { universities, bySlug } from "@/data/universities";
import logo from "@/assets/euro-bangla-logo.png";
import { sortCalls, callStatus, STATUS_LABEL, type CallRow } from "@/lib/deadlines";
import { VisitorReport } from "@/components/VisitorReport";
import { callsSyncMetaQuery } from "@/lib/calls";
import {
  cmsConfigQuery,
  DEFAULT_CMS_CONFIG,
  normalizeCmsConfig,
  type CmsConfig,
  type CmsCustomDeadline,
  type CmsFeePackage,
} from "@/lib/cms-store";
import {
  StudentStore,
  type PaidStudent,
  type CoAdminUser,
  type UniversityApplicationCredential,
  type StudentActivityLog,
  type CimeaRequest,
  DEFAULT_DOCUMENT_CHECKLIST,
  DEFAULT_VISA_CHECKLIST,
  normalizeStudentRecord,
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
  ExternalLink,
  Plus,
  Trash2,
  Edit,
  Search,
  CheckCircle2,
  AlertCircle,
  Building2,
  FileText,
  WhatsAppIcon,
  Globe2,
  Sparkles,
  ArrowRight,
  Download,
  XCircle,
} from "@/components/Icons";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Admin & Staff Control Center – Euro-Bangla Student Helpline" },
      { name: "description", content: "Administrative management portal: paid students manager, credentials vault, co-admin controls, CMS, and intake deadlines." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

type AdminTab = "students" | "vault" | "coadmins" | "deadlines" | "cms" | "analytics";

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
    let active = true;

    // Verify Server-Side Session via /api/portal/me
    fetch("/api/portal/me", { credentials: "include" })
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

        // Background sync students & staff from D1
        StudentStore.syncWithServer().catch(() => {});
        StudentStore.syncStaffFromServer().catch(() => {});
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

  // CMS Config query
  const { data: cmsData } = useQuery(cmsConfigQuery);
  const cms = cmsData ?? DEFAULT_CMS_CONFIG;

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
            onClick={() => setActiveTab("cms")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition shrink-0 whitespace-nowrap btn-interactive ${
              activeTab === "cms"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Globe2 className="h-4 w-4" />
            <span>Site & Portal CMS</span>
            <span className="rounded-full bg-emerald-100 text-emerald-800 px-1.5 py-0.2 text-[9px] font-black">
              D1 Live
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("analytics")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition shrink-0 whitespace-nowrap btn-interactive ${
              activeTab === "analytics"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Eye className="h-4 w-4" />
            <span>Visitors & Traffic</span>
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
        </div>
      </div>

      {/* TAB CONTENT */}
      <div className="mt-8">
        {activeTab === "students" && <PaidStudentsAdminView feePackages={cms.feePackages} />}
        {activeTab === "vault" && <CredentialsVaultView />}
        {activeTab === "cms" && (
          <CmsAdminView
            initialConfig={cms}
            onPublished={(updatedConfig) => {
              qc.setQueryData(cmsConfigQuery.queryKey, updatedConfig);
            }}
          />
        )}
        {activeTab === "analytics" && (
          <VisitorReport
            title="Visitors & Traffic"
            description={
              <>
                Cookie-free counts from D1. Days follow Asia/Dhaka time (UTC+6). Public footer badge:{" "}
                <strong className="text-foreground">{cms.showPublicVisitorCounter ? "shown" : "hidden"}</strong>, set in Site &amp;
                Portal CMS → General &amp; Branding. Public report:{" "}
                <a href="/visitors" target="_blank" rel="noopener noreferrer" className="underline">
                  /visitors
                </a>
                .
              </>
            }
          />
        )}
        {activeTab === "coadmins" && <CoAdminsAdminView currentStaff={staff} />}
        {activeTab === "deadlines" && <DeadlinesAdminView callsQuery={calls} />}
      </div>
    </div>
  </div>
);
}

// -------------------------------------------------------------
// 1. PAID STUDENTS MANAGER VIEW (Full CRUD + Credentials + Logs)
// -------------------------------------------------------------
function PaidStudentsAdminView({ feePackages }: { feePackages: CmsFeePackage[] }) {
  const [students, setStudents] = useState<PaidStudent[]>([]);
  const [search, setSearch] = useState("");
  const [pendingOnlyFilter, setPendingOnlyFilter] = useState(false);
  const [selectedPackageId, setSelectedPackageId] = useState("");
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

  const hasPendingApprovals = (s: PaidStudent) => {
    const pendingPayments = (s.financials?.paymentHistory || []).some((p) => p.status === "Pending Verification") ||
      (s.paymentReceipts || []).some((r) => r.status === "Pending Verification");
    const submittedDocs = (s.documentsChecklist || []).some((d) => d.status === "Submitted");
    return pendingPayments || submittedDocs;
  };

  const pendingVerificationCount = useMemo(
    () => students.filter(hasPendingApprovals).length,
    [students]
  );

  const filtered = useMemo(() => {
    let list = students;
    if (pendingOnlyFilter) {
      list = list.filter(hasPendingApprovals);
    }
    if (!search.trim()) return list;
    const q = search.toLowerCase();
    return list.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.phone.toLowerCase().includes(q)
    );
  }, [students, search, pendingOnlyFilter]);

  const handleExportCsv = () => {
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const headers = [
      "Student ID",
      "Full Name",
      "Login Email",
      "Phone",
      "Degree Level",
      "Total Fee (BDT)",
      "Total Paid (BDT)",
      "Total Due (BDT)",
      "Current Due (BDT)",
      "Verified Docs",
      "University Portals",
      "CIMEA Status",
    ];
    const rows = students.map((s) => {
      const docs = s.documentsChecklist || [];
      const verified = docs.filter((d) => d.status === "Verified").length;
      return [
        s.id,
        s.name,
        s.email,
        s.phone,
        s.degreeLevel,
        s.financials?.totalServiceFee || 0,
        s.financials?.totalPaid || 0,
        s.financials?.totalDue || 0,
        s.financials?.currentDue || 0,
        `${verified}/${docs.length}`,
        s.universityCredentials?.length || 0,
        s.cimeaRequest?.status || "Not Requested",
      ]
        .map(esc)
        .join(",");
    });
    const csv = [headers.map(esc).join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `eurobangla-paid-students-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleStartNew = () => {
    const defaultPkg = feePackages.find((p) => p.degreeLevel === "Master") || feePackages[0];
    const defaultFee = defaultPkg?.totalFeeBdt || 150000;
    const newId = `EB-2026-${String(students.length + 1).padStart(3, "0")}`;
    const empty = normalizeStudentRecord({
      id: newId,
      name: "",
      email: `${newId.toLowerCase()}@eurobangla.com`,
      password: "Student@2026",
      portalPassword: "Student@2026",
      phone: "+8801",
      degreeLevel: defaultPkg?.degreeLevel === "Bachelor" ? "Bachelor" : "Master",
      targetYear: "2026/2027",
      academicBackground: {
        resultType: defaultPkg?.degreeLevel === "Bachelor" ? "HSC" : "BSc",
        resultGpa: defaultPkg?.degreeLevel === "Bachelor" ? "GPA 4.80 / 5.00" : "CGPA 3.25 / 4.00",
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
        totalServiceFee: defaultFee,
        totalPaid: 20000,
        totalDue: Math.max(0, defaultFee - 20000),
        currentDue: Math.max(0, defaultFee - 20000),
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
            status: "Verified",
          },
        ],
      },
      activityLogs: [
        {
          id: `log-${Date.now()}`,
          title: "Paid Student Profile Registered",
          description: "Student dossier created in Euro-Bangla portal.",
          timestamp: new Date().toLocaleDateString("en-GB") + " · Initial Setup",
          category: "system",
        },
      ],
      createdAt: new Date().toLocaleDateString("en-GB"),
      updatedAt: new Date().toLocaleDateString("en-GB"),
    });
    setSelectedPackageId(defaultPkg?.id || "");
    setEditingStudent(empty);
    setIsNewStudent(true);
  };

  const handleSaveStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    const synced: PaidStudent = {
      ...editingStudent,
      portalPassword: editingStudent.password || editingStudent.portalPassword,
    };
    StudentStore.saveStudent(synced);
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
      {/* Search, Pending Approvals Pill, CSV Export & Register Bar */}
      <div className="rounded-3xl border border-border/80 bg-card p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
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
            onClick={() => setPendingOnlyFilter((v) => !v)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-2xl border px-3.5 py-2.5 text-xs font-bold transition shrink-0 cursor-pointer ${
              pendingOnlyFilter
                ? "bg-amber-500 text-stone-950 border-amber-600 shadow-xs"
                : pendingVerificationCount > 0
                ? "bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100"
                : "bg-background text-muted-foreground border-border hover:bg-muted"
            }`}
          >
            <AlertCircle className="h-3.5 w-3.5" />
            <span>Pending Verifications ({pendingVerificationCount})</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-border bg-background hover:bg-muted text-foreground px-4 py-2.5 text-xs font-bold shadow-2xs transition cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={handleStartNew}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2.5 text-xs font-bold shadow-soft transition btn-interactive cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Register New Paid Student</span>
          </button>
        </div>
      </div>

      {/* Student List Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((s) => {
          const docs = s.documentsChecklist || DEFAULT_DOCUMENT_CHECKLIST;
          const verifiedDocs = docs.filter((d) => d.status === "Verified").length;
          const pendingReceipts = (s.financials?.paymentHistory || []).filter((p) => p.status === "Pending Verification").length;
          const submittedDocs = docs.filter((d) => d.status === "Submitted").length;
          const cleanPhone = (s.phone || "").replace(/[^0-9]/g, "");
          const waText = `Hi ${s.name} (${s.id}), Euro-Bangla Admissions update: Documents verified ${verifiedDocs}/${docs.length}, remaining due balance ৳${(s.financials?.currentDue || 0).toLocaleString()}. Please log in at https://it.alii.uk/student to review.`;
          const waHref = cleanPhone ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(waText)}` : `https://wa.me/8801410005623?text=${encodeURIComponent(waText)}`;

          return (
          <div
            key={s.id}
            className="flex flex-col justify-between rounded-3xl border border-border/80 bg-card p-5 shadow-soft card-hover-lift"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-foreground">{s.name}</h3>
                    <span className="rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 py-0.5 text-[10px] font-black">
                      {s.id}
                    </span>
                    {(pendingReceipts > 0 || submittedDocs > 0) && (
                      <span className="rounded-full bg-amber-100 text-amber-900 border border-amber-300 px-2 py-0.5 text-[10px] font-black">
                        {pendingReceipts > 0 ? `${pendingReceipts} Receipt Pending` : `${submittedDocs} Docs To Verify`}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground break-all">{s.email} · {s.phone}</p>
                </div>

                <span className="rounded-full bg-primary/10 text-primary px-2.5 py-0.5 text-xs font-bold border border-primary/20 shrink-0">
                  {s.degreeLevel}
                </span>
              </div>

              {/* Financial & Academic Badges */}
              <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-muted/40 p-3 text-xs text-center">
                <div>
                  <p className="text-[10px] text-muted-foreground">Total Paid</p>
                  <p className="font-extrabold text-emerald-700">৳{(s.financials?.totalPaid || 0).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground">Total Due</p>
                  <p className="font-extrabold text-amber-700">৳{(s.financials?.totalDue || 0).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground">Current Due</p>
                  <p className="font-extrabold text-rose-700">৳{(s.financials?.currentDue || 0).toLocaleString()}</p>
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
                  <strong className="text-foreground">{s.academicBackground?.resultType || "Result"}:</strong> {s.academicBackground?.resultGpa || "Pending"} ({s.academicBackground?.institution || "College/Uni"})
                </p>
                <p>
                  <strong className="text-foreground">IELTS Academic:</strong> {s.academicBackground?.ieltsOverall || s.ielts?.overall || "N/A"} (L:{s.academicBackground?.ieltsNblt?.listening ?? s.ielts?.listening ?? ""} R:{s.academicBackground?.ieltsNblt?.reading ?? s.ielts?.reading ?? ""} W:{s.academicBackground?.ieltsNblt?.writing ?? s.ielts?.writing ?? ""} S:{s.academicBackground?.ieltsNblt?.speaking ?? s.ielts?.speaking ?? ""})
                </p>
                <p>
                  <strong className="text-foreground">Applied Unis:</strong> {s.universityCredentials?.length || 0} Portals · <strong className="text-foreground">Docs:</strong> {verifiedDocs}/{docs.length} Verified
                </p>
              </div>
            </div>

            {/* Actions Bar */}
            <div className="mt-4 pt-3 border-t border-border/60 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedStudentForDetails(s)}
                  className="text-primary font-bold hover:underline cursor-pointer"
                >
                  Review Dossier & Approvals ({s.universityCredentials?.length || 0}) →
                </button>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-100 hover:bg-emerald-200 text-emerald-800 border border-emerald-300 px-2.5 py-0.5 text-[11px] font-bold transition"
                >
                  <WhatsAppIcon className="h-3 w-3 fill-current" />
                  <span>WhatsApp Update</span>
                </a>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingStudent({ ...s, password: s.portalPassword || s.password });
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
          );
        })}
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
              {/* Fee Package Preset Selector (CMS Powered) */}
              {isNewStudent && feePackages.length > 0 && (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3.5 space-y-2">
                  <label className="block text-xs font-black uppercase tracking-wider text-emerald-900">
                    Service Fee Package Preset (CMS Templates)
                  </label>
                  <select
                    value={selectedPackageId}
                    onChange={(e) => {
                      const pkgId = e.target.value;
                      setSelectedPackageId(pkgId);
                      const pkg = feePackages.find((p) => p.id === pkgId);
                      if (pkg) {
                        const paid = editingStudent.financials.totalPaid || 0;
                        const due = Math.max(0, pkg.totalFeeBdt - paid);
                        setEditingStudent({
                          ...editingStudent,
                          degreeLevel: pkg.degreeLevel === "Bachelor" ? "Bachelor" : "Master",
                          financials: {
                            ...editingStudent.financials,
                            totalServiceFee: pkg.totalFeeBdt,
                            totalDue: due,
                            currentDue: due,
                          },
                        });
                      }
                    }}
                    className="w-full rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs font-bold text-slate-900"
                  >
                    <option value="">-- Custom Package --</option>
                    {feePackages.map((pkg) => (
                      <option key={pkg.id} value={pkg.id}>
                        {pkg.name} ({pkg.degreeLevel}) — ৳{pkg.totalFeeBdt.toLocaleString()}
                      </option>
                    ))}
                  </select>
                </div>
              )}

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
                  <label className="block text-xs font-bold text-foreground mb-1">Portal Login Password (Syncs D1 Hash)</label>
                  <input
                    type="text"
                    required
                    value={editingStudent.password}
                    onChange={(e) => setEditingStudent({ ...editingStudent, password: e.target.value, portalPassword: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground font-mono"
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
    "credentials" | "payments" | "documents" | "visa" | "cimea" | "gmail" | "logs" | "dossier"
  >("credentials");

  const [visaNotesDraft, setVisaNotesDraft] = useState(student.visaChecklist?.notes || "");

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

  // 7b. APPROVE OR REJECT STUDENT PAYMENT RECEIPT & RECALCULATE LEDGER
  const allReceipts = useMemo(() => {
    const map = new Map<string, any>();
    for (const r of student.paymentReceipts || []) {
      if (r && r.id) map.set(r.id, r);
    }
    for (const p of student.financials?.paymentHistory || []) {
      if (p && p.id) map.set(p.id, { ...(map.get(p.id) || {}), ...p });
    }
    return Array.from(map.values());
  }, [student.financials?.paymentHistory, student.paymentReceipts]);

  const handlePaymentDecision = (receiptId: string, decision: "Verified" | "Rejected") => {
    const updatedHistory = allReceipts.map((r) =>
      r.id === receiptId ? { ...r, status: decision } : r
    );
    const totalPaid = updatedHistory
      .filter((r) => !r.status || r.status === "Verified")
      .reduce((acc, r) => acc + (Number(r.amount) || 0), 0);
    const totalFee = Number(student.financials?.totalServiceFee || 0);
    const totalDue = Math.max(0, totalFee - totalPaid);
    const target = updatedHistory.find((r) => r.id === receiptId);

    const newLogItem: StudentActivityLog = {
      id: `log-${Date.now()}`,
      title: `Payment Receipt ${decision}: ৳${Number(target?.amount || 0).toLocaleString()}`,
      description: `Receipt ${target?.receiptNumber || target?.reference || receiptId} (${target?.method || "Payment"}) marked ${decision}. Updated Total Paid: ৳${totalPaid.toLocaleString()}.`,
      timestamp: new Date().toLocaleDateString("en-GB") + ` · ${decision}`,
      category: "financial",
    };

    const updated: PaidStudent = {
      ...student,
      financials: {
        ...student.financials,
        totalPaid,
        totalDue,
        currentDue: totalDue,
        paymentHistory: updatedHistory,
      },
      paymentReceipts: updatedHistory,
      activityLogs: [newLogItem, ...(student.activityLogs || [])],
    };
    onUpdated(updated);
  };

  // 7c. TOGGLE VISA & DSU CHECKLIST ITEM
  const handleToggleVisaStep = (
    key: "cimeaDov" | "universitaly" | "bankSolvency" | "vfsAppointment" | "dsuScholarship"
  ) => {
    const cur = { ...DEFAULT_VISA_CHECKLIST, ...(student.visaChecklist || {}) };
    const nextVal = !cur[key];
    const nextVisa = {
      ...cur,
      [key]: nextVal,
      updatedAt: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    };
    const labels: Record<string, string> = {
      cimeaDov: "CIMEA / DOV Certificate",
      universitaly: "Universitaly Pre-enrollment",
      bankSolvency: "Bank Solvency & Statement (€6,000+)",
      vfsAppointment: "VFS Global Dhaka Visa Slot",
      dsuScholarship: "Regional DSU Scholarship",
    };
    const newLogItem: StudentActivityLog = {
      id: `log-${Date.now()}`,
      title: `Visa Step Updated: ${labels[key]}`,
      description: `Counselor marked "${labels[key]}" as ${nextVal ? "Completed" : "Pending"}.`,
      timestamp: new Date().toLocaleDateString("en-GB") + " · Visa Update",
      category: "visa",
    };
    onUpdated({
      ...student,
      visaChecklist: nextVisa,
      activityLogs: [newLogItem, ...(student.activityLogs || [])],
    });
  };

  const handleSaveVisaNotesAdmin = () => {
    const cur = { ...DEFAULT_VISA_CHECKLIST, ...(student.visaChecklist || {}) };
    onUpdated({
      ...student,
      visaChecklist: {
        ...cur,
        notes: visaNotesDraft,
        updatedAt: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      },
    });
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
  const pendingReceiptsCount = allReceipts.filter((r) => r.status === "Pending Verification").length;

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
            onClick={() => setActiveSubTab("payments")}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition shrink-0 whitespace-nowrap ${
              activeSubTab === "payments"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            <Coins className="h-3.5 w-3.5" />
            <span>Payments & Receipts ({allReceipts.length})</span>
            {pendingReceiptsCount > 0 && (
              <span className="rounded-full bg-amber-500 text-stone-950 px-1.5 py-0.2 text-[9px] font-black">
                {pendingReceiptsCount} Pending
              </span>
            )}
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
            <span>Documents</span>
            <span className="rounded-full bg-blue-100 text-blue-800 border border-blue-200 px-1.5 py-0.2 text-[9px] font-black">
              {verifiedCount}/{docsList.length} Verified
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("visa")}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition shrink-0 whitespace-nowrap ${
              activeSubTab === "visa"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Visa & DSU</span>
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
        {/* SUBTAB: PAYMENTS & RECEIPTS VERIFICATION                       */}
        {/* ============================================================== */}
        {activeSubTab === "payments" && (
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="rounded-2xl bg-muted/40 p-3">
                <p className="text-[10px] text-muted-foreground font-bold uppercase">Total Package</p>
                <p className="text-base font-black text-foreground">৳{(student.financials?.totalServiceFee || 0).toLocaleString()}</p>
              </div>
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3">
                <p className="text-[10px] text-emerald-800 font-bold uppercase">Total Verified Paid</p>
                <p className="text-base font-black text-emerald-700">৳{(student.financials?.totalPaid || 0).toLocaleString()}</p>
              </div>
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3">
                <p className="text-[10px] text-amber-800 font-bold uppercase">Total Due</p>
                <p className="text-base font-black text-amber-700">৳{(student.financials?.totalDue || 0).toLocaleString()}</p>
              </div>
              <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3">
                <p className="text-[10px] text-rose-800 font-bold uppercase">Pending Receipts</p>
                <p className="text-base font-black text-rose-700">{pendingReceiptsCount}</p>
              </div>
            </div>

            <div className="w-full overflow-x-auto rounded-3xl border border-border bg-card shadow-2xs">
              <table className="w-full min-w-[560px] text-xs text-left">
                <thead className="bg-muted text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2.5 font-bold">Date</th>
                    <th className="px-4 py-2.5 font-bold">Amount</th>
                    <th className="px-4 py-2.5 font-bold">Method & Ref</th>
                    <th className="px-4 py-2.5 font-bold">Notes</th>
                    <th className="px-4 py-2.5 font-bold">Status</th>
                    <th className="px-4 py-2.5 font-bold text-right">Counselor Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {allReceipts.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                        No payment receipts recorded yet.
                      </td>
                    </tr>
                  ) : (
                    allReceipts.map((r) => {
                      const status = r.status || "Verified";
                      return (
                        <tr key={r.id} className="hover:bg-muted/20">
                          <td className="px-4 py-3 font-mono text-muted-foreground whitespace-nowrap">{r.date || "Recent"}</td>
                          <td className="px-4 py-3 font-black text-foreground whitespace-nowrap">৳{(Number(r.amount) || 0).toLocaleString()}</td>
                          <td className="px-4 py-3">
                            <p className="font-bold text-foreground">{r.method || "Transfer"}</p>
                            <p className="text-[10px] font-mono text-muted-foreground">{r.receiptNumber || r.reference || r.id}</p>
                          </td>
                          <td className="px-4 py-3 max-w-[200px] text-muted-foreground">{r.notes || r.note || "—"}</td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-black ${
                                status === "Verified"
                                  ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                  : status === "Rejected"
                                  ? "bg-red-100 text-red-800 border border-red-200"
                                  : "bg-amber-100 text-amber-900 border border-amber-300"
                              }`}
                            >
                              {status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              {status !== "Verified" && (
                                <button
                                  type="button"
                                  onClick={() => handlePaymentDecision(r.id, "Verified")}
                                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 text-[11px] font-bold transition cursor-pointer"
                                >
                                  <Check className="h-3 w-3" />
                                  <span>Approve & Verify</span>
                                </button>
                              )}
                              {status !== "Rejected" && (
                                <button
                                  type="button"
                                  onClick={() => handlePaymentDecision(r.id, "Rejected")}
                                  className="inline-flex items-center gap-1 rounded-lg border border-red-300 bg-red-50 hover:bg-red-100 text-red-700 px-2.5 py-1 text-[11px] font-bold transition cursor-pointer"
                                >
                                  <XCircle className="h-3 w-3" />
                                  <span>Reject</span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* SUBTAB: VISA & DSU SCHOLARSHIP MILESTONES                      */}
        {/* ============================================================== */}
        {activeSubTab === "visa" && (
          <div className="mt-4 space-y-5">
            <div className="rounded-3xl border border-border bg-muted/30 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-black uppercase tracking-wider text-foreground">
                    5-Step Embassy Visa & DSU Scholarship Checklist
                  </h4>
                  <p className="text-[11px] text-muted-foreground">
                    Synced bidirectionally with the student&apos;s Visa &amp; CIMEA portal tab.
                  </p>
                </div>
                {student.visaChecklist?.updatedAt && (
                  <span className="text-[10px] font-mono text-muted-foreground">
                    Updated: {student.visaChecklist.updatedAt}
                  </span>
                )}
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {[
                  { key: "cimeaDov" as const, title: "1. CIMEA / DOV Certificate", desc: "Official academic credential comparability / legalisation" },
                  { key: "universitaly" as const, title: "2. Universitaly Pre-Enrollment", desc: "Ministry portal summary submitted & validated" },
                  { key: "bankSolvency" as const, title: "3. Bank Solvency & Statement (€6,000+)", desc: "6-month sponsor statement & liquid funds verification" },
                  { key: "vfsAppointment" as const, title: "4. VFS Global Dhaka Visa Slot", desc: "Biometrics & Study Visa D dossier appointment" },
                  { key: "dsuScholarship" as const, title: "5. Regional DSU Scholarship", desc: "100% tuition waiver + €7,000–€8,500 stipend dossier" },
                ].map((step) => {
                  const done = Boolean(student.visaChecklist?.[step.key]);
                  return (
                    <button
                      key={step.key}
                      type="button"
                      onClick={() => handleToggleVisaStep(step.key)}
                      className={`flex items-start justify-between gap-3 rounded-2xl border p-3.5 text-left transition cursor-pointer ${
                        done
                          ? "border-emerald-300 bg-emerald-50/70"
                          : "border-border bg-card hover:border-primary/40"
                      }`}
                    >
                      <div className="space-y-0.5">
                        <p className="text-xs font-bold text-foreground">{step.title}</p>
                        <p className="text-[11px] text-muted-foreground">{step.desc}</p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-black ${
                          done ? "bg-emerald-600 text-white" : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {done ? "Completed" : "Pending"}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 space-y-2">
                <label className="block text-xs font-bold text-foreground">Visa &amp; Counselor Notes</label>
                <textarea
                  rows={2}
                  value={visaNotesDraft}
                  onChange={(e) => setVisaNotesDraft(e.target.value)}
                  placeholder="Embassy appointment date, bank statement status, missing sponsor docs..."
                  className="w-full rounded-xl border border-border bg-background p-2.5 text-xs text-foreground"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleSaveVisaNotesAdmin}
                    className="rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 text-xs font-bold transition cursor-pointer"
                  >
                    Save Visa Notes
                  </button>
                </div>
              </div>
            </div>

            {student.cimeaRequest && (
              <div className="rounded-2xl border border-purple-200 bg-purple-50/50 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-extrabold text-purple-950">
                    CIMEA Verification Status: {student.cimeaRequest.status}
                  </p>
                  <p className="text-purple-800 text-[11px]">
                    Tier: {student.cimeaRequest.serviceType === "urgent" ? "Urgent (€400)" : "Normal (€300)"} · Ref: {student.cimeaRequest.receiptNumber || "Pending"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSubTab("cimea")}
                  className="rounded-xl bg-purple-700 hover:bg-purple-800 text-white px-3.5 py-1.5 font-bold transition cursor-pointer"
                >
                  Open CIMEA Desk →
                </button>
              </div>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* SUBTAB 3: DOCUMENT CHECKLIST (14 ITEMS + DOWNLOAD / DRIVE)     */}
        {/* ============================================================== */}
        {activeSubTab === "documents" && (
          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Official Document Verification Checklist ({verifiedCount}/{docsList.length} Verified)
                </h4>
                <p className="text-[11px] text-muted-foreground">
                  Inspect Drive links, download student uploads, and toggle verification status.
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
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <FileText className="h-4 w-4 text-primary shrink-0" />
                        <span className="font-bold text-foreground text-xs">{doc.title}</span>
                        <span className="rounded-md bg-muted px-1.5 py-0.2 text-[9px] font-bold uppercase text-muted-foreground">
                          {doc.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground">{doc.description}</p>
                      {(doc.fileName || doc.driveUrl || doc.notes) && (
                        <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[10px]">
                          {doc.fileName && (
                            <span className="text-primary font-mono">
                              File: {doc.fileName}{doc.fileSize ? ` (${doc.fileSize})` : ""} · {doc.submittedAt || "Recent"}
                            </span>
                          )}
                          {doc.driveUrl && (
                            <a
                              href={doc.driveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-md bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 font-bold hover:bg-blue-100"
                            >
                              <ExternalLink className="h-3 w-3" />
                              <span>Open Drive Link</span>
                            </a>
                          )}
                          {doc.dataUrl && (
                            <a
                              href={doc.dataUrl}
                              download={doc.fileName || `${doc.id}.pdf`}
                              className="inline-flex items-center gap-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 font-bold hover:bg-emerald-100"
                            >
                              <Download className="h-3 w-3" />
                              <span>Download / Preview File</span>
                            </a>
                          )}
                          {doc.notes && (
                            <span className="text-muted-foreground italic">Note: {doc.notes}</span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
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
                    {student.academicBackground?.resultType || "Result"}: {student.academicBackground?.resultGpa || "Pending"}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {student.academicBackground?.institution || "Institution"} ({student.academicBackground?.passingYear || "Year"})
                  </p>
                </div>
                <div className="rounded-2xl bg-card p-3 border border-border">
                  <p className="text-[10px] text-muted-foreground">IELTS Academic (NBLT)</p>
                  <p className="font-bold text-primary text-sm">
                    Overall {student.academicBackground?.ieltsOverall || student.ielts?.overall || "N/A"}
                  </p>
                  <p className="text-[11px] text-muted-foreground font-mono">
                    L:{student.academicBackground?.ieltsNblt?.listening ?? student.ielts?.listening ?? ""} R:{student.academicBackground?.ieltsNblt?.reading ?? student.ielts?.reading ?? ""} W:{student.academicBackground?.ieltsNblt?.writing ?? student.ielts?.writing ?? ""} S:{student.academicBackground?.ieltsNblt?.speaking ?? student.ielts?.speaking ?? ""}
                  </p>
                </div>
              </div>
            </div>

            {/* Financial Overview 4-Column Box */}
            <div className="rounded-3xl border border-border bg-card p-5 space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-muted-foreground">
                Financial Tracking (Currency: {student.financials?.currency || "BDT"})
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="rounded-2xl bg-muted/40 p-3">
                  <p className="text-[10px] text-muted-foreground font-bold">Total Service Fee</p>
                  <p className="text-base font-black text-foreground">
                    ৳{(student.financials?.totalServiceFee || 0).toLocaleString()}
                  </p>
                </div>
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3">
                  <p className="text-[10px] text-emerald-800 font-bold">Total Paid</p>
                  <p className="text-base font-black text-emerald-700">
                    ৳{(student.financials?.totalPaid || 0).toLocaleString()}
                  </p>
                </div>
                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3">
                  <p className="text-[10px] text-amber-800 font-bold">Total Due</p>
                  <p className="text-base font-black text-amber-700">
                    ৳{(student.financials?.totalDue || 0).toLocaleString()}
                  </p>
                </div>
                <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3">
                  <p className="text-[10px] text-rose-800 font-bold">Current Due</p>
                  <p className="text-base font-black text-rose-700">
                    ৳{(student.financials?.currentDue || 0).toLocaleString()}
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
// 2. CREDENTIALS VAULT VIEW (Synced with D1 & Student Self-Service)
// -------------------------------------------------------------
function CredentialsVaultView() {
  const [students, setStudents] = useState<PaidStudent[]>([]);
  const [coAdmins, setCoAdmins] = useState<CoAdminUser[]>([]);
  const [search, setSearch] = useState("");
  const [visibleMap, setVisibleMap] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    const refreshVault = () => {
      setStudents(StudentStore.getStudents());
      setCoAdmins(StudentStore.getCoAdmins());
    };
    refreshVault();
    StudentStore.syncWithServer().catch(() => {});
    StudentStore.syncStaffFromServer().catch(() => {});
    window.addEventListener("eb_store_updated", refreshVault);
    return () => window.removeEventListener("eb_store_updated", refreshVault);
  }, []);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const toggleVisibility = (key: string) => {
    setVisibleMap((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const formatUpdatedDate = (iso?: string) => {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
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
              Master administrative directory synced with D1 for all Student Portal passwords, Application Gmails, University Portals, and Staff accounts.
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
          1. Paid Students: Portal Logins &amp; Dedicated Application Gmails
        </h3>

        {/* Desktop / Tablet Table */}
        <div className="hidden md:block w-full overflow-x-auto">
          <table className="w-full min-w-[560px] text-xs text-left">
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
                const effectivePass = s.portalPassword || s.password || "Student@2026";
                const updatedLabel = formatUpdatedDate(s.passwordUpdatedAt);

                return (
                  <tr key={s.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <p className="font-bold text-foreground">{s.name}</p>
                      <span className="font-mono text-[10px] text-muted-foreground">{s.id}</span>
                    </td>

                    <td className="px-4 py-3 font-mono font-semibold text-foreground">
                      <div className="flex items-center gap-1.5">
                        <span className="break-all">{s.email}</span>
                        <button
                          type="button"
                          onClick={() => handleCopy(s.email, `copy-se-${s.id}`)}
                          className="text-muted-foreground hover:text-foreground shrink-0"
                        >
                          {copiedKey === `copy-se-${s.id}` ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                        </button>
                      </div>
                    </td>

                    <td className="px-4 py-3 font-mono">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <span>{isStudentPassVisible ? effectivePass : "••••••••"}</span>
                          <button
                            type="button"
                            onClick={() => toggleVisibility(`sp-${s.id}`)}
                            className="text-muted-foreground hover:text-foreground shrink-0"
                          >
                            {isStudentPassVisible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopy(effectivePass, `copy-sp-${s.id}`)}
                            className="text-muted-foreground hover:text-foreground shrink-0"
                          >
                            {copiedKey === `copy-sp-${s.id}` ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                          </button>
                        </div>
                        {updatedLabel && (
                          <span className="inline-block rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[9px] font-sans font-bold">
                            Updated {updatedLabel}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-3 font-mono font-semibold text-foreground">
                      <div className="flex items-center gap-1.5">
                        <span className="break-all">{s.applicationEmail || "Pending Creation"}</span>
                        {s.applicationEmail && (
                          <button
                            type="button"
                            onClick={() => handleCopy(s.applicationEmail, `copy-ge-${s.id}`)}
                            className="text-muted-foreground hover:text-foreground shrink-0"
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
                              className="text-muted-foreground hover:text-foreground shrink-0"
                            >
                              {isGmailPassVisible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCopy(s.applicationEmailPassword, `copy-gp-${s.id}`)}
                              className="text-muted-foreground hover:text-foreground shrink-0"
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
            const effectivePass = s.portalPassword || s.password || "Student@2026";
            const updatedLabel = formatUpdatedDate(s.passwordUpdatedAt);

            return (
              <div key={s.id} className="rounded-2xl border border-border/80 bg-background p-4 text-xs space-y-3 shadow-2xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="font-bold text-foreground text-sm truncate">{s.name}</h4>
                    <span className="font-mono text-[10px] text-muted-foreground">{s.id}</span>
                  </div>
                  <span className="rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 py-0.5 text-[10px] font-black shrink-0">
                    {s.degreeLevel}
                  </span>
                </div>

                <div className="space-y-2 pt-1 border-t border-border/50">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase shrink-0 pt-0.5">Portal ID</span>
                    <div className="flex items-center justify-end gap-1.5 font-mono text-[11px] font-semibold min-w-0 flex-1">
                      <span className="min-w-0 flex-1 break-all text-right">{s.email}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(s.email, `copy-se-${s.id}`)}
                        className="p-1 text-muted-foreground hover:text-foreground shrink-0"
                        aria-label="Copy portal email"
                      >
                        {copiedKey === `copy-se-${s.id}` ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <div className="shrink-0 space-y-0.5">
                      <span className="block text-[10px] font-bold text-muted-foreground uppercase">Portal Password</span>
                      {updatedLabel && (
                        <span className="inline-block rounded-full bg-emerald-100 text-emerald-800 px-1.5 py-0.2 text-[9px] font-bold">
                          Updated {updatedLabel}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-end gap-1.5 font-mono text-[11px] min-w-0 flex-1">
                      <span className="min-w-0 flex-1 break-all text-right">{isStudentPassVisible ? effectivePass : "••••••••"}</span>
                      <button
                        type="button"
                        onClick={() => toggleVisibility(`sp-${s.id}`)}
                        className="p-1 text-muted-foreground hover:text-foreground shrink-0"
                        aria-label="Toggle student password"
                      >
                        {isStudentPassVisible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy(effectivePass, `copy-sp-${s.id}`)}
                        className="p-1 text-muted-foreground hover:text-foreground shrink-0"
                        aria-label="Copy student password"
                      >
                        {copiedKey === `copy-sp-${s.id}` ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase shrink-0 pt-0.5">Application Gmail</span>
                    <div className="flex items-center justify-end gap-1.5 font-mono text-[11px] font-semibold min-w-0 flex-1">
                      <span className="min-w-0 flex-1 break-all text-right">{s.applicationEmail || "Pending Creation"}</span>
                      {s.applicationEmail && (
                        <button
                          type="button"
                          onClick={() => handleCopy(s.applicationEmail, `copy-ge-${s.id}`)}
                          className="p-1 text-muted-foreground hover:text-foreground shrink-0"
                          aria-label="Copy application email"
                        >
                          {copiedKey === `copy-ge-${s.id}` ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                        </button>
                      )}
                    </div>
                  </div>

                  {s.applicationEmailPassword && (
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[10px] font-bold text-muted-foreground uppercase shrink-0 pt-0.5">Gmail Password</span>
                      <div className="flex items-center justify-end gap-1.5 font-mono text-[11px] min-w-0 flex-1">
                        <span className="min-w-0 flex-1 break-all text-right">{isGmailPassVisible ? s.applicationEmailPassword : "••••••••"}</span>
                        <button
                          type="button"
                          onClick={() => toggleVisibility(`gp-${s.id}`)}
                          className="p-1 text-muted-foreground hover:text-foreground shrink-0"
                          aria-label="Toggle gmail password"
                        >
                          {isGmailPassVisible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopy(s.applicationEmailPassword, `copy-gp-${s.id}`)}
                          className="p-1 text-muted-foreground hover:text-foreground shrink-0"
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

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[560px] text-xs text-left">
            <thead className="bg-muted text-muted-foreground">
              <tr>
                <th className="px-4 py-2.5 rounded-l-xl">Student</th>
                <th className="px-4 py-2.5">University &amp; Degree</th>
                <th className="px-4 py-2.5">Portal User ID</th>
                <th className="px-4 py-2.5">Portal Password</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5 rounded-r-xl">Portal URL</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filteredStudents.flatMap((s) =>
                (s.universityCredentials || []).map((cred) => {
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

      {/* 3. Co-Admin & Staff Logins (D1 Synced) */}
      <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-xs">
        <h3 className="text-sm font-black uppercase tracking-wider text-primary mb-4">
          3. Staff &amp; Co-Admin System Accounts (D1 Secured)
        </h3>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[560px] text-xs text-left">
            <thead className="bg-muted text-muted-foreground">
              <tr>
                <th className="px-4 py-2.5 rounded-l-xl">Staff Name</th>
                <th className="px-4 py-2.5">Staff Email</th>
                <th className="px-4 py-2.5">Auth Hash</th>
                <th className="px-4 py-2.5">Assigned Role</th>
                <th className="px-4 py-2.5 rounded-r-xl">Account Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {coAdmins.map((a) => (
                <tr key={a.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-bold text-foreground">{a.name}</td>
                  <td className="px-4 py-3 font-mono">{a.email}</td>
                  <td className="px-4 py-3 font-mono text-muted-foreground">
                    <span className="rounded-md bg-muted px-2 py-0.5 text-[10px]">Salted SHA-256 Protected</span>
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
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// 3. CO-ADMIN & STAFF VIEW (Real D1 CRUD + Self Password Change)
// -------------------------------------------------------------
function CoAdminsAdminView({ currentStaff }: { currentStaff: CoAdminUser | null }) {
  const [coAdmins, setCoAdmins] = useState<CoAdminUser[]>([]);
  const [editingAdmin, setEditingAdmin] = useState<CoAdminUser | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [staffMsg, setStaffMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  // Self Password Change Modal State
  const [showMyPassModal, setShowMyPassModal] = useState(false);
  const [myCurrentPassword, setMyCurrentPassword] = useState("");
  const [myNewPassword, setMyNewPassword] = useState("");
  const [myConfirmPassword, setMyConfirmPassword] = useState("");
  const [myPassStatus, setMyPassStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadCoAdmins = () => {
    setCoAdmins(StudentStore.getCoAdmins());
  };

  useEffect(() => {
    loadCoAdmins();
    StudentStore.syncStaffFromServer().catch(() => {});
    const onStore = () => loadCoAdmins();
    window.addEventListener("eb_store_updated", onStore);
    return () => window.removeEventListener("eb_store_updated", onStore);
  }, []);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (editingAdmin || showMyPassModal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [editingAdmin, showMyPassModal]);

  const activeAdminCount = useMemo(
    () => coAdmins.filter((a) => a.status === "Active" && ((a.role as string) === "admin" || a.role === "Super Admin")).length,
    [coAdmins]
  );

  const handleStartNew = () => {
    setStaffMsg(null);
    const empty: CoAdminUser = {
      id: `staff-${Date.now()}`,
      name: "",
      email: "",
      password: "Counselor@2026",
      role: "Senior Counselor",
      phone: "+8801",
      status: "Active",
      createdAt: new Date().toISOString(),
    };
    setEditingAdmin(empty);
    setIsNew(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAdmin) return;
    setSaving(true);
    setStaffMsg(null);
    const res = await StudentStore.saveCoAdmin(editingAdmin, isNew);
    setSaving(false);
    if (!res.ok) {
      setStaffMsg({ type: "err", text: res.error || "Failed to save staff account" });
      return;
    }
    setStaffMsg({ type: "ok", text: isNew ? "Staff account created in D1!" : "Staff account updated in D1!" });
    setEditingAdmin(null);
    setIsNew(false);
    loadCoAdmins();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this staff member permanently from D1?")) return;
    setStaffMsg(null);
    const res = await StudentStore.deleteCoAdmin(id);
    if (!res.ok) {
      setStaffMsg({ type: "err", text: res.error || "Cannot delete staff account" });
      return;
    }
    setStaffMsg({ type: "ok", text: "Staff account removed from D1." });
    loadCoAdmins();
  };

  const handleChangeMyPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentStaff) return;
    setMyPassStatus(null);
    if (myNewPassword.length < 6) {
      setMyPassStatus({ type: "err", text: "New password must be at least 6 characters." });
      return;
    }
    if (myNewPassword !== myConfirmPassword) {
      setMyPassStatus({ type: "err", text: "New passwords do not match." });
      return;
    }
    try {
      const res = await fetch(`/api/portal/admin/staff/${encodeURIComponent(currentStaff.id)}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: myCurrentPassword,
          newPassword: myNewPassword,
        }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!data.ok) {
        setMyPassStatus({ type: "err", text: data.error || "Failed to update password" });
        return;
      }
      setMyPassStatus({ type: "ok", text: "Your admin password was updated in D1!" });
      setTimeout(() => {
        setShowMyPassModal(false);
        setMyCurrentPassword("");
        setMyNewPassword("");
        setMyConfirmPassword("");
        setMyPassStatus(null);
      }, 1200);
    } catch {
      setMyPassStatus({ type: "err", text: "Network error updating password" });
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-border/80 bg-card p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-foreground">Euro-Bangla Staff &amp; Co-Administrators (D1)</h2>
          <p className="text-xs text-muted-foreground">Manage authorized counselors, visa specialists, and admin credentials directly in D1.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {currentStaff && (
            <button
              type="button"
              onClick={() => setShowMyPassModal(true)}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-border bg-background hover:bg-muted text-foreground px-4 py-2.5 text-xs font-bold shadow-2xs transition cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5 text-amber-600" />
              <span>Change My Admin Password</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleStartNew}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2.5 text-xs font-bold shadow-soft transition btn-interactive cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add New Co-Admin / Staff</span>
          </button>
        </div>
      </div>

      {staffMsg && (
        <div
          className={`rounded-2xl border px-4 py-3 text-xs font-bold ${
            staffMsg.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          {staffMsg.text}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {coAdmins.map((a) => {
          const isSelf = currentStaff?.id === a.id;
          const isLastAdmin =
            a.status === "Active" && ((a.role as string) === "admin" || a.role === "Super Admin") && activeAdminCount <= 1;

          return (
            <div key={a.id} className="rounded-3xl border border-border/80 bg-card p-5 shadow-soft">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-bold text-foreground text-sm truncate">{a.name}</h3>
                    {isSelf && (
                      <span className="rounded-full bg-amber-100 text-amber-900 px-1.5 py-0.2 text-[9px] font-black">
                        You
                      </span>
                    )}
                  </div>
                  <span className="rounded-full bg-primary/10 text-primary px-2 py-0.2 text-[10px] font-bold">
                    {a.role}
                  </span>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-black shrink-0 ${a.status === "Active" ? "bg-emerald-100 text-emerald-800" : "bg-destructive/10 text-destructive"}`}>
                  {a.status}
                </span>
              </div>

              <div className="mt-4 space-y-1.5 text-xs text-muted-foreground font-mono">
                <p className="break-all">Email: <span className="text-foreground">{a.email}</span></p>
                <p>Phone: <span className="text-foreground">{a.phone || "—"}</span></p>
                <p>Added: <span className="text-foreground">{a.createdAt ? a.createdAt.slice(0, 10) : "—"}</span></p>
              </div>

              <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setStaffMsg(null);
                    setEditingAdmin({ ...a, password: "" });
                    setIsNew(false);
                  }}
                  className="text-primary font-bold hover:underline cursor-pointer"
                >
                  Edit Details
                </button>
                <button
                  type="button"
                  disabled={isSelf || isLastAdmin}
                  onClick={() => handleDelete(a.id)}
                  title={
                    isSelf
                      ? "Cannot delete active signed-in session"
                      : isLastAdmin
                      ? "Cannot delete last active Super Admin"
                      : "Delete Staff Member"
                  }
                  className={`font-semibold ${
                    isSelf || isLastAdmin
                      ? "text-muted-foreground/40 cursor-not-allowed"
                      : "text-destructive hover:underline cursor-pointer"
                  }`}
                >
                  {isSelf ? "Protected (Self)" : isLastAdmin ? "Last Admin" : "Delete"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {editingAdmin && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-4 sm:p-6 shadow-2xl animate-in zoom-in-95 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <h3 className="text-base font-bold text-foreground">
                {isNew ? "Add Staff / Co-Admin (D1)" : "Edit Staff Account"}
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
                <label className="block text-xs font-bold text-foreground mb-1">
                  {isNew ? "Initial Password (min 6 chars)" : "Reset Password (leave blank to keep current)"}
                </label>
                <input
                  type="text"
                  required={isNew}
                  value={editingAdmin.password || ""}
                  onChange={(e) => setEditingAdmin({ ...editingAdmin, password: e.target.value })}
                  placeholder={isNew ? "Counselor@2026" : "Leave blank to keep existing password"}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground font-mono"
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
                  <option value="admin">admin</option>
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
                  disabled={saving}
                  className="rounded-full bg-primary text-primary-foreground px-5 py-2 text-xs font-bold shadow-soft disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Staff Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showMyPassModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-4 sm:p-6 shadow-2xl animate-in zoom-in-95 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <h3 className="text-base font-bold text-foreground">Change My Admin Password</h3>
              <button onClick={() => setShowMyPassModal(false)} className="text-xs font-bold text-muted-foreground">✕</button>
            </div>
            <form onSubmit={handleChangeMyPassword} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-foreground mb-1">Current Password</label>
                <input
                  type="password"
                  required
                  value={myCurrentPassword}
                  onChange={(e) => setMyCurrentPassword(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-foreground mb-1">New Password (min 6 chars)</label>
                <input
                  type="password"
                  required
                  value={myNewPassword}
                  onChange={(e) => setMyNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-foreground mb-1">Confirm New Password</label>
                <input
                  type="password"
                  required
                  value={myConfirmPassword}
                  onChange={(e) => setMyConfirmPassword(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                />
              </div>
              {myPassStatus && (
                <p className={`text-xs font-bold ${myPassStatus.type === "ok" ? "text-emerald-700" : "text-destructive"}`}>
                  {myPassStatus.text}
                </p>
              )}
              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowMyPassModal(false)}
                  className="px-4 py-2 text-xs text-muted-foreground"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-primary text-primary-foreground px-5 py-2 text-xs font-bold shadow-soft"
                >
                  Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// Sync status and the manual trigger for the intake registry (D1-backed).
function DeadlineSyncPanel() {
  const qc = useQueryClient();
  const { data: meta } = useQuery(callsSyncMetaQuery);
  const [status, setStatus] = useState<{ kind: "idle" } | { kind: "running" } | { kind: "done"; ok: boolean; message: string }>({ kind: "idle" });

  const runSync = async () => {
    setStatus({ kind: "running" });
    try {
      const res = await fetch("/api/deadlines/sync", { method: "POST", credentials: "include" });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; universities?: number; calls?: number; error?: string };
      if (res.ok && data.ok) {
        setStatus({ kind: "done", ok: true, message: `Synced ${data.universities} universities and ${data.calls} admission calls.` });
        qc.invalidateQueries({ queryKey: ["calls"] });
        qc.invalidateQueries({ queryKey: ["calls-sync-meta"] });
      } else {
        setStatus({ kind: "done", ok: false, message: data.error ?? `Sync failed (HTTP ${res.status}). The last good data is still live.` });
      }
    } catch {
      setStatus({ kind: "done", ok: false, message: "Network error. The last good data is still live." });
    }
  };

  return (
    <div className="rounded-3xl border border-border/80 bg-card p-5 shadow-xs flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div className="min-w-0 text-xs">
        <p className="text-sm font-extrabold text-foreground">Intake registry sync</p>
        <p className="mt-1 text-muted-foreground">
          Last synced{" "}
          <strong className="text-foreground">
            {meta?.fetchedAt
              ? new Date(meta.fetchedAt).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" }) + " (Dhaka)"
              : "never"}
          </strong>
          {meta?.universities ? ` · ${meta.universities} universities` : ""} · {meta?.count ?? 0} admission calls
          {meta?.lastAttemptStatus === "error" && (
            <span className="ml-1 font-bold text-amber-700">· latest attempt failed: {meta.lastAttemptError ?? "see logs"}</span>
          )}
        </p>
        {status.kind === "done" && (
          <p className={`mt-1 font-semibold ${status.ok ? "text-emerald-700" : "text-red-700"}`} role="status">{status.message}</p>
        )}
      </div>
      <button
        type="button"
        onClick={runSync}
        disabled={status.kind === "running"}
        className="min-h-[40px] shrink-0 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:opacity-90 disabled:opacity-60"
      >
        {status.kind === "running" ? "Syncing..." : "Sync Deadlines Now"}
      </button>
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
      <DeadlineSyncPanel />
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

/* ============================================================================
   TAB 5: WORDPRESS-STYLE SITE & PORTAL CMS
   ============================================================================ */

type CmsSectionKey = "branding" | "homepage" | "deadlines" | "packages" | "notice";

function CmsAdminView({
  initialConfig,
  onPublished,
}: {
  initialConfig: CmsConfig;
  onPublished: (updated: CmsConfig) => void;
}) {
  const [draft, setDraft] = useState<CmsConfig>(() => normalizeCmsConfig(initialConfig));
  const [activeSection, setActiveSection] = useState<CmsSectionKey>("branding");
  const [publishing, setPublishing] = useState(false);
  const [publishStatus, setPublishStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // New/Edit custom deadline form
  const [editingDeadlineId, setEditingDeadlineId] = useState<string | null>(null);
  const [dlForm, setDlForm] = useState<Omit<CmsCustomDeadline, "id">>({
    university: "",
    programme: "",
    degreeLevel: "Master",
    intake: "A.Y. 2026/27",
    deadlineDate: "",
    applicationFee: "€30",
    region: "Italy",
    status: "Open",
    featured: true,
    notes: "",
  });

  // New/Edit fee package form
  const [editingPkgId, setEditingPkgId] = useState<string | null>(null);
  const [pkgForm, setPkgForm] = useState<Omit<CmsFeePackage, "id">>({
    name: "",
    degreeLevel: "Master",
    totalFeeBdt: 35000,
    defaultInstallments: 2,
    description: "",
  });

  useEffect(() => {
    setDraft(normalizeCmsConfig(initialConfig));
  }, [initialConfig]);

  const hasUnsavedChanges = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(normalizeCmsConfig(initialConfig)),
    [draft, initialConfig]
  );

  const handlePublish = async () => {
    setPublishing(true);
    setPublishStatus(null);
    try {
      const payload = normalizeCmsConfig({
        ...draft,
        studentPortalNotice: {
          ...draft.studentPortalNotice,
          updatedAt: new Date().toISOString().slice(0, 10),
        },
      });
      const res = await fetch("/api/portal/admin/cms", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        config?: CmsConfig;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.config) {
        setPublishStatus({
          type: "error",
          text: data.error || `Publish failed (${res.status}). Check your admin session.`,
        });
        return;
      }
      const normalized = normalizeCmsConfig(data.config);
      setDraft(normalized);
      onPublished(normalized);
      setPublishStatus({
        type: "success",
        text: "Published to Cloudflare D1. Public website and Student Portal now show these updates.",
      });
    } catch {
      setPublishStatus({
        type: "error",
        text: "Network error while publishing CMS changes to D1.",
      });
    } finally {
      setPublishing(false);
    }
  };

  const resetDlForm = () => {
    setEditingDeadlineId(null);
    setDlForm({
      university: "",
      programme: "",
      degreeLevel: "Master",
      intake: "A.Y. 2026/27",
      deadlineDate: "",
      applicationFee: "€30",
      region: "Italy",
      status: "Open",
      featured: true,
      notes: "",
    });
  };

  const saveDeadlineItem = () => {
    if (!dlForm.university.trim() || !dlForm.programme.trim()) return;
    if (editingDeadlineId) {
      setDraft((prev) => ({
        ...prev,
        customDeadlines: prev.customDeadlines.map((item) =>
          item.id === editingDeadlineId ? { id: editingDeadlineId, ...dlForm } : item
        ),
      }));
    } else {
      const id = `cms-dl-${Date.now()}`;
      setDraft((prev) => ({
        ...prev,
        customDeadlines: [{ id, ...dlForm }, ...prev.customDeadlines],
      }));
    }
    resetDlForm();
  };

  const resetPkgForm = () => {
    setEditingPkgId(null);
    setPkgForm({
      name: "",
      degreeLevel: "Master",
      totalFeeBdt: 35000,
      defaultInstallments: 2,
      description: "",
    });
  };

  const savePackageItem = () => {
    if (!pkgForm.name.trim()) return;
    if (editingPkgId) {
      setDraft((prev) => ({
        ...prev,
        feePackages: prev.feePackages.map((item) =>
          item.id === editingPkgId ? { id: editingPkgId, ...pkgForm } : item
        ),
      }));
    } else {
      const id = `pkg-${Date.now()}`;
      setDraft((prev) => ({
        ...prev,
        feePackages: [...prev.feePackages, { id, ...pkgForm }],
      }));
    }
    resetPkgForm();
  };

  const sections: Array<{ id: CmsSectionKey; label: string; subtitle: string }> = [
    { id: "branding", label: "1. General & Branding", subtitle: "Agency identity, contacts, EUR/BDT rate" },
    { id: "homepage", label: "2. Homepage & Banner", subtitle: "Top announcement, hero text, 4 metrics" },
    { id: "deadlines", label: "3. Deadlines (Posts)", subtitle: `${draft.customDeadlines.length} custom posts` },
    { id: "packages", label: "4. Fee Packages", subtitle: `${draft.feePackages.length} pricing presets` },
    { id: "notice", label: "5. Portal Notice Board", subtitle: draft.studentPortalNotice.enabled ? "Active" : "Paused" },
  ];

  return (
    <div className="space-y-6">
      {/* WordPress-style Top Publish Header */}
      <div className="bg-card border border-border rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-extrabold text-foreground flex items-center gap-2">
              <Globe2 className="w-5 h-5 text-primary shrink-0" />
              Site &amp; Portal CMS
            </h2>
            {hasUnsavedChanges ? (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                Unsaved Draft
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                Synced with D1
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Edit public branding, homepage hero &amp; top banner, live deadlines, fee templates, and student portal broadcasts in one place.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={!hasUnsavedChanges || publishing}
            onClick={() => {
              setDraft(normalizeCmsConfig(initialConfig));
              setPublishStatus(null);
            }}
            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-border text-xs font-bold text-foreground hover:bg-muted disabled:opacity-40"
          >
            Discard Draft
          </button>
          <button
            type="button"
            disabled={publishing}
            onClick={handlePublish}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 disabled:opacity-60 inline-flex items-center gap-1.5 shadow-sm"
          >
            <CheckCircle2 className="w-4 h-4" />
            {publishing ? "Publishing to D1..." : "Publish Changes"}
          </button>
        </div>
      </div>

      {publishStatus && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-semibold flex items-center justify-between gap-3 ${
            publishStatus.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          <span>{publishStatus.text}</span>
          <button type="button" onClick={() => setPublishStatus(null)} className="underline text-[11px]">
            Dismiss
          </button>
        </div>
      )}

      {/* Layout: Sidebar Sections on Desktop, Scrollable Pills on Mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3 flex lg:flex-col gap-2 overflow-x-auto pb-1 lg:pb-0">
          {sections.map((sec) => {
            const active = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveSection(sec.id)}
                className={`shrink-0 lg:w-full text-left px-3.5 py-2.5 rounded-xl border transition-all ${
                  active
                    ? "bg-primary text-primary-foreground border-primary shadow-sm"
                    : "bg-card text-foreground border-border hover:bg-muted/60"
                }`}
              >
                <div className="text-xs font-bold whitespace-nowrap lg:whitespace-normal">{sec.label}</div>
                <div
                  className={`text-[11px] mt-0.5 whitespace-nowrap lg:whitespace-normal ${
                    active ? "text-primary-foreground/80" : "text-muted-foreground"
                  }`}
                >
                  {sec.subtitle}
                </div>
              </button>
            );
          })}
        </aside>

        <div className="lg:col-span-9 bg-card border border-border rounded-2xl p-4 sm:p-6 space-y-5 min-w-0">
          {/* SECTION 1: GENERAL & BRANDING */}
          {activeSection === "branding" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-extrabold text-foreground">General &amp; Branding Settings</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Updates site header, footer, WhatsApp contact buttons, and the default EUR/BDT exchange rate inside the Student Portal.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-muted-foreground mb-1">Agency Name</label>
                  <input
                    value={draft.branding.agencyName}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, branding: { ...prev.branding, agencyName: e.target.value } }))
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-input bg-background text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-muted-foreground mb-1">Tagline</label>
                  <input
                    value={draft.branding.tagline}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, branding: { ...prev.branding, tagline: e.target.value } }))
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-input bg-background text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-muted-foreground mb-1">WhatsApp Number</label>
                  <input
                    value={draft.branding.whatsappNumber}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, branding: { ...prev.branding, whatsappNumber: e.target.value } }))
                    }
                    placeholder="+393201234567"
                    className="w-full px-3 py-2.5 rounded-xl border border-input bg-background text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-muted-foreground mb-1">Support Email</label>
                  <input
                    type="email"
                    value={draft.branding.supportEmail}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, branding: { ...prev.branding, supportEmail: e.target.value } }))
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-input bg-background text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-muted-foreground mb-1">Office Address</label>
                  <input
                    value={draft.branding.officeAddress}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, branding: { ...prev.branding, officeAddress: e.target.value } }))
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-input bg-background text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-muted-foreground mb-1">Default EUR to BDT Rate (1 EUR = ? BDT)</label>
                  <input
                    type="number"
                    min={50}
                    max={300}
                    value={draft.branding.eurToBdtRate}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        branding: { ...prev.branding, eurToBdtRate: Number(e.target.value) || 135 },
                      }))
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-input bg-background text-sm font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-background px-4 py-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-foreground">Show public visitor counter</p>
                  <p className="text-[11px] text-muted-foreground">
                    Footer badge: “Today: X visitors • Total: Y visitors”. Applies after Publish Changes.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={draft.showPublicVisitorCounter}
                  aria-label="Show public visitor counter"
                  onClick={() =>
                    setDraft((prev) => ({ ...prev, showPublicVisitorCounter: !prev.showPublicVisitorCounter }))
                  }
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
                    draft.showPublicVisitorCounter ? "bg-primary" : "bg-muted-foreground/30"
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 rounded-full bg-white shadow transition ${
                      draft.showPublicVisitorCounter ? "translate-x-5" : "translate-x-0.5"
                    }`}
                  />
                </button>
              </div>
            </div>
          )}

          {/* SECTION 2: HOMEPAGE & ANNOUNCEMENT BAR */}
          {activeSection === "homepage" && (
            <div className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-extrabold text-foreground">Top Announcement Bar</h3>
                    <p className="text-xs text-muted-foreground">Shown at the very top of public website pages.</p>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.announcementBar.enabled}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          announcementBar: { ...prev.announcementBar, enabled: e.target.checked },
                        }))
                      }
                      className="rounded border-input"
                    />
                    Enabled
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-muted-foreground mb-1">Badge Pill</label>
                    <input
                      value={draft.announcementBar.badge}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          announcementBar: { ...prev.announcementBar, badge: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-input bg-background text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-muted-foreground mb-1">Announcement Message</label>
                    <input
                      value={draft.announcementBar.message}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          announcementBar: { ...prev.announcementBar, message: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-input bg-background text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-muted-foreground mb-1">CTA Link Label</label>
                    <input
                      value={draft.announcementBar.linkText}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          announcementBar: { ...prev.announcementBar, linkText: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-input bg-background text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-muted-foreground mb-1">CTA Link URL</label>
                    <input
                      value={draft.announcementBar.linkUrl}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          announcementBar: { ...prev.announcementBar, linkUrl: e.target.value },
                        }))
                      }
                      placeholder="/deadlines"
                      className="w-full px-3 py-2 rounded-xl border border-input bg-background text-sm font-mono"
                    />
                  </div>
                </div>
              </div>

              <hr className="border-border" />

              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-extrabold text-foreground">Homepage Hero Section</h3>
                  <p className="text-xs text-muted-foreground">Primary headline, copy, CTAs, and 4 highlight stats on the home page.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-muted-foreground mb-1">Hero Badge Text</label>
                    <input
                      value={draft.homepageHero.badgeText}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          homepageHero: { ...prev.homepageHero, badgeText: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-input bg-background text-sm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-muted-foreground mb-1">Main Headline</label>
                    <input
                      value={draft.homepageHero.headline}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          homepageHero: { ...prev.homepageHero, headline: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-input bg-background text-sm font-semibold"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-muted-foreground mb-1">Subheadline</label>
                    <textarea
                      rows={3}
                      value={draft.homepageHero.subheadline}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          homepageHero: { ...prev.homepageHero, subheadline: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-input bg-background text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-muted-foreground mb-1">Primary CTA Button Text</label>
                    <input
                      value={draft.homepageHero.primaryCtaText}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          homepageHero: { ...prev.homepageHero, primaryCtaText: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-input bg-background text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-muted-foreground mb-1">Secondary CTA (WhatsApp) Text</label>
                    <input
                      value={draft.homepageHero.secondaryCtaText}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          homepageHero: { ...prev.homepageHero, secondaryCtaText: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-input bg-background text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-muted-foreground mb-2">Hero KPI Stats (4 Cards)</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {draft.homepageHero.stats.map((st, idx) => (
                      <div key={idx} className="p-3 rounded-xl border border-border bg-muted/30 space-y-2">
                        <input
                          value={st.value}
                          onChange={(e) => {
                            const next = draft.homepageHero.stats.map((item, i) =>
                              i === idx ? { ...item, value: e.target.value } : item
                            );
                            setDraft((prev) => ({
                              ...prev,
                              homepageHero: { ...prev.homepageHero, stats: next },
                            }));
                          }}
                          placeholder="Value (e.g. 47)"
                          className="w-full px-2.5 py-1.5 rounded-lg border border-input bg-background text-sm font-extrabold"
                        />
                        <input
                          value={st.label}
                          onChange={(e) => {
                            const next = draft.homepageHero.stats.map((item, i) =>
                              i === idx ? { ...item, label: e.target.value } : item
                            );
                            setDraft((prev) => ({
                              ...prev,
                              homepageHero: { ...prev.homepageHero, stats: next },
                            }));
                          }}
                          placeholder="Label"
                          className="w-full px-2.5 py-1.5 rounded-lg border border-input bg-background text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 3: UNIVERSITY DEADLINES (POSTS) */}
          {activeSection === "deadlines" && (
            <div className="space-y-5">
              <div>
                <h3 className="text-base font-extrabold text-foreground">University Deadlines (CMS Posts)</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Publish custom university call deadlines here. Once published, they merge automatically into the public <code>/deadlines</code> tracker and the Student Portal intake feed.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-border bg-muted/30 space-y-3">
                <div className="text-xs font-bold text-foreground">
                  {editingDeadlineId ? "Edit Deadline Post" : "Add New Deadline Post"}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  <input
                    placeholder="University Name *"
                    value={dlForm.university}
                    onChange={(e) => setDlForm((f) => ({ ...f, university: e.target.value }))}
                    className="px-3 py-2 rounded-lg border border-input bg-background text-xs"
                  />
                  <input
                    placeholder="Programme / Call Title *"
                    value={dlForm.programme}
                    onChange={(e) => setDlForm((f) => ({ ...f, programme: e.target.value }))}
                    className="px-3 py-2 rounded-lg border border-input bg-background text-xs"
                  />
                  <select
                    value={dlForm.degreeLevel}
                    onChange={(e) => setDlForm((f) => ({ ...f, degreeLevel: e.target.value }))}
                    className="px-3 py-2 rounded-lg border border-input bg-background text-xs"
                  >
                    <option value="Bachelor">Bachelor</option>
                    <option value="Master">Master</option>
                    <option value="Single-Cycle">Single-Cycle</option>
                    <option value="PhD">PhD</option>
                  </select>
                  <input
                    placeholder="Intake (e.g. A.Y. 2026/27)"
                    value={dlForm.intake}
                    onChange={(e) => setDlForm((f) => ({ ...f, intake: e.target.value }))}
                    className="px-3 py-2 rounded-lg border border-input bg-background text-xs"
                  />
                  <input
                    type="date"
                    value={dlForm.deadlineDate}
                    onChange={(e) => setDlForm((f) => ({ ...f, deadlineDate: e.target.value }))}
                    className="px-3 py-2 rounded-lg border border-input bg-background text-xs"
                  />
                  <input
                    placeholder="App Fee (e.g. €30 or Free)"
                    value={dlForm.applicationFee}
                    onChange={(e) => setDlForm((f) => ({ ...f, applicationFee: e.target.value }))}
                    className="px-3 py-2 rounded-lg border border-input bg-background text-xs"
                  />
                  <input
                    placeholder="Region / City"
                    value={dlForm.region}
                    onChange={(e) => setDlForm((f) => ({ ...f, region: e.target.value }))}
                    className="px-3 py-2 rounded-lg border border-input bg-background text-xs"
                  />
                  <select
                    value={dlForm.status}
                    onChange={(e) =>
                      setDlForm((f) => ({ ...f, status: e.target.value as CmsCustomDeadline["status"] }))
                    }
                    className="px-3 py-2 rounded-lg border border-input bg-background text-xs"
                  >
                    <option value="Open">Open</option>
                    <option value="Closing Soon">Closing Soon</option>
                    <option value="Closed">Closed</option>
                  </select>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold px-2">
                    <input
                      type="checkbox"
                      checked={dlForm.featured}
                      onChange={(e) => setDlForm((f) => ({ ...f, featured: e.target.checked }))}
                    />
                    Featured Post
                  </label>
                </div>
                <input
                  placeholder="Optional counsellor notes or portal link..."
                  value={dlForm.notes}
                  onChange={(e) => setDlForm((f) => ({ ...f, notes: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-input bg-background text-xs"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={saveDeadlineItem}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-foreground text-background text-xs font-bold inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {editingDeadlineId ? "Update Deadline Post" : "Add to Draft"}
                  </button>
                  {editingDeadlineId && (
                    <button
                      type="button"
                      onClick={resetDlForm}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg border border-border text-xs font-semibold"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
              </div>

              {draft.customDeadlines.length === 0 ? (
                <p className="text-xs text-muted-foreground py-4 text-center border border-dashed border-border rounded-xl">
                  No custom deadline posts yet. Use the form above to add one, then click &ldquo;Publish Changes&rdquo;.
                </p>
              ) : (
                <div className="space-y-2">
                  {draft.customDeadlines.map((dl) => (
                    <div
                      key={dl.id}
                      className="p-3.5 rounded-xl border border-border bg-background flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-foreground">{dl.university}</span>
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                            {dl.degreeLevel}
                          </span>
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                            {dl.status}
                          </span>
                          {dl.featured && (
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                              Featured
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          {dl.programme} &middot; Deadline: {dl.deadlineDate || "TBD"} &middot; Fee: {dl.applicationFee}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              customDeadlines: prev.customDeadlines.map((item) =>
                                item.id === dl.id ? { ...item, featured: !item.featured } : item
                              ),
                            }))
                          }
                          className="min-h-[34px] px-2.5 py-1 rounded-lg border border-border text-[11px] font-semibold hover:bg-muted"
                        >
                          {dl.featured ? "Unfeature" : "Feature"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingDeadlineId(dl.id);
                            setDlForm({
                              university: dl.university,
                              programme: dl.programme,
                              degreeLevel: dl.degreeLevel,
                              intake: dl.intake,
                              deadlineDate: dl.deadlineDate,
                              applicationFee: dl.applicationFee,
                              region: dl.region,
                              status: dl.status,
                              featured: dl.featured,
                              notes: dl.notes,
                            });
                          }}
                          className="min-h-[34px] px-2.5 py-1 rounded-lg border border-border text-[11px] font-semibold hover:bg-muted"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              customDeadlines: prev.customDeadlines.filter((item) => item.id !== dl.id),
                            }))
                          }
                          className="min-h-[34px] px-2.5 py-1 rounded-lg border border-red-200 text-red-600 text-[11px] font-semibold hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SECTION 4: FEE PACKAGES & TEMPLATES */}
          {activeSection === "packages" && (
            <div className="space-y-5">
              <div>
                <h3 className="text-base font-extrabold text-foreground">Agency Fee Packages &amp; Templates</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Templates listed here appear in the &ldquo;Register New Paid Student&rdquo; modal for one-click fee pre-filling.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-border bg-muted/30 space-y-3">
                <div className="text-xs font-bold text-foreground">
                  {editingPkgId ? "Edit Fee Package" : "Add Fee Package"}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  <input
                    placeholder="Package Name *"
                    value={pkgForm.name}
                    onChange={(e) => setPkgForm((f) => ({ ...f, name: e.target.value }))}
                    className="sm:col-span-2 px-3 py-2 rounded-lg border border-input bg-background text-xs"
                  />
                  <select
                    value={pkgForm.degreeLevel}
                    onChange={(e) =>
                      setPkgForm((f) => ({ ...f, degreeLevel: e.target.value as CmsFeePackage["degreeLevel"] }))
                    }
                    className="px-3 py-2 rounded-lg border border-input bg-background text-xs"
                  >
                    <option value="Bachelor">Bachelor</option>
                    <option value="Master">Master</option>
                    <option value="Other">Other</option>
                  </select>
                  <input
                    type="number"
                    min={0}
                    placeholder="Total Fee (BDT)"
                    value={pkgForm.totalFeeBdt}
                    onChange={(e) => setPkgForm((f) => ({ ...f, totalFeeBdt: Number(e.target.value) || 0 }))}
                    className="px-3 py-2 rounded-lg border border-input bg-background text-xs font-mono"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <input
                    type="number"
                    min={1}
                    max={12}
                    placeholder="Installments"
                    value={pkgForm.defaultInstallments}
                    onChange={(e) =>
                      setPkgForm((f) => ({ ...f, defaultInstallments: Number(e.target.value) || 1 }))
                    }
                    className="px-3 py-2 rounded-lg border border-input bg-background text-xs font-mono"
                  />
                  <input
                    placeholder="Scope description..."
                    value={pkgForm.description}
                    onChange={(e) => setPkgForm((f) => ({ ...f, description: e.target.value }))}
                    className="sm:col-span-3 px-3 py-2 rounded-lg border border-input bg-background text-xs"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={savePackageItem}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-foreground text-background text-xs font-bold inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {editingPkgId ? "Update Package" : "Add Package"}
                  </button>
                  {editingPkgId && (
                    <button
                      type="button"
                      onClick={resetPkgForm}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg border border-border text-xs font-semibold"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {draft.feePackages.map((pkg) => (
                  <div key={pkg.id} className="p-4 rounded-xl border border-border bg-background space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-extrabold text-foreground">{pkg.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {pkg.degreeLevel} &middot; {pkg.defaultInstallments} installment(s)
                        </div>
                      </div>
                      <span className="text-sm font-extrabold text-primary shrink-0">
                        ৳{pkg.totalFeeBdt.toLocaleString()}
                      </span>
                    </div>
                    {pkg.description && <p className="text-xs text-muted-foreground">{pkg.description}</p>}
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPkgId(pkg.id);
                          setPkgForm({
                            name: pkg.name,
                            degreeLevel: pkg.degreeLevel,
                            totalFeeBdt: pkg.totalFeeBdt,
                            defaultInstallments: pkg.defaultInstallments,
                            description: pkg.description,
                          });
                        }}
                        className="text-xs font-bold text-primary hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            feePackages: prev.feePackages.filter((item) => item.id !== pkg.id),
                          }))
                        }
                        className="text-xs font-bold text-red-600 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 5: STUDENT PORTAL NOTICE BOARD */}
          {activeSection === "notice" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-foreground">Student Portal Broadcast Banner</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Displayed across the top of <code>/student</code> for every signed-in student.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.studentPortalNotice.enabled}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        studentPortalNotice: { ...prev.studentPortalNotice, enabled: e.target.checked },
                      }))
                    }
                  />
                  Show Banner
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-muted-foreground mb-1">Banner Severity</label>
                  <select
                    value={draft.studentPortalNotice.type}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        studentPortalNotice: {
                          ...prev.studentPortalNotice,
                          type: e.target.value as "info" | "warning" | "success",
                        },
                      }))
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-input bg-background text-sm"
                  >
                    <option value="info">Info (Blue)</option>
                    <option value="warning">Warning (Amber)</option>
                    <option value="success">Success (Emerald)</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-muted-foreground mb-1">Notice Title</label>
                  <input
                    value={draft.studentPortalNotice.title}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        studentPortalNotice: { ...prev.studentPortalNotice, title: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-input bg-background text-sm"
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="block text-xs font-bold text-muted-foreground mb-1">Broadcast Message</label>
                  <textarea
                    rows={3}
                    value={draft.studentPortalNotice.message}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        studentPortalNotice: { ...prev.studentPortalNotice, message: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-input bg-background text-sm"
                  />
                </div>
              </div>

              {/* Live Preview */}
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2">
                  Live Student Portal Preview
                </div>
                <div
                  className={`rounded-2xl border p-4 text-xs ${
                    draft.studentPortalNotice.type === "warning"
                      ? "bg-amber-50 border-amber-200 text-amber-900"
                      : draft.studentPortalNotice.type === "success"
                        ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                        : "bg-blue-50 border-blue-200 text-blue-900"
                  }`}
                >
                  <div className="font-extrabold">{draft.studentPortalNotice.title || "Notice Title"}</div>
                  <p className="mt-1 opacity-90">{draft.studentPortalNotice.message || "Broadcast message preview..."}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

