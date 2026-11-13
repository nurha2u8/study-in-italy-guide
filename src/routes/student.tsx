import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import {
  StudentStore,
  type PaidStudent,
  type UniversityApplicationCredential,
  type StudentActivityLog,
  type StudentProfileDetails,
  type CimeaRequest,
  type SavedExpenseBudget,
  type StudentDocumentItem,
  DEFAULT_DOCUMENT_CHECKLIST,
} from "@/lib/student-store";
import fallbackCalls from "@/data/calls.json";
import { universities, bySlug } from "@/data/universities";
import { decodeHtmlEntities, type CallRow } from "@/lib/deadlines";
import { BRAND } from "@/data/brand";
import {
  ShieldCheck,
  GraduationCap,
  Calendar,
  Coins,
  Wallet,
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
  Plus,
  Trash2,
  Edit,
  Search,
  WhatsAppIcon,
  ChevronRight,
} from "@/components/Icons";

export const Route = createFileRoute("/student")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Paid Student Admission Portal – Euro-Bangla Student Helpline" },
      { name: "description", content: "Personalized portal for enrolled students: track university credentials, application statuses, financial installments, CIMEA requests, and deadlines." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: StudentPortalPage,
});

type TabType =
  | "overview"          // Dashboard & Financials + CIMEA + Expense Calculator (Default)
  | "university-select" // 1. University & Subjects Select
  | "deadlines"         // 2. University Deadlines (based on selected)
  | "credentials"       // University Credentials (auto-generated cards)
  | "documents"         // 5. Submit Documents Checklist
  | "activity"          // 3. Activity Log
  | "profile";          // 4. About Me & Dedicated Application Gmail/Password

function StudentPortalPage() {
  const navigate = useNavigate();
  const [student, setStudent] = useState<PaidStudent | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [loading, setLoading] = useState(true);

  // Password visibility states
  const [showGmailPass, setShowGmailPass] = useState(false);
  const [visiblePassMap, setVisiblePassMap] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // University Selection State
  const [selectedUniSlug, setSelectedUniSlug] = useState<string>("");
  const [selectedDegreeLevel, setSelectedDegreeLevel] = useState<"Bachelor" | "Master">("Master");
  const [selectedSubject, setSelectedSubject] = useState<string>("");
  const [customSubject, setCustomSubject] = useState<string>("");
  const [uniSelectSuccess, setUniSelectSuccess] = useState<string | null>(null);

  // CIMEA Request State
  const [cimeaType, setCimeaType] = useState<"normal" | "urgent">("normal");
  const [cimeaSubmitting, setCimeaSubmitting] = useState(false);
  const [cimeaSuccess, setCimeaSuccess] = useState<string | null>(null);

  // Student Expense Calculator State
  const [monthlyRent, setMonthlyRent] = useState<number>(350);
  const [monthlyFood, setMonthlyFood] = useState<number>(180);
  const [monthlyTransport, setMonthlyTransport] = useState<number>(25);
  const [monthlyMisc, setMonthlyMisc] = useState<number>(50);
  const [oneTimeVisa, setOneTimeVisa] = useState<number>(120);
  const [oneTimeFlight, setOneTimeFlight] = useState<number>(480);
  const [oneTimeCimea, setOneTimeCimea] = useState<number>(300);
  const [oneTimeAttestation, setOneTimeAttestation] = useState<number>(18000);
  const [budgetSavedToast, setBudgetSavedToast] = useState(false);

  // About Me Form State
  const [aboutMeForm, setAboutMeForm] = useState({
    name: "",
    phone: "",
    degreeLevel: "Master" as "Bachelor" | "Master",
    targetYear: "2026/2027",
    resultType: "BSc" as "HSC" | "BSc" | "A-Levels" | "Diploma",
    resultGpa: "",
    passingYear: "",
    institution: "",
    ieltsOverall: "",
    ieltsListening: "",
    ieltsReading: "",
    ieltsWriting: "",
    ieltsSpeaking: "",
    applicationEmail: "",
    applicationEmailPassword: "",
    passportNumber: "",
    passportExpiry: "",
    dateOfBirth: "",
    fatherName: "",
    motherName: "",
    presentAddress: "",
    permanentAddress: "",
    emergencyContact: "",
    notes: "",
  });
  const [aboutMeSaved, setAboutMeSaved] = useState(false);

  // Document Upload State
  const [uploadDocName, setUploadDocName] = useState<Record<string, string>>({});

  // Sync session & data
  const loadStudentSession = () => {
    const s = StudentStore.getStudentSession();
    setStudent(s);
    if (s) {
      setSelectedDegreeLevel(s.degreeLevel);
      setAboutMeForm({
        name: s.name,
        phone: s.phone,
        degreeLevel: s.degreeLevel,
        targetYear: s.targetYear,
        resultType: s.academicBackground.resultType,
        resultGpa: s.academicBackground.resultGpa,
        passingYear: s.academicBackground.passingYear,
        institution: s.academicBackground.institution,
        ieltsOverall: s.academicBackground.ieltsOverall,
        ieltsListening: s.academicBackground.ieltsNblt.listening,
        ieltsReading: s.academicBackground.ieltsNblt.reading,
        ieltsWriting: s.academicBackground.ieltsNblt.writing,
        ieltsSpeaking: s.academicBackground.ieltsNblt.speaking,
        applicationEmail: s.applicationEmail || "",
        applicationEmailPassword: s.applicationEmailPassword || "",
        passportNumber: s.profile?.passportNumber || "",
        passportExpiry: s.profile?.passportExpiry || "",
        dateOfBirth: s.profile?.dateOfBirth || "",
        fatherName: s.profile?.fatherName || "",
        motherName: s.profile?.motherName || "",
        presentAddress: s.profile?.presentAddress || "",
        permanentAddress: s.profile?.permanentAddress || "",
        emergencyContact: s.profile?.emergencyContact || "",
        notes: s.profile?.notes || "",
      });

      // Populate saved budget if available
      if (s.savedExpenseBudget) {
        setMonthlyRent(s.savedExpenseBudget.rentEur);
        setMonthlyFood(s.savedExpenseBudget.foodEur);
        setMonthlyTransport(s.savedExpenseBudget.transportEur);
        setMonthlyMisc(s.savedExpenseBudget.miscEur);
        setOneTimeVisa(s.savedExpenseBudget.oneTimeVisaEur);
        setOneTimeFlight(s.savedExpenseBudget.oneTimeFlightEur);
        setOneTimeCimea(s.savedExpenseBudget.oneTimeCimeaEur);
        setOneTimeAttestation(s.savedExpenseBudget.oneTimeAttestationBdt);
      }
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

  // University Selection Logic
  const activeUniversity = useMemo(() => {
    if (!selectedUniSlug) return null;
    return bySlug(selectedUniSlug) || null;
  }, [selectedUniSlug]);

  const availableSubjectsForSelectedUni = useMemo(() => {
    if (!activeUniversity) return [];
    if (selectedDegreeLevel === "Bachelor") {
      return activeUniversity.bachelors || [];
    }
    return activeUniversity.masters || [];
  }, [activeUniversity, selectedDegreeLevel]);

  const handleAddUniversityChoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!student || !activeUniversity) return;
    const finalSubject = (selectedSubject === "__custom__" ? customSubject : selectedSubject).trim();
    if (!finalSubject) {
      alert("Please select or enter a subject/programme name.");
      return;
    }

    const updated = StudentStore.selectUniversityAndSubject(
      student.id,
      activeUniversity.slug,
      activeUniversity.name,
      finalSubject,
      activeUniversity.website
    );

    if (updated) {
      setStudent(updated);
      setUniSelectSuccess(`Successfully added ${activeUniversity.name} (${finalSubject}) to your selected universities!`);
      setSelectedSubject("");
      setCustomSubject("");
      setTimeout(() => setUniSelectSuccess(null), 4000);
    }
  };

  const handleRemoveUniversityChoice = (slug: string, subjectName: string) => {
    if (!student) return;
    if (confirm(`Remove ${subjectName} from your selected universities list?`)) {
      const updated = StudentStore.removeUniversityChoice(student.id, slug, subjectName);
      if (updated) setStudent(updated);
    }
  };

  // CIMEA Request Submission
  const handleRequestCimea = () => {
    if (!student) return;
    setCimeaSubmitting(true);
    const updated = StudentStore.requestCimea(student.id, cimeaType);
    if (updated) {
      setStudent(updated);
      setCimeaSuccess(`CIMEA ${cimeaType.toUpperCase()} request registered successfully. Please proceed with payment confirmation.`);
      setTimeout(() => setCimeaSuccess(null), 4000);
    }
    setCimeaSubmitting(false);
  };

  // Save Expense Budget Calculation
  const handleSaveExpenseBudget = () => {
    if (!student) return;
    const totalMonthly = monthlyRent + monthlyFood + monthlyTransport + monthlyMisc;
    const totalOneTime = oneTimeVisa + oneTimeFlight + oneTimeCimea;
    const budget: SavedExpenseBudget = {
      rentEur: monthlyRent,
      foodEur: monthlyFood,
      transportEur: monthlyTransport,
      miscEur: monthlyMisc,
      oneTimeVisaEur: oneTimeVisa,
      oneTimeFlightEur: oneTimeFlight,
      oneTimeCimeaEur: oneTimeCimea,
      oneTimeAttestationBdt: oneTimeAttestation,
      totalMonthlyEur: totalMonthly,
      totalOneTimeEur: totalOneTime,
      updatedAt: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    };

    const updated = StudentStore.saveExpenseBudget(student.id, budget);
    if (updated) {
      setStudent(updated);
      setBudgetSavedToast(true);
      setTimeout(() => setBudgetSavedToast(false), 3000);
    }
  };

  // Save About Me Form
  const handleSaveAboutMe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!student) return;

    const updatedStudent: PaidStudent = {
      ...student,
      name: aboutMeForm.name,
      phone: aboutMeForm.phone,
      degreeLevel: aboutMeForm.degreeLevel,
      targetYear: aboutMeForm.targetYear,
      academicBackground: {
        resultType: aboutMeForm.resultType,
        resultGpa: aboutMeForm.resultGpa,
        passingYear: aboutMeForm.passingYear,
        institution: aboutMeForm.institution,
        ieltsOverall: aboutMeForm.ieltsOverall,
        ieltsNblt: {
          listening: aboutMeForm.ieltsListening,
          reading: aboutMeForm.ieltsReading,
          writing: aboutMeForm.ieltsWriting,
          speaking: aboutMeForm.ieltsSpeaking,
        },
      },
      applicationEmail: aboutMeForm.applicationEmail,
      applicationEmailPassword: aboutMeForm.applicationEmailPassword,
      profile: {
        passportNumber: aboutMeForm.passportNumber,
        passportExpiry: aboutMeForm.passportExpiry,
        dateOfBirth: aboutMeForm.dateOfBirth,
        fatherName: aboutMeForm.fatherName,
        motherName: aboutMeForm.motherName,
        presentAddress: aboutMeForm.presentAddress,
        permanentAddress: aboutMeForm.permanentAddress,
        emergencyContact: aboutMeForm.emergencyContact,
        documentsSubmitted: student.profile?.documentsSubmitted || [],
        notes: aboutMeForm.notes,
      },
      activityLogs: [
        {
          id: `log-${Date.now()}`,
          title: "About Me & Credentials Updated",
          description: "Student updated personal profile, academic metrics, and dedicated application Gmail details.",
          timestamp: new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }),
          category: "system",
        },
        ...(student.activityLogs || []),
      ],
    };

    StudentStore.saveStudent(updatedStudent);
    setStudent(updatedStudent);
    setAboutMeSaved(true);
    setTimeout(() => setAboutMeSaved(false), 3500);
  };

  // Document Upload Status Update
  const handleDocumentStatusUpdate = (docId: string, status: "Pending" | "Submitted" | "Verified") => {
    if (!student) return;
    const fileName = uploadDocName[docId] || "document_uploaded.pdf";
    const updated = StudentStore.updateDocumentStatus(student.id, docId, status, fileName);
    if (updated) setStudent(updated);
  };

  // Filter deadline calls matching this student's selected universities
  const studentCalls = useMemo(() => {
    if (!student || !student.selectedUniversities || student.selectedUniversities.length === 0) return [];
    const selectedSlugs = new Set(student.selectedUniversities.map((u) => u.slug.toLowerCase()));
    const all = (fallbackCalls as CallRow[]) || [];
    return all.filter((c) => selectedSlugs.has(c.university_slug?.toLowerCase()));
  }, [student]);

  const activeDocumentsList = useMemo(() => {
    if (!student) return DEFAULT_DOCUMENT_CHECKLIST;
    const baseList = student.documentsChecklist && student.documentsChecklist.length > 0
      ? student.documentsChecklist
      : DEFAULT_DOCUMENT_CHECKLIST;

    if (student.degreeLevel === "Bachelor") {
      return baseList.filter((d) => d.requiredFor !== "Master");
    }
    return baseList;
  }, [student]);

  const submittedDocsCount = useMemo(() => {
    return activeDocumentsList.filter((d) => d.status === "Submitted" || d.status === "Verified").length;
  }, [activeDocumentsList]);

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

  // Not Logged In View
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
              href={`${BRAND.whatsappUrl}?text=${encodeURIComponent("Hi Euro-Bangla, I am an enrolled paid student and need my portal login credentials.")}`}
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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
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
                <span>{student.academicBackground.institution || "College/University"}</span>
                <span>•</span>
                <span className="inline-flex items-center gap-1 font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                  IELTS {student.academicBackground.ieltsOverall} (L:{student.academicBackground.ieltsNblt.listening} R:{student.academicBackground.ieltsNblt.reading} W:{student.academicBackground.ieltsNblt.writing} S:{student.academicBackground.ieltsNblt.speaking})
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start md:self-center">
            <a
              href={`${BRAND.whatsappUrl}?text=${encodeURIComponent(`Hi Euro-Bangla Admissions Desk, I am ${student.name} (ID: ${student.id}). I need assistance with my applications.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full wa-brand-btn px-4 py-2 text-xs font-bold shadow-xs whitespace-nowrap btn-interactive"
            >
              <WhatsAppIcon className="h-4 w-4 fill-current" />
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

        {/* OPTIONS MENU TABS (Requested Items 1 through 5 + Dashboard default) */}
        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-border/60 pt-4">
          {/* Dashboard default */}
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

          {/* Option 1: University select and subjects */}
          <button
            type="button"
            onClick={() => setActiveTab("university-select")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition btn-interactive ${
              activeTab === "university-select"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Building2 className="h-4 w-4" />
            <span>1. University Select & Subjects</span>
            <span className="rounded-full bg-emerald-500 text-white px-1.5 py-0.2 text-[9px] font-black">
              {student.selectedUniversities?.length || 0} Chosen
            </span>
          </button>

          {/* Option 2: University deadline */}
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
            <span>2. University Deadlines</span>
            <span className="rounded-full bg-amber-500 text-stone-900 px-1.5 py-0.2 text-[9px] font-black">
              {studentCalls.length} Live
            </span>
          </button>

          {/* Option 3: Activity log */}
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
            <span>3. Activity Log</span>
            <span className="rounded-full bg-muted text-muted-foreground px-1.5 py-0.2 text-[9px] font-black">
              {student.activityLogs?.length || 0}
            </span>
          </button>

          {/* Option 4: About me */}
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
            <span>4. About Me</span>
          </button>

          {/* Option 5: Submit documents */}
          <button
            type="button"
            onClick={() => setActiveTab("documents")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition btn-interactive ${
              activeTab === "documents"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <FileText className="h-4 w-4" />
            <span>5. Submit Documents</span>
            <span className="rounded-full bg-blue-100 text-blue-800 border border-blue-200 px-1.5 py-0.2 text-[9px] font-black">
              {submittedDocsCount}/{activeDocumentsList.length}
            </span>
          </button>

          {/* Transparent University Credentials Vault */}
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
            <span>University Credentials</span>
            <span className="rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 px-1.5 py-0.2 text-[9px] font-black">
              {student.universityCredentials?.length || 0}
            </span>
          </button>
        </div>
      </div>

      {/* ============================================================== */}
      {/* TAB 1: DASHBOARD & FINANCIALS + CIMEA + EXPENSE CALCULATOR     */}
      {/* ============================================================== */}
      {activeTab === "overview" && (
        <div className="space-y-6 animate-in fade-in-50 duration-200">
          {/* Financial Summary 4-Column Cards */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-extrabold uppercase tracking-wider text-muted-foreground">
                Financial Fee Tracking & Payments
              </h2>
              <span className="text-xs text-muted-foreground font-semibold">
                Currency: <strong className="text-foreground">{student.financials.currency}</strong>
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {/* Total Package Fee */}
              <div className="rounded-3xl border border-border/80 bg-card p-5 shadow-xs">
                <p className="text-xs font-bold text-muted-foreground">Total Service Fee</p>
                <p className="mt-2 text-2xl font-black text-foreground">
                  ৳{student.financials.totalServiceFee.toLocaleString()}
                </p>
                <div className="mt-3 flex items-center gap-1.5 text-[11px] text-muted-foreground font-semibold">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Comprehensive Admissions Dossier</span>
                </div>
              </div>

              {/* Total Paid (User-requested prominent column) */}
              <div className="rounded-3xl border border-emerald-300 bg-emerald-50/60 p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-extrabold text-emerald-900">Total Paid</p>
                  <span className="rounded-full bg-emerald-600 text-white px-2 py-0.5 text-[9px] font-black">
                    VERIFIED
                  </span>
                </div>
                <p className="mt-2 text-2xl font-black text-emerald-800">
                  ৳{student.financials.totalPaid.toLocaleString()}
                </p>
                <div className="mt-3 flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
                  <span>Last paid: {student.financials.lastPaymentDate || "Verified"}</span>
                </div>
              </div>

              {/* Total Due */}
              <div className="rounded-3xl border border-amber-300 bg-amber-50/50 p-5 shadow-xs">
                <p className="text-xs font-bold text-amber-900">Total Due</p>
                <p className="mt-2 text-2xl font-black text-amber-800">
                  ৳{student.financials.totalDue.toLocaleString()}
                </p>
                <div className="mt-3 text-[11px] text-amber-700 font-semibold">
                  <span>Balance across remaining milestones</span>
                </div>
              </div>

              {/* Current Due */}
              <div className="rounded-3xl border border-rose-300 bg-rose-50/50 p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-rose-900">Current Due</p>
                  <span className="rounded-full bg-rose-600 text-white px-2 py-0.5 text-[9px] font-black animate-pulse">
                    ACTIVE
                  </span>
                </div>
                <p className="mt-2 text-2xl font-black text-rose-800">
                  ৳{student.financials.currentDue.toLocaleString()}
                </p>
                <div className="mt-3 text-[11px] text-rose-700 font-semibold">
                  <span>Due for upcoming university call submission</span>
                </div>
              </div>
            </div>
          </div>

          {/* CIMEA Verification Request Card */}
          <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-soft">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
                    <ShieldCheck className="h-4 w-4" />
                  </span>
                  <h3 className="text-lg font-black text-foreground">CIMEA Verification Desk</h3>
                  <span className="rounded-full bg-primary/10 text-primary px-2.5 py-0.5 text-xs font-bold">
                    Official Recognition
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Statement of Comparability & Verification for Italian university enrollment and visa issuance in Dhaka.
                </p>
              </div>

              {student.cimeaRequest && student.cimeaRequest.status !== "Not Requested" && (
                <div className="inline-flex items-center gap-1.5 rounded-2xl bg-amber-50 border border-amber-200 px-3 py-1.5 text-xs font-bold text-amber-800">
                  <Clock className="h-3.5 w-3.5 text-amber-600" />
                  <span>Status: {student.cimeaRequest.status}</span>
                </div>
              )}
            </div>

            {cimeaSuccess && (
              <div className="mt-4 rounded-2xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-bold text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>{cimeaSuccess}</span>
              </div>
            )}

            {/* CIMEA Request Form & Status */}
            <div className="mt-5 grid gap-6 md:grid-cols-2">
              {/* Option Selector / Request Details */}
              <div className="space-y-3">
                <p className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                  Select CIMEA Processing Speed
                </p>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div
                    onClick={() => setCimeaType("normal")}
                    className={`cursor-pointer rounded-2xl p-4 border transition-all ${
                      cimeaType === "normal"
                        ? "border-primary bg-primary/5 shadow-xs"
                        : "border-border bg-background hover:bg-muted"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-foreground">Normal Processing</span>
                      <span className="text-sm font-black text-primary">300€</span>
                    </div>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Standard evaluation (~30 to 60 working days). Suitable for early intake planning.
                    </p>
                  </div>

                  <div
                    onClick={() => setCimeaType("urgent")}
                    className={`cursor-pointer rounded-2xl p-4 border transition-all ${
                      cimeaType === "urgent"
                        ? "border-amber-500 bg-amber-500/5 shadow-xs"
                        : "border-border bg-background hover:bg-muted"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-foreground">Urgent Fast-Track</span>
                      <span className="text-sm font-black text-amber-600">400€</span>
                    </div>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Priority express (~15 working days). Recommended for approaching deadlines.
                    </p>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleRequestCimea}
                    disabled={cimeaSubmitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2.5 text-xs font-bold shadow-soft transition disabled:opacity-50 btn-interactive"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>
                      {student.cimeaRequest?.status === "Requested" || student.cimeaRequest?.status === "Payment Pending"
                        ? "Update / Re-submit CIMEA Request"
                        : `Submit CIMEA Request (${cimeaType === "urgent" ? "400€" : "300€"})`}
                    </span>
                  </button>
                </div>
              </div>

              {/* Status & Payment Instructions */}
              <div className="rounded-2xl border border-border/80 bg-muted/40 p-4 space-y-3">
                <p className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                  Fee Payment & Instructions
                </p>

                <div className="text-xs space-y-2 text-foreground">
                  <p>
                    <strong>CIMEA Fee:</strong> Normal = <strong>300€</strong> | Urgent Fast-Track = <strong>400€</strong>.
                  </p>
                  <p className="text-muted-foreground text-[11px] leading-relaxed">
                    Students are responsible for the official CIMEA portal evaluation fee. Payment can be made in EUR via international dual-currency card, or in BDT at the Euro-Bangla accounts desk.
                  </p>
                </div>

                {student.cimeaRequest && student.cimeaRequest.status !== "Not Requested" && (
                  <div className="pt-2 border-t border-border/60">
                    <p className="text-[11px] font-bold text-foreground mb-1">
                      Current Request: <span className="text-primary">{student.cimeaRequest.serviceType.toUpperCase()} ({student.cimeaRequest.feeEur}€)</span>
                    </p>
                    <p className="text-[10px] text-muted-foreground mb-3">
                      {student.cimeaRequest.notes || "Awaiting fee verification."}
                    </p>
                    <a
                      href={`${BRAND.whatsappUrl}?text=${encodeURIComponent(`Hi Euro-Bangla Helpline, I am ${student.name} (ID: ${student.id}). I am submitting payment confirmation for my CIMEA ${student.cimeaRequest.serviceType} fee (${student.cimeaRequest.feeEur}€).`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl wa-brand-btn px-4 py-2 text-xs font-bold text-white shadow-xs"
                    >
                      <WhatsAppIcon className="h-3.5 w-3.5 fill-current" />
                      <span>Send CIMEA Payment Receipt via WhatsApp</span>
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Student Expense & Living Budget Calculator */}
          <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-soft">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600">
                    <Wallet className="h-4 w-4" />
                  </span>
                  <h3 className="text-lg font-black text-foreground">Student Living Expense & Budget Calculator</h3>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Calculate and save your estimated monthly living costs in Italy and one-time setup expenses.
                </p>
              </div>

              {budgetSavedToast && (
                <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 px-3 py-1 text-xs font-bold">
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Budget Saved to Your Profile!</span>
                </div>
              )}
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-3">
              {/* Sliders: Monthly Living */}
              <div className="space-y-4 lg:col-span-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                  1. Monthly Living Costs in Italy (€ / Month)
                </p>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-border bg-background p-3.5">
                    <div className="flex justify-between text-xs font-bold mb-1.5">
                      <span>Rent / Accommodation</span>
                      <span className="text-primary font-black">€{monthlyRent}</span>
                    </div>
                    <input
                      type="range"
                      min="200"
                      max="700"
                      step="25"
                      value={monthlyRent}
                      onChange={(e) => setMonthlyRent(Number(e.target.value))}
                      className="w-full accent-primary"
                    />
                    <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
                      <span>Shared room (€200)</span>
                      <span>Single room (€500+)</span>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-border bg-background p-3.5">
                    <div className="flex justify-between text-xs font-bold mb-1.5">
                      <span>Food & Groceries</span>
                      <span className="text-primary font-black">€{monthlyFood}</span>
                    </div>
                    <input
                      type="range"
                      min="100"
                      max="350"
                      step="10"
                      value={monthlyFood}
                      onChange={(e) => setMonthlyFood(Number(e.target.value))}
                      className="w-full accent-primary"
                    />
                    <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
                      <span>Budget cooking (€120)</span>
                      <span>Regular dining (€250)</span>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-border bg-background p-3.5">
                    <div className="flex justify-between text-xs font-bold mb-1.5">
                      <span>City Transport (Monthly Pass)</span>
                      <span className="text-primary font-black">€{monthlyTransport}</span>
                    </div>
                    <input
                      type="range"
                      min="15"
                      max="50"
                      step="5"
                      value={monthlyTransport}
                      onChange={(e) => setMonthlyTransport(Number(e.target.value))}
                      className="w-full accent-primary"
                    />
                    <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
                      <span>Student subsidized (€20–€30)</span>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-border bg-background p-3.5">
                    <div className="flex justify-between text-xs font-bold mb-1.5">
                      <span>Phone, Internet & Misc</span>
                      <span className="text-primary font-black">€{monthlyMisc}</span>
                    </div>
                    <input
                      type="range"
                      min="20"
                      max="120"
                      step="5"
                      value={monthlyMisc}
                      onChange={(e) => setMonthlyMisc(Number(e.target.value))}
                      className="w-full accent-primary"
                    />
                    <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
                      <span>Iliad / Fastweb SIM (~€10/mo)</span>
                    </div>
                  </div>
                </div>

                <p className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground pt-2">
                  2. One-Time Pre-Departure Expenses (€ / ৳)
                </p>

                <div className="grid gap-3 sm:grid-cols-4 text-xs">
                  <div className="rounded-xl border border-border bg-background p-3">
                    <p className="text-[10px] text-muted-foreground font-semibold">Visa & VFS Fee</p>
                    <p className="font-bold text-foreground mt-1">€{oneTimeVisa}</p>
                  </div>
                  <div className="rounded-xl border border-border bg-background p-3">
                    <p className="text-[10px] text-muted-foreground font-semibold">Flight to Italy</p>
                    <p className="font-bold text-foreground mt-1">€{oneTimeFlight}</p>
                  </div>
                  <div className="rounded-xl border border-border bg-background p-3">
                    <p className="text-[10px] text-muted-foreground font-semibold">CIMEA Fee</p>
                    <p className="font-bold text-foreground mt-1">€{oneTimeCimea}</p>
                  </div>
                  <div className="rounded-xl border border-border bg-background p-3">
                    <p className="text-[10px] text-muted-foreground font-semibold">Attestation & Trans.</p>
                    <p className="font-bold text-foreground mt-1">৳{oneTimeAttestation.toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {/* Summary & Save Box */}
              <div className="rounded-3xl border border-border/80 bg-muted/40 p-5 flex flex-col justify-between space-y-4">
                <div>
                  <p className="text-xs font-black uppercase tracking-wider text-muted-foreground mb-3">
                    Your Expense Forecast
                  </p>

                  <div className="space-y-3">
                    <div className="flex justify-between items-baseline border-b border-border/60 pb-2">
                      <span className="text-xs text-muted-foreground">Estimated Monthly Cost:</span>
                      <span className="text-xl font-black text-foreground">
                        €{monthlyRent + monthlyFood + monthlyTransport + monthlyMisc} / mo
                      </span>
                    </div>

                    <div className="flex justify-between items-baseline border-b border-border/60 pb-2">
                      <span className="text-xs text-muted-foreground">One-Time Pre-departure:</span>
                      <span className="text-base font-extrabold text-foreground">
                        €{oneTimeVisa + oneTimeFlight + oneTimeCimea} + ৳{oneTimeAttestation.toLocaleString()}
                      </span>
                    </div>

                    {/* DSU Offset Callout */}
                    <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3 text-xs">
                      <div className="flex items-center gap-1.5 font-black text-emerald-800">
                        <Coins className="h-4 w-4 text-emerald-600" />
                        <span>DSU Scholarship Coverage</span>
                      </div>
                      <p className="mt-1 text-[11px] text-emerald-700 leading-relaxed">
                        With 100% Tuition Waiver + <strong>€7,500–€8,500/year</strong> living grant & 1 free meal daily, your net living cost is almost <strong>€0/month</strong>!
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleSaveExpenseBudget}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground py-2.5 text-xs font-bold shadow-soft transition btn-interactive"
                  >
                    <Check className="h-4 w-4" />
                    <span>Save My Expense Budget</span>
                  </button>
                  {student.savedExpenseBudget && (
                    <p className="text-[10px] text-center text-muted-foreground mt-1.5">
                      Last saved on: {student.savedExpenseBudget.updatedAt}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 2: UNIVERSITY & SUBJECTS SELECT (User Request #1)          */}
      {/* ============================================================== */}
      {activeTab === "university-select" && (
        <div className="space-y-6 animate-in fade-in-50 duration-200">
          <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-soft">
            <div className="border-b border-border/60 pb-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-black text-foreground">
                    1. Select University & Degree Subjects
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Choose your Italian public universities and select courses filtered automatically based on your <strong>{student.degreeLevel}</strong> profile.
                  </p>
                </div>

                {/* Level Badge and Filter Toggle */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground font-semibold">Course Level:</span>
                  <div className="inline-flex rounded-xl border border-border p-0.5 bg-muted/40 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setSelectedDegreeLevel("Bachelor")}
                      className={`px-3 py-1 rounded-lg transition ${
                        selectedDegreeLevel === "Bachelor"
                          ? "bg-primary text-primary-foreground shadow-xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Bachelor (Laurea)
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedDegreeLevel("Master")}
                      className={`px-3 py-1 rounded-lg transition ${
                        selectedDegreeLevel === "Master"
                          ? "bg-primary text-primary-foreground shadow-xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Master (Magistrale)
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {uniSelectSuccess && (
              <div className="mt-4 rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs font-bold text-emerald-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>{uniSelectSuccess}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("credentials")}
                  className="underline hover:text-emerald-950 font-black ml-2"
                >
                  View in Credentials →
                </button>
              </div>
            )}

            {/* Selection Form */}
            <form onSubmit={handleAddUniversityChoice} className="mt-6 space-y-4 max-w-3xl">
              <div className="grid gap-4 sm:grid-cols-2">
                {/* Step A: Select University */}
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1.5">
                    Step A: Select University ({universities.length} Public Universities)
                  </label>
                  <select
                    value={selectedUniSlug}
                    onChange={(e) => {
                      setSelectedUniSlug(e.target.value);
                      setSelectedSubject("");
                      setCustomSubject("");
                    }}
                    required
                    className="w-full rounded-2xl border border-border bg-background px-3.5 py-2.5 text-xs text-foreground font-semibold focus:ring-2 focus:ring-primary shadow-2xs"
                  >
                    <option value="">-- Choose an Italian University --</option>
                    {universities.map((u) => (
                      <option key={u.slug} value={u.slug}>
                        {u.name} ({u.city})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Step B: Select Programme */}
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1.5">
                    Step B: Select English-Taught {selectedDegreeLevel} Subject
                  </label>
                  <select
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    disabled={!selectedUniSlug}
                    required
                    className="w-full rounded-2xl border border-border bg-background px-3.5 py-2.5 text-xs text-foreground font-semibold focus:ring-2 focus:ring-primary shadow-2xs disabled:opacity-50"
                  >
                    <option value="">
                      {!selectedUniSlug
                        ? "-- First select a university above --"
                        : availableSubjectsForSelectedUni.length === 0
                        ? "-- No direct English degrees listed (Choose custom) --"
                        : `-- Choose from ${availableSubjectsForSelectedUni.length} available degrees --`}
                    </option>
                    {availableSubjectsForSelectedUni.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                    <option value="__custom__">+ Enter Custom / Other Subject Name</option>
                  </select>
                </div>
              </div>

              {/* Custom Subject Input if selected */}
              {selectedSubject === "__custom__" && (
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">
                    Enter Exact Degree Programme / Subject Name:
                  </label>
                  <input
                    type="text"
                    required
                    value={customSubject}
                    onChange={(e) => setCustomSubject(e.target.value)}
                    placeholder="e.g. MSc Sustainable Mobility Systems"
                    className="w-full rounded-2xl border border-border bg-background px-3.5 py-2.5 text-xs text-foreground shadow-2xs"
                  />
                </div>
              )}

              {/* Submit Choice Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={!selectedUniSlug || (!selectedSubject && !customSubject)}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2.5 text-xs font-bold shadow-soft transition disabled:opacity-50 btn-interactive"
                >
                  <Plus className="h-4 w-4" />
                  <span>Submit Application Choice</span>
                </button>
                <p className="mt-2 text-[11px] text-muted-foreground">
                  * Note: Submitting automatically initializes an official application credential card for this university, which our counselors will configure with your dedicated credentials.
                </p>
              </div>
            </form>
          </div>

          {/* Currently Selected Universities Cards */}
          <div className="space-y-4">
            <h3 className="text-base font-extrabold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
              <span>Your Selected Universities ({student.selectedUniversities?.length || 0})</span>
              <span className="text-xs normal-case font-bold text-primary">
                Saved & Synchronized with Admin Panel
              </span>
            </h3>

            {(!student.selectedUniversities || student.selectedUniversities.length === 0) ? (
              <div className="rounded-3xl border border-dashed border-border bg-card p-8 text-center text-muted-foreground">
                <Building2 className="h-10 w-10 mx-auto text-muted-foreground/40 mb-2" />
                <p className="text-xs font-bold">No universities selected yet.</p>
                <p className="text-[11px] mt-1">Use the selector above to pick your dream Italian universities and courses.</p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {student.selectedUniversities.map((u, idx) => (
                  <div
                    key={`${u.slug}-${idx}`}
                    className="rounded-3xl border border-border/80 bg-card p-5 shadow-xs flex flex-col justify-between card-hover-lift"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="rounded-full bg-primary/10 text-primary border border-primary/20 px-2.5 py-0.5 text-[10px] font-black">
                          Choice #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveUniversityChoice(u.slug, u.subjectName)}
                          className="text-muted-foreground hover:text-destructive p-1 rounded-lg transition"
                          title="Remove Choice"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <h4 className="mt-3 text-sm font-extrabold text-foreground leading-snug">
                        {u.universityName}
                      </h4>
                      <p className="mt-1 text-xs text-primary font-bold">
                        {u.subjectName}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-[11px]">
                      <span className="text-emerald-700 font-bold flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Credentials Generated</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveTab("credentials")}
                        className="text-primary font-bold hover:underline"
                      >
                        View Card →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 3: UNIVERSITY DEADLINES (User Request #2 - Based on List)  */}
      {/* ============================================================== */}
      {activeTab === "deadlines" && (
        <div className="space-y-6 animate-in fade-in-50 duration-200">
          <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-soft">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-4">
              <div>
                <h2 className="text-xl font-black text-foreground">
                  2. University Deadlines & Intake Rounds
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Official intake application deadlines for your selected universities ({student.selectedUniversities?.length || 0} chosen).
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab("university-select")}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-primary/30 bg-primary/10 text-primary px-4 py-2 text-xs font-bold hover:bg-primary/20 transition self-start"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add / Manage Universities</span>
              </button>
            </div>

            {studentCalls.length === 0 ? (
              <div className="mt-8 rounded-2xl border border-dashed border-border bg-muted/30 p-8 text-center">
                <Calendar className="h-10 w-10 mx-auto text-muted-foreground/40 mb-3" />
                <h3 className="text-sm font-bold text-foreground">No Deadlines Found for Selected List</h3>
                <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
                  Select your universities in Step 1 to dynamically see all their upcoming rounds, fee schedules, and countdown timers.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab("university-select")}
                  className="mt-4 rounded-full bg-primary text-primary-foreground px-5 py-2 text-xs font-bold"
                >
                  Go to University Selector →
                </button>
              </div>
            ) : (
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {studentCalls.map((call) => (
                  <CallCard key={call.id} call={call} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 4: UNIVERSITY CREDENTIALS (Auto-created cards + Dedicated)  */}
      {/* ============================================================== */}
      {activeTab === "credentials" && (
        <div className="space-y-6 animate-in fade-in-50 duration-200">
          {/* Card A: Dedicated Application Gmail Created by Student */}
          <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-soft">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-red-500/10 text-red-600">
                  <Mail className="h-4 w-4" />
                </span>
                <h3 className="text-base font-black text-foreground">Dedicated Application Gmail</h3>
              </div>
              <span className="rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 py-0.5 text-[10px] font-black">
                100% TRANSPARENT
              </span>
            </div>

            <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
              This dedicated email account is shared between you and Euro-Bangla administration for official university portal logins, CIMEA, and Universitaly registrations.
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-border bg-muted/40 p-3.5 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-muted-foreground">Application Gmail</p>
                  <p className="font-extrabold text-foreground text-xs mt-0.5">
                    {student.applicationEmail || "Not Set (Add in About Me)"}
                  </p>
                </div>
                {student.applicationEmail && (
                  <button
                    type="button"
                    onClick={() => handleCopy(student.applicationEmail, "app-email")}
                    className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground"
                    title="Copy Email"
                  >
                    {copiedKey === "app-email" ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                  </button>
                )}
              </div>

              <div className="rounded-2xl border border-border bg-muted/40 p-3.5 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-muted-foreground">Gmail Password</p>
                  <p className="font-extrabold text-foreground text-xs mt-0.5 font-mono">
                    {showGmailPass
                      ? student.applicationEmailPassword || "Not Set"
                      : "••••••••••••"}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setShowGmailPass(!showGmailPass)}
                    className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground"
                    title="Toggle Password Visibility"
                  >
                    {showGmailPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                  {student.applicationEmailPassword && (
                    <button
                      type="button"
                      onClick={() => handleCopy(student.applicationEmailPassword, "app-pass")}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground"
                      title="Copy Password"
                    >
                      {copiedKey === "app-pass" ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-3 text-right">
              <button
                type="button"
                onClick={() => setActiveTab("profile")}
                className="text-xs text-primary font-bold hover:underline"
              >
                Edit Dedicated Gmail & Password in About Me →
              </button>
            </div>
          </div>

          {/* Card B+: University Application Portal Credentials */}
          <div className="space-y-4">
            <h3 className="text-base font-extrabold uppercase tracking-wider text-muted-foreground">
              Official University Application Credentials ({student.universityCredentials?.length || 0})
            </h3>

            {(!student.universityCredentials || student.universityCredentials.length === 0) ? (
              <div className="rounded-3xl border border-dashed border-border bg-card p-8 text-center text-muted-foreground">
                <Lock className="h-10 w-10 mx-auto text-muted-foreground/40 mb-2" />
                <p className="text-xs font-bold">No university credentials generated yet.</p>
                <p className="text-[11px] mt-1">Select your universities in Step 1 to automatically generate credentials cards.</p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {student.universityCredentials.map((cred) => {
                  const isVisible = visiblePassMap[cred.id] || false;
                  return (
                    <div
                      key={cred.id}
                      className="rounded-3xl border border-border/80 bg-card p-5 shadow-soft flex flex-col justify-between space-y-4 card-hover-lift"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-sm font-black text-foreground">{cred.universityName}</h4>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                            cred.status === "Submitted" ? "bg-emerald-100 text-emerald-800" :
                            cred.status === "Under Evaluation" ? "bg-blue-100 text-blue-800" :
                            cred.status === "Admitted" ? "bg-purple-100 text-purple-800" :
                            "bg-amber-100 text-amber-800"
                          }`}>
                            {cred.status}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-primary mt-1">{cred.subjectName}</p>

                        {/* Credentials Data Box */}
                        <div className="mt-4 rounded-2xl bg-muted/40 p-3 space-y-2 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] text-muted-foreground">User ID / Username:</span>
                            <div className="flex items-center gap-1 font-mono font-bold text-foreground">
                              <span>{cred.userId}</span>
                              {cred.userId !== "Pending Admin Entry" && (
                                <button
                                  type="button"
                                  onClick={() => handleCopy(cred.userId, `user-${cred.id}`)}
                                  className="text-muted-foreground hover:text-foreground"
                                >
                                  {copiedKey === `user-${cred.id}` ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center justify-between">
                            <span className="text-[10px] text-muted-foreground">Portal Password:</span>
                            <div className="flex items-center gap-1 font-mono font-bold text-foreground">
                              <span>{isVisible ? cred.password : "••••••••••••"}</span>
                              {cred.password !== "Pending Admin Entry" && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => togglePassVisibility(cred.id)}
                                    className="text-muted-foreground hover:text-foreground"
                                  >
                                    {isVisible ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleCopy(cred.password, `pass-${cred.id}`)}
                                    className="text-muted-foreground hover:text-foreground"
                                  >
                                    {copiedKey === `pass-${cred.id}` ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {cred.notes && (
                          <p className="mt-3 text-[11px] text-muted-foreground italic leading-snug">
                            "{cred.notes}"
                          </p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-border/60 flex items-center justify-between">
                        <span className="text-[10px] text-muted-foreground">
                          Updated: {cred.updatedAt}
                        </span>
                        {cred.portalLink && (
                          <a
                            href={cred.portalLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                          >
                            <span>Open Portal</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 5: SUBMIT DOCUMENTS CHECKLIST (User Request #5)            */}
      {/* ============================================================== */}
      {activeTab === "documents" && (
        <div className="space-y-6 animate-in fade-in-50 duration-200">
          <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-soft">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-4">
              <div>
                <h2 className="text-xl font-black text-foreground">
                  5. Admission Document Checklist & Submissions
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Checklist of mandatory academic, consular, and financial documents required for your Italian university application and embassy visa.
                </p>
              </div>

              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 text-xs font-bold text-emerald-800 self-start">
                <span>{submittedDocsCount} of {activeDocumentsList.length} Completed</span>
              </div>
            </div>

            {/* Document Checklist Items */}
            <div className="mt-6 space-y-3">
              {activeDocumentsList.map((doc) => (
                <div
                  key={doc.id}
                  className="rounded-2xl border border-border bg-background p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition hover:border-primary/40"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-xs font-bold text-foreground">{doc.title}</h4>
                      <span className={`px-2 py-0.2 rounded-full text-[9px] font-black uppercase ${
                        doc.status === "Verified" ? "bg-emerald-100 text-emerald-800 border border-emerald-200" :
                        doc.status === "Submitted" ? "bg-blue-100 text-blue-800 border border-blue-200" :
                        "bg-amber-100 text-amber-800 border border-amber-200"
                      }`}>
                        {doc.status}
                      </span>
                      <span className="text-[9px] text-muted-foreground">
                        ({doc.requiredFor})
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">{doc.description}</p>
                    {doc.fileName && (
                      <p className="text-[10px] text-emerald-700 font-bold">
                        Attached: {doc.fileName} {doc.submittedAt && `• on ${doc.submittedAt}`}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleDocumentStatusUpdate(doc.id, doc.status === "Submitted" ? "Pending" : "Submitted")}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                        doc.status === "Submitted" || doc.status === "Verified"
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : "bg-muted text-muted-foreground hover:bg-muted/80"
                      }`}
                    >
                      {doc.status === "Submitted" || doc.status === "Verified" ? "✓ Uploaded" : "Mark Uploaded"}
                    </button>

                    <a
                      href={`${BRAND.whatsappUrl}?text=${encodeURIComponent(`Hello Euro-Bangla Admissions Desk! I am ${student.name} (ID: ${student.id}). I am submitting my ${doc.title} for application processing.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl wa-brand-btn px-3 py-1.5 text-xs font-bold text-white shadow-2xs"
                      title="Send Document via WhatsApp"
                    >
                      <WhatsAppIcon className="h-3.5 w-3.5 fill-current" />
                      <span>WhatsApp Submit</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 6: ACTIVITY LOG (User Request #3)                          */}
      {/* ============================================================== */}
      {activeTab === "activity" && (
        <div className="space-y-6 animate-in fade-in-50 duration-200">
          <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-soft">
            <div className="border-b border-border/60 pb-3">
              <h2 className="text-xl font-black text-foreground">3. Student Activity Log & Timeline</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Chronological record of official submissions, fee confirmations, CIMEA requests, and counselor updates.
              </p>
            </div>

            <div className="mt-6 space-y-4">
              {(!student.activityLogs || student.activityLogs.length === 0) ? (
                <p className="text-xs text-muted-foreground">No activities logged yet.</p>
              ) : (
                student.activityLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-start gap-3 rounded-2xl border border-border bg-background p-4 shadow-2xs"
                  >
                    <span className={`p-2 rounded-xl shrink-0 ${
                      log.category === "application" ? "bg-blue-500/10 text-blue-600" :
                      log.category === "financial" ? "bg-emerald-500/10 text-emerald-600" :
                      log.category === "cimea" ? "bg-amber-500/10 text-amber-600" :
                      log.category === "dsu" ? "bg-purple-500/10 text-purple-600" :
                      "bg-primary/10 text-primary"
                    }`}>
                      <Clock className="h-4 w-4" />
                    </span>
                    <div className="flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <h4 className="text-xs font-bold text-foreground">{log.title}</h4>
                        <span className="text-[10px] text-muted-foreground whitespace-nowrap">{log.timestamp}</span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{log.description}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 7: ABOUT ME & DEDICATED GMAIL/PASSWORD (User Request #4)   */}
      {/* ============================================================== */}
      {activeTab === "profile" && (
        <div className="space-y-6 animate-in fade-in-50 duration-200">
          <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-soft">
            <div className="border-b border-border/60 pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-black text-foreground">4. About Me & Application Credentials</h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Update your personal details, academic metrics, and your dedicated application Gmail address.
                  </p>
                </div>
                {aboutMeSaved && (
                  <span className="rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 px-3 py-1 text-xs font-bold animate-in fade-in">
                    ✓ Saved & Synced to Admin Panel!
                  </span>
                )}
              </div>
            </div>

            <form onSubmit={handleSaveAboutMe} className="mt-6 space-y-6">
              {/* KEY SECTION: Dedicated Application Gmail & Password */}
              <div className="rounded-3xl border border-emerald-300 bg-emerald-50/40 p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-emerald-700" />
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-900">
                    Dedicated Application Gmail & Password (For University Portals)
                  </h3>
                </div>
                <p className="text-[11px] text-emerald-800 leading-relaxed">
                  Provide your dedicated Gmail account created for Italy applications. Our admission counselors use this exact Gmail to register your university portals, CIMEA, and Universitaly dossiers for 100% mutual transparency.
                </p>

                <div className="grid gap-4 sm:grid-cols-2 pt-1">
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">
                      Dedicated Application Gmail
                    </label>
                    <input
                      type="email"
                      value={aboutMeForm.applicationEmail}
                      onChange={(e) => setAboutMeForm({ ...aboutMeForm, applicationEmail: e.target.value })}
                      placeholder="e.g. yourname.italy2026@gmail.com"
                      className="w-full rounded-2xl border border-border bg-background px-3.5 py-2 text-xs text-foreground shadow-2xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">
                      Application Gmail Password
                    </label>
                    <input
                      type="text"
                      value={aboutMeForm.applicationEmailPassword}
                      onChange={(e) => setAboutMeForm({ ...aboutMeForm, applicationEmailPassword: e.target.value })}
                      placeholder="e.g. ItalyPortal2026#"
                      className="w-full rounded-2xl border border-border bg-background px-3.5 py-2 text-xs text-foreground shadow-2xs"
                    />
                  </div>
                </div>
              </div>

              {/* Personal Details */}
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground mb-3">
                  Personal Details
                </h3>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">Full Legal Name</label>
                    <input
                      type="text"
                      required
                      value={aboutMeForm.name}
                      onChange={(e) => setAboutMeForm({ ...aboutMeForm, name: e.target.value })}
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">WhatsApp Phone</label>
                    <input
                      type="text"
                      required
                      value={aboutMeForm.phone}
                      onChange={(e) => setAboutMeForm({ ...aboutMeForm, phone: e.target.value })}
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">Applicant Degree Level</label>
                    <select
                      value={aboutMeForm.degreeLevel}
                      onChange={(e) => setAboutMeForm({ ...aboutMeForm, degreeLevel: e.target.value as any })}
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground font-semibold"
                    >
                      <option value="Bachelor">Bachelor (12-Year + HSC GPA + IELTS 6.0 Mandatory)</option>
                      <option value="Master">Master (180 ECTS CGPA + IELTS 6.0 for Visa)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">Passport Number</label>
                    <input
                      type="text"
                      value={aboutMeForm.passportNumber}
                      onChange={(e) => setAboutMeForm({ ...aboutMeForm, passportNumber: e.target.value })}
                      placeholder="e.g. A04892150"
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">Passport Expiry Date</label>
                    <input
                      type="text"
                      value={aboutMeForm.passportExpiry}
                      onChange={(e) => setAboutMeForm({ ...aboutMeForm, passportExpiry: e.target.value })}
                      placeholder="DD/MM/YYYY"
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">Date of Birth</label>
                    <input
                      type="text"
                      value={aboutMeForm.dateOfBirth}
                      onChange={(e) => setAboutMeForm({ ...aboutMeForm, dateOfBirth: e.target.value })}
                      placeholder="DD/MM/YYYY"
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                    />
                  </div>
                </div>
              </div>

              {/* Academic Metrics */}
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground mb-3">
                  Academic Metrics & IELTS Language Scores
                </h3>
                <div className="grid gap-4 sm:grid-cols-4">
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">Result Type</label>
                    <select
                      value={aboutMeForm.resultType}
                      onChange={(e) => setAboutMeForm({ ...aboutMeForm, resultType: e.target.value as any })}
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground font-semibold"
                    >
                      <option value="HSC">HSC (Higher Secondary)</option>
                      <option value="BSc">BSc (Bachelor of Science)</option>
                      <option value="A-Levels">A-Levels</option>
                      <option value="Diploma">Polytechnic Diploma</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">GPA / CGPA Result</label>
                    <input
                      type="text"
                      value={aboutMeForm.resultGpa}
                      onChange={(e) => setAboutMeForm({ ...aboutMeForm, resultGpa: e.target.value })}
                      placeholder="e.g. CGPA 3.35 / 4.00"
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">Passing Year</label>
                    <input
                      type="text"
                      value={aboutMeForm.passingYear}
                      onChange={(e) => setAboutMeForm({ ...aboutMeForm, passingYear: e.target.value })}
                      placeholder="e.g. 2024"
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">College / University</label>
                    <input
                      type="text"
                      value={aboutMeForm.institution}
                      onChange={(e) => setAboutMeForm({ ...aboutMeForm, institution: e.target.value })}
                      placeholder="e.g. Ahsanullah University"
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                    />
                  </div>
                </div>

                {/* IELTS Section */}
                <div className="mt-3 rounded-2xl bg-muted/40 p-4 border border-border">
                  <p className="text-xs font-bold text-foreground mb-2">IELTS Academic Scorecard (NBLT Breakdown)</p>
                  <div className="grid grid-cols-5 gap-2 text-xs">
                    <div>
                      <span className="text-[10px] text-muted-foreground font-semibold">Overall</span>
                      <input
                        type="text"
                        value={aboutMeForm.ieltsOverall}
                        onChange={(e) => setAboutMeForm({ ...aboutMeForm, ieltsOverall: e.target.value })}
                        placeholder="6.5"
                        className="w-full rounded-lg border border-border bg-background p-1.5 text-center font-bold"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground font-semibold">Listening</span>
                      <input
                        type="text"
                        value={aboutMeForm.ieltsListening}
                        onChange={(e) => setAboutMeForm({ ...aboutMeForm, ieltsListening: e.target.value })}
                        placeholder="6.5"
                        className="w-full rounded-lg border border-border bg-background p-1.5 text-center"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground font-semibold">Reading</span>
                      <input
                        type="text"
                        value={aboutMeForm.ieltsReading}
                        onChange={(e) => setAboutMeForm({ ...aboutMeForm, ieltsReading: e.target.value })}
                        placeholder="6.5"
                        className="w-full rounded-lg border border-border bg-background p-1.5 text-center"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground font-semibold">Writing</span>
                      <input
                        type="text"
                        value={aboutMeForm.ieltsWriting}
                        onChange={(e) => setAboutMeForm({ ...aboutMeForm, ieltsWriting: e.target.value })}
                        placeholder="6.0"
                        className="w-full rounded-lg border border-border bg-background p-1.5 text-center"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground font-semibold">Speaking</span>
                      <input
                        type="text"
                        value={aboutMeForm.ieltsSpeaking}
                        onChange={(e) => setAboutMeForm({ ...aboutMeForm, ieltsSpeaking: e.target.value })}
                        placeholder="6.5"
                        className="w-full rounded-lg border border-border bg-background p-1.5 text-center"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 text-xs font-bold shadow-soft transition btn-interactive"
                >
                  Save About Me & Credentials
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
