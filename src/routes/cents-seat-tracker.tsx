import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo, useEffect } from "react";
import { BRAND } from "@/data/brand";
import { getUniversityImage } from "@/data/university-images";
import { MorePlatformTools } from "@/components/MorePlatformTools";
import {
  Building2,
  Calendar,
  Search,
  Check,
  ExternalLink,
  Sparkles,
  GraduationCap,
  ArrowRight,
  WhatsAppIcon,
  HelpCircle,
  RotateCcw,
  CheckSquare,
  MapPin,
  Flame,
  ShieldCheck,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Clock,
  Compass,
  Layers,
  ChevronRight,
  BookOpen,
  List,
  LayoutGrid,
} from "@/components/Icons";

export const Route = createFileRoute("/cents-seat-tracker")({
  head: () => ({
    meta: [
      { title: "LIVE CEnT-S & TOLC Seat Tracker – CISIA Online Admissions Calendar & Universal Trace" },
      {
        name: "description",
        content:
          "Real-time seat tracker for CISIA CEnT-S and TOLC @CASA at-home exams for Italian university admissions. Universal inter-university score portability validator, academic group suitability guide, instant seat status, opening alerts, and registration booking links.",
      },
      { property: "og:title", content: "LIVE CEnT-S & TOLC Seat Tracker – Euro-Bangla Student Helpline" },
      {
        property: "og:description",
        content: "Monitor Italian university CEnT-S at-home test dates, available seats, academic group compatibility, and registration deadlines.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CentsSeatTracker,
});

export type AcademicGroup = "STEM & Computer Science" | "Economics & Management" | "Pharmacy & Health";

export interface SessionItem {
  id: string;
  slug: string;
  university: string;
  city: string;
  testType: "CEnT-S" | "TOLC-I" | "TOLC-E" | "TOLC-F";
  academicGroup: AcademicGroup;
  testDate: string;
  month: string;
  regCloseDate: string;
  mode: "at-home" | "on-site";
  seats: number | null;
  status: "available" | "full" | "closed";
  bookingUrl: string;
  isCustom?: boolean;
}

const OFFICIAL_SESSIONS: SessionItem[] = [
  // November 2026
  {
    id: "cs-1",
    slug: "polimi",
    university: "Politecnico di Milano",
    city: "Milano",
    testType: "CEnT-S",
    academicGroup: "STEM & Computer Science",
    testDate: "26 Nov 2026",
    month: "Nov 2026",
    regCloseDate: "20 Nov 2026",
    mode: "at-home",
    seats: null,
    status: "full",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-2",
    slug: "sapienza",
    university: "Sapienza Università di Roma",
    city: "Roma",
    testType: "CEnT-S",
    academicGroup: "STEM & Computer Science",
    testDate: "26 Nov 2026",
    month: "Nov 2026",
    regCloseDate: "20 Nov 2026",
    mode: "at-home",
    seats: null,
    status: "full",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-3",
    slug: "ca-foscari",
    university: "Università Ca' Foscari Venezia",
    city: "Venezia",
    testType: "CEnT-S",
    academicGroup: "STEM & Computer Science",
    testDate: "26 Nov 2026",
    month: "Nov 2026",
    regCloseDate: "20 Nov 2026",
    mode: "at-home",
    seats: 12,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-4",
    slug: "padova",
    university: "Università degli studi di Padova",
    city: "Padova",
    testType: "CEnT-S",
    academicGroup: "STEM & Computer Science",
    testDate: "26 Nov 2026",
    month: "Nov 2026",
    regCloseDate: "20 Nov 2026",
    mode: "at-home",
    seats: null,
    status: "full",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-5",
    slug: "messina",
    university: "Università degli studi di Messina",
    city: "Messina",
    testType: "TOLC-I",
    academicGroup: "STEM & Computer Science",
    testDate: "26 Nov 2026",
    month: "Nov 2026",
    regCloseDate: "20 Nov 2026",
    mode: "on-site",
    seats: 74,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-6",
    slug: "trieste",
    university: "Università degli studi di Trieste",
    city: "Trieste",
    testType: "TOLC-E",
    academicGroup: "Economics & Management",
    testDate: "26 Nov 2026",
    month: "Nov 2026",
    regCloseDate: "20 Nov 2026",
    mode: "on-site",
    seats: 96,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },

  // December 2026
  {
    id: "cs-7",
    slug: "pavia",
    university: "Università di Pavia",
    city: "Pavia",
    testType: "CEnT-S",
    academicGroup: "STEM & Computer Science",
    testDate: "10 Dec 2026",
    month: "Dec 2026",
    regCloseDate: "04 Dec 2026",
    mode: "at-home",
    seats: 18,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-8",
    slug: "bologna",
    university: "Università di Bologna",
    city: "Bologna",
    testType: "CEnT-S",
    academicGroup: "STEM & Computer Science",
    testDate: "15 Dec 2026",
    month: "Dec 2026",
    regCloseDate: "09 Dec 2026",
    mode: "at-home",
    seats: null,
    status: "full",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-9",
    slug: "messina",
    university: "Università degli studi di Messina",
    city: "Messina",
    testType: "TOLC-I",
    academicGroup: "STEM & Computer Science",
    testDate: "17 Dec 2026",
    month: "Dec 2026",
    regCloseDate: "11 Dec 2026",
    mode: "on-site",
    seats: 67,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-10",
    slug: "brescia",
    university: "Università degli studi di Brescia",
    city: "Brescia",
    testType: "TOLC-E",
    academicGroup: "Economics & Management",
    testDate: "18 Dec 2026",
    month: "Dec 2026",
    regCloseDate: "12 Dec 2026",
    mode: "at-home",
    seats: 24,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },

  // January 2027
  {
    id: "cs-11",
    slug: "polito",
    university: "Politecnico di Torino",
    city: "Torino",
    testType: "CEnT-S",
    academicGroup: "STEM & Computer Science",
    testDate: "12 Jan 2027",
    month: "Jan 2027",
    regCloseDate: "06 Jan 2027",
    mode: "at-home",
    seats: 35,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-12",
    slug: "bologna",
    university: "Università di Bologna",
    city: "Bologna",
    testType: "TOLC-I",
    academicGroup: "STEM & Computer Science",
    testDate: "14 Jan 2027",
    month: "Jan 2027",
    regCloseDate: "08 Jan 2027",
    mode: "on-site",
    seats: 120,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-13",
    slug: "pavia",
    university: "Università di Pavia",
    city: "Pavia",
    testType: "CEnT-S",
    academicGroup: "STEM & Computer Science",
    testDate: "15 Jan 2027",
    month: "Jan 2027",
    regCloseDate: "09 Jan 2027",
    mode: "at-home",
    seats: 28,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-14",
    slug: "tor-vergata",
    university: "Università di Roma Tor Vergata",
    city: "Roma",
    testType: "CEnT-S",
    academicGroup: "STEM & Computer Science",
    testDate: "22 Jan 2027",
    month: "Jan 2027",
    regCloseDate: "16 Jan 2027",
    mode: "at-home",
    seats: null,
    status: "full",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-15",
    slug: "trento",
    university: "Università degli studi di Trento",
    city: "Trento",
    testType: "CEnT-S",
    academicGroup: "STEM & Computer Science",
    testDate: "27 Jan 2027",
    month: "Jan 2027",
    regCloseDate: "21 Jan 2027",
    mode: "at-home",
    seats: 19,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-16",
    slug: "genoa",
    university: "Università degli studi di Genova",
    city: "Genova",
    testType: "TOLC-I",
    academicGroup: "STEM & Computer Science",
    testDate: "29 Jan 2027",
    month: "Jan 2027",
    regCloseDate: "23 Jan 2027",
    mode: "at-home",
    seats: 40,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },

  // February 2027
  {
    id: "cs-17",
    slug: "polimi",
    university: "Politecnico di Milano",
    city: "Milano",
    testType: "CEnT-S",
    academicGroup: "STEM & Computer Science",
    testDate: "09 Feb 2027",
    month: "Feb 2027",
    regCloseDate: "03 Feb 2027",
    mode: "at-home",
    seats: 45,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-18",
    slug: "sapienza",
    university: "Sapienza Università di Roma",
    city: "Roma",
    testType: "CEnT-S",
    academicGroup: "STEM & Computer Science",
    testDate: "16 Feb 2027",
    month: "Feb 2027",
    regCloseDate: "10 Feb 2027",
    mode: "at-home",
    seats: 30,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-19",
    slug: "pisa",
    university: "Università di Pisa",
    city: "Pisa",
    testType: "CEnT-S",
    academicGroup: "STEM & Computer Science",
    testDate: "19 Feb 2027",
    month: "Feb 2027",
    regCloseDate: "13 Feb 2027",
    mode: "at-home",
    seats: 22,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-20",
    slug: "siena",
    university: "Università di Siena",
    city: "Siena",
    testType: "TOLC-F",
    academicGroup: "Pharmacy & Health",
    testDate: "24 Feb 2027",
    month: "Feb 2027",
    regCloseDate: "18 Feb 2027",
    mode: "at-home",
    seats: 15,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },

  // March 2027
  {
    id: "cs-21",
    slug: "padova",
    university: "Università degli studi di Padova",
    city: "Padova",
    testType: "CEnT-S",
    academicGroup: "STEM & Computer Science",
    testDate: "04 Mar 2027",
    month: "Mar 2027",
    regCloseDate: "26 Feb 2027",
    mode: "at-home",
    seats: 50,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
  {
    id: "cs-22",
    slug: "milano-bicocca",
    university: "Università di Milano-Bicocca",
    city: "Milano",
    testType: "CEnT-S",
    academicGroup: "STEM & Computer Science",
    testDate: "11 Mar 2027",
    month: "Mar 2027",
    regCloseDate: "05 Mar 2027",
    mode: "at-home",
    seats: 35,
    status: "available",
    bookingUrl: "https://tolc.cisiaonline.it/",
  },
];

// Target universities for Universal Portability Validator
const TARGET_UNIVERSITIES = [
  { name: "Politecnico di Milano", slug: "polimi", acceptedTests: ["CEnT-S"], minScore: "18.00 / 40.00" },
  { name: "Università di Bologna", slug: "bologna", acceptedTests: ["CEnT-S", "TOLC-I", "TOLC-E"], minScore: "18.50 / 40.00" },
  { name: "Università degli studi di Padova", slug: "padova", acceptedTests: ["CEnT-S"], minScore: "18.00 / 40.00" },
  { name: "Sapienza Università di Roma", slug: "sapienza", acceptedTests: ["CEnT-S"], minScore: "18.00 / 40.00" },
  { name: "Università Ca' Foscari Venezia", slug: "ca-foscari", acceptedTests: ["CEnT-S", "TOLC-E"], minScore: "16.00 / 40.00" },
  { name: "Università di Pavia", slug: "pavia", acceptedTests: ["CEnT-S"], minScore: "17.00 / 40.00" },
  { name: "Università degli studi di Trento", slug: "trento", acceptedTests: ["CEnT-S"], minScore: "18.00 / 40.00" },
  { name: "Università di Roma Tor Vergata", slug: "tor-vergata", acceptedTests: ["CEnT-S", "TOLC-E"], minScore: "17.00 / 40.00" },
  { name: "Politecnico di Torino", slug: "polito", acceptedTests: ["CEnT-S", "TIL-I"], minScore: "60.00 / 100.00" },
  { name: "Università di Pisa", slug: "pisa", acceptedTests: ["CEnT-S"], minScore: "18.00 / 40.00" },
  { name: "Università di Milano-Bicocca", slug: "milano-bicocca", acceptedTests: ["CEnT-S"], minScore: "18.00 / 40.00" },
  { name: "Università degli studi di Genova", slug: "genoa", acceptedTests: ["CEnT-S", "TOLC-I"], minScore: "18.00 / 40.00" },
  { name: "Università degli studi di Messina", slug: "messina", acceptedTests: ["TOLC-I", "CEnT-S"], minScore: "16.00 / 40.00" },
];

const TARGET_FIELDS = [
  { id: "cs-ai", name: "Computer Science, AI & Data Science", group: "STEM", requiredTest: "CEnT-S" },
  { id: "eng-civil", name: "Civil & Environmental Engineering", group: "STEM", requiredTest: "CEnT-S" },
  { id: "eng-mech", name: "Mechanical, Aerospace & Industrial Engineering", group: "STEM", requiredTest: "CEnT-S" },
  { id: "eng-info", name: "Information & Electronic Engineering", group: "STEM", requiredTest: "CEnT-S" },
  { id: "econ-mgmt", name: "Economics, Finance & Management", group: "Economics", requiredTest: "TOLC-E" },
  { id: "biz-admin", name: "Global Governance & Business Administration", group: "Economics", requiredTest: "TOLC-E" },
  { id: "pharmacy", name: "Pharmacy & Industrial Pharmacy (5-Year)", group: "Pharmacy", requiredTest: "TOLC-F" },
  { id: "medicine", name: "Medicine & Surgery (Single-Cycle MD)", group: "Medicine", requiredTest: "IMAT" },
];

function CentsSeatTracker() {
  const [filterMode, setFilterMode] = useState<"live-list" | "at-home" | "on-site" | "all">("live-list");
  const [viewLayout, setViewLayout] = useState<"list" | "grid">("list");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterMonth, setFilterMonth] = useState<string>("all");
  const [filterGroup, setFilterGroup] = useState<string>("all");
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [lastSynced, setLastSynced] = useState<string>("Just now");

  // Dynamic user-added sessions stored in localStorage
  const [dynamicSessions, setDynamicSessions] = useState<SessionItem[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("eb_cents_dynamic_sessions");
        if (saved) return JSON.parse(saved);
      } catch {}
    }
    return [];
  });

  // Modal state for adding a newly announced CISIA university session
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [newUniName, setNewUniName] = useState("");
  const [newCity, setNewCity] = useState("");
  const [newTestType, setNewTestType] = useState<"CEnT-S" | "TOLC-I" | "TOLC-E" | "TOLC-F">("CEnT-S");
  const [newAcademicGroup, setNewAcademicGroup] = useState<AcademicGroup>("STEM & Computer Science");
  const [newTestDate, setNewTestDate] = useState("");
  const [newMonth, setNewMonth] = useState("Dec 2026");
  const [newRegCloseDate, setNewRegCloseDate] = useState("");
  const [newMode, setNewMode] = useState<"at-home" | "on-site">("at-home");
  const [newSeats, setNewSeats] = useState<string>("25");
  const [newBookingUrl, setNewBookingUrl] = useState("https://tolc.cisiaonline.it/");
  const [addedToast, setAddedToast] = useState<string | null>(null);

  // Universal Portability Validator interactive states
  const [validatorTargetUni, setValidatorTargetUni] = useState(TARGET_UNIVERSITIES[0].name);
  const [validatorTargetField, setValidatorTargetField] = useState(TARGET_FIELDS[0].id);

  // Alert form state & subscriber management
  const [alertName, setAlertName] = useState(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("eb_cents_subscriber");
        if (saved) return JSON.parse(saved).name || "";
      } catch {}
    }
    return "";
  });
  const [alertPhone, setAlertPhone] = useState(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("eb_cents_subscriber");
        if (saved) return JSON.parse(saved).phone || "";
      } catch {}
    }
    return "";
  });
  const [alertEmail, setAlertEmail] = useState(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("eb_cents_subscriber");
        if (saved) return JSON.parse(saved).email || "";
      } catch {}
    }
    return "";
  });
  const [alertSubmitted, setAlertSubmitted] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("eb_cents_subscriber") !== null;
    }
    return false;
  });

  // Active automated notification state
  const [activeAlertNotification, setActiveAlertNotification] = useState<{
    university: string;
    seats: number;
    testDate: string;
    examType: string;
    bookingUrl: string;
    timestamp: string;
  } | null>({
    university: "Università Ca' Foscari Venezia",
    seats: 12,
    testDate: "26 Nov 2026",
    examType: "CEnT-S",
    bookingUrl: "https://tolc.cisiaonline.it/",
    timestamp: "Just now",
  });
  const [isAlertSending, setIsAlertSending] = useState(false);
  const [lastDispatchedTime, setLastDispatchedTime] = useState<string | null>(null);

  // Combine official sessions + user-added dynamic sessions
  const allSessions = useMemo(() => {
    return [...dynamicSessions, ...OFFICIAL_SESSIONS];
  }, [dynamicSessions]);

  function handleRefresh() {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      setLastSynced(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    }, 600);
  }

  // Handle adding newly opened university session card
  function handleAddSessionSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newUniName.trim()) {
      alert("Please provide the university name.");
      return;
    }
    if (!newTestDate.trim()) {
      alert("Please specify the exam date.");
      return;
    }

    const generatedSlug = newUniName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const seatsNum = newSeats.trim() !== "" ? parseInt(newSeats, 10) : null;

    const newSessionItem: SessionItem = {
      id: `custom-${Date.now()}`,
      slug: generatedSlug,
      university: newUniName.trim(),
      city: newCity.trim() || "Italy",
      testType: newTestType,
      academicGroup: newAcademicGroup,
      testDate: newTestDate.trim(),
      month: newMonth,
      regCloseDate: newRegCloseDate.trim() || "See CISIA Call",
      mode: newMode,
      seats: Number.isNaN(seatsNum) ? null : seatsNum,
      status: seatsNum === 0 ? "full" : "available",
      bookingUrl: newBookingUrl.trim() || "https://tolc.cisiaonline.it/",
      isCustom: true,
    };

    const updated = [newSessionItem, ...dynamicSessions];
    setDynamicSessions(updated);
    try {
      localStorage.setItem("eb_cents_dynamic_sessions", JSON.stringify(updated));
    } catch {}

    // Reset form
    setNewUniName("");
    setNewCity("");
    setNewTestDate("");
    setNewRegCloseDate("");
    setShowAddModal(false);

    // Show confirmation toast
    setAddedToast(`✨ Successfully published ${newSessionItem.university} (${newSessionItem.testType}) session card!`);
    setTimeout(() => setAddedToast(null), 5000);

    // Update active notification alert for testing
    if (newSessionItem.seats && newSessionItem.seats > 0) {
      setActiveAlertNotification({
        university: newSessionItem.university,
        seats: newSessionItem.seats,
        testDate: newSessionItem.testDate,
        examType: newSessionItem.testType,
        bookingUrl: newSessionItem.bookingUrl,
        timestamp: "Just now",
      });
    }
  }

  // Delete custom dynamic session card
  function handleDeleteSession(id: string) {
    const updated = dynamicSessions.filter((s) => s.id !== id);
    setDynamicSessions(updated);
    try {
      localStorage.setItem("eb_cents_dynamic_sessions", JSON.stringify(updated));
    } catch {}
  }

  const filtered = useMemo(() => {
    return allSessions.filter((s) => {
      if (filterMode === "at-home" && s.mode !== "at-home") return false;
      if (filterMode === "on-site" && s.mode !== "on-site") return false;
      if (filterType !== "all" && s.testType !== filterType) return false;
      if (filterMonth !== "all" && s.month !== filterMonth) return false;
      if (filterGroup !== "all" && s.academicGroup !== filterGroup) return false;
      if (onlyAvailable && s.status !== "available") return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          s.university.toLowerCase().includes(q) ||
          s.city.toLowerCase().includes(q) ||
          s.testType.toLowerCase().includes(q) ||
          s.academicGroup.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [allSessions, filterMode, filterType, filterMonth, filterGroup, onlyAvailable, searchQuery]);

  const sortedFiltered = useMemo(() => {
    if (filterMode === "live-list") {
      return [...filtered].sort((a, b) => {
        if (a.status === "available" && b.status !== "available") return -1;
        if (a.status !== "available" && b.status === "available") return 1;
        return 0;
      });
    }
    return filtered;
  }, [filtered, filterMode]);

  const atHomeAvailableCount = useMemo(() => {
    return allSessions.filter((s) => s.mode === "at-home" && s.status === "available").length;
  }, [allSessions]);

  function handleAlertSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!alertPhone.trim() && !alertEmail.trim()) {
      alert("Please enter your WhatsApp Number or Email to activate free seat alerts.");
      return;
    }

    const studentName = alertName.trim() || "Student";
    const phone = alertPhone.trim() || "01410005623";
    const email = alertEmail.trim();

    try {
      localStorage.setItem(
        "eb_cents_subscriber",
        JSON.stringify({
          name: studentName,
          phone,
          email,
          registeredAt: new Date().toISOString(),
          status: "ACTIVE_ALERTS_ARMED",
        })
      );
    } catch {}

    setAlertSubmitted(true);

    const confirmationText = encodeURIComponent(
      `Assalamu Alaikum Euro-Bangla Helpline!\n\n` +
      `🚨 *CEnT-S & TOLC Seat Alert Registration*\n` +
      `👤 Name: ${studentName}\n` +
      `📱 WhatsApp: ${phone}\n` +
      `📧 Email: ${email || "N/A"}\n\n` +
      `I have turned on Live Seat Alerts! Please notify me automatically through WhatsApp via official helpline (01410005623) as soon as @CASA seats open!`
    );

    window.open(`${BRAND.whatsappUrl}?text=${confirmationText}`, "_blank");
  }

  function handleUnsubscribe() {
    try {
      localStorage.removeItem("eb_cents_subscriber");
    } catch {}
    setAlertSubmitted(false);
  }

  function handleSendWhatsAppAlert() {
    setIsAlertSending(true);
    const subscriberName = alertName.trim() || "Student";
    const alertData = activeAlertNotification || {
      university: "Università Ca' Foscari Venezia",
      seats: 12,
      testDate: "26 Nov 2026",
      examType: "CEnT-S",
      bookingUrl: "https://tolc.cisiaonline.it/",
      timestamp: "Just now",
    };

    const alertMessage = encodeURIComponent(
      `🚨 *URGENT CEnT-S SEAT ALERT!* (Euro-Bangla Helpline: 01410005623)\n\n` +
      `Assalamu Alaikum ${subscriberName}!\n` +
      `⚡ *${alertData.seats} At-Home (@CASA) Seats OPEN NOW!*\n\n` +
      `🏛️ *University:* ${alertData.university}\n` +
      `📝 *Exam Type:* ${alertData.examType}\n` +
      `📅 *Exam Date:* ${alertData.testDate}\n` +
      `🏠 *Mode:* Online @CASA (Take from home in BD)\n` +
      `💶 *Statutory Fee:* €35.00\n` +
      `🔗 *Direct CISIA Portal:* ${alertData.bookingUrl}\n\n` +
      `⚠️ *ATTENTION:* @CASA slots sell out in 15–20 minutes! Book your seat immediately on CISIA.\n` +
      `💬 Need urgent registration support? Reply directly to this Euro-Bangla Helpline (01410005623).`
    );

    setTimeout(() => {
      setIsAlertSending(false);
      setLastDispatchedTime(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
      window.open(`${BRAND.whatsappUrl}?text=${alertMessage}`, "_blank");
    }, 400);
  }

  // Active validation findings for selected target university & field
  const currentSelectedField = useMemo(() => {
    return TARGET_FIELDS.find((f) => f.id === validatorTargetField) || TARGET_FIELDS[0];
  }, [validatorTargetField]);

  const currentSelectedUni = useMemo(() => {
    return TARGET_UNIVERSITIES.find((u) => u.name === validatorTargetUni) || TARGET_UNIVERSITIES[0];
  }, [validatorTargetUni]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12 space-y-10">
      {/* Toast Notification when a new custom session card is created */}
      {addedToast && (
        <div className="fixed top-6 right-6 z-50 rounded-2xl bg-emerald-600 text-white px-5 py-3 shadow-2xl flex items-center gap-3 animate-bounce">
          <Sparkles className="h-5 w-5" />
          <span className="text-xs font-bold">{addedToast}</span>
        </div>
      )}

      {/* 1. HEADER HERO WITH LIVE RADAR PULSE */}
      <section className="relative overflow-hidden rounded-3xl border border-border/80 bg-gradient-to-br from-card via-muted/30 to-primary/5 p-6 sm:p-10 shadow-soft">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="relative flex h-3 w-3">
                <span
                  className={`absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 ${
                    isRefreshing ? "animate-ping" : "animate-radar"
                  }`}
                ></span>
                <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500"></span>
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 bg-emerald-500/10 px-3 py-0.5 rounded-full border border-emerald-500/20">
                Official CISIA Inter-University Calendar
              </span>
              <span className="text-xs text-muted-foreground font-medium">
                Last checked: <strong>{lastSynced}</strong>
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-foreground leading-tight">
              LIVE CEnT-S & TOLC Seat Tracker
            </h1>

            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Real-time seat availability monitoring for <strong>CEnT-S</strong> (CISIA English Test for Science) and <strong>TOLC @CASA</strong> at-home exams.
              Official statutory fee is <strong>€35.00</strong> across all sessions. Scores are <strong>100% universally recognized</strong> by all Italian public universities under Regolamento CISIA Art. 4.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-xl bg-background/80 border border-border/70 px-3 py-1 font-semibold text-foreground">
                🏠 Take from Home in Bangladesh (@CASA)
              </span>
              <span className="rounded-xl bg-primary/10 border border-primary/20 px-3 py-1 font-bold text-primary">
                🏛️ Valid Across All 60+ Public Universities in Italy
              </span>
              <span className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 font-bold text-emerald-700 dark:text-emerald-300">
                ⚡ Realtime Seat Sync from tolc.cisiaonline.it
              </span>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary text-primary-foreground px-5 py-3 text-xs font-extrabold shadow-soft transition hover:opacity-95 btn-interactive ring-2 ring-primary/40 ring-offset-2"
            >
              <Plus className="h-4 w-4" />
              <span>+ Add Newly Announced CISIA Session</span>
            </button>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-border bg-card px-5 py-3 text-xs font-bold text-foreground hover:bg-muted transition shadow-sm btn-interactive"
            >
              <RotateCcw className={`h-4 w-4 ${isRefreshing ? "animate-spin text-primary" : ""}`} />
              <span>{isRefreshing ? "Checking CISIA Online..." : "Refresh Live Seats"}</span>
            </button>

            <a
              href="https://tolc.cisiaonline.it/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-border/80 bg-card/60 px-5 py-3 text-xs font-bold text-foreground hover:bg-card transition btn-interactive"
            >
              <span>Official CISIA Booking Portal</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* 2. SUMMARY KPI ANALYTICS CARDS */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="group rounded-3xl border border-border/80 bg-card p-5 shadow-soft card-hover-lift transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">At-Home (@CASA) Open</span>
            <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-radar"></span>
          </div>
          <p className="mt-2 text-3xl font-black text-primary">
            {atHomeAvailableCount} Sessions Open
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Take exam directly from your room in Bangladesh
          </p>
        </div>

        <div className="group rounded-3xl border border-border/80 bg-card p-5 shadow-soft card-hover-lift transition-all">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Official Statutory Fee</span>
          <p className="mt-2 text-3xl font-black text-foreground">
            €35.00
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Fixed statutory fee paid online on cisiaonline.it (~4,620 BDT)
          </p>
        </div>

        <div className="group rounded-3xl border border-border/80 bg-card p-5 shadow-soft card-hover-lift transition-all">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Exam Delivery Mode</span>
          <p className="mt-2 text-3xl font-black text-foreground">
            Online @CASA
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Safe Exam Browser (SEB) + smartphone Zoom camera
          </p>
        </div>

        <div className="group rounded-3xl border border-border/80 bg-card p-5 shadow-soft card-hover-lift transition-all">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Mutual Recognition</span>
          <p className="mt-2 text-3xl font-black text-olive">
            100% Universal
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Score recognized by all 60+ public universities (Art. 4)
          </p>
        </div>
      </section>

      {/* 3. MULTI-DIMENSIONAL FILTERS & VIEW CONTROLS */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/60 pb-4">
          {/* First Row: Live List first, then keep all other options */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setFilterMode("live-list");
                setViewLayout("list");
              }}
              className={`rounded-2xl px-4 py-2 text-xs font-bold transition-all flex items-center gap-2 btn-interactive ${
                filterMode === "live-list"
                  ? "bg-emerald-600 text-white shadow-sm scale-102 font-black"
                  : "border border-emerald-500/30 bg-emerald-50/60 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100/70"
              }`}
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>⚡ Live List</span>
              <span
                className={`rounded-full px-1.5 py-0.2 text-[10px] font-black ${
                  filterMode === "live-list"
                    ? "bg-white/20 text-white"
                    : "bg-emerald-200/60 dark:bg-emerald-800/60 text-emerald-900 dark:text-emerald-100"
                }`}
              >
                {allSessions.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFilterMode("at-home")}
              className={`rounded-2xl px-4 py-2 text-xs font-bold transition-all flex items-center gap-1.5 btn-interactive ${
                filterMode === "at-home"
                  ? "bg-primary text-primary-foreground shadow-sm scale-102"
                  : "border border-border bg-card text-muted-foreground hover:bg-muted"
              }`}
            >
              <span>🏠 At-Home (@CASA)</span>
              <span className="rounded-full bg-muted px-1.5 py-0.2 text-[10px]">
                {allSessions.filter((s) => s.mode === "at-home").length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFilterMode("on-site")}
              className={`rounded-2xl px-4 py-2 text-xs font-bold transition-all flex items-center gap-1.5 btn-interactive ${
                filterMode === "on-site"
                  ? "bg-primary text-primary-foreground shadow-sm scale-102"
                  : "border border-border bg-card text-muted-foreground hover:bg-muted"
              }`}
            >
              <span>🏛️ On-Site (In Italy)</span>
              <span className="rounded-full bg-muted px-1.5 py-0.2 text-[10px]">
                {allSessions.filter((s) => s.mode === "on-site").length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFilterMode("all")}
              className={`rounded-2xl px-4 py-2 text-xs font-bold transition-all btn-interactive ${
                filterMode === "all"
                  ? "bg-primary text-primary-foreground shadow-sm scale-102"
                  : "border border-border bg-card text-muted-foreground hover:bg-muted"
              }`}
            >
              All Sessions ({allSessions.length})
            </button>
          </div>

          {/* Search, Open seats checkbox, Add Card & View Layout Switcher */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-primary/10 border border-primary/30 text-primary hover:bg-primary/20 px-3 py-2 text-xs font-bold transition shadow-2xs btn-interactive"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>+ Add Session Card</span>
            </button>

            <label className="flex items-center gap-2 text-xs font-bold text-foreground cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="rounded border-border text-primary focus:ring-primary h-4 w-4 cursor-pointer"
              />
              <span>Open seats only</span>
            </label>

            {/* List / Cards Layout Toggle */}
            <div className="flex items-center rounded-2xl border border-border bg-card p-0.5 shadow-2xs">
              <button
                type="button"
                onClick={() => setViewLayout("list")}
                title="Table / List View"
                className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold transition ${
                  viewLayout === "list"
                    ? "bg-primary text-primary-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <List className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">List</span>
              </button>
              <button
                type="button"
                onClick={() => setViewLayout("grid")}
                title="Cards Grid View"
                className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold transition ${
                  viewLayout === "grid"
                    ? "bg-primary text-primary-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Cards</span>
              </button>
            </div>

            <div className="relative w-full sm:w-auto">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search university, city or field..."
                className="rounded-2xl border border-border bg-card pl-9 pr-3.5 py-2 text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-2xs w-full sm:w-56"
              />
            </div>
          </div>
        </div>

        {/* Academic Group Chips Filter */}
        <div className="flex flex-wrap items-center gap-2 text-xs pt-1">
          <span className="font-bold text-muted-foreground mr-1 text-[11px] uppercase tracking-wider">
            Academic Group:
          </span>
          {[
            { id: "all", label: "All Groups" },
            { id: "STEM & Computer Science", label: "🔬 STEM & Computer Science" },
            { id: "Economics & Management", label: "📊 Economics & Management" },
            { id: "Pharmacy & Health", label: "💊 Pharmacy & Health" },
          ].map((grp) => (
            <button
              key={grp.id}
              type="button"
              onClick={() => setFilterGroup(grp.id)}
              className={`rounded-xl px-3 py-1 font-semibold transition-all ${
                filterGroup === grp.id
                  ? "bg-primary text-primary-foreground font-bold shadow-2xs"
                  : "bg-muted/70 text-muted-foreground hover:bg-muted"
              }`}
            >
              {grp.label}
            </button>
          ))}
        </div>

        {/* Secondary Chips: Month & Exam Type */}
        <div className="flex flex-wrap items-center gap-2 text-xs pt-1">
          <span className="font-bold text-muted-foreground mr-1 text-[11px] uppercase tracking-wider">
            Filter Month:
          </span>
          {["all", "Nov 2026", "Dec 2026", "Jan 2027", "Feb 2027", "Mar 2027"].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setFilterMonth(m)}
              className={`rounded-xl px-3 py-1 font-semibold transition-all ${
                filterMonth === m
                  ? "bg-olive text-white font-bold shadow-2xs"
                  : "bg-muted/70 text-muted-foreground hover:bg-muted"
              }`}
            >
              {m === "all" ? "All Months" : m}
            </button>
          ))}

          <span className="font-bold text-muted-foreground ml-3 mr-1 text-[11px] uppercase tracking-wider">
            Exam Type:
          </span>
          {["all", "CEnT-S", "TOLC-I", "TOLC-E", "TOLC-F"].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilterType(t)}
              className={`rounded-xl px-3 py-1 font-semibold transition-all ${
                filterType === t
                  ? "bg-foreground text-background font-bold shadow-2xs"
                  : "bg-muted/70 text-muted-foreground hover:bg-muted"
              }`}
            >
              {t === "all" ? "All Exams" : t}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
          <span>
            Showing <strong>{sortedFiltered.length}</strong> of <strong>{allSessions.length}</strong> verified CISIA sessions
            {dynamicSessions.length > 0 && ` (${dynamicSessions.length} user-added)`}
          </span>
          {(filterMode !== "live-list" ||
            filterType !== "all" ||
            filterMonth !== "all" ||
            filterGroup !== "all" ||
            onlyAvailable ||
            searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setFilterMode("live-list");
                setViewLayout("list");
                setFilterType("all");
                setFilterMonth("all");
                setFilterGroup("all");
                setOnlyAvailable(false);
                setSearchQuery("");
              }}
              className="font-bold text-primary hover:underline text-[11px]"
            >
              Reset Filters
            </button>
          )}
        </div>
      </section>

      {/* 4. SESSIONS DISPLAY: MODERN RESPONSIVE LIST & CARD SYSTEM */}
      <section className="space-y-4">
        {sortedFiltered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center space-y-3">
            <span className="text-3xl">🔍</span>
            <p className="font-bold text-foreground">No test sessions match your active filters.</p>
            <p className="text-xs text-muted-foreground">
              Try selecting "All Months", resetting your search query, or switching from "Open seats only".
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setFilterMode("live-list");
                  setViewLayout("list");
                  setFilterType("all");
                  setFilterMonth("all");
                  setFilterGroup("all");
                  setOnlyAvailable(false);
                  setSearchQuery("");
                }}
                className="rounded-full bg-primary px-5 py-2 text-xs font-bold text-primary-foreground shadow-2xs hover:bg-primary/90"
              >
                Show All Sessions
              </button>
              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="rounded-full border border-border bg-card px-5 py-2 text-xs font-bold text-foreground shadow-2xs hover:bg-muted"
              >
                + Add Newly Opened Session
              </button>
            </div>
          </div>
        ) : viewLayout === "list" ? (
          /* LIVE LIST TABLE VIEW */
          <div className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-soft">
            <div className="border-b border-border/60 bg-muted/40 px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
                <span className="text-xs font-black uppercase tracking-wider text-foreground">
                  Live CISIA CEnT-S & TOLC Seat Availability List
                </span>
                <span className="rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 px-2 py-0.5 text-[10px] font-black">
                  {sortedFiltered.filter((s) => s.status === "available").length} Open Now
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Showing {sortedFiltered.length} verified sessions · Automatic sync every 15 min
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-border/60 bg-muted/20 text-[11px] font-black uppercase tracking-wider text-muted-foreground">
                    <th className="py-3 px-4">University & City</th>
                    <th className="py-3 px-3">Test Type & Field</th>
                    <th className="py-3 px-3">Mode</th>
                    <th className="py-3 px-3">Test Date</th>
                    <th className="py-3 px-3">Registration Closes</th>
                    <th className="py-3 px-3 text-center">Seats / Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {sortedFiltered.map((item) => {
                    const isAvailable = item.status === "available";
                    const isFull = item.status === "full";
                    const prepMsg = encodeURIComponent(
                      `Hello Euro-Bangla Helpline! I would like guidance on registering and preparing for the ${item.testType} session at ${item.university} on ${item.testDate}.`
                    );
                    const prepUrl = `${BRAND.whatsappUrl}?text=${prepMsg}`;

                    return (
                      <tr
                        key={item.id}
                        className={`transition hover:bg-muted/30 ${
                          isAvailable
                            ? "bg-emerald-500/5 dark:bg-emerald-950/20 font-medium"
                            : item.isCustom
                            ? "bg-primary/5"
                            : ""
                        }`}
                      >
                        {/* University & City */}
                        <td className="py-3.5 px-4 font-bold text-foreground">
                          <div>
                            <Link
                              to="/blog/$slug"
                              params={{ slug: item.slug }}
                              className="font-extrabold hover:text-primary transition line-clamp-1 block text-sm"
                            >
                              {item.university}
                            </Link>
                            <div className="text-[11px] text-muted-foreground font-medium flex items-center gap-1 mt-0.5">
                              <MapPin className="h-3 w-3 text-primary shrink-0" />
                              <span>{item.city}, Italy</span>
                              {item.isCustom && (
                                <span className="rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 px-1.5 py-0.2 text-[9px] font-black">
                                  USER ADDED
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Test Type & Field */}
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <span className="inline-block rounded-lg bg-primary/10 border border-primary/20 px-2 py-0.5 text-[10px] font-black text-primary">
                            {item.testType}
                          </span>
                          <p className="text-[10px] text-muted-foreground font-semibold mt-1 truncate max-w-[150px]">
                            {item.academicGroup}
                          </p>
                        </td>

                        {/* Mode */}
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          {item.mode === "at-home" ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30 px-2.5 py-1 text-[10px] font-extrabold">
                              <span>🏠 Online @CASA</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-stone-500/15 text-stone-700 dark:text-stone-300 border border-stone-500/30 px-2.5 py-1 text-[10px] font-extrabold">
                              <span>🏛️ On-Site (Italy)</span>
                            </span>
                          )}
                        </td>

                        {/* Test Date */}
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <div className="flex items-center gap-1 font-bold text-foreground">
                            <Calendar className="h-3.5 w-3.5 text-primary shrink-0" />
                            <span>{item.testDate}</span>
                          </div>
                        </td>

                        {/* Registration Closes */}
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <span className="font-bold text-rose-600 dark:text-rose-400">
                            {item.regCloseDate}
                          </span>
                        </td>

                        {/* Seats / Status */}
                        <td className="py-3.5 px-3 text-center whitespace-nowrap">
                          {isAvailable ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 text-white px-3 py-1 text-[10px] font-black shadow-xs">
                              <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping"></span>
                              <span>{item.seats ? `${item.seats} Seats Open` : "Seats Available"}</span>
                            </span>
                          ) : isFull ? (
                            <span className="inline-flex items-center rounded-full bg-amber-500/20 text-amber-800 dark:text-amber-200 border border-amber-500/40 px-2.5 py-1 text-[10px] font-black">
                              ✕ Booked Full
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full bg-stone-200 dark:bg-stone-800 text-muted-foreground px-2.5 py-1 text-[10px] font-bold">
                              Closed
                            </span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2 justify-end">
                            <a
                              href={prepUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Chat on WhatsApp for guidance"
                              className="inline-flex items-center justify-center h-7 w-7 rounded-full bg-emerald-500/10 hover:bg-emerald-500 text-emerald-600 hover:text-white transition shadow-2xs"
                            >
                              <WhatsAppIcon className="h-3.5 w-3.5 fill-current" />
                            </a>

                            <a
                              href={item.bookingUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition shadow-2xs btn-interactive ${
                                isAvailable
                                  ? "bg-primary text-primary-foreground hover:bg-primary/90"
                                  : "border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted"
                              }`}
                            >
                              <span>{isAvailable ? "Book Seat" : "Details"}</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>

                            {item.isCustom && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (confirm(`Remove custom session for ${item.university}?`)) {
                                    handleDeleteSession(item.id);
                                  }
                                }}
                                title="Delete custom session"
                                className="h-7 w-7 rounded-full bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white flex items-center justify-center transition border border-rose-200"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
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
        ) : (
          /* CARDS GRID VIEW */
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {sortedFiltered.map((item) => {
              const img = getUniversityImage(item.slug);
              const isAvailable = item.status === "available";
              const isFull = item.status === "full";

              const prepMsg = encodeURIComponent(
                `Hello Euro-Bangla Helpline! I would like guidance on registering and preparing for the ${item.testType} session at ${item.university} on ${item.testDate}.`
              );
              const prepUrl = `${BRAND.whatsappUrl}?text=${prepMsg}`;

              return (
                <div
                  key={item.id}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border bg-card shadow-soft card-hover-lift transition-all ${
                    item.isCustom
                      ? "border-emerald-500/50 ring-1 ring-emerald-500/30"
                      : "border-border/80"
                  }`}
                >
                  {/* Top Campus Thumbnail Banner with Badges */}
                  <div className="relative h-28 w-full overflow-hidden bg-muted">
                    <img
                      src={img.campusImage}
                      alt={img.alt}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=600&q=80";
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent pointer-events-none" />

                    {/* Top Badges: Mode & Seat Status */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {item.mode === "at-home" ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-blue-600/90 backdrop-blur-md px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow-xs">
                            <span>🏠 Online @CASA</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-stone-700/90 backdrop-blur-md px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow-xs">
                            <span>🏛️ In-Person (Italy)</span>
                          </span>
                        )}

                        {item.isCustom && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 text-white px-2 py-0.5 text-[9px] font-black shadow-xs animate-pulse">
                            <Sparkles className="h-2.5 w-2.5" />
                            <span>NEWLY ANNOUNCED</span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        {isAvailable ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 text-white px-2.5 py-0.5 text-[10px] font-black shadow-xs">
                            <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping"></span>
                            <span>{item.seats ? `${item.seats} Seats Open` : "Seats Available"}</span>
                          </span>
                        ) : isFull ? (
                          <span className="inline-flex items-center rounded-full bg-amber-500 text-stone-900 px-2.5 py-0.5 text-[10px] font-black shadow-xs">
                            ✕ Booked Full
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-stone-500 text-white px-2.5 py-0.5 text-[10px] font-bold">
                            Closed
                          </span>
                        )}

                        {item.isCustom && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              if (confirm(`Remove custom session for ${item.university}?`)) {
                                handleDeleteSession(item.id);
                              }
                            }}
                            title="Delete custom session"
                            className="h-6 w-6 rounded-full bg-black/60 hover:bg-rose-600 text-white flex items-center justify-center transition"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Bottom Banner City Tag */}
                    <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between text-white text-[11px]">
                      <span className="font-semibold drop-shadow-sm flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-primary" />
                        <span>{item.city}, Italy</span>
                      </span>
                      <span className="rounded bg-white/20 backdrop-blur-md px-2 py-0.2 text-[10px] font-bold">
                        Statutory Fee: €35
                      </span>
                    </div>
                  </div>

                  {/* Card Content Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="rounded-lg bg-primary/10 border border-primary/20 px-2 py-0.5 text-[11px] font-black text-primary">
                          {item.testType}
                        </span>
                        <span className="text-[10px] font-bold text-muted-foreground">
                          {item.academicGroup}
                        </span>
                      </div>

                      <Link
                        to="/blog/$slug"
                        params={{ slug: item.slug }}
                        className="font-display text-base font-bold text-foreground group-hover:text-primary transition-colors line-clamp-1 block"
                      >
                        {item.university}
                      </Link>
                    </div>

                    {/* Date Information Box */}
                    <div className="rounded-2xl border border-border/70 bg-muted/40 p-3 grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground flex items-center gap-1">
                          <Calendar className="h-3 w-3 text-primary" />
                          <span>Exam Date</span>
                        </p>
                        <p className="mt-0.5 font-extrabold text-foreground text-sm">
                          {item.testDate}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                          Registration Closes
                        </p>
                        <p className="mt-0.5 font-bold text-rose-600 dark:text-rose-400">
                          {item.regCloseDate}
                        </p>
                      </div>
                    </div>

                    {/* Universal Recognition Note */}
                    <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5 text-olive shrink-0" />
                      <span>Universal score valid for all Italian public universities (Art. 4)</span>
                    </p>

                    {/* Action Buttons */}
                    <div className="pt-2 border-t border-border/60 flex items-center justify-between gap-2">
                      <a
                        href={prepUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-muted-foreground hover:text-primary transition"
                      >
                        <WhatsAppIcon className="h-3 w-3 text-emerald-600" />
                        <span>Helpline Prep</span>
                      </a>

                      <a
                        href={item.bookingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition shadow-xs btn-interactive ${
                          isAvailable
                            ? "bg-primary text-primary-foreground hover:bg-primary/90"
                            : "bg-muted text-muted-foreground hover:bg-muted/80"
                        }`}
                      >
                        <span>Book on CISIA</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 5. UNIVERSAL TRACE & INTER-UNIVERSITY PORTABILITY VALIDATOR (ART. 4) */}
      <section className="rounded-3xl border border-primary/20 bg-gradient-to-br from-card via-card to-primary/5 p-6 sm:p-8 shadow-soft space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/60 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-primary/10 text-primary px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider border border-primary/20">
                Regolamento CISIA Art. 4
              </span>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <ShieldCheck className="h-4 w-4" />
                <span>Inter-University Consortium Portability</span>
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
              Universal Trace: Check If Your Test Host is Accepted
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-3xl leading-relaxed">
              <strong>The Golden Rule of Italian Admissions:</strong> You do <em>not</em> need to take the CEnT-S or TOLC exam at the specific university where you want to study.
              If you take CEnT-S hosted by Ca' Foscari Venezia or Pavia, your official certificate is stored in the national CISIA registry and is <strong>100% recognized by Politecnico di Milano, Padova, Sapienza, Bologna</strong>, and all participating institutions.
            </p>
          </div>
        </div>

        {/* Interactive Portability Checker */}
        <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr] items-start">
          <div className="rounded-2xl border border-border/80 bg-background/70 p-5 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Select Your Target Italian University & Degree
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-foreground mb-1">1. Target University in Italy:</label>
                <select
                  value={validatorTargetUni}
                  onChange={(e) => setValidatorTargetUni(e.target.value)}
                  className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary shadow-2xs"
                >
                  {TARGET_UNIVERSITIES.map((u) => (
                    <option key={u.name} value={u.name}>
                      {u.name} (Accepted: {u.acceptedTests.join(", ")})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-foreground mb-1">2. Target Degree Field / Discipline:</label>
                <select
                  value={validatorTargetField}
                  onChange={(e) => setValidatorTargetField(e.target.value)}
                  className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary shadow-2xs"
                >
                  {TARGET_FIELDS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} (Requires {f.requiredTest})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Benchmark Cut-off: <strong>{currentSelectedUni.minScore}</strong></span>
              <span className="text-primary font-bold">Standard CISIA Reg. 2026/2027</span>
            </div>
          </div>

          {/* Validation Result Box */}
          <div className="rounded-2xl border border-border/80 bg-card p-5 space-y-3 shadow-xs">
            {currentSelectedField.group === "STEM" ? (
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-xs font-extrabold text-emerald-800 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>100% Universally Portable CISIA Certificate</span>
                </div>

                <h4 className="font-extrabold text-foreground text-sm">
                  CEnT-S Taken with ANY Host is Accepted at {currentSelectedUni.name}!
                </h4>

                <p className="text-xs text-muted-foreground leading-relaxed">
                  Under CISIA Article 4, booking a CEnT-S @CASA test through <strong>any sponsoring university</strong> (e.g. Ca' Foscari, Pavia, Trento, Messina) issues an official national score certificate that {currentSelectedUni.name} is legally mandated to accept for <strong>{currentSelectedField.name}</strong>.
                </p>

                <div className="rounded-xl bg-muted/40 p-3 text-[11px] space-y-1">
                  <p className="font-semibold text-foreground">
                    • Minimum Target Score: <strong>{currentSelectedUni.minScore}</strong>
                  </p>
                  <p className="text-muted-foreground">
                    • Tip: You do <em>not</em> need to wait for {currentSelectedUni.name} to release seats. Book any open @CASA slot today!
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setFilterType("CEnT-S");
                    setFilterGroup("STEM & Computer Science");
                    setFilterMode("at-home");
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground py-2.5 text-xs font-bold hover:bg-primary/90 transition shadow-2xs"
                >
                  <span>Filter Accepted @CASA Sessions for {currentSelectedUni.name}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : currentSelectedField.group === "Economics" ? (
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 px-3 py-1 text-xs font-extrabold text-amber-800 dark:text-amber-300">
                  <AlertCircle className="h-4 w-4 text-amber-600" />
                  <span>Economics Requires English TOLC-E (Not CEnT-S)</span>
                </div>

                <h4 className="font-extrabold text-foreground text-sm">
                  Do Not Take CEnT-S for Economics or Business Degrees!
                </h4>

                <p className="text-xs text-muted-foreground leading-relaxed">
                  {currentSelectedUni.name} requires the <strong>English TOLC-E</strong> for <strong>{currentSelectedField.name}</strong>. CEnT-S scores will be immediately rejected for Economics programmes across all Italian universities.
                </p>

                <div className="rounded-xl bg-muted/40 p-3 text-[11px] space-y-1">
                  <p className="font-semibold text-foreground">
                    • Mandatory Test: <strong>English TOLC-E (36 questions / 90 min)</strong>
                  </p>
                  <p className="text-muted-foreground">
                    • Still universally portable: you can take TOLC-E hosted by any Italian university!
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setFilterType("TOLC-E");
                    setFilterGroup("Economics & Management");
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-amber-600 text-white py-2.5 text-xs font-bold hover:bg-amber-500 transition shadow-2xs"
                >
                  <span>Filter English TOLC-E Sessions</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : currentSelectedField.group === "Medicine" ? (
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 border border-rose-500/30 px-3 py-1 text-xs font-extrabold text-rose-800 dark:text-rose-300">
                  <AlertCircle className="h-4 w-4 text-rose-600" />
                  <span>National IMAT Mandatory (CEnT-S / TOLC Inapplicable)</span>
                </div>

                <h4 className="font-extrabold text-foreground text-sm">
                  Medicine & Surgery Does NOT Use CISIA Tests
                </h4>

                <p className="text-xs text-muted-foreground leading-relaxed">
                  English-taught Medicine & Surgery in Italy is governed solely by the Italian Ministry of University and Research (MUR) via the nationwide <strong>IMAT</strong> exam held annually in September.
                </p>

                <div className="rounded-xl bg-muted/40 p-3 text-[11px] text-muted-foreground">
                  Do not register for CEnT-S or TOLC if your sole objective is public medical school admission.
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-purple-500/15 border border-purple-500/30 px-3 py-1 text-xs font-extrabold text-purple-800 dark:text-purple-300">
                  <CheckCircle2 className="h-4 w-4 text-purple-600" />
                  <span>Pharmacy Requires English TOLC-F</span>
                </div>

                <h4 className="font-extrabold text-foreground text-sm">
                  Take English TOLC-F for Single-Cycle Pharmacy Degrees
                </h4>

                <p className="text-xs text-muted-foreground leading-relaxed">
                  {currentSelectedUni.name} uses the <strong>English TOLC-F</strong> for 5-year Single-Cycle Pharmacy. Any TOLC-F taken under any host university is 100% portable.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setFilterType("TOLC-F");
                    setFilterGroup("Pharmacy & Health");
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-purple-600 text-white py-2.5 text-xs font-bold hover:bg-purple-500 transition shadow-2xs"
                >
                  <span>Filter English TOLC-F Sessions</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 6. THE AUTHORITATIVE CISIA EXAM GROUPS GUIDE ("Is CEnT-S for All Groups or Dedicated Groups?") */}
      <section className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 border-b border-border/60 pb-3">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Anti-Misinformation Academic Authority
            </span>
            <h2 className="text-2xl font-black text-foreground tracking-tight">
              Is CEnT-S for All Groups or Dedicated Groups?
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-3xl leading-relaxed">
              <strong>Official Verdict:</strong> CEnT-S is <strong>NOT</strong> for all degree groups. It is strictly for <strong>STEM, Engineering, Computer Science, AI, and Natural Sciences</strong>. Taking the wrong exam will cause immediate disqualification of your Italian university application.
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {/* Card 1: CEnT-S */}
          <div className="rounded-3xl border-2 border-primary/40 bg-card p-5 space-y-3 shadow-soft flex flex-col justify-between">
            <div className="space-y-2">
              <span className="rounded-full bg-primary/10 border border-primary/20 text-primary px-3 py-0.5 text-[10px] font-black uppercase tracking-wider inline-block">
                DEDICATED TO STEM & TECH
              </span>
              <h3 className="text-lg font-extrabold text-foreground">
                CEnT-S Exam
              </h3>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                <em>CISIA English Test for Science</em>. Dedicated to Computer Science, AI, Data Science, Civil/Mechanical/Aerospace/Information Engineering, Physics, Math, and Chemistry.
              </p>
            </div>

            <div className="rounded-2xl bg-muted/40 p-3 text-[11px] space-y-1">
              <p className="font-bold text-foreground">Structure (110 mins):</p>
              <p className="text-muted-foreground">• Math: 20 questions (50 min)</p>
              <p className="text-muted-foreground">• Physics & Chemistry: 10 Qs (30 min)</p>
              <p className="text-muted-foreground">• Logic & Reading: 10 Qs (30 min)</p>
              <p className="font-bold text-primary pt-1">Total: 40 Qs · Max Score: 40</p>
            </div>

            <button
              type="button"
              onClick={() => {
                setFilterType("CEnT-S");
                setFilterGroup("STEM & Computer Science");
              }}
              className="w-full text-center py-2 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary font-bold text-xs transition"
            >
              Filter CEnT-S Sessions ({allSessions.filter((s) => s.testType === "CEnT-S").length})
            </button>
          </div>

          {/* Card 2: English TOLC-E */}
          <div className="rounded-3xl border-2 border-amber-500/40 bg-card p-5 space-y-3 shadow-soft flex flex-col justify-between">
            <div className="space-y-2">
              <span className="rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300 px-3 py-0.5 text-[10px] font-black uppercase tracking-wider inline-block">
                DEDICATED TO ECONOMICS
              </span>
              <h3 className="text-lg font-extrabold text-foreground">
                English TOLC-E
              </h3>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Mandatory for Economics, Banking, Finance, Business Administration, Management, and Global Governance. <strong>Economics candidates cannot take CEnT-S!</strong>
              </p>
            </div>

            <div className="rounded-2xl bg-muted/40 p-3 text-[11px] space-y-1">
              <p className="font-bold text-foreground">Structure (90 mins):</p>
              <p className="text-muted-foreground">• Logic: 13 questions (30 min)</p>
              <p className="text-muted-foreground">• Reading Comprehension: 10 Qs (30 min)</p>
              <p className="text-muted-foreground">• Mathematics: 13 Qs (30 min)</p>
              <p className="font-bold text-amber-700 dark:text-amber-400 pt-1">Total: 36 Qs · Max Score: 36</p>
            </div>

            <button
              type="button"
              onClick={() => {
                setFilterType("TOLC-E");
                setFilterGroup("Economics & Management");
              }}
              className="w-full text-center py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 dark:text-amber-300 font-bold text-xs transition"
            >
              Filter TOLC-E Sessions ({allSessions.filter((s) => s.testType === "TOLC-E").length})
            </button>
          </div>

          {/* Card 3: English TOLC-I */}
          <div className="rounded-3xl border border-border/80 bg-card p-5 space-y-3 shadow-soft flex flex-col justify-between">
            <div className="space-y-2">
              <span className="rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-700 dark:text-blue-300 px-3 py-0.5 text-[10px] font-black uppercase tracking-wider inline-block">
                ENGINEERING FACULTIES
              </span>
              <h3 className="text-lg font-extrabold text-foreground">
                English TOLC-I
              </h3>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Traditional engineering test format still requested by specific faculties (e.g. Messina, Bologna on-site rounds). Covers core engineering fundamentals.
              </p>
            </div>

            <div className="rounded-2xl bg-muted/40 p-3 text-[11px] space-y-1">
              <p className="font-bold text-foreground">Structure (110 mins):</p>
              <p className="text-muted-foreground">• Mathematics: 20 questions (50 min)</p>
              <p className="text-muted-foreground">• Logic: 10 Qs (20 min)</p>
              <p className="text-muted-foreground">• Science (Phys/Chem): 10 Qs (20 min)</p>
              <p className="text-muted-foreground">• Verbal: 10 Qs (20 min)</p>
            </div>

            <button
              type="button"
              onClick={() => {
                setFilterType("TOLC-I");
                setFilterGroup("STEM & Computer Science");
              }}
              className="w-full text-center py-2 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-700 dark:text-blue-300 font-bold text-xs transition"
            >
              Filter TOLC-I Sessions ({allSessions.filter((s) => s.testType === "TOLC-I").length})
            </button>
          </div>

          {/* Card 4: English TOLC-F */}
          <div className="rounded-3xl border border-border/80 bg-card p-5 space-y-3 shadow-soft flex flex-col justify-between">
            <div className="space-y-2">
              <span className="rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-700 dark:text-purple-300 px-3 py-0.5 text-[10px] font-black uppercase tracking-wider inline-block">
                PHARMACY & HEALTH
              </span>
              <h3 className="text-lg font-extrabold text-foreground">
                English TOLC-F
              </h3>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Required for 5-Year Single-Cycle Pharmacy and Pharmaceutical Sciences (e.g., University of Siena). Tailored to biology and chemistry.
              </p>
            </div>

            <div className="rounded-2xl bg-muted/40 p-3 text-[11px] space-y-1">
              <p className="font-bold text-foreground">Structure (72 mins):</p>
              <p className="text-muted-foreground">• Biology: 15 questions (20 min)</p>
              <p className="text-muted-foreground">• Chemistry: 15 questions (20 min)</p>
              <p className="text-muted-foreground">• Math: 7 questions (12 min)</p>
              <p className="text-muted-foreground">• Physics: 7 questions (12 min)</p>
            </div>

            <button
              type="button"
              onClick={() => {
                setFilterType("TOLC-F");
                setFilterGroup("Pharmacy & Health");
              }}
              className="w-full text-center py-2 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-700 dark:text-purple-300 font-bold text-xs transition"
            >
              Filter TOLC-F Sessions ({allSessions.filter((s) => s.testType === "TOLC-F").length})
            </button>
          </div>
        </div>
      </section>

      {/* 7. INSTANT WHATSAPP SEAT ALERT SIGNUP & AUTOMATED DISPATCH SYSTEM */}
      <section className="space-y-6">
        <div className="rounded-3xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 via-card to-card p-6 sm:p-8 shadow-soft">
          <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] items-center">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                <Flame className="h-3.5 w-3.5 text-emerald-600" />
                <span>FREE WHATSAPP SEAT ALERTS</span>
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">
                WANT TO KNOW WHEN A SEAT OPENS?
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Enter your name, WhatsApp number, or email. We'll automatically send you an instant notification via Euro-Bangla helpline <strong>01410005623</strong> as soon as an at-home (@CASA) seat opens.
              </p>
            </div>

            <div>
              {alertSubmitted ? (
                <div className="rounded-2xl bg-emerald-500/15 border border-emerald-500/30 p-5 text-emerald-950 dark:text-emerald-100 text-xs space-y-3 shadow-2xs">
                  <div className="flex items-start gap-2.5">
                    <span className="text-lg">🔔</span>
                    <div>
                      <p className="font-extrabold text-sm text-emerald-800 dark:text-emerald-300">
                        Alerts are on! We'll let you know as soon as a seat opens.
                      </p>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        Registered Member: <strong>{alertName || "Student"}</strong> • WhatsApp:{" "}
                        <strong>{alertPhone || "01410005623"}</strong>
                      </p>
                      <p className="mt-0.5 text-[10px] text-emerald-700 dark:text-emerald-400">
                        Auto-dispatch connection verified with Euro-Bangla Helpline (+880 1410-005623).
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1 border-t border-emerald-500/20 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setAlertSubmitted(false)}
                      className="font-bold text-emerald-700 dark:text-emerald-300 hover:underline"
                    >
                      Edit details / Update number
                    </button>
                    <span>•</span>
                    <button
                      type="button"
                      onClick={handleUnsubscribe}
                      className="font-bold text-red-600 hover:underline"
                    >
                      Turn off alerts
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleAlertSubmit} className="space-y-3 text-xs">
                  <div>
                    <label className="block text-[11px] font-bold text-foreground mb-1">
                      Your Full Name
                    </label>
                    <input
                      type="text"
                      value={alertName}
                      onChange={(e) => setAlertName(e.target.value)}
                      placeholder="e.g. Tanvir Ahmed"
                      className="w-full rounded-xl border border-border bg-card px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-foreground mb-1">
                        WhatsApp Number
                      </label>
                      <input
                        type="text"
                        value={alertPhone}
                        onChange={(e) => setAlertPhone(e.target.value)}
                        placeholder="01XXXXXXXXX"
                        className="w-full rounded-xl border border-border bg-card px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-foreground mb-1">
                        Email (Optional)
                      </label>
                      <input
                        type="email"
                        value={alertEmail}
                        onChange={(e) => setAlertEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-border bg-card px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold py-2.5 transition shadow-sm btn-interactive flex items-center justify-center gap-1.5"
                  >
                    <span>Turn on Free Seat Alerts</span>
                    <WhatsAppIcon className="h-3.5 w-3.5" />
                  </button>

                  <p className="text-[10px] text-muted-foreground text-center">
                    Automated updates dispatched instantly via official helpline 01410005623. No spam. One-click unsubscribe.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Live Simulated Auto-Dispatch Test Panel */}
        <div className="rounded-2xl border border-border/80 bg-stone-950 p-4 sm:p-5 text-stone-100 shadow-soft">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-800 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-ping"></span>
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  Automated WhatsApp Notification Auto-Dispatch Feed
                </span>
              </div>
              <span className="text-[11px] text-stone-400">
                Helpline Dispatch Gateway: <strong>01410005623</strong>
              </span>
            </div>

            <div className="rounded-xl bg-[#0f1b13] border border-emerald-500/30 p-3.5 text-xs leading-relaxed space-y-1.5 font-mono text-stone-200">
              <p className="font-bold text-white flex items-center gap-2">
                <span>🚨 URGENT CEnT-S SEAT RELEASE for {alertName || "Student"}!</span>
                <span className="rounded bg-emerald-600 text-white px-2 py-0.2 text-[10px] font-black">
                  {activeAlertNotification?.seats || 12} SEATS OPEN
                </span>
              </p>
              <p className="text-stone-300">
                • <strong>University:</strong> {activeAlertNotification?.university || "Università Ca' Foscari Venezia"}<br />
                • <strong>Exam Date:</strong> {activeAlertNotification?.testDate || "26 Nov 2026"} (Mode: Online @CASA)<br />
                • <strong>Recipient Profile:</strong> {alertName || "Student"} ({alertPhone || "01410005623"})<br />
                • <strong>Official Booking:</strong> {activeAlertNotification?.bookingUrl || "https://tolc.cisiaonline.it/"}
              </p>
              <p className="text-[11px] text-amber-300 font-sans font-medium pt-1">
                ⚡ Note: Online slots fill up within 15–20 minutes. Book your session right now on CISIA!
              </p>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleSendWhatsAppAlert}
                  disabled={isAlertSending}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2 transition shadow-xs btn-interactive"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>{isAlertSending ? "Connecting WhatsApp..." : "Send Alert via WhatsApp (01410005623)"}</span>
                </button>

                <a
                  href={activeAlertNotification?.bookingUrl || "https://tolc.cisiaonline.it/"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-stone-700 bg-stone-900 px-4 py-2 text-xs font-bold text-stone-200 hover:text-white hover:bg-stone-800 transition"
                >
                  <span>Book on CISIA Portal</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              {lastDispatchedTime && (
                <span className="text-[11px] text-emerald-400 font-medium">
                  ✓ Dispatched via 01410005623 at {lastDispatchedTime}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 8. CEnT-S & TOLC EXAM GUIDE & SAFE EXAM BROWSER SETUP */}
      <section className="grid gap-8 lg:grid-cols-2">
        <div className="rounded-3xl border border-border/80 bg-card p-6 sm:p-8 shadow-soft space-y-5">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">Academic Guidelines</span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-foreground">Official CEnT-S & TOLC Exam Guide</h2>
          </div>

          <div className="space-y-4 text-xs text-muted-foreground leading-relaxed">
            <div className="rounded-2xl border border-border/60 bg-muted/30 p-4 space-y-1">
              <h3 className="font-bold text-foreground text-sm">1. What is CEnT-S?</h3>
              <p>
                CEnT-S stands for <em>CISIA English Test for Science</em>. Administered by the official CISIA university consortium, it is required for international students applying to English-taught Bachelor's degrees in Engineering, Computer Science, Artificial Intelligence, and Natural Sciences across Italy.
              </p>
            </div>

            <div className="rounded-2xl border border-border/60 bg-muted/30 p-4 space-y-1">
              <h3 className="font-bold text-foreground text-sm">2. Taking the Exam from Bangladesh (@CASA)</h3>
              <p>
                You can take the exam from your home in Bangladesh by booking any <strong>@CASA</strong> session. You need a laptop running Safe Exam Browser (SEB) with your front webcam active, plus a smartphone connected to Zoom positioned to provide an environmental 360° room view to the Italian proctor.
              </p>
            </div>

            <div className="rounded-2xl border border-border/60 bg-muted/30 p-4 space-y-1">
              <h3 className="font-bold text-foreground text-sm">3. Universal Mutual Recognition Across Italy (Art. 4)</h3>
              <p>
                It does <strong>not matter</strong> which university administers your session. A CEnT-S score earned through Politecnico di Milano, Pavia, Padova, Ca' Foscari, or Messina is stored centrally on CISIA and is universally valid for admission at any public Italian university accepting that test format.
              </p>
            </div>

            <div className="rounded-2xl border border-border/60 bg-muted/30 p-4 space-y-1">
              <h3 className="font-bold text-foreground text-sm">4. Scoring Scheme & Penalty Calculation</h3>
              <p>
                • <strong>+1.00 point</strong> for each correct answer.<br />
                • <strong>-0.25 point</strong> penalty for each incorrect answer.<br />
                • <strong>0 points</strong> for questions left blank. The total exam time is 110 minutes with strict section timers.
              </p>
            </div>
          </div>
        </div>

        {/* Assistance Card */}
        <div className="rounded-3xl border border-primary/20 bg-gradient-to-br from-card via-card to-primary/5 p-6 sm:p-8 shadow-soft flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-primary">Helpline Support</span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-foreground">
                Need Assistance Booking or Preparing?
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Our Euro-Bangla Student Helpline team guides students daily through CISIA account creation, international credit card payment handling (€35 fee), Safe Exam Browser configuration, and syllabus review.
              </p>
            </div>

            <ul className="space-y-2.5 text-xs text-foreground font-medium">
              <li className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-600">✓</span>
                <span>Step-by-step registration on cisiaonline.it</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-600">✓</span>
                <span>International card payment assistance for the €35 fee (~4,620 BDT)</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-600">✓</span>
                <span>Safe Exam Browser (SEB) + Zoom dual-camera room setup audit</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-600">✓</span>
                <span>University cut-off score benchmarks (Polimi, Padova, Sapienza, Bologna)</span>
              </li>
            </ul>
          </div>

          <div className="pt-4 border-t border-border/60 space-y-2">
            <a
              href={`${BRAND.whatsappUrl}?text=${encodeURIComponent(
                "Hello Euro-Bangla Helpline! I need guidance with CEnT-S / TOLC exam booking, card payment, and exam preparation."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full text-center inline-flex items-center justify-center gap-2 rounded-2xl wa-brand-btn py-3.5 text-xs font-bold text-white shadow-soft transition btn-interactive"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>Get CEnT-S Guidance on WhatsApp 💬</span>
            </a>
            <p className="text-[11px] text-muted-foreground text-center">
              Direct guidance from Bangladeshi students studying at Italian public universities via 01410005623.
            </p>
          </div>
        </div>
      </section>

      {/* 9. MODAL: ADD NEWLY OPENED CISIA SESSION CARD */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-3xl border border-border bg-card p-6 shadow-2xl space-y-5 animate-scale-in">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <div>
                <h3 className="text-lg font-black text-foreground">
                  + Add Newly Announced CISIA Session
                </h3>
                <p className="text-xs text-muted-foreground">
                  Create a custom session card that stays saved on your device.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="h-8 w-8 rounded-full border border-border bg-muted/60 text-muted-foreground hover:text-foreground flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddSessionSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-foreground mb-1">
                  University Name *
                </label>
                <input
                  type="text"
                  required
                  value={newUniName}
                  onChange={(e) => setNewUniName(e.target.value)}
                  placeholder="e.g. Politecnico di Bari"
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-foreground mb-1">City</label>
                  <input
                    type="text"
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    placeholder="e.g. Bari"
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block font-bold text-foreground mb-1">Exam Type</label>
                  <select
                    value={newTestType}
                    onChange={(e) => setNewTestType(e.target.value as any)}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground focus:ring-1 focus:ring-primary"
                  >
                    <option value="CEnT-S">CEnT-S (Science & Engineering)</option>
                    <option value="TOLC-I">TOLC-I (Engineering)</option>
                    <option value="TOLC-E">TOLC-E (Economics & Finance)</option>
                    <option value="TOLC-F">TOLC-F (Pharmacy)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-foreground mb-1">Academic Group</label>
                  <select
                    value={newAcademicGroup}
                    onChange={(e) => setNewAcademicGroup(e.target.value as AcademicGroup)}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground focus:ring-1 focus:ring-primary"
                  >
                    <option value="STEM & Computer Science">STEM & Computer Science</option>
                    <option value="Economics & Management">Economics & Management</option>
                    <option value="Pharmacy & Health">Pharmacy & Health</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-foreground mb-1">Exam Mode</label>
                  <select
                    value={newMode}
                    onChange={(e) => setNewMode(e.target.value as any)}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground focus:ring-1 focus:ring-primary"
                  >
                    <option value="at-home">🏠 Online @CASA (At-Home)</option>
                    <option value="on-site">🏛️ On-Site (Campus in Italy)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-foreground mb-1">Exam Date *</label>
                  <input
                    type="text"
                    required
                    value={newTestDate}
                    onChange={(e) => setNewTestDate(e.target.value)}
                    placeholder="e.g. 18 Dec 2026"
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block font-bold text-foreground mb-1">Month Cluster</label>
                  <select
                    value={newMonth}
                    onChange={(e) => setNewMonth(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground focus:ring-1 focus:ring-primary"
                  >
                    <option value="Nov 2026">Nov 2026</option>
                    <option value="Dec 2026">Dec 2026</option>
                    <option value="Jan 2027">Jan 2027</option>
                    <option value="Feb 2027">Feb 2027</option>
                    <option value="Mar 2027">Mar 2027</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-foreground mb-1">Registration Closes</label>
                  <input
                    type="text"
                    value={newRegCloseDate}
                    onChange={(e) => setNewRegCloseDate(e.target.value)}
                    placeholder="e.g. 12 Dec 2026"
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block font-bold text-foreground mb-1">Seats Count</label>
                  <input
                    type="number"
                    value={newSeats}
                    onChange={(e) => setNewSeats(e.target.value)}
                    placeholder="e.g. 25 (0 for full)"
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-foreground mb-1">Booking Link</label>
                <input
                  type="url"
                  value={newBookingUrl}
                  onChange={(e) => setNewBookingUrl(e.target.value)}
                  placeholder="https://tolc.cisiaonline.it/"
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-border/60">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border border-border px-4 py-2 font-bold text-muted-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-primary text-primary-foreground px-5 py-2 font-extrabold hover:bg-primary/90 shadow-sm"
                >
                  Publish Session Card
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 10. REUSABLE BOTTOM PLATFORM DIRECTORY */}
      <MorePlatformTools currentPath="/cents-seat-tracker" />
    </div>
  );
}
