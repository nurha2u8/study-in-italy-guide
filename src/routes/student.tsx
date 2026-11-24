import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useMemo, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { cmsConfigQuery, DEFAULT_CMS_CONFIG } from "@/lib/cms-store";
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
  normalizeStudentRecord,
} from "@/lib/student-store";
import fallbackCalls from "@/data/calls.json";
import { CallCard } from "@/components/CallCard";
import { SubjectDetailModal } from "@/components/SubjectDetailModal";
import { universities, bySlug } from "@/data/universities";
import { decodeHtmlEntities, type CallRow, callStatus, daysLeft } from "@/lib/deadlines";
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
  CheckSquare,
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
  | "overview"          // 1. Overview & Fees (with "What To Do Next" banner)
  | "documents"         // 2. Documents (with file upload & drive URL submission)
  | "university-select" // 3. Universities (selection & programmes)
  | "deadlines"         // 4. Live Deadlines (matched calls with live countdowns)
  | "visa"              // 5. CIMEA & Visa (interactive checklist for CIMEA, Universitaly, Bank, VFS, DSU)
  | "credentials"       // 6. Portal Vault (transparent university portal logins)
  | "profile"           // 7. About Me & Gmail (with Change Password modal)
  | "budget";           // 8. Budget & Logs (Living cost calculator + Activity log)

function StudentPortalPage() {
  const navigate = useNavigate();
  const { data: cmsData } = useQuery(cmsConfigQuery);
  const cms = cmsData ?? DEFAULT_CMS_CONFIG;
  const [noticeDismissed, setNoticeDismissed] = useState(false);
  const [student, setStudent] = useState<PaidStudent | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [loading, setLoading] = useState(true);

  // Non-blocking toast notification
  const [portalToast, setPortalToast] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const toastTimerRef = useRef<NodeJS.Timeout | null>(null);

  const showToast = (type: "success" | "error", message: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setPortalToast({ type, message });
    toastTimerRef.current = setTimeout(() => {
      setPortalToast(null);
    }, 4500);
  };

  // Live deadlines state (fetched from /api/deadlines, fallback to calls.json)
  const [liveCalls, setLiveCalls] = useState<CallRow[]>(fallbackCalls as CallRow[]);
  const [deadlinesFilter, setDeadlinesFilter] = useState<"all" | "open" | "urgent">("all");
  const [deadlineSearch, setDeadlineSearch] = useState("");

  useEffect(() => {
    fetch("/api/deadlines")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.ok && Array.isArray(data.calls) && data.calls.length > 0) {
          setLiveCalls(data.calls);
        }
      })
      .catch(() => {
        // Keep fallback calls
      });
  }, []);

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

  // Student Expense Calculator State
  const [monthlyRent, setMonthlyRent] = useState<number>(350);
  const [monthlyFood, setMonthlyFood] = useState<number>(180);
  const [monthlyTransport, setMonthlyTransport] = useState<number>(25);
  const [monthlyMisc, setMonthlyMisc] = useState<number>(50);
  const [oneTimeVisa, setOneTimeVisa] = useState<number>(120);
  const [oneTimeFlight, setOneTimeFlight] = useState<number>(480);
  const [oneTimeCimea, setOneTimeCimea] = useState<number>(300);
  const [oneTimeAttestation, setOneTimeAttestation] = useState<number>(18000);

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

  // Document Upload State (Feature 2)
  const [docUploadState, setDocUploadState] = useState<
    Record<string, { driveUrl?: string; notes?: string; fileName?: string; fileSize?: string; dataUrl?: string }>
  >({});

  // Currency Toggle State (BDT or EUR)
  const [currency, setCurrency] = useState<"BDT" | "EUR">("BDT");

  // Payment Receipt Submission Modal State
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("bKash / Nagad");
  const [paymentRef, setPaymentRef] = useState("");
  const [paymentNotes, setPaymentNotes] = useState("");

  // Change Password Modal State (Feature 5)
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurPass, setShowCurPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfPass, setShowConfPass] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Visa Notes State (Feature 4)
  const [visaNotesInput, setVisaNotesInput] = useState("");

  // Subject Detail Modal Preview State
  const [selectedModalSubject, setSelectedModalSubject] = useState<{
    name: string;
    level: string;
    unis: string[];
  } | null>(null);

  // Lock body scroll when modals are open
  useEffect(() => {
    if (showPaymentModal || showPasswordModal || !!selectedModalSubject) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [showPaymentModal, showPasswordModal, selectedModalSubject]);

  // Sync session & data via server API
  const loadStudentSession = () => {
    fetch("/api/portal/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || !data.ok || data.role !== "student") {
          window.location.replace("/login");
          return;
        }

        const s = normalizeStudentRecord({
          ...data.data,
          ...data.user,
        });

        setStudent(s);
        setSelectedDegreeLevel(s.degreeLevel || "Master");
        setVisaNotesInput(s.visaChecklist?.notes || "");
        setAboutMeForm({
          name: s.name || "",
          phone: s.phone || "",
          degreeLevel: s.degreeLevel || "Master",
          targetYear: s.targetYear || "2026/2027",
          resultType: s.academicBackground?.resultType || "BSc",
          resultGpa: s.academicBackground?.resultGpa || "",
          passingYear: s.academicBackground?.passingYear || "",
          institution: s.academicBackground?.institution || "",
          ieltsOverall: s.academicBackground?.ieltsOverall || s.ielts?.overall || "",
          ieltsListening: s.academicBackground?.ieltsNblt?.listening ?? s.ielts?.listening ?? "",
          ieltsReading: s.academicBackground?.ieltsNblt?.reading ?? s.ielts?.reading ?? "",
          ieltsWriting: s.academicBackground?.ieltsNblt?.writing ?? s.ielts?.writing ?? "",
          ieltsSpeaking: s.academicBackground?.ieltsNblt?.speaking ?? s.ielts?.speaking ?? "",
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

  // Safe D1 persistence helper with toast notification
  const persistStudentUpdate = async (updated: PaidStudent, successMsg = "Saved to portal") => {
    const normalized = normalizeStudentRecord(updated);
    setStudent(normalized);
    try {
      const res = await StudentStore.saveStudentSelf(normalized);
      if (res.ok) {
        if (res.student) setStudent(normalizeStudentRecord(res.student));
        showToast("success", successMsg);
        return true;
      } else {
        showToast("error", res.error || "Could not save — please retry");
        return false;
      }
    } catch {
      showToast("error", "Network error saving to portal");
      return false;
    }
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

  const handleAddUniversityChoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student || !activeUniversity) return;
    const finalSubject = (selectedSubject === "__custom__" ? customSubject : selectedSubject).trim();
    if (!finalSubject) {
      alert("Please select or enter a subject/programme name.");
      return;
    }

    const exists = (student.selectedUniversities || []).some(
      (u) => u.slug === activeUniversity.slug && u.subjectName.toLowerCase() === finalSubject.toLowerCase()
    );
    if (exists) {
      alert("This university and programme has already been added.");
      return;
    }

    const newChoice = {
      slug: activeUniversity.slug,
      universityName: activeUniversity.name,
      subjectName: finalSubject,
    };

    const newLog: StudentActivityLog = {
      id: `log-${Date.now()}`,
      title: `University Added: ${activeUniversity.name}`,
      description: `Selected programme: ${finalSubject}.`,
      timestamp: new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }),
      category: "application",
    };

    // Auto-create credential stub if not present
    const credExists = (student.universityCredentials || []).some(
      (c) => c.universitySlug === activeUniversity.slug && c.subjectName.toLowerCase() === finalSubject.toLowerCase()
    );
    const newCreds: UniversityApplicationCredential[] = credExists
      ? student.universityCredentials
      : [
          ...(student.universityCredentials || []),
          {
            id: `cred-${Date.now()}`,
            universityName: activeUniversity.name,
            universitySlug: activeUniversity.slug,
            subjectName: finalSubject,
            portalLink: activeUniversity.website || "https://www.universitaly.it",
            userId: student.applicationEmail || student.email,
            password: "To be configured by counselor",
            status: "Submitted",
            notes: "Portal profile initiated by student choice.",
            updatedAt: new Date().toISOString(),
          },
        ];

    const updated: PaidStudent = {
      ...student,
      selectedUniversities: [...(student.selectedUniversities || []), newChoice],
      universityCredentials: newCreds,
      activityLogs: [newLog, ...(student.activityLogs || [])],
    };

    setSelectedSubject("");
    setCustomSubject("");
    await persistStudentUpdate(updated, `Added ${activeUniversity.name} (${finalSubject}) to your list!`);
  };

  const handleRemoveUniversityChoice = async (slug: string, subjectName: string) => {
    if (!student) return;
    if (confirm(`Remove ${subjectName} from your selected universities list?`)) {
      const newLog: StudentActivityLog = {
        id: `log-${Date.now()}`,
        title: "University Programme Removed",
        description: `Removed programme ${subjectName} (${slug}).`,
        timestamp: new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }),
        category: "application",
      };

      const updated: PaidStudent = {
        ...student,
        selectedUniversities: (student.selectedUniversities || []).filter(
          (u) => !(u.slug === slug && u.subjectName.toLowerCase() === subjectName.toLowerCase())
        ),
        activityLogs: [newLog, ...(student.activityLogs || [])],
      };

      await persistStudentUpdate(updated, `Removed ${subjectName}`);
    }
  };

  // CIMEA Request Submission
  const handleRequestCimea = async () => {
    if (!student) return;
    setCimeaSubmitting(true);
    const fee = cimeaType === "urgent" ? 400 : 300;
    const req: CimeaRequest = {
      status: "Payment Pending",
      serviceType: cimeaType,
      feeEur: fee,
      requestedAt: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      notes: `Student requested ${cimeaType.toUpperCase()} processing (€${fee}). Please complete payment or submit receipt.`,
    };

    const newLog: StudentActivityLog = {
      id: `log-${Date.now()}`,
      title: `CIMEA ${cimeaType === "urgent" ? "Urgent Fast-Track" : "Normal"} Requested`,
      description: `Requested CIMEA Statement of Comparability (${cimeaType.toUpperCase()} - €${fee}). Status: Payment Pending.`,
      timestamp: new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }),
      category: "cimea",
    };

    const updated: PaidStudent = {
      ...student,
      cimeaRequest: req,
      activityLogs: [newLog, ...(student.activityLogs || [])],
    };

    await persistStudentUpdate(updated, `CIMEA ${cimeaType.toUpperCase()} request registered successfully.`);
    setCimeaSubmitting(false);
  };

  // Save Expense Budget Calculation
  const handleSaveExpenseBudget = async () => {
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

    const newLog: StudentActivityLog = {
      id: `log-${Date.now()}`,
      title: "Living Expense Budget Saved",
      description: `Estimated monthly: €${totalMonthly}/mo, one-time: €${totalOneTime} + ৳${oneTimeAttestation.toLocaleString()}.`,
      timestamp: new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }),
      category: "financial",
    };

    const updated: PaidStudent = {
      ...student,
      savedExpenseBudget: budget,
      activityLogs: [newLog, ...(student.activityLogs || [])],
    };

    await persistStudentUpdate(updated, "Personal living budget saved to your profile!");
  };

  // Save About Me Form
  const handleSaveAboutMe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student) return;

    const updated: PaidStudent = {
      ...student,
      name: aboutMeForm.name,
      phone: aboutMeForm.phone,
      degreeLevel: aboutMeForm.degreeLevel,
      targetYear: aboutMeForm.targetYear,
      ielts: {
        overall: aboutMeForm.ieltsOverall,
        listening: aboutMeForm.ieltsListening,
        reading: aboutMeForm.ieltsReading,
        writing: aboutMeForm.ieltsWriting,
        speaking: aboutMeForm.ieltsSpeaking,
      },
      academicBackground: {
        ...student.academicBackground,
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

    await persistStudentUpdate(updated, "Profile & application details saved successfully!");
  };

  // Feature 2: Document Submission with File & Drive URL Support
  const handleFilePick = (docId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const sizeFormatted =
      file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${(file.size / 1024).toFixed(0)} KB`;

    if (file.size <= 300 * 1024) {
      const reader = new FileReader();
      reader.onload = () => {
        setDocUploadState((prev) => ({
          ...prev,
          [docId]: {
            ...prev[docId],
            fileName: file.name,
            fileSize: sizeFormatted,
            dataUrl: reader.result as string,
          },
        }));
      };
      reader.readAsDataURL(file);
    } else {
      setDocUploadState((prev) => ({
        ...prev,
        [docId]: {
          ...prev[docId],
          fileName: file.name,
          fileSize: sizeFormatted,
        },
      }));
    }
  };

  const handleSubmitDocument = async (docId: string) => {
    if (!student) return;
    const docState = docUploadState[docId] || {};
    const docMeta = activeDocumentsList.find((d) => d.id === docId);

    if (!docState.fileName && !docState.driveUrl) {
      alert("Please select a file or provide a Google Drive / cloud link before submitting.");
      return;
    }

    const currentList =
      student.documentsChecklist && student.documentsChecklist.length > 0
        ? student.documentsChecklist
        : DEFAULT_DOCUMENT_CHECKLIST;

    const updatedList: StudentDocumentItem[] = currentList.map((item) => {
      if (item.id === docId) {
        const nextStatus: "Pending" | "Submitted" | "Verified" =
          item.status === "Verified" ? "Verified" : "Submitted";
        const updatedDoc: StudentDocumentItem = {
          ...item,
          status: nextStatus,
          fileName: docState.fileName || item.fileName || "document_uploaded.pdf",
          submittedAt: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
        };
        const fSize = docState.fileSize || item.fileSize;
        if (fSize) updatedDoc.fileSize = fSize;
        const dUrl = docState.dataUrl || item.dataUrl;
        if (dUrl) updatedDoc.dataUrl = dUrl;
        const drUrl = docState.driveUrl || item.driveUrl;
        if (drUrl) updatedDoc.driveUrl = drUrl;
        const nts = docState.notes || item.notes;
        if (nts) updatedDoc.notes = nts;
        return updatedDoc;
      }
      return item;
    });

    const newLog: StudentActivityLog = {
      id: `log-${Date.now()}`,
      title: `Document Submitted: ${docMeta?.title || "File"}`,
      description: `Submitted ${docState.fileName || "cloud document"}${docState.fileSize ? ` (${docState.fileSize})` : ""}. Notes: ${docState.notes || "None"}`,
      timestamp: new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }),
      category: "application",
    };

    const updated: PaidStudent = {
      ...student,
      documentsChecklist: updatedList,
      activityLogs: [newLog, ...(student.activityLogs || [])],
    };

    await persistStudentUpdate(updated, `Document "${docMeta?.title || "File"}" submitted for counselor verification!`);
  };

  // Feature 4: Interactive Visa, Universitaly & Scholarship Checklist Handlers
  const handleVisaChecklistToggle = async (
    key: "cimeaDov" | "universitaly" | "bankSolvency" | "vfsAppointment" | "dsuScholarship"
  ) => {
    if (!student) return;
    const current = student.visaChecklist || {};
    const updatedChecklist = {
      ...current,
      [key]: !current[key],
      updatedAt: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    };

    const labels: Record<string, string> = {
      cimeaDov: "CIMEA / DOV Certificate",
      universitaly: "Universitaly Pre-enrollment",
      bankSolvency: "Bank Solvency & Statement (€6,000+)",
      vfsAppointment: "VFS Global Dhaka Visa Slot",
      dsuScholarship: "Regional DSU Scholarship",
    };

    const newLog: StudentActivityLog = {
      id: `log-${Date.now()}`,
      title: "Visa Checklist Updated",
      description: `Marked "${labels[key]}" as ${!current[key] ? "Completed" : "Pending"}.`,
      timestamp: new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }),
      category: "visa",
    };

    const updated: PaidStudent = {
      ...student,
      visaChecklist: updatedChecklist,
      activityLogs: [newLog, ...(student.activityLogs || [])],
    };

    await persistStudentUpdate(updated, "Visa & Scholarship checklist updated!");
  };

  const handleSaveVisaNotes = async () => {
    if (!student) return;
    const updatedChecklist = {
      ...(student.visaChecklist || {}),
      notes: visaNotesInput,
      updatedAt: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    };

    const updated: PaidStudent = {
      ...student,
      visaChecklist: updatedChecklist,
    };

    await persistStudentUpdate(updated, "Visa preparation notes saved!");
  };

  // Feature 5: Self-Service Change Password Handler
  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(false);

    if (!newPassword || newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    setPasswordLoading(true);
    try {
      const res = await fetch("/api/portal/student/change-password", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (data.ok) {
        setPasswordSuccess(true);
        showToast("success", "Portal password changed successfully! Synced to Admin Vault.");
        setTimeout(() => {
          setShowPasswordModal(false);
          setCurrentPassword("");
          setNewPassword("");
          setConfirmPassword("");
          setPasswordSuccess(false);
        }, 1500);
      } else {
        setPasswordError(data.error || "Failed to change password");
      }
    } catch {
      setPasswordError("Network error changing password. Please try again.");
    } finally {
      setPasswordLoading(false);
    }
  };

  // Filter deadline calls matching this student's selected universities
  const studentCalls = useMemo(() => {
    if (!student || !student.selectedUniversities || student.selectedUniversities.length === 0) return [];
    const selectedSlugs = new Set(student.selectedUniversities.map((u) => u.slug.toLowerCase()));
    const customRows: CallRow[] = (cms.customDeadlines || []).map((cd) => ({
      id: `cms-${cd.id}`,
      university_slug: cd.university.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      university_name: cd.university,
      call_name: cd.programme,
      level: cd.degreeLevel || "Master",
      open_date: null,
      close_date: cd.deadlineDate || null,
      deadline_str: cd.deadlineDate || null,
      fee: cd.applicationFee || null,
      certificate: null,
      portal_url: null,
      status: cd.status === "Closed" ? "closed" : cd.status === "Closing Soon" ? "soon" : "open",
      notes: [cd.intake, cd.region, cd.notes].filter(Boolean).join(" · ") || null,
    }));
    const all = [...customRows, ...((liveCalls as CallRow[]) || [])];
    return all.filter((c) => {
      const slug = (c.university_slug || "").toLowerCase();
      const name = (c.university_name || "").toLowerCase();
      return (
        selectedSlugs.has(slug) ||
        student.selectedUniversities.some(
          (su) => su.universityName.toLowerCase() === name || slug.includes(su.slug.toLowerCase())
        )
      );
    });
  }, [student, liveCalls, cms.customDeadlines]);

  const filteredStudentCalls = useMemo(() => {
    return studentCalls.filter((c) => {
      if (deadlineSearch) {
        const q = deadlineSearch.toLowerCase();
        const matchName = (c.university_name || "").toLowerCase().includes(q);
        const matchCall = (c.call_name || "").toLowerCase().includes(q);
        if (!matchName && !matchCall) return false;
      }

      if (deadlinesFilter === "all") return true;
      const status = callStatus(c);
      if (deadlinesFilter === "open") return status === "open" || status === "soon" || status === "upcoming";
      if (deadlinesFilter === "urgent") {
        const dLeft = daysLeft(c.close_date);
        return dLeft !== null && dLeft >= 0 && dLeft <= 14;
      }
      return true;
    });
  }, [studentCalls, deadlinesFilter, deadlineSearch]);

  const activeDocumentsList = useMemo(() => {
    if (!student) return DEFAULT_DOCUMENT_CHECKLIST;
    const baseList =
      student.documentsChecklist && student.documentsChecklist.length > 0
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
    const rate = cms.branding.eurToBdtRate || 135;
    return `€${Math.round(amountBdt / rate).toLocaleString()}`;
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student) return;
    const num = parseInt(paymentAmount.replace(/[^0-9]/g, ""), 10) || 0;
    if (num <= 0) {
      alert("Please enter a valid amount.");
      return;
    }

    const newPayment = {
      id: `pay-${Date.now()}`,
      date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      amount: num,
      method: paymentMethod,
      reference: paymentRef || "N/A",
      receiptNumber: paymentRef || "N/A",
      note: paymentNotes || "Student payment installment receipt submission",
      notes: paymentNotes || "Student payment installment receipt submission",
      status: "Pending Verification" as const,
    };

    const newLog: StudentActivityLog = {
      id: `log-${Date.now()}`,
      title: `Payment Installment Submitted (৳${num.toLocaleString()})`,
      description: `Payment submitted via ${paymentMethod}. Transaction / Slip Ref: ${paymentRef || "N/A"}. Note: ${paymentNotes || "Awaiting counselor verification"}`,
      timestamp: new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }),
      category: "financial",
    };

    const updated: PaidStudent = {
      ...student,
      financials: {
        ...student.financials,
        paymentHistory: [newPayment, ...(student.financials?.paymentHistory || [])],
      },
      activityLogs: [newLog, ...(student.activityLogs || [])],
    };

    setShowPaymentModal(false);
    setPaymentAmount("");
    setPaymentRef("");
    setPaymentNotes("");
    await persistStudentUpdate(updated, "Payment installment receipt recorded! Awaiting counselor verification.");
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
      { id: 1, title: "1. About Me & Gmail", desc: "Profile & dedicated Gmail", done: hasProfile, tab: "profile" as TabType },
      { id: 2, title: "2. University Select", desc: `${student.selectedUniversities?.length || 0} programmes chosen`, done: hasUnis, tab: "university-select" as TabType },
      { id: 3, title: "3. Submit Documents", desc: `${submittedDocsCount}/${activeDocumentsList.length} verified`, done: hasDocs, tab: "documents" as TabType },
      { id: 4, title: "4. CIMEA Verification", desc: student.cimeaRequest?.status || "Not requested", done: hasCimea, tab: "visa" as TabType },
      { id: 5, title: "5. Portal Submissions", desc: hasSubmissions ? "Active" : "Pending call", done: hasSubmissions, tab: "credentials" as TabType },
    ];
  }, [student, submittedDocsCount, activeDocumentsList]);

  const completedStepsCount = useMemo(() => journeySteps.filter((s) => s.done).length, [journeySteps]);
  const progressPercentage = Math.round((completedStepsCount / 5) * 100);

  // Tab definitions for the 8-view horizontal scrollable pill bar
  const activeTabLabels: Record<TabType, string> = {
    overview: "Overview & Fees",
    documents: "Documents",
    "university-select": "Universities",
    deadlines: "Live Deadlines",
    visa: "CIMEA & Visa",
    credentials: "Portal Vault",
    profile: "About Me & Gmail",
    budget: "Budget & Logs",
  };

  const whatsappPrefill = student
    ? `${BRAND.whatsappUrl}?text=${encodeURIComponent(
        `Hi Euro-Bangla Admissions Desk, I am ${student.name} (ID: ${student.id}, Readiness: ${progressPercentage}%). I am in section [${activeTabLabels[activeTab] || "Student Portal"}] and need guidance with my applications.`
      )}`
    : BRAND.whatsappUrl;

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
              href={whatsappPrefill}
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
        {/* Live Broadcast Notice Banner (CMS Controlled) */}
        {cms.studentPortalNotice.enabled && !noticeDismissed && (cms.studentPortalNotice.title || cms.studentPortalNotice.message) && (
          <div
            role="status"
            className={`rounded-2xl border p-4 flex items-start justify-between gap-3 shadow-xs ${
              cms.studentPortalNotice.type === "warning"
                ? "bg-amber-50 border-amber-300 text-amber-950"
                : cms.studentPortalNotice.type === "success"
                ? "bg-emerald-50 border-emerald-300 text-emerald-950"
                : "bg-sky-50 border-sky-300 text-sky-950"
            }`}
          >
            <div className="flex items-start gap-3 min-w-0">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <div className="min-w-0 space-y-0.5 text-xs">
                {cms.studentPortalNotice.title && (
                  <p className="font-extrabold text-sm">{cms.studentPortalNotice.title}</p>
                )}
                {cms.studentPortalNotice.message && (
                  <p className="leading-relaxed opacity-90">{cms.studentPortalNotice.message}</p>
                )}
                {cms.studentPortalNotice.updatedAt && (
                  <p className="text-[10px] font-mono opacity-75">Updated {cms.studentPortalNotice.updatedAt}</p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setNoticeDismissed(true)}
              className="shrink-0 rounded-lg px-2 py-1 text-xs font-bold hover:bg-black/5 transition"
              aria-label="Dismiss announcement"
            >
              ✕
            </button>
          </div>
        )}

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
                    {student.academicBackground?.resultType || "Result"}: {student.academicBackground?.resultGpa || "Pending"}
                  </span>
                  <span>•</span>
                  <span>{student.academicBackground?.institution || "College/University"}</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1 font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                    IELTS {student.academicBackground?.ieltsOverall || student.ielts?.overall || "N/A"} (L:{student.academicBackground?.ieltsNblt?.listening ?? student.ielts?.listening ?? ""} R:{student.academicBackground?.ieltsNblt?.reading ?? student.ielts?.reading ?? ""} W:{student.academicBackground?.ieltsNblt?.writing ?? student.ielts?.writing ?? ""} S:{student.academicBackground?.ieltsNblt?.speaking ?? student.ielts?.speaking ?? ""})
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start md:self-center">
              <a
                href={whatsappPrefill}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full wa-brand-btn px-4 py-2 text-xs font-bold shadow-xs whitespace-nowrap btn-interactive"
              >
                <WhatsAppIcon className="h-4 w-4 fill-current" />
                <span>Admissions Desk</span>
              </a>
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
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveTab(step.tab)}
                  className={`min-w-[160px] sm:min-w-0 shrink-0 snap-start rounded-xl border p-2.5 text-xs transition-all text-left cursor-pointer hover:scale-[1.02] ${
                    step.done
                      ? "border-emerald-300 bg-emerald-50/70 text-emerald-900"
                      : "border-border/80 bg-background/80 text-muted-foreground hover:border-primary/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-[10px] font-black uppercase tracking-wider">
                      Step {step.id}
                    </span>
                    {step.done ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    ) : (
                      <Clock className="h-3.5 w-3.5 text-muted-foreground/60 shrink-0" />
                    )}
                  </div>
                  <p className="font-bold text-foreground truncate text-[11px]">{step.title}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{step.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* HORIZONTAL SCROLLABLE TAB NAVIGATION BAR (8 VIEWS) */}
          <div className="mt-6 pt-4 border-t border-border/60">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {/* Tab 1: Overview & Fees */}
              <button
                type="button"
                onClick={() => setActiveTab("overview")}
                className={`shrink-0 whitespace-nowrap min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  activeTab === "overview"
                    ? "bg-primary text-primary-foreground font-black shadow-2xs"
                    : "bg-white hover:bg-slate-100 border border-slate-200 text-slate-700"
                }`}
              >
                <Coins className="h-3.5 w-3.5" />
                <span>Overview & Fees</span>
              </button>

              {/* Tab 2: Documents */}
              <button
                type="button"
                onClick={() => setActiveTab("documents")}
                className={`shrink-0 whitespace-nowrap min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  activeTab === "documents"
                    ? "bg-primary text-primary-foreground font-black shadow-2xs"
                    : "bg-white hover:bg-slate-100 border border-slate-200 text-slate-700"
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Documents</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                    activeTab === "documents"
                      ? "bg-white text-primary"
                      : "bg-blue-100 text-blue-800"
                  }`}
                >
                  {submittedDocsCount}/{activeDocumentsList.length}
                </span>
              </button>

              {/* Tab 3: Universities */}
              <button
                type="button"
                onClick={() => setActiveTab("university-select")}
                className={`shrink-0 whitespace-nowrap min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  activeTab === "university-select"
                    ? "bg-primary text-primary-foreground font-black shadow-2xs"
                    : "bg-white hover:bg-slate-100 border border-slate-200 text-slate-700"
                }`}
              >
                <Building2 className="h-3.5 w-3.5" />
                <span>Universities</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                    activeTab === "university-select"
                      ? "bg-white text-primary"
                      : "bg-emerald-100 text-emerald-800"
                  }`}
                >
                  {student.selectedUniversities?.length || 0}
                </span>
              </button>

              {/* Tab 4: Live Deadlines */}
              <button
                type="button"
                onClick={() => setActiveTab("deadlines")}
                className={`shrink-0 whitespace-nowrap min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  activeTab === "deadlines"
                    ? "bg-primary text-primary-foreground font-black shadow-2xs"
                    : "bg-white hover:bg-slate-100 border border-slate-200 text-slate-700"
                }`}
              >
                <Calendar className="h-3.5 w-3.5" />
                <span>Live Deadlines</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                    activeTab === "deadlines"
                      ? "bg-white text-primary"
                      : "bg-amber-100 text-amber-900"
                  }`}
                >
                  {studentCalls.length} Matched
                </span>
              </button>

              {/* Tab 5: CIMEA & Visa */}
              <button
                type="button"
                onClick={() => setActiveTab("visa")}
                className={`shrink-0 whitespace-nowrap min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  activeTab === "visa"
                    ? "bg-primary text-primary-foreground font-black shadow-2xs"
                    : "bg-white hover:bg-slate-100 border border-slate-200 text-slate-700"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>CIMEA & Visa</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                    activeTab === "visa"
                      ? "bg-white text-primary"
                      : "bg-purple-100 text-purple-800"
                  }`}
                >
                  Checklist
                </span>
              </button>

              {/* Tab 6: Portal Vault */}
              <button
                type="button"
                onClick={() => setActiveTab("credentials")}
                className={`shrink-0 whitespace-nowrap min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  activeTab === "credentials"
                    ? "bg-primary text-primary-foreground font-black shadow-2xs"
                    : "bg-white hover:bg-slate-100 border border-slate-200 text-slate-700"
                }`}
              >
                <Lock className="h-3.5 w-3.5" />
                <span>Portal Vault</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                    activeTab === "credentials"
                      ? "bg-white text-primary"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {student.universityCredentials?.length || 0}
                </span>
              </button>

              {/* Tab 7: About Me & Gmail */}
              <button
                type="button"
                onClick={() => setActiveTab("profile")}
                className={`shrink-0 whitespace-nowrap min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  activeTab === "profile"
                    ? "bg-primary text-primary-foreground font-black shadow-2xs"
                    : "bg-white hover:bg-slate-100 border border-slate-200 text-slate-700"
                }`}
              >
                <User className="h-3.5 w-3.5" />
                <span>About Me & Gmail</span>
              </button>

              {/* Tab 8: Budget & Logs */}
              <button
                type="button"
                onClick={() => setActiveTab("budget")}
                className={`shrink-0 whitespace-nowrap min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  activeTab === "budget"
                    ? "bg-primary text-primary-foreground font-black shadow-2xs"
                    : "bg-white hover:bg-slate-100 border border-slate-200 text-slate-700"
                }`}
              >
                <Wallet className="h-3.5 w-3.5" />
                <span>Budget & Logs</span>
              </button>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* TAB 1: OVERVIEW & FEES (Dashboard, Financials, What To Do Next) */}
        {/* ============================================================== */}
        {activeTab === "overview" && (
          <div className="space-y-6 animate-in fade-in-50 duration-200">
            {/* Feature 1: Smart "What To Do Next" Action Banner */}
            {(() => {
              let nextAction = {
                badge: "Action Required",
                title: "Complete Your Profile & Dedicated Gmail",
                desc: "Your academic scores (IELTS/GPA) and dedicated application Gmail are needed so counselors can register university portals.",
                btnText: "Complete Profile →",
                targetTab: "profile" as TabType,
                color: "from-blue-600 to-indigo-700",
              };

              if (!student.academicBackground?.resultGpa || !student.applicationEmail) {
                nextAction = {
                  badge: "Step 1 of 5",
                  title: "Complete Your Profile & Dedicated Gmail",
                  desc: "Fill in your graduation GPA, IELTS breakdown, and dedicated Gmail so counselors can begin portal registrations.",
                  btnText: "Complete Profile →",
                  targetTab: "profile",
                  color: "from-blue-600 to-indigo-700",
                };
              } else if (!student.selectedUniversities || student.selectedUniversities.length === 0) {
                nextAction = {
                  badge: "Step 2 of 5",
                  title: "Select Your Target Italian Universities",
                  desc: "Browse our partner universities, choose your degree level (Bachelor or Master), and add your preferred programmes.",
                  btnText: "Choose Universities →",
                  targetTab: "university-select",
                  color: "from-emerald-600 to-teal-700",
                };
              } else if (submittedDocsCount < 3) {
                nextAction = {
                  badge: "Step 3 of 5",
                  title: "Upload Required Academic Documents",
                  desc: `You have submitted ${submittedDocsCount} of ${activeDocumentsList.length} documents. Upload your Passport, SSC/HSC, and Degree certificates for verification.`,
                  btnText: "Submit Documents →",
                  targetTab: "documents",
                  color: "from-amber-600 to-orange-700",
                };
              } else if (!student.cimeaRequest || student.cimeaRequest.status === "Not Requested") {
                nextAction = {
                  badge: "Step 4 of 5",
                  title: "Request CIMEA Statement of Comparability",
                  desc: "Italian universities and embassy require CIMEA credential evaluation. Request Normal or Urgent fast-track processing.",
                  btnText: "Request CIMEA →",
                  targetTab: "visa",
                  color: "from-purple-600 to-violet-700",
                };
              } else if (
                !student.visaChecklist?.universitaly ||
                !student.visaChecklist?.bankSolvency ||
                !student.visaChecklist?.vfsAppointment
              ) {
                nextAction = {
                  badge: "Step 5 of 5",
                  title: "Track Universitaly Pre-Enrollment & Visa Checklist",
                  desc: "Keep your Universitaly registration, €6,000+ bank solvency, and VFS Dhaka visa appointment checklist on track.",
                  btnText: "View Visa Tracker →",
                  targetTab: "visa",
                  color: "from-slate-800 to-slate-900",
                };
              } else {
                nextAction = {
                  badge: "🎉 Excellent!",
                  title: "Your Admissions Dossier Is 100% On Track",
                  desc: "All initial steps are complete. Monitor live university deadlines and portal credentials as admissions decisions arrive.",
                  btnText: "View Live Deadlines →",
                  targetTab: "deadlines",
                  color: "from-emerald-700 to-emerald-900",
                };
              }

              return (
                <div
                  className={`rounded-3xl bg-gradient-to-r ${nextAction.color} p-5 sm:p-6 text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in fade-in-50`}
                >
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-white/20 backdrop-blur-xs px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">
                        {nextAction.badge}
                      </span>
                      <span className="text-xs font-semibold text-white/80">Next Recommended Step</span>
                    </div>
                    <h3 className="text-base sm:text-lg font-black">{nextAction.title}</h3>
                    <p className="text-xs text-white/90 leading-relaxed">{nextAction.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab(nextAction.targetTab)}
                    className="self-start sm:self-center shrink-0 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-extrabold px-5 py-2.5 text-xs shadow-md transition btn-interactive flex items-center gap-2 cursor-pointer"
                  >
                    <span>{nextAction.btnText}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              );
            })()}

            {/* Financial Summary Cards */}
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
                    className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-1.5 min-h-[40px] text-xs font-bold text-foreground hover:bg-muted shadow-2xs transition btn-interactive cursor-pointer"
                  >
                    <Coins className="h-3.5 w-3.5 text-primary" />
                    <span>View in {currency === "BDT" ? "EUR (€)" : "BDT (৳)"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPaymentModal(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground px-3.5 py-1.5 min-h-[40px] text-xs font-bold shadow-2xs transition btn-interactive cursor-pointer"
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

                {/* Total Paid */}
                <div className="rounded-3xl border border-border/80 bg-card p-5 shadow-xs">
                  <p className="text-xs font-bold text-muted-foreground">Total Paid</p>
                  <p className="mt-2 text-2xl font-black text-emerald-700">
                    {formatMoney(student.financials.totalPaid)}
                  </p>
                  <div className="mt-3 flex items-center gap-1.5 text-[11px] text-emerald-800 font-semibold">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Verified in D1 Accounts Ledger</span>
                  </div>
                </div>

                {/* Total Due */}
                <div className="rounded-3xl border border-border/80 bg-card p-5 shadow-xs">
                  <p className="text-xs font-bold text-muted-foreground">Total Remaining Due</p>
                  <p className={`mt-2 text-2xl font-black ${student.financials.totalDue > 0 ? "text-amber-700" : "text-emerald-700"}`}>
                    {formatMoney(student.financials.totalDue)}
                  </p>
                  <div className="mt-3 flex items-center gap-1.5 text-[11px] text-muted-foreground font-semibold">
                    <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                    <span>Payable across intake milestones</span>
                  </div>
                </div>

                {/* Next Milestone Due */}
                <div className="rounded-3xl border border-border/80 bg-card p-5 shadow-xs">
                  <p className="text-xs font-bold text-muted-foreground">Current Milestone Due</p>
                  <p className="mt-2 text-2xl font-black text-foreground">
                    {formatMoney(student.financials.currentDue)}
                  </p>
                  <div className="mt-3 flex items-center gap-1.5 text-[11px] text-muted-foreground font-semibold">
                    <Calendar className="h-3.5 w-3.5 text-primary" />
                    <span>{student.financials.currentDue > 0 ? "Due upon next milestone" : "All current fees clear"}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment History Ledger Table */}
            <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-soft">
              <div className="flex items-center justify-between border-b border-border/60 pb-3">
                <div className="flex items-center gap-2">
                  <Coins className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-foreground">
                    Installment Payment History
                  </h3>
                </div>
                <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-bold text-muted-foreground">
                  {student.financials?.paymentHistory?.length || 0} Transactions
                </span>
              </div>

              {(!student.financials?.paymentHistory || student.financials.paymentHistory.length === 0) ? (
                <div className="py-8 text-center text-xs text-muted-foreground">
                  <Coins className="h-8 w-8 mx-auto text-muted-foreground/40 mb-2" />
                  <p>No payment records submitted yet.</p>
                  <button
                    type="button"
                    onClick={() => setShowPaymentModal(true)}
                    className="mt-3 inline-flex items-center gap-1.5 text-primary font-bold hover:underline cursor-pointer"
                  >
                    <span>Submit your first receipt</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-border/60 text-muted-foreground">
                        <th className="pb-2 font-bold">Date</th>
                        <th className="pb-2 font-bold">Amount</th>
                        <th className="pb-2 font-bold">Method</th>
                        <th className="pb-2 font-bold">Transaction / Ref</th>
                        <th className="pb-2 font-bold">Status</th>
                        <th className="pb-2 font-bold">Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/40">
                      {student.financials.paymentHistory.map((p) => (
                        <tr key={p.id} className="hover:bg-muted/30 transition">
                          <td className="py-3 font-semibold text-foreground whitespace-nowrap">{p.date}</td>
                          <td className="py-3 font-black text-emerald-700 whitespace-nowrap">{formatMoney(p.amount)}</td>
                          <td className="py-3 text-muted-foreground whitespace-nowrap">{p.method}</td>
                          <td className="py-3 font-mono text-[11px] text-foreground whitespace-nowrap">{p.reference || p.receiptNumber || "N/A"}</td>
                          <td className="py-3 whitespace-nowrap">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                p.status === "Verified"
                                  ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                  : p.status === "Pending Verification"
                                  ? "bg-amber-100 text-amber-900 border border-amber-200"
                                  : "bg-red-100 text-red-800 border border-red-200"
                              }`}
                            >
                              {p.status || "Verified"}
                            </span>
                          </td>
                          <td className="py-3 text-muted-foreground text-[11px] max-w-xs truncate">{p.notes || p.note || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 2: DOCUMENTS (Checklist + File & Drive URL Submission)      */}
        {/* ============================================================== */}
        {activeTab === "documents" && (
          <div className="space-y-6 animate-in fade-in-50 duration-200">
            <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-soft">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-4">
                <div>
                  <h2 className="text-xl font-black text-foreground">
                    Admission Document Checklist & Submissions
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Upload your academic, consular, and financial documents directly to your student dossier. Counselors verify submissions within 24 hours.
                  </p>
                </div>

                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 text-xs font-bold text-emerald-800 self-start">
                  <span>{submittedDocsCount} of {activeDocumentsList.length} Completed</span>
                </div>
              </div>

              {/* Document Checklist Items */}
              <div className="mt-6 space-y-4">
                {activeDocumentsList.map((doc) => {
                  const state = docUploadState[doc.id] || {};
                  return (
                    <div
                      key={doc.id}
                      className="rounded-2xl border border-border bg-background p-4 sm:p-5 transition hover:border-primary/40 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-xs sm:text-sm font-bold text-foreground">{doc.title}</h4>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                                doc.status === "Verified"
                                  ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                  : doc.status === "Submitted"
                                  ? "bg-blue-100 text-blue-800 border border-blue-200"
                                  : "bg-amber-100 text-amber-800 border border-amber-200"
                              }`}
                            >
                              {doc.status}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              ({doc.requiredFor})
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground">{doc.description}</p>
                        </div>

                        {/* WhatsApp Submit Shortcut */}
                        <a
                          href={`${BRAND.whatsappUrl}?text=${encodeURIComponent(
                            `Hello Euro-Bangla Admissions Desk! I am ${student.name} (ID: ${student.id}). I am submitting my [${doc.title}] for application processing.`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl wa-brand-btn px-3 py-1.5 min-h-[36px] text-xs font-bold text-white shadow-2xs self-start sm:self-center"
                          title="Send Document via WhatsApp"
                        >
                          <WhatsAppIcon className="h-3.5 w-3.5 fill-current" />
                          <span>WhatsApp Desk</span>
                        </a>
                      </div>

                      {/* Display attached file or link if present */}
                      {(doc.fileName || doc.driveUrl || doc.notes) && (
                        <div className="rounded-xl bg-muted/40 p-3 text-xs space-y-1 border border-border/60">
                          {doc.fileName && (
                            <p className="font-semibold text-emerald-800 flex items-center gap-1.5">
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                              <span>Attached: <strong>{doc.fileName}</strong> {doc.fileSize ? `(${doc.fileSize})` : ""} {doc.submittedAt ? `• on ${doc.submittedAt}` : ""}</span>
                            </p>
                          )}
                          {doc.driveUrl && (
                            <p className="text-blue-700 font-semibold flex items-center gap-1.5">
                              <ExternalLink className="h-3.5 w-3.5" />
                              <a href={doc.driveUrl} target="_blank" rel="noopener noreferrer" className="hover:underline truncate max-w-md">
                                Cloud Share: {doc.driveUrl}
                              </a>
                            </p>
                          )}
                          {doc.notes && (
                            <p className="text-muted-foreground text-[11px]">
                              Note: {doc.notes}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Interactive Submission Form (Feature 2) */}
                      <div className="pt-2 border-t border-border/40 grid gap-2.5 sm:grid-cols-12 items-center">
                        <div className="sm:col-span-4">
                          <label className="block text-[10px] font-bold text-muted-foreground mb-1 uppercase tracking-wider">
                            Choose File (PDF/Image &lt;300KB)
                          </label>
                          <input
                            type="file"
                            accept=".pdf,.png,.jpg,.jpeg"
                            onChange={(e) => handleFilePick(doc.id, e)}
                            className="block w-full text-xs text-muted-foreground file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 cursor-pointer"
                          />
                        </div>

                        <div className="sm:col-span-4">
                          <label className="block text-[10px] font-bold text-muted-foreground mb-1 uppercase tracking-wider">
                            Or Google Drive / Dropbox Link
                          </label>
                          <input
                            type="url"
                            value={state.driveUrl || ""}
                            onChange={(e) =>
                              setDocUploadState((prev) => ({
                                ...prev,
                                [doc.id]: { ...prev[doc.id], driveUrl: e.target.value },
                              }))
                            }
                            placeholder="https://drive.google.com/..."
                            className="w-full rounded-xl border border-border bg-background px-2.5 py-1.5 text-xs text-foreground"
                          />
                        </div>

                        <div className="sm:col-span-4 flex items-end gap-2">
                          <div className="flex-1">
                            <label className="block text-[10px] font-bold text-muted-foreground mb-1 uppercase tracking-wider">
                              Notes / Comments
                            </label>
                            <input
                              type="text"
                              value={state.notes || ""}
                              onChange={(e) =>
                                setDocUploadState((prev) => ({
                                ...prev,
                                [doc.id]: { ...prev[doc.id], notes: e.target.value },
                              }))
                            }
                            placeholder="e.g. MOFA attested copy"
                            className="w-full rounded-xl border border-border bg-background px-2.5 py-1.5 text-xs text-foreground"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSubmitDocument(doc.id)}
                          className="shrink-0 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground px-3.5 py-1.5 min-h-[34px] text-xs font-bold transition shadow-2xs btn-interactive cursor-pointer"
                        >
                          Submit
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 3: UNIVERSITIES (Selection, Degree Level, Programmes)       */}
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
                      className={`px-3 py-1 rounded-lg transition cursor-pointer ${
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
                      className={`px-3 py-1 rounded-lg transition cursor-pointer ${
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

            {/* University Selection Form */}
            <form onSubmit={handleAddUniversityChoice} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">
                    Select Italian Public University
                  </label>
                  <select
                    value={selectedUniSlug}
                    onChange={(e) => {
                      setSelectedUniSlug(e.target.value);
                      setSelectedSubject("");
                      setCustomSubject("");
                    }}
                    className="w-full rounded-2xl border border-border bg-background px-3.5 py-2.5 text-xs text-foreground font-semibold shadow-2xs"
                  >
                    <option value="">-- Choose from 60+ Italian Universities --</option>
                    {universities.map((uni) => (
                      <option key={uni.slug} value={uni.slug}>
                        {uni.name} ({uni.region || "Italy"})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">
                    Select Course / Programme ({selectedDegreeLevel})
                  </label>
                  <select
                    disabled={!selectedUniSlug}
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    className="w-full rounded-2xl border border-border bg-background px-3.5 py-2.5 text-xs text-foreground font-semibold shadow-2xs disabled:opacity-50"
                  >
                    <option value="">-- Choose Programme --</option>
                    {availableSubjectsForSelectedUni.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                    <option value="__custom__">➕ Other / Custom Programme (Type Below)</option>
                  </select>
                </div>
              </div>

              {selectedSubject === "__custom__" && (
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">
                    Enter Custom Programme Name
                  </label>
                  <input
                    type="text"
                    required
                    value={customSubject}
                    onChange={(e) => setCustomSubject(e.target.value)}
                    placeholder="e.g. MSc in Artificial Intelligence & Robotics"
                    className="w-full rounded-2xl border border-border bg-background px-3.5 py-2.5 text-xs text-foreground shadow-2xs"
                  />
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <p className="text-xs text-muted-foreground">
                  {student.selectedUniversities?.length || 0} Universities currently selected in your application plan.
                </p>
                <button
                  type="submit"
                  disabled={!selectedUniSlug || !selectedSubject}
                  className="rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2.5 text-xs font-bold shadow-soft transition disabled:opacity-50 btn-interactive cursor-pointer"
                >
                  Add to My Application Plan
                </button>
              </div>
            </form>

            {/* Currently Selected Universities List */}
            <div className="mt-8 border-t border-border/60 pt-6">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground mb-4">
                My Selected Application Universities
              </h3>

              {(!student.selectedUniversities || student.selectedUniversities.length === 0) ? (
                <div className="py-8 text-center text-xs text-muted-foreground border border-dashed border-border rounded-2xl">
                  <Building2 className="h-8 w-8 mx-auto text-muted-foreground/40 mb-2" />
                  <p>No universities added yet. Use the dropdown above to choose your preferred programmes.</p>
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {student.selectedUniversities.map((item, idx) => (
                    <div
                      key={`${item.slug}-${idx}`}
                      className="rounded-2xl border border-border bg-background p-4 flex flex-col justify-between shadow-2xs hover:border-primary/40 transition"
                    >
                      <div className="space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-extrabold text-xs text-foreground leading-tight">
                            {item.universityName}
                          </h4>
                          <button
                            type="button"
                            onClick={() => handleRemoveUniversityChoice(item.slug, item.subjectName)}
                            className="text-muted-foreground hover:text-destructive p-1 transition cursor-pointer"
                            title="Remove choice"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="text-xs text-primary font-bold">{item.subjectName}</p>
                      </div>

                      <div className="mt-4 pt-2 border-t border-border/40 flex items-center justify-between text-[11px]">
                        <button
                          type="button"
                          onClick={() => setActiveTab("deadlines")}
                          className="text-muted-foreground hover:text-foreground font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Calendar className="h-3 w-3" />
                          <span>View Deadlines</span>
                        </button>
                        <a
                          href={`https://${item.slug}.it`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary font-bold hover:underline flex items-center gap-0.5"
                        >
                          <span>Portal ↗</span>
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 4: LIVE DEADLINES (Feature 3: Matched & Countdown Timers)  */}
      {/* ============================================================== */}
      {activeTab === "deadlines" && (
        <div className="space-y-6 animate-in fade-in-50 duration-200">
          <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-soft">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-4">
              <div>
                <h2 className="text-xl font-black text-foreground">
                  Live Matched University Deadlines
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Official intake application deadlines for your selected universities ({student.selectedUniversities?.length || 0} chosen). Auto-synced daily.
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-center">
                <button
                  type="button"
                  onClick={() => setActiveTab("university-select")}
                  className="inline-flex items-center gap-1.5 rounded-2xl border border-primary/30 bg-primary/10 text-primary px-4 py-2 text-xs font-bold hover:bg-primary/20 transition cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Manage Universities</span>
                </button>
              </div>
            </div>

            {/* Filters & Search */}
            <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDeadlinesFilter("all")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    deadlinesFilter === "all"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  All Matched ({studentCalls.length})
                </button>
                <button
                  type="button"
                  onClick={() => setDeadlinesFilter("open")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    deadlinesFilter === "open"
                      ? "bg-emerald-600 text-white"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  Open / Upcoming
                </button>
                <button
                  type="button"
                  onClick={() => setDeadlinesFilter("urgent")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    deadlinesFilter === "urgent"
                      ? "bg-amber-600 text-white"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  Urgent (&lt;15 Days)
                </button>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                <input
                  type="text"
                  value={deadlineSearch}
                  onChange={(e) => setDeadlineSearch(e.target.value)}
                  placeholder="Search calls or universities..."
                  className="w-full rounded-xl border border-border bg-background pl-8 pr-3 py-1.5 text-xs text-foreground"
                />
              </div>
            </div>

            {/* Calls List */}
            {filteredStudentCalls.length === 0 ? (
              <div className="mt-8 rounded-2xl border border-dashed border-border bg-muted/30 p-8 text-center">
                <Calendar className="h-10 w-10 mx-auto text-muted-foreground/40 mb-3" />
                <h3 className="text-sm font-bold text-foreground">No Matching Calls Found</h3>
                <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
                  {studentCalls.length === 0
                    ? "Select your target universities in Step 1 to dynamically see their active intake deadlines and countdown timers."
                    : "No calls match your active filter."}
                </p>
                {studentCalls.length === 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab("university-select")}
                    className="mt-4 rounded-full bg-primary text-primary-foreground px-5 py-2 text-xs font-bold cursor-pointer"
                  >
                    Go to University Selector →
                  </button>
                )}
              </div>
            ) : (
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredStudentCalls.map((call) => (
                  <CallCard key={call.id} call={call} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 5: CIMEA & VISA (Feature 4: Interactive Roadmap Checklist) */}
      {/* ============================================================== */}
      {activeTab === "visa" && (
        <div className="space-y-6 animate-in fade-in-50 duration-200">
          <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-soft">
            <div className="border-b border-border/60 pb-4">
              <h2 className="text-xl font-black text-foreground">
                Italy Visa (Type-D), Universitaly & DSU Scholarship Tracker
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Official Embassy of Italy in Dhaka & Regional Scholarship Checklist for the 2026/2027 Intake. Track each milestone step with counselor verification.
              </p>
            </div>

            {/* 5-Step Interactive Roadmap Checklist */}
            <div className="mt-6 space-y-4">
              {/* Item 1: CIMEA / DOV */}
              <div
                onClick={() => handleVisaChecklistToggle("cimeaDov")}
                className={`rounded-2xl border p-4 sm:p-5 transition cursor-pointer flex items-start gap-3.5 ${
                  student.visaChecklist?.cimeaDov
                    ? "border-emerald-300 bg-emerald-50/50"
                    : "border-border bg-background hover:border-primary/40"
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {student.visaChecklist?.cimeaDov ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  ) : (
                    <div className="h-5 w-5 rounded-md border-2 border-muted-foreground/60" />
                  )}
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-bold text-foreground">
                      1. CIMEA / Declaration of Value (DOV) Certificate
                    </h4>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        student.visaChecklist?.cimeaDov
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {student.visaChecklist?.cimeaDov ? "Completed" : "Pending Action"}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Official credential evaluation certificate from CIMEA DiploMe or Declaration of Value (DOV) from the Embassy of Italy in Dhaka, proving your 12-year or 16-year Bangladeshi schooling equivalence.
                  </p>
                </div>
              </div>

              {/* Item 2: Universitaly Pre-Enrollment */}
              <div
                onClick={() => handleVisaChecklistToggle("universitaly")}
                className={`rounded-2xl border p-4 sm:p-5 transition cursor-pointer flex items-start gap-3.5 ${
                  student.visaChecklist?.universitaly
                    ? "border-emerald-300 bg-emerald-50/50"
                    : "border-border bg-background hover:border-primary/40"
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {student.visaChecklist?.universitaly ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  ) : (
                    <div className="h-5 w-5 rounded-md border-2 border-muted-foreground/60" />
                  )}
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-bold text-foreground">
                      2. Universitaly Portal Pre-enrollment Submission
                    </h4>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        student.visaChecklist?.universitaly
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {student.visaChecklist?.universitaly ? "Submitted" : "Pending Offer Letter"}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Once you receive the admission letter from your university, pre-enrollment must be submitted at <strong>universitaly.it</strong> with destination: Embassy of Italy in Dhaka.
                  </p>
                </div>
              </div>

              {/* Item 3: Bank Solvency & Financial Statement */}
              <div
                onClick={() => handleVisaChecklistToggle("bankSolvency")}
                className={`rounded-2xl border p-4 sm:p-5 transition cursor-pointer flex items-start gap-3.5 ${
                  student.visaChecklist?.bankSolvency
                    ? "border-emerald-300 bg-emerald-50/50"
                    : "border-border bg-background hover:border-primary/40"
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {student.visaChecklist?.bankSolvency ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  ) : (
                    <div className="h-5 w-5 rounded-md border-2 border-muted-foreground/60" />
                  )}
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-bold text-foreground">
                      3. Bank Solvency Certificate & 6-Month Bank Statement
                    </h4>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        student.visaChecklist?.bankSolvency
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {student.visaChecklist?.bankSolvency ? "Ready (€6,000+)" : "In Preparation"}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Sponsor or self-funded account with minimum €6,000 (approx. ৳8,50,000–৳10,00,000) closing balance and consistent 6-month transaction statement, accompanied by an Affidavit of Financial Sponsorship.
                  </p>
                </div>
              </div>

              {/* Item 4: VFS Appointment */}
              <div
                onClick={() => handleVisaChecklistToggle("vfsAppointment")}
                className={`rounded-2xl border p-4 sm:p-5 transition cursor-pointer flex items-start gap-3.5 ${
                  student.visaChecklist?.vfsAppointment
                    ? "border-emerald-300 bg-emerald-50/50"
                    : "border-border bg-background hover:border-primary/40"
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {student.visaChecklist?.vfsAppointment ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  ) : (
                    <div className="h-5 w-5 rounded-md border-2 border-muted-foreground/60" />
                  )}
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-bold text-foreground">
                      4. VFS Global Dhaka Visa Slot Booking
                    </h4>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        student.visaChecklist?.vfsAppointment
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {student.visaChecklist?.vfsAppointment ? "Booked" : "Pending Slot"}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Book the National Type-D Long Stay Study Visa slot at VFS Italy Dhaka once your Universitaly Summary (Riepilogo) is validated by the university.
                  </p>
                </div>
              </div>

              {/* Item 5: Regional DSU Scholarship Application */}
              <div
                onClick={() => handleVisaChecklistToggle("dsuScholarship")}
                className={`rounded-2xl border p-4 sm:p-5 transition cursor-pointer flex items-start gap-3.5 ${
                  student.visaChecklist?.dsuScholarship
                    ? "border-emerald-300 bg-emerald-50/50"
                    : "border-border bg-background hover:border-primary/40"
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {student.visaChecklist?.dsuScholarship ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  ) : (
                    <div className="h-5 w-5 rounded-md border-2 border-muted-foreground/60" />
                  )}
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-bold text-foreground">
                      5. Regional DSU Scholarship Submission (100% Tuition + €7,000–€8,500 Stipend)
                    </h4>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        student.visaChecklist?.dsuScholarship
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {student.visaChecklist?.dsuScholarship ? "Applied" : "Opens July–Aug"}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Submit your regional DSU dossier (ER.GO, DiscoLazio, Edisu Piemonte, ALISEI) with ISEE Parificato documentation for full tuition waiver, free student housing, and cash stipend.
                  </p>
                </div>
              </div>
            </div>

            {/* Visa Preparation Notes */}
            <div className="mt-6 pt-4 border-t border-border/60">
              <label className="block text-xs font-bold text-foreground mb-1">
                Personal Visa & Appointment Notes
              </label>
              <textarea
                rows={3}
                value={visaNotesInput}
                onChange={(e) => setVisaNotesInput(e.target.value)}
                placeholder="e.g. VFS slot booked for 14 July 2026. Bank balance certified on 5 July at Eastern Bank Ltd."
                className="w-full rounded-2xl border border-border bg-background p-3 text-xs text-foreground shadow-2xs"
              />
              <div className="flex justify-end mt-2">
                <button
                  type="button"
                  onClick={handleSaveVisaNotes}
                  className="rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 text-xs font-bold shadow-soft transition cursor-pointer"
                >
                  Save Visa Notes
                </button>
              </div>
            </div>

            {/* Embedded CIMEA Request Card */}
            <div className="mt-8 pt-6 border-t border-border/60">
              <div className="rounded-3xl border border-purple-200 bg-purple-50/40 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-purple-700" />
                    <h3 className="text-sm font-extrabold text-purple-900">
                      CIMEA Statement of Comparability Request Desk
                    </h3>
                  </div>
                  {student.cimeaRequest && (
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        student.cimeaRequest.status === "Issued" || student.cimeaRequest.status === "Statement Issued"
                          ? "bg-emerald-100 text-emerald-800"
                          : student.cimeaRequest.status === "Payment Pending"
                          ? "bg-amber-100 text-amber-900"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {student.cimeaRequest.status}
                    </span>
                  )}
                </div>

                <p className="text-xs text-purple-900 leading-relaxed">
                  CIMEA DiploMe evaluates foreign qualifications for official recognition in Italy. Request fast-track processing directly through your Euro-Bangla counselor desk.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <label className="flex items-center gap-2 text-xs font-bold text-purple-950 cursor-pointer">
                    <input
                      type="radio"
                      name="cimeaType"
                      checked={cimeaType === "normal"}
                      onChange={() => setCimeaType("normal")}
                    />
                    <span>Normal Processing (€300 · 30 Working Days)</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs font-bold text-purple-950 cursor-pointer">
                    <input
                      type="radio"
                      name="cimeaType"
                      checked={cimeaType === "urgent"}
                      onChange={() => setCimeaType("urgent")}
                    />
                    <span>Urgent Fast-Track (€400 · 7 Working Days)</span>
                  </label>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <p className="text-[11px] text-purple-800">
                    Fee is payable in EUR (€) or equivalent BDT directly to admissions accounts.
                  </p>
                  <button
                    type="button"
                    disabled={cimeaSubmitting}
                    onClick={handleRequestCimea}
                    className="rounded-xl bg-purple-700 hover:bg-purple-800 text-white px-4 py-2 text-xs font-bold shadow-2xs transition disabled:opacity-50 cursor-pointer"
                  >
                    {cimeaSubmitting ? "Registering..." : "Submit CIMEA Request"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 6: CREDENTIALS (Portal Vault & University Logins)          */}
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
              <button
                type="button"
                onClick={() => setActiveTab("profile")}
                className="text-xs font-bold text-primary hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Edit className="h-3 w-3" />
                <span>Edit Credentials</span>
              </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-border bg-background p-4">
                <p className="text-xs font-bold text-muted-foreground">Dedicated Gmail Address</p>
                <div className="mt-1 flex items-center justify-between">
                  <p className="font-mono text-xs font-bold text-foreground">
                    {student.applicationEmail || student.email}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleCopy(student.applicationEmail || student.email, "app-email")}
                    className="p-1 hover:text-primary transition cursor-pointer"
                    title="Copy Email"
                  >
                    {copiedKey === "app-email" ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-background p-4">
                <p className="text-xs font-bold text-muted-foreground">Gmail Password</p>
                <div className="mt-1 flex items-center justify-between">
                  <p className="font-mono text-xs font-bold text-foreground">
                    {showGmailPass ? (student.applicationEmailPassword || "••••••••") : "••••••••••••"}
                  </p>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setShowGmailPass(!showGmailPass)}
                      className="p-1 hover:text-primary transition cursor-pointer"
                    >
                      {showGmailPass ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(student.applicationEmailPassword || "", "app-pass")}
                      className="p-1 hover:text-primary transition cursor-pointer"
                      title="Copy Password"
                    >
                      {copiedKey === "app-pass" ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card B: University Portal Logins */}
          <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-soft">
            <div className="border-b border-border/60 pb-3">
              <h2 className="text-xl font-black text-foreground">
                University Application Portal Vault
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Transparent login credentials for each Italian university portal created for your applications. Check your admission progress directly anytime.
              </p>
            </div>

            {(!student.universityCredentials || student.universityCredentials.length === 0) ? (
              <div className="py-8 text-center text-xs text-muted-foreground border border-dashed border-border rounded-2xl mt-4">
                <Lock className="h-8 w-8 mx-auto text-muted-foreground/40 mb-2" />
                <p>No university credentials generated yet. As counselors register your portals, credentials appear here.</p>
              </div>
            ) : (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {student.universityCredentials.map((cred) => {
                  const isPassVisible = visiblePassMap[cred.id] || false;
                  return (
                    <div
                      key={cred.id}
                      className="rounded-2xl border border-border bg-background p-5 shadow-2xs space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2 border-b border-border/40 pb-2.5">
                        <div>
                          <h4 className="font-extrabold text-sm text-foreground">{cred.universityName}</h4>
                          <p className="text-xs text-primary font-semibold">{cred.subjectName}</p>
                        </div>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            cred.status === "Admitted"
                              ? "bg-emerald-100 text-emerald-800"
                              : cred.status === "Submitted"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {cred.status}
                        </span>
                      </div>

                      <div className="space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground font-semibold">Portal URL:</span>
                          <a
                            href={cred.portalLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary font-bold hover:underline flex items-center gap-1"
                          >
                            <span>Open Portal</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground font-semibold">Username:</span>
                          <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-foreground">
                            <span>{cred.userId}</span>
                            <button
                              type="button"
                              onClick={() => handleCopy(cred.userId, `u-${cred.id}`)}
                              className="p-0.5 hover:text-primary transition cursor-pointer"
                            >
                              {copiedKey === `u-${cred.id}` ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground font-semibold">Password:</span>
                          <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-foreground">
                            <span>{isPassVisible ? cred.password : "••••••••••••"}</span>
                            <button
                              type="button"
                              onClick={() => togglePassVisibility(cred.id)}
                              className="p-0.5 hover:text-primary transition cursor-pointer"
                            >
                              {isPassVisible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCopy(cred.password, `p-${cred.id}`)}
                              className="p-0.5 hover:text-primary transition cursor-pointer"
                            >
                              {copiedKey === `p-${cred.id}` ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                            </button>
                          </div>
                        </div>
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
      {/* TAB 7: ABOUT ME & GMAIL (Profile Details + Change Password)    */}
      {/* ============================================================== */}
      {activeTab === "profile" && (
        <div className="space-y-6 animate-in fade-in-50 duration-200">
          <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-soft">
            <div className="border-b border-border/60 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-black text-foreground">About Me & Application Credentials</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Update your personal details, academic metrics, and your dedicated application Gmail address.
                </p>
              </div>

              {/* Feature 5: Change Password Trigger */}
              <button
                type="button"
                onClick={() => {
                  setPasswordError(null);
                  setPasswordSuccess(false);
                  setShowPasswordModal(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 px-3.5 py-2 text-xs font-bold shadow-2xs transition cursor-pointer self-start sm:self-center"
              >
                <Lock className="h-3.5 w-3.5 text-primary" />
                <span>Change Portal Password</span>
              </button>
            </div>

            <form onSubmit={handleSaveAboutMe} className="mt-6 space-y-6">
              {/* Dedicated Application Gmail & Password */}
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
                      className="w-full rounded-2xl border border-border bg-background px-3.5 py-2.5 text-xs text-foreground shadow-2xs"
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
                      className="w-full rounded-2xl border border-border bg-background px-3.5 py-2.5 text-xs text-foreground shadow-2xs"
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

              {/* Academic Metrics & IELTS Language Scores */}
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

                {/* Fixed IELTS Scorecard Grid (Mobile 2 cols, sm: 5 cols, 16px/xs font to avoid zoom) */}
                <div className="mt-4 rounded-2xl bg-muted/40 p-4 border border-border">
                  <p className="text-xs font-bold text-foreground mb-2">IELTS Academic Scorecard (NBLT Breakdown)</p>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
                    <div>
                      <span className="text-[10px] text-muted-foreground font-semibold">Overall</span>
                      <input
                        type="text"
                        value={aboutMeForm.ieltsOverall}
                        onChange={(e) => setAboutMeForm({ ...aboutMeForm, ieltsOverall: e.target.value })}
                        placeholder="6.5"
                        className="w-full rounded-lg border border-border bg-background p-2 text-center font-bold text-[16px] sm:text-xs"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground font-semibold">Listening</span>
                      <input
                        type="text"
                        value={aboutMeForm.ieltsListening}
                        onChange={(e) => setAboutMeForm({ ...aboutMeForm, ieltsListening: e.target.value })}
                        placeholder="6.5"
                        className="w-full rounded-lg border border-border bg-background p-2 text-center text-[16px] sm:text-xs"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground font-semibold">Reading</span>
                      <input
                        type="text"
                        value={aboutMeForm.ieltsReading}
                        onChange={(e) => setAboutMeForm({ ...aboutMeForm, ieltsReading: e.target.value })}
                        placeholder="6.5"
                        className="w-full rounded-lg border border-border bg-background p-2 text-center text-[16px] sm:text-xs"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground font-semibold">Writing</span>
                      <input
                        type="text"
                        value={aboutMeForm.ieltsWriting}
                        onChange={(e) => setAboutMeForm({ ...aboutMeForm, ieltsWriting: e.target.value })}
                        placeholder="6.0"
                        className="w-full rounded-lg border border-border bg-background p-2 text-center text-[16px] sm:text-xs"
                      />
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <span className="text-[10px] text-muted-foreground font-semibold">Speaking</span>
                      <input
                        type="text"
                        value={aboutMeForm.ieltsSpeaking}
                        onChange={(e) => setAboutMeForm({ ...aboutMeForm, ieltsSpeaking: e.target.value })}
                        placeholder="7.0"
                        className="w-full rounded-lg border border-border bg-background p-2 text-center text-[16px] sm:text-xs"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Family & Contact Info */}
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground mb-3">
                  Family & Emergency Contact
                </h3>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">Father's Name</label>
                    <input
                      type="text"
                      value={aboutMeForm.fatherName}
                      onChange={(e) => setAboutMeForm({ ...aboutMeForm, fatherName: e.target.value })}
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">Mother's Name</label>
                    <input
                      type="text"
                      value={aboutMeForm.motherName}
                      onChange={(e) => setAboutMeForm({ ...aboutMeForm, motherName: e.target.value })}
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">Emergency Contact Phone</label>
                    <input
                      type="text"
                      value={aboutMeForm.emergencyContact}
                      onChange={(e) => setAboutMeForm({ ...aboutMeForm, emergencyContact: e.target.value })}
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 mt-4">
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">Present Address (Dhaka)</label>
                    <input
                      type="text"
                      value={aboutMeForm.presentAddress}
                      onChange={(e) => setAboutMeForm({ ...aboutMeForm, presentAddress: e.target.value })}
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">Permanent Address</label>
                    <input
                      type="text"
                      value={aboutMeForm.permanentAddress}
                      onChange={(e) => setAboutMeForm({ ...aboutMeForm, permanentAddress: e.target.value })}
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-border/60">
                <button
                  type="submit"
                  className="rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 text-xs font-bold shadow-soft transition btn-interactive cursor-pointer"
                >
                  Save Profile & Application Details
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 8: BUDGET & LOGS (Living Cost Calculator + Activity Log)   */}
      {/* ============================================================== */}
      {activeTab === "budget" && (
        <div className="space-y-6 animate-in fade-in-50 duration-200">
          {/* Budget Calculator */}
          <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-soft space-y-6">
            <div className="border-b border-border/60 pb-4">
              <h2 className="text-xl font-black text-foreground">
                Self Financial Budget & Italian Living Cost Calculator
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Plan your actual out-of-pocket costs in Italy. Compare your estimated expenses against the regional <strong>DSU Scholarship (€7,000–€8,500/year stipend)</strong>.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Monthly Recurring Costs */}
              <div className="space-y-4">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Coins className="h-4 w-4 text-primary" />
                  <span>Monthly Living Costs in Italy (EUR €)</span>
                </h3>

                <div className="space-y-3 text-xs">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="font-semibold text-foreground">Room Rent / Student Accommodation:</span>
                      <strong className="text-primary font-black">€{monthlyRent}/mo</strong>
                    </div>
                    <input
                      type="range"
                      min={200}
                      max={700}
                      step={25}
                      value={monthlyRent}
                      onChange={(e) => setMonthlyRent(Number(e.target.value))}
                      className="w-full cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="font-semibold text-foreground">Groceries & Food:</span>
                      <strong className="text-primary font-black">€{monthlyFood}/mo</strong>
                    </div>
                    <input
                      type="range"
                      min={100}
                      max={350}
                      step={10}
                      value={monthlyFood}
                      onChange={(e) => setMonthlyFood(Number(e.target.value))}
                      className="w-full cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="font-semibold text-foreground">City Public Transport (Student Pass):</span>
                      <strong className="text-primary font-black">€{monthlyTransport}/mo</strong>
                    </div>
                    <input
                      type="range"
                      min={15}
                      max={60}
                      step={5}
                      value={monthlyTransport}
                      onChange={(e) => setMonthlyTransport(Number(e.target.value))}
                      className="w-full cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="font-semibold text-foreground">Mobile, Internet & Misc:</span>
                      <strong className="text-primary font-black">€{monthlyMisc}/mo</strong>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={120}
                      step={5}
                      value={monthlyMisc}
                      onChange={(e) => setMonthlyMisc(Number(e.target.value))}
                      className="w-full cursor-pointer"
                    />
                  </div>
                </div>

                <div className="rounded-2xl bg-muted/40 p-4 border border-border flex items-center justify-between">
                  <span className="text-xs font-bold text-foreground">Total Estimated Monthly:</span>
                  <span className="text-lg font-black text-primary">
                    €{monthlyRent + monthlyFood + monthlyTransport + monthlyMisc}/month
                  </span>
                </div>
              </div>

              {/* One-Time Upfront Costs */}
              <div className="space-y-4">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Wallet className="h-4 w-4 text-emerald-600" />
                  <span>One-Time Upfront Costs (Visa, Travel & Attestation)</span>
                </h3>

                <div className="space-y-3 text-xs">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="font-semibold text-foreground">National Type-D Visa Fee & VFS:</span>
                      <strong className="text-foreground font-black">€{oneTimeVisa}</strong>
                    </div>
                    <input
                      type="range"
                      min={80}
                      max={200}
                      step={10}
                      value={oneTimeVisa}
                      onChange={(e) => setOneTimeVisa(Number(e.target.value))}
                      className="w-full cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="font-semibold text-foreground">One-Way Flight (Dhaka to Milan/Rome):</span>
                      <strong className="text-foreground font-black">€{oneTimeFlight}</strong>
                    </div>
                    <input
                      type="range"
                      min={350}
                      max={750}
                      step={25}
                      value={oneTimeFlight}
                      onChange={(e) => setOneTimeFlight(Number(e.target.value))}
                      className="w-full cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="font-semibold text-foreground">CIMEA Verification / DOV:</span>
                      <strong className="text-foreground font-black">€{oneTimeCimea}</strong>
                    </div>
                    <input
                      type="range"
                      min={150}
                      max={450}
                      step={25}
                      value={oneTimeCimea}
                      onChange={(e) => setOneTimeCimea(Number(e.target.value))}
                      className="w-full cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="font-semibold text-foreground">MOFA / Board Attestation (BDT ৳):</span>
                      <strong className="text-foreground font-black">৳{oneTimeAttestation.toLocaleString()}</strong>
                    </div>
                    <input
                      type="range"
                      min={5000}
                      max={35000}
                      step={1000}
                      value={oneTimeAttestation}
                      onChange={(e) => setOneTimeAttestation(Number(e.target.value))}
                      className="w-full cursor-pointer"
                    />
                  </div>
                </div>

                <div className="rounded-2xl bg-muted/40 p-4 border border-border flex items-center justify-between">
                  <span className="text-xs font-bold text-foreground">Total One-Time Upfront:</span>
                  <span className="text-lg font-black text-emerald-700">
                    €{oneTimeVisa + oneTimeFlight + oneTimeCimea} + ৳{oneTimeAttestation.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={handleSaveExpenseBudget}
                className="rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2.5 text-xs font-bold shadow-soft transition cursor-pointer"
              >
                Save My Expense Budget to Profile
              </button>
            </div>
          </div>

          {/* Student Activity Log & Timeline */}
          <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-soft">
            <div className="border-b border-border/60 pb-3">
              <h2 className="text-xl font-black text-foreground">Student Activity Log & Audit Timeline</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Chronological record of official submissions, fee confirmations, CIMEA requests, and counselor updates.
              </p>
            </div>

            <div className="mt-6 space-y-4">
              {(!student.activityLogs || student.activityLogs.length === 0) ? (
                <p className="text-xs text-muted-foreground">No activities logged yet.</p>
              ) : (
                <div className="space-y-3">
                  {student.activityLogs.map((log) => (
                    <div
                      key={log.id}
                      className="rounded-2xl border border-border bg-background p-4 flex items-start gap-3 shadow-2xs"
                    >
                      <div className="p-2 rounded-xl bg-primary/10 text-primary mt-0.5">
                        <Clock className="h-4 w-4" />
                      </div>
                      <div className="space-y-0.5 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-xs font-bold text-foreground">{log.title}</h4>
                          <span className="text-[10px] text-muted-foreground font-semibold">{log.timestamp}</span>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">{log.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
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
                className="text-muted-foreground hover:text-foreground text-sm font-bold cursor-pointer"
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
                  className="rounded-full border border-border px-4 py-2 text-xs font-bold text-muted-foreground hover:bg-muted cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2 text-xs font-bold shadow-soft transition btn-interactive cursor-pointer"
                >
                  Confirm & Submit Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Feature 5: Change Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-2xl animate-in zoom-in-95 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-primary" />
                <h3 className="text-base font-bold text-foreground">Change Portal Password</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPasswordModal(false)}
                className="text-muted-foreground hover:text-foreground text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleChangePasswordSubmit} className="mt-4 space-y-4">
              {passwordError && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800 font-semibold flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{passwordError}</span>
                </div>
              )}

              {passwordSuccess && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 font-semibold flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Password updated successfully! Synced to Admin Credentials Vault.</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-foreground mb-1">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showCurPass ? "text" : "password"}
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 pr-9 text-xs text-foreground"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurPass(!showCurPass)}
                    className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground"
                  >
                    {showCurPass ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1">
                  New Password (Minimum 8 Characters)
                </label>
                <div className="relative">
                  <input
                    type={showNewPass ? "text" : "password"}
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new strong password"
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 pr-9 text-xs text-foreground"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPass(!showNewPass)}
                    className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground"
                  >
                    {showNewPass ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    type={showConfPass ? "text" : "password"}
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 pr-9 text-xs text-foreground"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfPass(!showConfPass)}
                    className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground"
                  >
                    {showConfPass ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>

              <div className="rounded-2xl bg-muted/40 p-3 text-[11px] text-muted-foreground border border-border">
                <p>• Password must be at least 8 characters long.</p>
                <p>• Once updated, your new password will be immediately stored in the encrypted database and synchronized with your counselor's Admin Credentials Vault.</p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={passwordLoading}
                  onClick={() => setShowPasswordModal(false)}
                  className="rounded-full border border-border px-4 py-2 text-xs font-bold text-muted-foreground hover:bg-muted cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2 text-xs font-bold shadow-soft transition btn-interactive cursor-pointer disabled:opacity-50"
                >
                  {passwordLoading ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Global Non-Blocking Toast Notification */}
      {portalToast && (
        <div
          className={`fixed bottom-6 right-6 z-[80] rounded-2xl px-5 py-3 text-xs font-bold shadow-2xl animate-in fade-in-50 slide-in-from-bottom-5 flex items-center gap-2 max-w-md ${
            portalToast.type === "success"
              ? "bg-emerald-700 text-white"
              : "bg-rose-700 text-white"
          }`}
        >
          {portalToast.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{portalToast.message}</span>
          <button
            type="button"
            onClick={() => setPortalToast(null)}
            className="ml-auto text-white/80 hover:text-white font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  </div>
);
}
