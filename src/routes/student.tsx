import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useMemo, useRef } from "react";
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
import { CallCard } from "@/components/CallCard";
import { SubjectDetailModal } from "@/components/SubjectDetailModal";
import { universities, bySlug } from "@/data/universities";
import { decodeHtmlEntities, type CallRow } from "@/lib/deadlines";
import { BRAND } from "@/data/brand";
import logo from "@/assets/euro-bangla-logo.png";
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
  MoreVertical,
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
  | "overview"          // Dashboard & Financials + CIMEA (Default)
  | "university-select" // 1. University & Subjects Select
  | "deadlines"         // 2. University Deadlines (based on selected)
  | "credentials"       // University Credentials (auto-generated cards)
  | "documents"         // 5. Submit Documents Checklist
  | "activity"          // 3. Activity Log
  | "profile"           // 4. About Me & Dedicated Application Gmail/Password
  | "budget";           // Dedicated Self Financial Budget & Living Cost Calculator

function StudentPortalPage() {
  const navigate = useNavigate();
  const [student, setStudent] = useState<PaidStudent | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [loading, setLoading] = useState(true);

  // 3-Dot More Menu State (Picture 3 Request)
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target as Node)) {
        setShowMoreMenu(false);
      }
    }
    if (showMoreMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showMoreMenu]);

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

  // Currency Toggle State (BDT or EUR)
  const [currency, setCurrency] = useState<"BDT" | "EUR">("BDT");

  // Payment Receipt Submission Modal State
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("bKash / Nagad");
  const [paymentRef, setPaymentRef] = useState("");
  const [paymentNotes, setPaymentNotes] = useState("");
  const [paymentSuccessToast, setPaymentSuccessToast] = useState(false);

  // Subject Detail Modal Preview State
  const [selectedModalSubject, setSelectedModalSubject] = useState<{
    name: string;
    level: string;
    unis: string[];
  } | null>(null);

  // Lock body scroll when payment modal is open
  useEffect(() => {
    if (showPaymentModal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [showPaymentModal]);

  // Sync session & data via server API
  const loadStudentSession = () => {
    fetch("/api/portal/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || !data.ok || data.role !== "student") {
          window.location.replace("/login");
          return;
        }

        const s: PaidStudent = {
          ...data.data,
          ...data.user,
          academicBackground: data.data?.academicBackground || {
            resultType: "BSc",
            resultGpa: "",
            passingYear: "",
            institution: "",
            ieltsOverall: "",
            ieltsNblt: { listening: "", reading: "", writing: "", speaking: "" },
          },
          financials: data.data?.financials || {
            totalServiceFee: 0,
            totalPaid: 0,
            totalDue: 0,
            currentDue: 0,
            currency: "BDT",
            paymentHistory: [],
          },
          selectedUniversities: data.data?.selectedUniversities || [],
          universityCredentials: data.data?.universityCredentials || [],
          activityLogs: data.data?.activityLogs || [],
          profile: data.data?.profile || {},
        };

        setStudent(s);
        setSelectedDegreeLevel(s.degreeLevel || "Master");
        setAboutMeForm({
          name: s.name || "",
          phone: s.phone || "",
          degreeLevel: s.degreeLevel || "Master",
          targetYear: s.targetYear || "2026/2027",
          resultType: s.academicBackground.resultType,
          resultGpa: s.academicBackground.resultGpa,
          passingYear: s.academicBackground.passingYear,
          institution: s.academicBackground.institution,
          ieltsOverall: s.academicBackground.ieltsOverall,
          ieltsListening: s.academicBackground.ieltsNblt?.listening || "",
          ieltsReading: s.academicBackground.ieltsNblt?.reading || "",
          ieltsWriting: s.academicBackground.ieltsNblt?.writing || "",
          ieltsSpeaking: s.academicBackground.ieltsNblt?.speaking || "",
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
        setLoading(false);
      })
      .catch(() => {
        window.location.replace("/login");
      });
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

  const handleLogout = async () => {
    try {
      await fetch("/api/portal/logout", { method: "POST" });
    } catch {
      // Ignore
    }
    StudentStore.studentLogout();
    window.location.replace("/login");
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

  const formatMoney = (amountBdt: number) => {
    if (currency === "BDT") {
      return `৳${amountBdt.toLocaleString()}`;
    }
    return `€${Math.round(amountBdt / 135).toLocaleString()}`;
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!student) return;
    const num = parseInt(paymentAmount.replace(/[^0-9]/g, ""), 10) || 0;
    if (num <= 0) {
      alert("Please enter a valid amount.");
      return;
    }

    const newLog: StudentActivityLog = {
      id: `log-${Date.now()}`,
      title: `Payment Installment Submitted (৳${num.toLocaleString()})`,
      description: `Payment submitted via ${paymentMethod}. Transaction / Slip Ref: ${paymentRef || "N/A"}. Note: ${paymentNotes || "Awaiting counselor verification"}`,
      timestamp: new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }),
      category: "financial",
    };

    const updated: PaidStudent = {
      ...student,
      activityLogs: [newLog, ...(student.activityLogs || [])],
    };

    StudentStore.saveStudent(updated);
    setStudent(updated);
    setShowPaymentModal(false);
    setPaymentAmount("");
    setPaymentRef("");
    setPaymentNotes("");
    setPaymentSuccessToast(true);
    setTimeout(() => setPaymentSuccessToast(false), 4500);
  };

  const journeySteps = useMemo(() => {
    if (!student) return [];
    const hasProfile = Boolean(student.academicBackground?.resultGpa && student.applicationEmail);
    const hasUnis = (student.selectedUniversities?.length || 0) > 0;
    const hasDocs = submittedDocsCount >= 3;
    const hasCimea = Boolean(student.cimeaRequest && student.cimeaRequest.status !== "Not Requested");
    const hasSubmissions = (student.universityCredentials || []).some(
      (c) => c.status === "Submitted" || c.status === "Admitted" || c.status === "Under Evaluation"
    );

    return [
      { id: 1, title: "1. About Me & Gmail", desc: "Profile & dedicated Gmail", done: hasProfile },
      { id: 2, title: "2. University Select", desc: `${student.selectedUniversities?.length || 0} programmes chosen`, done: hasUnis },
      { id: 3, title: "3. Submit Documents", desc: `${submittedDocsCount}/${activeDocumentsList.length} verified`, done: hasDocs },
      { id: 4, title: "4. CIMEA Verification", desc: student.cimeaRequest?.status || "Not requested", done: hasCimea },
      { id: 5, title: "5. Portal Submissions", desc: hasSubmissions ? "Active" : "Pending call", done: hasSubmissions },
    ];
  }, [student, submittedDocsCount, activeDocumentsList]);

  const completedStepsCount = useMemo(() => journeySteps.filter((s) => s.done).length, [journeySteps]);
  const progressPercentage = Math.round((completedStepsCount / 5) * 100);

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

  // Unauthorized View with Auto-Redirect
  if (!student) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
        <div className="rounded-3xl border border-border/80 bg-card p-8 sm:p-12 text-center shadow-soft max-w-md w-full animate-in fade-in-50">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-4">
            <Lock className="h-7 w-7" />
          </div>
          <h2 className="text-xl font-extrabold text-foreground">Authentication Required</h2>
          <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
            This portal is restricted to enrolled Euro-Bangla paid students. Redirecting to the secure login gateway...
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

  // Enrolled Paid Student Logged-in View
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
                Student Admissions Portal
              </h1>
              <span className="rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 sm:px-2.5 py-0.5 text-[10px] sm:text-xs font-bold shrink-0">
                {student.id}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={`${BRAND.whatsappUrl}?text=${encodeURIComponent(`Hi Euro-Bangla Admissions Desk, I am ${student.name} (ID: ${student.id}). I need assistance with my applications.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 min-h-[40px] text-xs font-bold transition shadow-2xs"
            >
              <WhatsAppIcon className="h-3.5 w-3.5 fill-current" />
              <span>Admissions Desk</span>
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-xl border border-slate-200 hover:border-red-300 bg-white hover:bg-red-50 text-slate-700 hover:text-red-700 px-3.5 py-1.5 min-h-[40px] text-xs font-bold transition shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 py-6 pb-28 lg:pb-16 space-y-6">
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
                <button
                  type="button"
                  onClick={() => handleCopy(student.id, "student-id")}
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 hover:bg-emerald-200 text-emerald-800 border border-emerald-300 px-2.5 py-0.5 text-xs font-black transition cursor-pointer"
                  title="Click to copy Student ID"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>{student.id}</span>
                  {copiedKey === "student-id" ? (
                    <Check className="h-3 w-3 text-emerald-700" />
                  ) : (
                    <Copy className="h-3 w-3 text-emerald-600 opacity-70" />
                  )}
                </button>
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

          <div className="flex items-center gap-2 self-start md:self-center">
            <a
              href={`${BRAND.whatsappUrl}?text=${encodeURIComponent(`Hi Euro-Bangla Admissions Desk, I am ${student.name} (ID: ${student.id}). I need assistance with my applications.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full wa-brand-btn px-3.5 py-2 text-xs font-bold shadow-xs whitespace-nowrap btn-interactive"
            >
              <WhatsAppIcon className="h-4 w-4 fill-current" />
              <span>Admissions Desk</span>
            </a>

            <button
              onClick={handleLogout}
              className="rounded-full border border-border bg-background px-3 py-2 text-xs font-bold text-muted-foreground hover:text-destructive hover:border-destructive transition shadow-2xs"
            >
              Sign Out
            </button>

            {/* 3-DOT MORE MENU BUTTON & FLOATING DROPDOWN (Picture 3 Request) */}
            <div className="relative" ref={moreMenuRef}>
              <button
                type="button"
                onClick={() => setShowMoreMenu(!showMoreMenu)}
                aria-label="Portal Navigation Options Menu"
                className={`flex h-9 w-9 items-center justify-center rounded-2xl border transition-all duration-200 btn-interactive ${
                  showMoreMenu
                    ? "bg-primary text-primary-foreground border-primary shadow-md scale-105"
                    : "bg-muted/70 hover:bg-muted text-foreground border-border/80 shadow-2xs"
                }`}
                title="Open Portal 3-Dot Options Menu"
              >
                <MoreVertical className="h-4 w-4" />
              </button>

              {/* 3-Dot Dropdown Menu Modal/Sheet */}
              {showMoreMenu && (
                <div className="absolute right-0 top-11 z-50 w-72 sm:w-80 rounded-3xl border border-border/80 bg-card/95 backdrop-blur-xl p-3 shadow-2xl space-y-1 animate-scale-in text-xs">
                  <div className="px-3 py-2 border-b border-border/60 flex items-center justify-between">
                    <div>
                      <p className="font-black text-foreground text-xs uppercase tracking-wider">
                        Portal Navigation
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {student.name} · {student.id}
                      </p>
                    </div>
                    <span className="rounded-full bg-primary/10 text-primary px-2 py-0.5 text-[10px] font-bold">
                      {activeTab.toUpperCase()}
                    </span>
                  </div>

                  <div className="max-h-[70vh] overflow-y-auto space-y-1 py-1">
                    {/* Item 1: Overview & Financials */}
                    <button
                      type="button"
                      onClick={() => { setActiveTab("overview"); setShowMoreMenu(false); }}
                      className={`w-full flex items-center justify-between p-2.5 rounded-2xl transition ${
                        activeTab === "overview"
                          ? "bg-primary text-primary-foreground font-black shadow-2xs"
                          : "hover:bg-muted text-foreground"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Coins className="h-4 w-4 shrink-0" />
                        <div className="text-left">
                          <p className="font-bold leading-tight">Dashboard & Financials</p>
                          <p className={`text-[10px] ${activeTab === "overview" ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                            Service fees, ledger & CIMEA
                          </p>
                        </div>
                      </div>
                      {activeTab === "overview" && <Check className="h-3.5 w-3.5 shrink-0" />}
                    </button>

                    {/* Item 2: University & Subjects Select */}
                    <button
                      type="button"
                      onClick={() => { setActiveTab("university-select"); setShowMoreMenu(false); }}
                      className={`w-full flex items-center justify-between p-2.5 rounded-2xl transition ${
                        activeTab === "university-select"
                          ? "bg-primary text-primary-foreground font-black shadow-2xs"
                          : "hover:bg-muted text-foreground"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Building2 className="h-4 w-4 shrink-0" />
                        <div className="text-left">
                          <p className="font-bold leading-tight">1. University Select & Subjects</p>
                          <p className={`text-[10px] ${activeTab === "university-select" ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                            Choose target universities
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full bg-emerald-500 text-white px-2 py-0.5 text-[9px] font-black shrink-0">
                        {student.selectedUniversities?.length || 0} Chosen
                      </span>
                    </button>

                    {/* Item 3: University Deadlines */}
                    <button
                      type="button"
                      onClick={() => { setActiveTab("deadlines"); setShowMoreMenu(false); }}
                      className={`w-full flex items-center justify-between p-2.5 rounded-2xl transition ${
                        activeTab === "deadlines"
                          ? "bg-primary text-primary-foreground font-black shadow-2xs"
                          : "hover:bg-muted text-foreground"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Calendar className="h-4 w-4 shrink-0" />
                        <div className="text-left">
                          <p className="font-bold leading-tight">2. University Deadlines</p>
                          <p className={`text-[10px] ${activeTab === "deadlines" ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                            Matched intake call timers
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full bg-amber-500 text-stone-950 px-2 py-0.5 text-[9px] font-black shrink-0">
                        {studentCalls.length} Live
                      </span>
                    </button>

                    {/* Item 4: Activity Log */}
                    <button
                      type="button"
                      onClick={() => { setActiveTab("activity"); setShowMoreMenu(false); }}
                      className={`w-full flex items-center justify-between p-2.5 rounded-2xl transition ${
                        activeTab === "activity"
                          ? "bg-primary text-primary-foreground font-black shadow-2xs"
                          : "hover:bg-muted text-foreground"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Clock className="h-4 w-4 shrink-0" />
                        <div className="text-left">
                          <p className="font-bold leading-tight">3. Activity Log</p>
                          <p className={`text-[10px] ${activeTab === "activity" ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                            Status updates & audits
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full bg-muted text-muted-foreground px-2 py-0.5 text-[9px] font-black shrink-0">
                        {student.activityLogs?.length || 0}
                      </span>
                    </button>

                    {/* Item 5: About Me */}
                    <button
                      type="button"
                      onClick={() => { setActiveTab("profile"); setShowMoreMenu(false); }}
                      className={`w-full flex items-center justify-between p-2.5 rounded-2xl transition ${
                        activeTab === "profile"
                          ? "bg-primary text-primary-foreground font-black shadow-2xs"
                          : "hover:bg-muted text-foreground"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <User className="h-4 w-4 shrink-0" />
                        <div className="text-left">
                          <p className="font-bold leading-tight">4. About Me & Gmail</p>
                          <p className={`text-[10px] ${activeTab === "profile" ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                            Profile & application Gmail
                          </p>
                        </div>
                      </div>
                      {activeTab === "profile" && <Check className="h-3.5 w-3.5 shrink-0" />}
                    </button>

                    {/* Item 6: Submit Documents */}
                    <button
                      type="button"
                      onClick={() => { setActiveTab("documents"); setShowMoreMenu(false); }}
                      className={`w-full flex items-center justify-between p-2.5 rounded-2xl transition ${
                        activeTab === "documents"
                          ? "bg-primary text-primary-foreground font-black shadow-2xs"
                          : "hover:bg-muted text-foreground"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <FileText className="h-4 w-4 shrink-0" />
                        <div className="text-left">
                          <p className="font-bold leading-tight">5. Submit Documents</p>
                          <p className={`text-[10px] ${activeTab === "documents" ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                            Checklist & document vault
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full bg-blue-100 text-blue-800 border border-blue-200 px-2 py-0.5 text-[9px] font-black shrink-0">
                        {submittedDocsCount}/{activeDocumentsList.length}
                      </span>
                    </button>

                    {/* Item 7: University Credentials */}
                    <button
                      type="button"
                      onClick={() => { setActiveTab("credentials"); setShowMoreMenu(false); }}
                      className={`w-full flex items-center justify-between p-2.5 rounded-2xl transition ${
                        activeTab === "credentials"
                          ? "bg-primary text-primary-foreground font-black shadow-2xs"
                          : "hover:bg-muted text-foreground"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Lock className="h-4 w-4 shrink-0" />
                        <div className="text-left">
                          <p className="font-bold leading-tight">University Credentials</p>
                          <p className={`text-[10px] ${activeTab === "credentials" ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                            Transparent portal logins
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full bg-purple-100 text-purple-800 border border-purple-200 px-2 py-0.5 text-[9px] font-black shrink-0">
                        {student.universityCredentials?.length || 0}
                      </span>
                    </button>

                    {/* SEPARATOR: Dedicated Tools */}
                    <div className="pt-2 pb-1 border-t border-border/60">
                      <p className="px-2.5 text-[9px] font-black uppercase tracking-wider text-muted-foreground mb-1">
                        Dedicated Financial Planner
                      </p>

                      {/* Item 8: Self Financial Budget Calculator */}
                      <button
                        type="button"
                        onClick={() => { setActiveTab("budget"); setShowMoreMenu(false); }}
                        className={`w-full flex items-center justify-between p-2.5 rounded-2xl transition ${
                          activeTab === "budget"
                            ? "bg-blue-600 text-white font-black shadow-2xs"
                            : "hover:bg-blue-50 text-foreground dark:hover:bg-blue-950/40"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Wallet className="h-4 w-4 shrink-0 text-blue-500" />
                          <div className="text-left">
                            <p className="font-bold leading-tight">Self Financial Budget Calculator</p>
                            <p className={`text-[10px] ${activeTab === "budget" ? "text-white/80" : "text-muted-foreground"}`}>
                              Living costs & DSU grant simulator
                            </p>
                          </div>
                        </div>
                        <span className="rounded-full bg-blue-100 text-blue-800 px-2 py-0.5 text-[9px] font-black shrink-0">
                          NEW PAGE
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* VISUAL ADMISSIONS JOURNEY PROGRESS PIPELINE */}
        <div className="mt-6 rounded-2xl bg-muted/30 border border-border/70 p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-foreground">
                Admissions Journey & Intake Pipeline
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-muted-foreground">
                Readiness: <strong className="text-primary font-black">{progressPercentage}%</strong> ({completedStepsCount}/5 Completed)
              </span>
              <div className="w-24 h-2 rounded-full bg-border overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-500 rounded-full"
                  style={{ width: `${progressPercentage}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="flex overflow-x-auto snap-x gap-2.5 pb-2 sm:grid sm:grid-cols-5 sm:overflow-visible no-scrollbar pt-1">
            {journeySteps.map((step) => (
              <div
                key={step.id}
                className={`min-w-[160px] sm:min-w-0 shrink-0 snap-start rounded-xl border p-2.5 text-xs transition-all ${
                  step.done
                    ? "border-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200"
                    : "border-border/80 bg-background/80 text-muted-foreground"
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[10px] font-black uppercase tracking-wider">
                    Step {step.id}
                  </span>
                  {step.done ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <Clock className="h-3.5 w-3.5 text-muted-foreground/60 shrink-0" />
                  )}
                </div>
                <p className="font-bold text-foreground truncate text-[11px]">{step.title}</p>
                <p className="text-[10px] text-muted-foreground truncate">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* COMPACT CLEAN SECTION STATUS STRIP (Replaces old overcrowded tabs strip - Picture 3 Request) */}
        <div className="mt-6 pt-4 border-t border-border/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black uppercase tracking-wider text-muted-foreground">
              Active View:
            </span>
            <span className="rounded-full bg-primary/10 border border-primary/20 text-primary px-3 py-1 text-xs font-extrabold flex items-center gap-1.5 shadow-2xs">
              {activeTab === "overview" && <><Coins className="h-3.5 w-3.5" /> <span>Dashboard & Financials</span></>}
              {activeTab === "university-select" && <><Building2 className="h-3.5 w-3.5" /> <span>1. University Select & Subjects ({student.selectedUniversities?.length || 0})</span></>}
              {activeTab === "deadlines" && <><Calendar className="h-3.5 w-3.5" /> <span>2. University Deadlines ({studentCalls.length} Live)</span></>}
              {activeTab === "activity" && <><Clock className="h-3.5 w-3.5" /> <span>3. Activity Log ({student.activityLogs?.length || 0})</span></>}
              {activeTab === "profile" && <><User className="h-3.5 w-3.5" /> <span>4. About Me Profile</span></>}
              {activeTab === "documents" && <><FileText className="h-3.5 w-3.5" /> <span>5. Submit Documents ({submittedDocsCount}/{activeDocumentsList.length})</span></>}
              {activeTab === "credentials" && <><Lock className="h-3.5 w-3.5" /> <span>University Credentials ({student.universityCredentials?.length || 0})</span></>}
              {activeTab === "budget" && <><Wallet className="h-3.5 w-3.5" /> <span>Self Financial Budget & Living Cost Calculator</span></>}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {activeTab !== "overview" && (
              <button
                type="button"
                onClick={() => setActiveTab("overview")}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-bold text-muted-foreground hover:text-foreground transition shadow-2xs"
              >
                <span>← Back to Dashboard</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowMoreMenu(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary text-primary-foreground px-3.5 py-1.5 text-xs font-extrabold shadow-2xs transition hover:opacity-90 btn-interactive"
            >
              <MoreVertical className="h-3.5 w-3.5" />
              <span>Options Menu (3-Dots)</span>
            </button>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* TAB 1: DASHBOARD & FINANCIALS + CIMEA + EXPENSE CALCULATOR     */}
      {/* ============================================================== */}
      {activeTab === "overview" && (
        <div className="space-y-6 animate-in fade-in-50 duration-200">
          {/* Financial Summary 4-Column Cards */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-extrabold uppercase tracking-wider text-muted-foreground">
                  Financial Fee Tracking & Payments
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  100% Transparent installment ledger. Currency: <strong className="text-foreground">{currency}</strong> (1 EUR ≈ ৳135)
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrency(currency === "BDT" ? "EUR" : "BDT")}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-1.5 min-h-[44px] text-xs font-bold text-foreground hover:bg-muted shadow-2xs transition btn-interactive"
                >
                  <Coins className="h-3.5 w-3.5 text-primary" />
                  <span>View in {currency === "BDT" ? "EUR (€)" : "BDT (৳)"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground px-3.5 py-1.5 min-h-[44px] text-xs font-bold shadow-2xs transition btn-interactive"
                >
                  <Wallet className="h-3.5 w-3.5" />
                  <span>Submit Payment Receipt</span>
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {/* Total Package Fee */}
              <div className="rounded-3xl border border-border/80 bg-card p-5 shadow-xs">
                <p className="text-xs font-bold text-muted-foreground">Total Service Fee</p>
                <p className="mt-2 text-2xl font-black text-foreground">
                  {formatMoney(student.financials.totalServiceFee)}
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
                  {formatMoney(student.financials.totalPaid)}
                </p>
                <div className="mt-3 flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
                  <span>Last paid: {student.financials.lastPaymentDate || "Verified"}</span>
                </div>
              </div>

              {/* Total Due */}
              <div className="rounded-3xl border border-amber-300 bg-amber-50/50 p-5 shadow-xs">
                <p className="text-xs font-bold text-amber-900">Total Due</p>
                <p className="mt-2 text-2xl font-black text-amber-800">
                  {formatMoney(student.financials.totalDue)}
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
                  {formatMoney(student.financials.currentDue)}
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

          {/* Dedicated Student Budget Planner Callout Card (Moved to dedicated view per Picture 3) */}
          <div className="rounded-3xl border border-blue-500/30 bg-gradient-to-r from-blue-500/10 via-card to-card p-6 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-xl">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-blue-500/20 text-blue-600">
                  <Wallet className="h-4 w-4" />
                </span>
                <span className="text-xs font-black uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  Dedicated Student Financial Tool
                </span>
              </div>
              <h3 className="text-lg font-black text-foreground">
                Self Financial Budget & Living Cost Calculator
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Simulate monthly accommodation rent, groceries, transport pass, pre-departure visa/flight expenses, and compare them against DSU €7,500–€8,500/year living grant stipends.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab("budget")}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white px-5 py-3 text-xs font-extrabold transition shadow-soft whitespace-nowrap btn-interactive"
            >
              <span>Open Budget Calculator Page</span>
              <ArrowRight className="h-4 w-4" />
            </button>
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

              {/* Submit Choice Button & Scope Preview */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={!selectedUniSlug || (!selectedSubject && !customSubject)}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2.5 text-xs font-bold shadow-soft transition disabled:opacity-50 btn-interactive"
                >
                  <Plus className="h-4 w-4" />
                  <span>Submit Application Choice</span>
                </button>

                {selectedSubject && selectedSubject !== "__custom__" && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedModalSubject({
                        name: selectedSubject,
                        level: selectedDegreeLevel,
                        unis: selectedUniSlug ? [selectedUniSlug] : [],
                      });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-2xl bg-primary/10 hover:bg-primary/20 text-primary px-4 py-2.5 text-xs font-bold transition shadow-xs"
                  >
                    <span>📘 View Subject Overview & Scope ↗</span>
                  </button>
                )}
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground">
                * Note: Submitting automatically initializes an official application credential card for this university, which our counselors will configure with your dedicated credentials.
              </p>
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

      {/* DEDICATED SELF FINANCIAL BUDGET & LIVING COST CALCULATOR PAGE VIEW (Picture 3 Request) */}
      {activeTab === "budget" && (
        <div className="space-y-6 animate-scale-in">
          {/* Top Breadcrumb & Action Banner */}
          <div className="rounded-3xl border border-border/80 bg-card/90 backdrop-blur-md p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("overview")}
                  className="inline-flex items-center gap-1 text-xs font-bold text-muted-foreground hover:text-foreground transition"
                >
                  <span>Dashboard</span>
                  <ChevronRight className="h-3 w-3" />
                </button>
                <span className="text-xs font-extrabold text-primary">Financial Budget Calculator</span>
              </div>
              <h2 className="text-xl md:text-2xl font-black text-foreground tracking-tight flex items-center gap-2">
                <Wallet className="h-6 w-6 text-primary shrink-0" />
                <span>Self Financial Budget & Living Cost Calculator</span>
              </h2>
              <p className="text-xs text-muted-foreground max-w-2xl">
                Plan your monthly living expenses in Italy, pre-departure visa and flight costs, and calculate your net out-of-pocket expenses after 100% DSU Regional Scholarship grant.
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab("overview")}
                className="rounded-2xl border border-border bg-background px-4 py-2.5 text-xs font-bold text-muted-foreground hover:text-foreground transition shadow-2xs"
              >
                ← Back to Dashboard
              </button>
              <button
                type="button"
                onClick={handleSaveExpenseBudget}
                className="inline-flex items-center gap-2 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2.5 text-xs font-black shadow-soft transition btn-interactive"
              >
                <Check className="h-4 w-4" />
                <span>Save My Budget</span>
              </button>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
            <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-2xs">
              <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Monthly Living Cost</p>
              <p className="text-xl md:text-2xl font-black text-foreground mt-1">
                €{monthlyRent + monthlyFood + monthlyTransport + monthlyMisc}
                <span className="text-xs font-medium text-muted-foreground ml-1">/mo</span>
              </p>
              <p className="text-[11px] font-semibold text-muted-foreground mt-0.5">
                ≈ ৳{((monthlyRent + monthlyFood + monthlyTransport + monthlyMisc) * 130).toLocaleString()} BDT
              </p>
            </div>

            <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-2xs">
              <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">One-Time Pre-Departure</p>
              <p className="text-xl md:text-2xl font-black text-foreground mt-1">
                €{oneTimeVisa + oneTimeFlight + oneTimeCimea}
                <span className="text-xs font-medium text-muted-foreground ml-1">+ ৳{oneTimeAttestation.toLocaleString()}</span>
              </p>
              <p className="text-[11px] font-semibold text-muted-foreground mt-0.5">
                ≈ ৳{((oneTimeVisa + oneTimeFlight + oneTimeCimea) * 130 + oneTimeAttestation).toLocaleString()} BDT Total
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-300/80 bg-emerald-500/10 p-4 shadow-2xs">
              <p className="text-[10px] font-black uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                DSU Scholarship Grant
              </p>
              <p className="text-xl md:text-2xl font-black text-emerald-700 dark:text-emerald-400 mt-1">
                €7,500–€8,500
              </p>
              <p className="text-[11px] font-semibold text-emerald-800/80 dark:text-emerald-400/80 mt-0.5">
                100% Tuition Free + Cash Grant
              </p>
            </div>

            <div className="rounded-2xl border border-blue-300/80 bg-blue-500/10 p-4 shadow-2xs">
              <p className="text-[10px] font-black uppercase tracking-wider text-blue-800 dark:text-blue-300">
                Net Living Cost After DSU
              </p>
              <p className="text-xl md:text-2xl font-black text-blue-700 dark:text-blue-400 mt-1">
                €0 / month
              </p>
              <p className="text-[11px] font-semibold text-blue-800/80 dark:text-blue-400/80 mt-0.5">
                Grant exceeds room + food costs!
              </p>
            </div>
          </div>

          {/* Main 2-Column Layout */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left Column: Sliders & Pre-departure Form */}
            <div className="lg:col-span-7 space-y-6">
              {/* Card 1: Monthly Living Expenses Sliders */}
              <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-sm space-y-5">
                <div className="border-b border-border/60 pb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Coins className="h-5 w-5 text-primary" />
                    <div>
                      <h3 className="text-sm font-black text-foreground uppercase tracking-wide">
                        1. Monthly Recurring Living Expenses in Italy
                      </h3>
                      <p className="text-[11px] text-muted-foreground">Adjust sliders based on your target Italian city</p>
                    </div>
                  </div>
                  <span className="text-xs font-black text-primary bg-primary/10 px-2.5 py-1 rounded-full">
                    €1 = ৳130 BDT
                  </span>
                </div>

                {/* Slider: Monthly Rent */}
                <div className="space-y-2">
                  <div className="flex justify-between items-baseline text-xs">
                    <span className="font-bold text-foreground">Room Rent / Student Accommodation:</span>
                    <span className="font-black text-primary text-sm">
                      €{monthlyRent} / mo <span className="text-[11px] font-normal text-muted-foreground">(≈ ৳{(monthlyRent * 130).toLocaleString()})</span>
                    </span>
                  </div>
                  <input
                    type="range"
                    min="180"
                    max="750"
                    step="10"
                    value={monthlyRent}
                    onChange={(e) => setMonthlyRent(Number(e.target.value))}
                    className="w-full accent-primary h-2 bg-muted rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-muted-foreground">
                    <span>€180 (Shared/South)</span>
                    <span>€350 (Avg Single)</span>
                    <span>€750 (Milan Center)</span>
                  </div>
                </div>

                {/* Slider: Food & Groceries */}
                <div className="space-y-2">
                  <div className="flex justify-between items-baseline text-xs">
                    <span className="font-bold text-foreground">Food & Groceries (Cooking at home + Mensa):</span>
                    <span className="font-black text-primary text-sm">
                      €{monthlyFood} / mo <span className="text-[11px] font-normal text-muted-foreground">(≈ ৳{(monthlyFood * 130).toLocaleString()})</span>
                    </span>
                  </div>
                  <input
                    type="range"
                    min="100"
                    max="400"
                    step="10"
                    value={monthlyFood}
                    onChange={(e) => setMonthlyFood(Number(e.target.value))}
                    className="w-full accent-primary h-2 bg-muted rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-muted-foreground">
                    <span>€100 (Canteen/Lidl)</span>
                    <span>€180 (Comfortable)</span>
                    <span>€400 (Eating out often)</span>
                  </div>
                </div>

                {/* Slider: Public Transport */}
                <div className="space-y-2">
                  <div className="flex justify-between items-baseline text-xs">
                    <span className="font-bold text-foreground">City Public Transport (Student Pass):</span>
                    <span className="font-black text-primary text-sm">
                      €{monthlyTransport} / mo <span className="text-[11px] font-normal text-muted-foreground">(≈ ৳{(monthlyTransport * 130).toLocaleString()})</span>
                    </span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="60"
                    step="5"
                    value={monthlyTransport}
                    onChange={(e) => setMonthlyTransport(Number(e.target.value))}
                    className="w-full accent-primary h-2 bg-muted rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-muted-foreground">
                    <span>€10 (Bari/Messina)</span>
                    <span>€22 (Turin/Milan Under-26)</span>
                    <span>€60 (Regional Train)</span>
                  </div>
                </div>

                {/* Slider: Misc / Phone / SIM */}
                <div className="space-y-2">
                  <div className="flex justify-between items-baseline text-xs">
                    <span className="font-bold text-foreground">Mobile SIM, Wi-Fi & Miscellaneous:</span>
                    <span className="font-black text-primary text-sm">
                      €{monthlyMisc} / mo <span className="text-[11px] font-normal text-muted-foreground">(≈ ৳{(monthlyMisc * 130).toLocaleString()})</span>
                    </span>
                  </div>
                  <input
                    type="range"
                    min="15"
                    max="150"
                    step="5"
                    value={monthlyMisc}
                    onChange={(e) => setMonthlyMisc(Number(e.target.value))}
                    className="w-full accent-primary h-2 bg-muted rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-muted-foreground">
                    <span>€15 (Iliad SIM 150GB)</span>
                    <span>€50 (Standard)</span>
                    <span>€150 (Leisure/Gym)</span>
                  </div>
                </div>
              </div>

              {/* Card 2: One-Time Pre-Departure Costs */}
              <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-sm space-y-4">
                <div className="border-b border-border/60 pb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-primary" />
                    <div>
                      <h3 className="text-sm font-black text-foreground uppercase tracking-wide">
                        2. One-Time Pre-Departure Checklist & Costs
                      </h3>
                      <p className="text-[11px] text-muted-foreground">Mandatory expenses incurred in Bangladesh before landing in Italy</p>
                    </div>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 text-xs">
                  <div className="rounded-2xl border border-border bg-background p-3.5 space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] text-muted-foreground font-semibold">Italian Visa & VFS Global Fee</span>
                      <span className="font-black text-foreground text-sm">€{oneTimeVisa}</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground">National Visa (Type D) + VFS booking slot</p>
                  </div>

                  <div className="rounded-2xl border border-border bg-background p-3.5 space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] text-muted-foreground font-semibold">Flight Ticket (DAC → FCO/MXP)</span>
                      <span className="font-black text-foreground text-sm">€{oneTimeFlight}</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground">One-way student fare (Saudia / Qatar / Gulf Air)</p>
                  </div>

                  <div className="rounded-2xl border border-border bg-background p-3.5 space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] text-muted-foreground font-semibold">CIMEA Comparability Certificate</span>
                      <span className="font-black text-foreground text-sm">€{oneTimeCimea}</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground">Official Italian Ministry Academic Verification</p>
                  </div>

                  <div className="rounded-2xl border border-border bg-background p-3.5 space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] text-muted-foreground font-semibold">Attestation & Legal Translation</span>
                      <span className="font-black text-foreground text-sm">৳{oneTimeAttestation.toLocaleString()}</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground">Board + MoE + MoFA + Italian Embassy translation</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Summary Forecast & DSU Offset & Regional Comparison */}
            <div className="lg:col-span-5 space-y-6">
              {/* Comprehensive Summary Box */}
              <div className="rounded-3xl border border-border/80 bg-gradient-to-br from-card to-muted/40 p-6 shadow-sm space-y-5">
                <div className="flex items-center justify-between border-b border-border/60 pb-3">
                  <h3 className="text-sm font-black text-foreground uppercase tracking-wide">
                    Budget Summary & Forecast
                  </h3>
                  <span className="text-[10px] font-bold text-muted-foreground">
                    For {student.name}
                  </span>
                </div>

                <div className="space-y-3.5">
                  <div className="flex justify-between items-baseline border-b border-border/50 pb-2.5">
                    <span className="text-xs text-muted-foreground font-medium">Estimated Monthly Living:</span>
                    <div className="text-right">
                      <span className="text-lg font-black text-foreground">
                        €{monthlyRent + monthlyFood + monthlyTransport + monthlyMisc}
                      </span>
                      <p className="text-[10px] text-muted-foreground">
                        ≈ ৳{((monthlyRent + monthlyFood + monthlyTransport + monthlyMisc) * 130).toLocaleString()} BDT
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-between items-baseline border-b border-border/50 pb-2.5">
                    <span className="text-xs text-muted-foreground font-medium">Total Pre-Departure Costs:</span>
                    <div className="text-right">
                      <span className="text-base font-extrabold text-foreground">
                        €{oneTimeVisa + oneTimeFlight + oneTimeCimea} + ৳{oneTimeAttestation.toLocaleString()}
                      </span>
                      <p className="text-[10px] text-muted-foreground">
                        ≈ ৳{((oneTimeVisa + oneTimeFlight + oneTimeCimea) * 130 + oneTimeAttestation).toLocaleString()} BDT
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-between items-baseline border-b border-border/50 pb-2.5">
                    <span className="text-xs text-muted-foreground font-medium">1st Year Living (12 Months):</span>
                    <div className="text-right">
                      <span className="text-base font-extrabold text-foreground">
                        €{(monthlyRent + monthlyFood + monthlyTransport + monthlyMisc) * 12}
                      </span>
                      <p className="text-[10px] text-muted-foreground">
                        ≈ ৳{((monthlyRent + monthlyFood + monthlyTransport + monthlyMisc) * 12 * 130).toLocaleString()} BDT
                      </p>
                    </div>
                  </div>

                  {/* DSU Full Scholarship Offset Highlight */}
                  <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 p-4 space-y-2">
                    <div className="flex items-center gap-2 font-black text-emerald-900 dark:text-emerald-200 text-xs">
                      <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>DSU Scholarship Coverage Breakdown</span>
                    </div>
                    <ul className="text-[11px] text-emerald-800 dark:text-emerald-300 space-y-1.5 leading-relaxed pl-1">
                      <li>• <strong>100% Tuition Fee Waiver:</strong> €0 university tuition.</li>
                      <li>• <strong>Annual Cash Grant:</strong> €7,500 to €8,500 paid in 2 installments.</li>
                      <li>• <strong>Free University Meals:</strong> 1 to 2 meals daily at canteen.</li>
                      <li className="pt-1 font-bold text-emerald-950 dark:text-emerald-100 border-t border-emerald-300/50">
                        👉 Net Out-of-Pocket Living Cost: <strong>€0/month!</strong>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleSaveExpenseBudget}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground py-3 text-xs font-black shadow-soft transition btn-interactive"
                  >
                    <Check className="h-4 w-4" />
                    <span>Save My Expense Budget to Profile</span>
                  </button>
                  {student.savedExpenseBudget && (
                    <p className="text-[10px] text-center text-muted-foreground mt-2">
                      Last saved on: {student.savedExpenseBudget.updatedAt}
                    </p>
                  )}
                </div>
              </div>

              {/* Regional Italian Living Costs Guide */}
              <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-sm space-y-3.5">
                <h4 className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-primary" />
                  <span>Regional Italian Living Cost Benchmark</span>
                </h4>

                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between p-2.5 rounded-xl border border-border bg-background">
                    <div>
                      <p className="font-bold text-foreground">Northern Italy</p>
                      <p className="text-[10px] text-muted-foreground">Milan, Turin, Bologna, Padua, Pavia</p>
                    </div>
                    <span className="font-extrabold text-foreground">€650–€850 / mo</span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl border border-border bg-background">
                    <div>
                      <p className="font-bold text-foreground">Central Italy</p>
                      <p className="text-[10px] text-muted-foreground">Rome, Florence, Pisa, Perugia</p>
                    </div>
                    <span className="font-extrabold text-foreground">€550–€700 / mo</span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl border border-border bg-background">
                    <div>
                      <p className="font-bold text-foreground">Southern Italy & Islands</p>
                      <p className="text-[10px] text-muted-foreground">Naples, Bari, Messina, Palermo, Calabria</p>
                    </div>
                    <span className="font-extrabold text-emerald-600 dark:text-emerald-400 font-black">€400–€550 / mo</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Subject Detail Modal */}
      {selectedModalSubject && (
        <SubjectDetailModal
          isOpen={!!selectedModalSubject}
          onClose={() => setSelectedModalSubject(null)}
          subjectName={selectedModalSubject.name}
          level={selectedModalSubject.level}
          universitySlugs={selectedModalSubject.unis}
        />
      )}

      {/* Toast Feedback for Payment Submission */}
      {paymentSuccessToast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-2xl bg-emerald-700 text-white px-5 py-3 text-xs font-bold shadow-xl animate-in fade-in-50 slide-in-from-bottom-5 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          <span>Payment installment receipt recorded! Admissions desk will verify within 12 hours.</span>
        </div>
      )}

      {/* Toast Feedback for Budget Saved */}
      {budgetSavedToast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-2xl bg-emerald-700 text-white px-5 py-3 text-xs font-bold shadow-xl animate-in fade-in-50 slide-in-from-bottom-5 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          <span>Personal living budget saved to your profile successfully!</span>
        </div>
      )}

      {/* Payment Receipt Submission Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-4 sm:p-6 shadow-2xl animate-in zoom-in-95 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <div className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-primary" />
                <h3 className="text-base font-bold text-foreground">Submit Payment Installment</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPaymentModal(false)}
                className="text-muted-foreground hover:text-foreground text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handlePaymentSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-foreground mb-1">
                  Payment Amount (BDT ৳)
                </label>
                <input
                  type="text"
                  required
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  placeholder="e.g. 10000"
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground font-semibold"
                >
                  <option value="bKash / Nagad">bKash / Nagad (Personal / Merchant)</option>
                  <option value="Bank Transfer">Direct Bank Transfer / Wire</option>
                  <option value="Cash / Office Deposit">Office Cash Payment</option>
                  <option value="Wise / Flywire">Wise / International Transfer</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1">
                  Transaction ID / Slip Reference Number
                </label>
                <input
                  type="text"
                  required
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                  placeholder="e.g. 9B8X2017A or Bank Slip #"
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1">
                  Notes / Reference Details
                </label>
                <textarea
                  rows={2}
                  value={paymentNotes}
                  onChange={(e) => setPaymentNotes(e.target.value)}
                  placeholder="e.g. 2nd Installment for University application fees"
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                />
              </div>

              <div className="rounded-2xl bg-muted/40 p-3 text-[11px] text-muted-foreground border border-border">
                <p className="font-bold text-foreground mb-1">Official Payment Numbers:</p>
                <p>• bKash / Nagad: <strong className="text-primary">01410005623</strong></p>
                <p>• Admissions Help: Daily 10 AM – 10 PM</p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="rounded-full border border-border px-4 py-2 text-xs font-bold text-muted-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2 text-xs font-bold shadow-soft transition btn-interactive"
                >
                  Confirm & Submit Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  </div>
);
}
