import { createRootRouteWithContext, Outlet, Link, HeadContent, Scripts, useRouterState } from "@tanstack/react-router";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { useState, useEffect, useRef, useMemo, type ReactNode } from "react";
import appCss from "../styles.css?url";
import logo from "@/assets/euro-bangla-logo.png";
import { BRAND } from "@/data/brand";
import { cmsConfigQuery, DEFAULT_CMS_CONFIG, buildWhatsappUrl } from "@/lib/cms-store";
import { HelpMeBot } from "@/components/HelpMeBot";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { VisitorTracker } from "@/components/VisitorTracker";
import { VisitorCounterBadge } from "@/components/VisitorCounterBadge";
import {
  Building2,
  Calendar,
  Coins,
  Wallet,
  Zap,
  Search,
  CheckSquare,
  Globe2,
  MapPin,
  BookOpen,
  GraduationCap,
  Star,
  Menu as MenuIcon,
  X as CloseIcon,
  ChevronDown,
  ChevronRight,
  WhatsAppIcon,
  FacebookIcon,
  Phone,
  Mail,
  ExternalLink,
  FileText,
  Lock,
  ShieldCheck,
  CheckCircle2,
  Compass,
  Grid,
  User,
} from "@/components/Icons";

interface RouterContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Study in Italy – Admissions & Scholarships | Euro-Bangla" },
      { name: "description", content: "Comprehensive guide to 47+ Italian public universities, live admission deadlines, DSU scholarships, CEnT-S tracker, CIMEA and visa." },
      { name: "keywords", content: "study in italy, DSU scholarship, CIMEA, CEnT-S, TOLC exam, Italian public universities, study abroad bangladesh, DOV, universitaly" },
      { name: "author", content: "Euro-Bangla Student Helpline" },
      { name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" },

      // Open Graph Tags for Social Sharing (WhatsApp, Facebook, LinkedIn)
      { property: "og:site_name", content: "Euro-Bangla Student Helpline" },
      { property: "og:title", content: "Study in Italy – Admissions & Scholarships | Euro-Bangla" },
      { property: "og:description", content: "Comprehensive guide to 47+ Italian public universities, live admission deadlines, DSU scholarships, CEnT-S tracker, CIMEA and visa." },
      { property: "og:url", content: "https://it.alii.uk/" },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "https://it.alii.uk/euro-bangla-logo.png" },
      { property: "og:image:secure_url", content: "https://it.alii.uk/euro-bangla-logo.png" },
      { property: "og:image:type", content: "image/png" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "Euro-Bangla Study in Italy Admissions Portal" },
      { property: "og:locale", content: "en_US" },

      // Twitter Cards
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Study in Italy – Admissions & Scholarships" },
      { name: "twitter:description", content: "Comprehensive guide to 47+ Italian public universities, live admission deadlines, DSU scholarships, CEnT-S tracker & visa." },
      { name: "twitter:image", content: "https://it.alii.uk/euro-bangla-logo.png" },

      // Webmaster & Search Engine Verification
      { name: "google-site-verification", content: "47d144e14700aff9" },
      { name: "msvalidate.01", content: "4A0060D7969FDE541A8778566566F9D5" },
    ],
    links: [
      { rel: "canonical", href: "https://it.alii.uk/" },
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Manrope:wght@400;500;600;700;800&display=swap" },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "stylesheet", href: "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://it.alii.uk/#website",
        "url": "https://it.alii.uk/",
        "name": "Euro-Bangla Student Helpline",
        "description": "Comprehensive guide to 47+ Italian public universities, live admission deadlines, DSU scholarships, CEnT-S seat tracker, CIMEA, visa and student living.",
        "inLanguage": "en-US",
        "publisher": {
          "@id": "https://it.alii.uk/#organization",
        },
      },
      {
        "@type": "EducationalOrganization",
        "@id": "https://it.alii.uk/#organization",
        "name": "Euro-Bangla Student Helpline",
        "url": "https://it.alii.uk/",
        "logo": "https://it.alii.uk/euro-bangla-logo.png",
        "sameAs": [
          "https://wa.me/8801410005623",
        ],
        "contactPoint": {
          "@type": "ContactPoint",
          "telephone": "+8801410005623",
          "contactType": "student helpline",
          "availableLanguage": ["English", "Bengali"],
        },
      },
    ],
  };

  return (
    <html lang="en">
      <head>
        <HeadContent />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>{children}<Scripts /></body>
    </html>
  );
}

// PC Desktop Navigation: strictly Deadlines, CEnT-S Tracker, Course Finder
const PRIMARY_NAV = [
  { to: "/deadlines", label: "Deadlines", badge: "Live" },
  { to: "/cents-seat-tracker", label: "CEnT-S Tracker", badge: "LIVE" },
  { to: "/finder", label: "Course Finder", badge: "AI" },
] as const;

// Mega Menu Columns
const MEGA_COL_UNIVERSITIES = [
  {
    to: "/universities",
    label: "47 Public Universities",
    desc: "Campuses, global rankings, course catalog & fees",
    icon: Building2,
    iconColor: "text-amber-500",
    badge: "47+ Unis",
    badgeColor: "bg-amber-50 text-amber-800 border border-amber-200",
  },
  {
    to: "/scholarships",
    label: "DSU Scholarships",
    desc: "100% tuition waiver + €7,500–€8,500/yr living grant",
    icon: Coins,
    iconColor: "text-emerald-500",
    badge: "Full Ride",
    badgeColor: "bg-emerald-50 text-emerald-800 border border-emerald-200",
  },
  {
    to: "/guides/phd-in-italy",
    label: "PhD in Italy (100% Funded)",
    desc: "Statutory €1,200–€1,650/mo salary & PNRR calls",
    icon: GraduationCap,
    iconColor: "text-primary",
    badge: "Funded",
    badgeColor: "bg-primary/10 text-primary border border-primary/20",
  },
  {
    to: "/cost-calculator",
    label: "Cost of Living Calculator",
    desc: "Simulate rent, grocery, transport & total budget",
    icon: Wallet,
    iconColor: "text-blue-500",
    badge: "Animated",
    badgeColor: "bg-blue-50 text-blue-800 border border-blue-200",
  },
];

const MEGA_COL_ADMISSIONS = [
  {
    to: "/guides/declaration-of-value-dov",
    label: "DOV vs CIMEA Legalisation",
    desc: "Consular DoV, attestation & CIMEA comparability",
    icon: FileText,
    iconColor: "text-amber-600",
    badge: "Essential",
    badgeColor: "bg-amber-50 text-amber-800 border border-amber-200",
  },
  {
    to: "/eligibility",
    label: "Academic Eligibility Checker",
    desc: "Check 12-yr schooling GPA & IELTS 6.0 criteria",
    icon: CheckCircle2,
    iconColor: "text-rose-500",
    badge: "Check",
    badgeColor: "bg-rose-50 text-rose-800 border border-rose-200",
  },
  {
    to: "/checklist",
    label: "Application Checklist",
    desc: "Document roadmap from registration to visa",
    icon: CheckSquare,
    iconColor: "text-purple-500",
  },
  {
    to: "/erasmus",
    label: "Erasmus+ & EU Exchange",
    desc: "EMJM full grants, dual degrees & mobility",
    icon: Globe2,
    iconColor: "text-indigo-500",
    badge: "EU",
    badgeColor: "bg-indigo-50 text-indigo-800 border border-indigo-200",
  },
];

const MEGA_COL_EXPLORE = [
  {
    to: "/map",
    label: "Interactive Campus Map",
    desc: "Geographic map of 47 universities across Italy",
    icon: MapPin,
    iconColor: "text-red-500",
  },
  {
    to: "/cities",
    label: "Browse by City",
    desc: "40+ university cities & student rental costs",
    icon: Building2,
    iconColor: "text-teal-600",
  },
  {
    to: "/regions",
    label: "Browse by Region",
    desc: "16 Italian regions & regional DSU agencies",
    icon: Compass,
    iconColor: "text-sky-600",
  },
  {
    to: "/subjects",
    label: "Subjects Scope & Overview",
    desc: "720+ English courses, curriculum, DSU & salaries",
    icon: BookOpen,
    iconColor: "text-primary",
    badge: "720+ Courses",
    badgeColor: "bg-primary/10 text-primary border border-primary/20",
  },
  {
    to: "/reviews",
    label: "Student Reviews",
    desc: "Real experiences & feedback from scholars",
    icon: Star,
    iconColor: "text-yellow-500",
  },
  {
    to: "/guides",
    label: "Admissions & Visa Guides",
    desc: "Universitaly, Codice Fiscale & Permesso guides",
    icon: BookOpen,
    iconColor: "text-amber-500",
  },
];

// Bottom mobile app tabbar links: Strictly Deadlines, CEnT-S, Course Finder, and More
const MOBILE_BOTTOM_TABS = [
  {
    to: "/deadlines",
    label: "Deadlines",
    icon: Calendar,
    badgeText: "Live",
    badgeDotColor: "bg-emerald-500",
  },
  {
    to: "/cents-seat-tracker",
    label: "CEnT-S Tracker",
    icon: Zap,
    badgeText: "LIVE",
    badgeDotColor: "bg-rose-500",
  },
  {
    to: "/finder",
    label: "Course Finder",
    icon: Compass,
    badgeText: "AI",
    badgeDotColor: "bg-blue-500",
  },
] as const;

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const { data: cmsData } = useQuery(cmsConfigQuery, queryClient);
  const cms = cmsData ?? DEFAULT_CMS_CONFIG;
  const liveWhatsappUrl = buildWhatsappUrl(cms.branding.whatsappNumber);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearch, setMobileSearch] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Global Route Navigation & Page Loading Animation
  const routerState = useRouterState();
  const isRouterPending = routerState.status === "pending";
  const [isNavigating, setIsNavigating] = useState(false);
  const currentPath = routerState.location.pathname;

  useEffect(() => {
    setIsNavigating(true);
    const timer = setTimeout(() => setIsNavigating(false), 380);
    return () => clearTimeout(timer);
  }, [currentPath]);

  const isPageLoading = isRouterPending || isNavigating;

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setDropdownOpen(false);
    setMobileSearch("");
  }, [currentPath]);

  // Handle escape key and click outside
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setDropdownOpen(true);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setDropdownOpen(false);
    }, 180);
  };

  // Flattened mobile all items for instant search
  const allMobileNavItems = useMemo(() => {
    return [
      ...MEGA_COL_UNIVERSITIES.map((i) => ({ ...i, group: "Universities & Funding" })),
      ...MEGA_COL_ADMISSIONS.map((i) => ({ ...i, group: "Admissions & Documents" })),
      ...MEGA_COL_EXPLORE.map((i) => ({ ...i, group: "Explore Italy & Life" })),
      {
        to: "/deadlines",
        label: "Live Deadlines & Fees",
        desc: "Application intake rounds & deadlines countdown",
        icon: Calendar,
        iconColor: "text-amber-500",
        badge: "LIVE",
        badgeColor: "bg-amber-50 text-amber-800 border border-amber-200",
        group: "Universities & Funding",
      },
      {
        to: "/cents-seat-tracker",
        label: "CEnT-S Live Seat Tracker",
        desc: "Real-time @CASA & in-person exam seat openings",
        icon: Zap,
        iconColor: "text-emerald-500",
        badge: "LIVE",
        badgeColor: "bg-emerald-50 text-emerald-800 border border-emerald-200",
        group: "Universities & Funding",
      },
      {
        to: "/finder",
        label: "AI Programme Finder",
        desc: "Match English-taught courses matching your GPA",
        icon: Search,
        iconColor: "text-primary",
        badge: "AI",
        badgeColor: "bg-primary/10 text-primary border border-primary/20",
        group: "Universities & Funding",
      },
    ];
  }, []);

  const filteredMobileItems = useMemo(() => {
    if (!mobileSearch.trim()) return null;
    const q = mobileSearch.toLowerCase();
    return allMobileNavItems.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [allMobileNavItems, mobileSearch]);

  const isPortalRoute = currentPath === "/login" || currentPath.startsWith("/admin") || currentPath.startsWith("/student");

  if (isPortalRoute) {
    return (
      <QueryClientProvider client={queryClient}>
        {/* Top Loading Progress Bar */}
        {isPageLoading && (
          <div className="fixed top-0 left-0 right-0 z-[100] h-1 bg-muted/40 overflow-hidden pointer-events-none">
            <div className="h-full w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-blue-500 animate-loading-indeterminate" />
          </div>
        )}
        <div className="min-h-screen bg-[#F8F7F4] text-slate-900 antialiased">
          <main key={currentPath}>
            <Outlet />
          </main>
        </div>
      </QueryClientProvider>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      {/* Top Global Loading Bar Animation */}
      {isPageLoading && (
        <div className="fixed top-0 left-0 right-0 z-[100] h-1 bg-muted/40 overflow-hidden pointer-events-none">
          <div className="h-full w-full bg-gradient-to-r from-primary via-amber-500 via-rose-500 to-emerald-500 animate-loading-indeterminate shadow-[0_0_14px_rgba(202,68,43,0.9)]" />
        </div>
      )}

      {/* WordPress-Style Live Announcement Bar (CMS Controlled) */}
      {cms.announcementBar.enabled && (cms.announcementBar.message || cms.announcementBar.badge) && (
        <div className="bg-stone-900 text-stone-100 border-b border-stone-800 px-3 py-1.5 text-[11px] sm:text-xs">
          <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
            {cms.announcementBar.badge && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {cms.announcementBar.badge}
              </span>
            )}
            <span className="font-medium text-stone-200">{cms.announcementBar.message}</span>
            {cms.announcementBar.linkText && cms.announcementBar.linkUrl && (
              <Link
                to={cms.announcementBar.linkUrl as any}
                className="font-bold text-amber-300 hover:text-amber-200 underline underline-offset-2 inline-flex items-center gap-0.5"
              >
                <span>{cms.announcementBar.linkText}</span>
                <ChevronRight className="h-3 w-3" />
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Top Header Navigation */}
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/90 backdrop-blur-md transition-all">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          {/* Logo Branding */}
          <Link
            to="/"
            className="flex items-center gap-2.5 font-display text-base font-bold leading-tight text-primary whitespace-nowrap shrink-0 group"
          >
            <img
              src={logo}
              alt={cms.branding.agencyName}
              className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-background object-contain shadow-xs border border-border/50 group-hover:scale-105 transition-transform"
            />
            <div className="flex flex-col leading-tight">
              <span className="text-sm sm:text-lg font-extrabold tracking-tight">
                {cms.branding.agencyName === BRAND.name ? (
                  <>
                    Euro-<span className="text-olive">Bangla</span>
                  </>
                ) : (
                  cms.branding.agencyName
                )}
              </span>
              <span className="text-[9px] sm:text-[10px] font-bold text-muted-foreground tracking-tight leading-none max-w-[160px] truncate">
                {cms.branding.agencyName === BRAND.name ? "Student Helpline" : cms.branding.tagline}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden items-center gap-1.5 xl:gap-2 text-xs font-bold lg:flex">
            {PRIMARY_NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-full text-foreground/80 hover:text-primary hover:bg-muted/70 transition-all whitespace-nowrap btn-interactive"
                activeProps={{ className: "text-primary bg-primary/10 font-extrabold shadow-2xs" }}
              >
                <span>{n.label}</span>
                {"badge" in n && (
                  <span className="inline-flex items-center px-1.5 py-0.2 rounded-full text-[9px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1 animate-pulse"></span>
                    {n.badge}
                  </span>
                )}
              </Link>
            ))}

            {/* Desktop Animated Mega Dropdown */}
            <div
              ref={dropdownRef}
              className="relative"
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                className={`group relative flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all shadow-2xs whitespace-nowrap btn-interactive ${
                  dropdownOpen
                    ? "bg-primary text-primary-foreground shadow-md ring-2 ring-primary/20"
                    : "border border-border/80 bg-card text-foreground hover:bg-muted hover:border-primary/40"
                }`}
                aria-expanded={dropdownOpen}
              >
                <Grid className={`h-3.5 w-3.5 transition-transform duration-300 ${dropdownOpen ? "rotate-90 text-primary-foreground" : "text-primary group-hover:scale-110"}`} />
                <span>More Tools</span>
                <ChevronDown className={`h-3 w-3 transition-transform duration-300 ${dropdownOpen ? "rotate-180" : ""}`} />
              </button>

              {dropdownOpen && (
                <div className="absolute left-1/2 -translate-x-[42%] top-full pt-2.5 z-50">
                  <div className="w-[840px] max-w-[94vw] rounded-3xl border border-border/80 bg-card/95 backdrop-blur-2xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.25)] overflow-hidden animate-mega-menu">
                    {/* Animated rainbow gradient line */}
                    <div className="h-1 w-full bg-gradient-to-r from-primary via-amber-500 via-rose-500 to-emerald-500 animate-rainbow"></div>

                    {/* Header strip */}
                    <div className="flex items-center justify-between px-6 py-3 border-b border-border/60 bg-muted/30">
                      <div className="flex items-center gap-2">
                        <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        <span className="text-xs font-extrabold uppercase tracking-wider text-foreground">
                          Study in Italy Admissions Ecosystem
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-muted-foreground">
                        47 Public Universities • Intake 2026/27 Active
                      </span>
                    </div>

                    {/* 3 Columns */}
                    <div className="p-5 grid grid-cols-3 gap-4.5">
                      {/* Column 1: Universities & Funding */}
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5 px-2 pb-1 text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                          <Building2 className="h-3.5 w-3.5 text-primary" />
                          <span>Universities & Funding</span>
                        </div>
                        {MEGA_COL_UNIVERSITIES.map((item) => {
                          const Icon = item.icon;
                          return (
                            <Link
                              key={item.to}
                              to={item.to}
                              onClick={() => setDropdownOpen(false)}
                              className="group relative flex items-start gap-2.5 rounded-2xl p-2 transition-all duration-200 hover:bg-muted/80 border border-transparent hover:border-border/60 hover:-translate-y-0.5"
                            >
                              <span className="p-2 rounded-xl bg-muted/60 group-hover:bg-card group-hover:scale-110 group-hover:shadow-xs transition-all duration-200 shrink-0">
                                <Icon className={`h-4 w-4 ${item.iconColor}`} />
                              </span>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-1">
                                  <p className="font-bold text-xs text-foreground leading-tight group-hover:text-primary transition-colors truncate">
                                    {item.label}
                                  </p>
                                  {"badge" in item && (
                                    <span className={`px-1.5 py-0.2 rounded-full text-[8px] font-extrabold shrink-0 ${item.badgeColor}`}>
                                      {item.badge}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[10px] text-muted-foreground leading-snug line-clamp-1 mt-0.5">
                                  {item.desc}
                                </p>
                              </div>
                              <ChevronRight className="h-3 w-3 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-0.5 opacity-0 group-hover:opacity-100 transition-all duration-200 shrink-0 self-center" />
                            </Link>
                          );
                        })}
                      </div>

                      {/* Column 2: Admissions & Roadmap */}
                      <div className="space-y-1.5 border-l border-border/60 pl-4">
                        <div className="flex items-center gap-1.5 px-2 pb-1 text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                          <FileText className="h-3.5 w-3.5 text-amber-500" />
                          <span>Admissions & Verification</span>
                        </div>
                        {MEGA_COL_ADMISSIONS.map((item) => {
                          const Icon = item.icon;
                          return (
                            <Link
                              key={item.to}
                              to={item.to}
                              onClick={() => setDropdownOpen(false)}
                              className="group relative flex items-start gap-2.5 rounded-2xl p-2 transition-all duration-200 hover:bg-muted/80 border border-transparent hover:border-border/60 hover:-translate-y-0.5"
                            >
                              <span className="p-2 rounded-xl bg-muted/60 group-hover:bg-card group-hover:scale-110 group-hover:shadow-xs transition-all duration-200 shrink-0">
                                <Icon className={`h-4 w-4 ${item.iconColor}`} />
                              </span>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-1">
                                  <p className="font-bold text-xs text-foreground leading-tight group-hover:text-primary transition-colors truncate">
                                    {item.label}
                                  </p>
                                  {"badge" in item && (
                                    <span className={`px-1.5 py-0.2 rounded-full text-[8px] font-extrabold shrink-0 ${item.badgeColor}`}>
                                      {item.badge}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[10px] text-muted-foreground leading-snug line-clamp-1 mt-0.5">
                                  {item.desc}
                                </p>
                              </div>
                              <ChevronRight className="h-3 w-3 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-0.5 opacity-0 group-hover:opacity-100 transition-all duration-200 shrink-0 self-center" />
                            </Link>
                          );
                        })}
                      </div>

                      {/* Column 3: Explore Italy & Life */}
                      <div className="space-y-1 border-l border-border/60 pl-4">
                        <div className="flex items-center gap-1.5 px-2 pb-1 text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                          <Compass className="h-3.5 w-3.5 text-sky-500" />
                          <span>Explore Italy & Community</span>
                        </div>
                        {MEGA_COL_EXPLORE.map((item) => {
                          const Icon = item.icon;
                          return (
                            <Link
                              key={item.to}
                              to={item.to}
                              onClick={() => setDropdownOpen(false)}
                              className="group relative flex items-center gap-2.5 rounded-xl p-1.5 transition-all duration-200 hover:bg-muted/80 border border-transparent hover:border-border/60 hover:-translate-y-0.5"
                            >
                              <span className="p-1.5 rounded-lg bg-muted/60 group-hover:bg-card group-hover:scale-110 transition-all duration-200 shrink-0">
                                <Icon className={`h-3.5 w-3.5 ${item.iconColor}`} />
                              </span>
                              <div className="flex-1 min-w-0">
                                <p className="font-bold text-xs text-foreground leading-tight group-hover:text-primary transition-colors truncate">
                                  {item.label}
                                </p>
                                <p className="text-[10px] text-muted-foreground leading-none truncate mt-0.5">
                                  {item.desc}
                                </p>
                              </div>
                              <ChevronRight className="h-3 w-3 text-muted-foreground/40 group-hover:text-primary opacity-0 group-hover:opacity-100 transition-all shrink-0" />
                            </Link>
                          );
                        })}
                      </div>
                    </div>

                    {/* Bottom Clean Assistance Strip */}
                    <div className="border-t border-border/70 bg-muted/40 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
                      <a
                        href={`${BRAND.whatsappUrl}?text=${encodeURIComponent("Hello! I need free consultation for studying in Italy.")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors group"
                      >
                        <WhatsAppIcon className="h-3.5 w-3.5 text-emerald-600 fill-current group-hover:scale-110 transition-transform" />
                        <span>Have questions about admissions? WhatsApp Admissions Helpline</span>
                        <ChevronRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                      </a>

                      <Link
                        to="/login"
                        onClick={() => setDropdownOpen(false)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-primary transition-colors"
                      >
                        <Lock className="h-3 w-3 text-muted-foreground" />
                        <span>Portal Login Gateway</span>
                        <ChevronRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Desktop Action Buttons (Only Consultation, WhatsApp & Discreet Login) */}
          <div className="hidden items-center gap-2.5 lg:flex shrink-0">
            <a
              href={`${BRAND.whatsappUrl}?text=${encodeURIComponent("Hello! I would like free student consultation for studying in Italy.")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full wa-brand-btn px-4 py-1.5 text-xs font-bold shadow-xs whitespace-nowrap btn-interactive"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0 fill-current" />
              <span className="hidden xl:inline">WhatsApp Helpline</span>
              <span className="xl:hidden">WhatsApp</span>
            </a>

            <Link
              to="/consultation"
              className="inline-flex items-center gap-1.5 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-1.5 text-xs font-bold shadow-soft transition whitespace-nowrap btn-interactive"
            >
              <GraduationCap className="h-3.5 w-3.5 shrink-0" />
              <span>Free Consultation</span>
            </Link>

            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-card hover:bg-muted text-foreground/80 hover:text-foreground px-3 py-1.5 text-xs font-bold shadow-2xs transition whitespace-nowrap btn-interactive"
              title="Secure Client & Counselor Portal Login"
            >
              <Lock className="h-3.5 w-3.5 text-primary" />
              <span>Portal Login</span>
            </Link>
          </div>

          {/* Mobile Header Quick Actions & Hamburger */}
          <div className="flex items-center gap-2 lg:hidden">
            <a
              href={`${BRAND.whatsappUrl}?text=${encodeURIComponent("Hello! I need assistance with studying in Italy.")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full wa-brand-btn p-2 text-white shadow-xs btn-interactive flex items-center justify-center"
              aria-label="Contact WhatsApp Helpline"
            >
              <WhatsAppIcon className="h-4 w-4 fill-current" />
            </a>

            <button
              type="button"
              className="flex items-center justify-center rounded-xl border border-border/80 bg-card p-2 text-foreground hover:bg-muted transition shadow-xs btn-interactive"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Full Menu"
            >
              {mobileMenuOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* ============================================================== */}
        {/* REBUILT MOBILE VIEWER "MORE" MENU DRAWER                       */}
        {/* ============================================================== */}
        {mobileMenuOpen && (
          <nav className="fixed inset-x-0 top-16 z-50 max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-border/70 bg-card/98 backdrop-blur-2xl px-4 py-5 lg:hidden shadow-2xl animate-drawer-down">
            {/* Quick Action Banner at Top */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              <a
                href={`${BRAND.whatsappUrl}?text=${encodeURIComponent("Hello! I need free consultation for studying in Italy.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-2xl wa-brand-btn py-2.5 text-xs font-bold text-white shadow-sm"
              >
                <WhatsAppIcon className="h-4 w-4 fill-current" />
                <span>WhatsApp Desk</span>
              </a>

              <Link
                to="/consultation"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-2xl bg-primary py-2.5 text-xs font-bold text-primary-foreground shadow-sm"
              >
                <GraduationCap className="h-4 w-4 shrink-0" />
                <span>Consultation</span>
              </Link>
            </div>

            {/* Real-time Interactive Mobile Search Bar */}
            <div className="relative mb-4">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                value={mobileSearch}
                onChange={(e) => setMobileSearch(e.target.value)}
                placeholder="Search universities, scholarships, guides..."
                className="w-full rounded-2xl border border-border/80 bg-background/80 pl-10 pr-8 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary shadow-2xs"
              />
              {mobileSearch && (
                <button
                  type="button"
                  onClick={() => setMobileSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Filtered Search Results View */}
            {filteredMobileItems ? (
              <div className="space-y-2 mb-6">
                <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider px-1">
                  Search Results ({filteredMobileItems.length})
                </p>
                {filteredMobileItems.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                    No matching guides or tools found for "{mobileSearch}".
                  </div>
                ) : (
                  filteredMobileItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-start gap-3 rounded-2xl p-3 bg-muted/40 hover:bg-muted border border-border/60 transition"
                      >
                        <span className="p-2 rounded-xl bg-card shrink-0">
                          <Icon className={`h-4 w-4 ${item.iconColor || "text-primary"}`} />
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <p className="font-bold text-xs text-foreground truncate">{item.label}</p>
                            {"badge" in item && (
                              <span className="px-1.5 py-0.2 rounded-full text-[8px] font-extrabold bg-primary/10 text-primary">
                                {item.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">{item.desc}</p>
                        </div>
                      </Link>
                    );
                  })
                )}
              </div>
            ) : (
              /* Full Categorized Sectioned Grid */
              <div className="space-y-5 pb-6">
                {/* 1. Universities & Funding Section */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 px-1 text-[11px] font-black uppercase tracking-wider text-muted-foreground">
                    <Building2 className="h-3.5 w-3.5 text-primary" />
                    <span>Universities, Deadlines & CEnT-S</span>
                  </div>
                  <div className="grid gap-2">
                    {[
                      { to: "/universities", label: "47 Public Universities", desc: "Campuses, rankings & course catalogs", icon: Building2, badge: "47 Unis" },
                      { to: "/deadlines", label: "Deadlines & Application Calls", desc: "Intake 2026/27 countdowns & admission fees", icon: Calendar, badge: "LIVE" },
                      { to: "/cents-seat-tracker", label: "CEnT-S Live Seat Tracker", desc: "Real-time @CASA exam booking slots", icon: Zap, badge: "LIVE" },
                      { to: "/finder", label: "AI Course Finder", desc: "Match degrees based on your background", icon: Search, badge: "AI" },
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-start gap-3 rounded-2xl p-3 bg-muted/40 hover:bg-muted border border-border/60 transition"
                        >
                          <span className="p-2 rounded-xl bg-card shrink-0 shadow-2xs">
                            <Icon className="h-4 w-4 text-primary" />
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <p className="font-bold text-xs text-foreground truncate">{item.label}</p>
                              {item.badge && (
                                <span className="px-1.5 py-0.2 rounded-full text-[8px] font-black bg-emerald-50 text-emerald-800 border border-emerald-200">
                                  {item.badge}
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-muted-foreground truncate mt-0.5">{item.desc}</p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Scholarships & Living Costs */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 px-1 text-[11px] font-black uppercase tracking-wider text-muted-foreground">
                    <Coins className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Scholarships & Living Costs</span>
                  </div>
                  <div className="grid gap-2">
                    {[
                      { to: "/scholarships", label: "DSU Scholarships (100% Free)", desc: "100% tuition waiver + €7,500–€8,500/yr living grant", icon: Coins, badge: "Full Ride" },
                      { to: "/cost-calculator", label: "Living Cost & Budget Calculator", desc: "Simulate rent, food, travel and visa expenses", icon: Wallet, badge: "Interactive" },
                      { to: "/guides/phd-in-italy", label: "PhD in Italy (100% Funded)", desc: "Statutory €1,200–€1,650/mo salary & PNRR calls", icon: GraduationCap, badge: "Funded" },
                      { to: "/erasmus", label: "Erasmus+ & European Mobility", desc: "Dual degrees, internships & EU grants", icon: Globe2, badge: "EU" },
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-start gap-3 rounded-2xl p-3 bg-muted/40 hover:bg-muted border border-border/60 transition"
                        >
                          <span className="p-2 rounded-xl bg-card shrink-0 shadow-2xs">
                            <Icon className="h-4 w-4 text-emerald-600" />
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <p className="font-bold text-xs text-foreground truncate">{item.label}</p>
                              {item.badge && (
                                <span className="px-1.5 py-0.2 rounded-full text-[8px] font-black bg-emerald-50 text-emerald-800 border border-emerald-200">
                                  {item.badge}
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-muted-foreground truncate mt-0.5">{item.desc}</p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Admissions Roadmap & Verification */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 px-1 text-[11px] font-black uppercase tracking-wider text-muted-foreground">
                    <FileText className="h-3.5 w-3.5 text-amber-600" />
                    <span>Admissions & Verification</span>
                  </div>
                  <div className="grid gap-2">
                    {[
                      { to: "/checklist", label: "Application Checklist", desc: "Complete 14-item document guide", icon: CheckSquare, badge: "Roadmap" },
                      { to: "/guides/declaration-of-value-dov", label: "DOV vs CIMEA Legalisation", desc: "Consular DoV, attestation & comparability", icon: FileText, badge: "Essential" },
                      { to: "/eligibility", label: "Eligibility Checker", desc: "12-year schooling GPA & IELTS 6.0 criteria", icon: CheckCircle2, badge: "Check" },
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-start gap-3 rounded-2xl p-3 bg-muted/40 hover:bg-muted border border-border/60 transition"
                        >
                          <span className="p-2 rounded-xl bg-card shrink-0 shadow-2xs">
                            <Icon className="h-4 w-4 text-amber-600" />
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <p className="font-bold text-xs text-foreground truncate">{item.label}</p>
                              {item.badge && (
                                <span className="px-1.5 py-0.2 rounded-full text-[8px] font-black bg-amber-50 text-amber-800 border border-amber-200">
                                  {item.badge}
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-muted-foreground truncate mt-0.5">{item.desc}</p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                {/* 4. Explore Italy & Community Guides */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 px-1 text-[11px] font-black uppercase tracking-wider text-muted-foreground">
                    <Compass className="h-3.5 w-3.5 text-sky-600" />
                    <span>Explore Italy & Community</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { to: "/map", label: "Campus Map", icon: MapPin },
                      { to: "/cities", label: "Browse Cities", icon: Building2 },
                      { to: "/regions", label: "16 Regions", icon: Compass },
                      { to: "/subjects", label: "Subjects & Scope", icon: BookOpen },
                      { to: "/reviews", label: "Student Reviews", icon: Star },
                      { to: "/guides", label: "Visa Guides", icon: BookOpen },
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-2 rounded-xl p-2.5 bg-muted/30 hover:bg-muted border border-border/60 text-xs font-bold text-foreground transition"
                        >
                          <Icon className="h-3.5 w-3.5 text-sky-600 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                {/* Discreet Client Portal Gateway at Bottom */}
                <div className="pt-2 border-t border-border/60">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between rounded-2xl border border-border/80 bg-muted/40 p-3 text-xs font-bold text-foreground hover:bg-muted transition"
                  >
                    <div className="flex items-center gap-2">
                      <Lock className="h-4 w-4 text-primary" />
                      <span>Portal Login Gateway</span>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </Link>
                </div>
              </div>
            )}
          </nav>
        )}
      </header>

      {/* Main Content Area (with bottom padding on mobile so content isn't covered by bottom tab bar and floating helpers) */}
      <main key={currentPath} className="min-h-[calc(100vh-280px)] pb-36 sm:pb-32 lg:pb-0 animate-page-enter">
        <Outlet />
      </main>

      {/* MOBILE BOTTOM APP-STYLE TAB BAR (Strictly Deadlines, CEnT-S Tracker, Course Finder, and More) */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 lg:hidden border-t border-border/80 bg-card/90 backdrop-blur-xl shadow-[0_-8px_30px_rgba(0,0,0,0.12)] px-2 py-1.5 transition-all duration-300"
      >
        <div className="grid grid-cols-4 items-center gap-1">
          {MOBILE_BOTTOM_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = currentPath === tab.to || currentPath.startsWith(tab.to + "/");
            return (
              <Link
                key={tab.to}
                to={tab.to}
                className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl transition-all duration-300 btn-interactive ${
                  isActive
                    ? "bg-primary/15 text-primary font-black shadow-2xs scale-102"
                    : "text-muted-foreground hover:text-foreground font-semibold hover:bg-muted/40"
                }`}
              >
                <div className="relative text-lg leading-none">
                  <Icon className={`h-5 w-5 shrink-0 transition-transform duration-300 ${isActive ? "scale-110 text-primary" : ""}`} />
                  {/* Micro Live/AI Badge */}
                  <span
                    className={`absolute -top-1 -right-2 px-1 py-0.2 rounded-full text-[8px] font-black uppercase leading-none tracking-tighter ${
                      isActive ? "bg-primary text-primary-foreground" : "bg-muted text-foreground border border-border"
                    }`}
                  >
                    {tab.badgeText}
                  </span>
                </div>
                <span className={`text-[10px] tracking-tight mt-1 truncate max-w-full ${isActive ? "font-black" : "font-semibold"}`}>
                  {tab.label}
                </span>
                {isActive && (
                  <span className="absolute -bottom-0.5 w-6 h-0.5 rounded-full bg-primary animate-pulse" />
                )}
              </Link>
            );
          })}

          {/* Bottom Bar Toggle for More / All Menu */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl transition-all duration-300 btn-interactive ${
              mobileMenuOpen
                ? "bg-primary text-primary-foreground font-black shadow-2xs scale-102"
                : "text-muted-foreground hover:text-foreground font-semibold hover:bg-muted/40"
            }`}
          >
            <div className="relative text-lg leading-none">
              {mobileMenuOpen ? (
                <CloseIcon className="h-5 w-5 shrink-0 animate-spin-once" />
              ) : (
                <MenuIcon className="h-5 w-5 shrink-0" />
              )}
            </div>
            <span className={`text-[10px] tracking-tight mt-1 truncate max-w-full ${mobileMenuOpen ? "font-black" : "font-semibold"}`}>
              {mobileMenuOpen ? "Close" : "More"}
            </span>
          </button>
        </div>
      </nav>

      {/* Footer */}
      <footer className="mt-20 border-t bg-stone-900 text-stone-300">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4">
            <div>
              <div className="flex items-center gap-2 font-display text-lg font-bold text-white">
                <img src={logo} alt={cms.branding.agencyName} className="h-8 w-8 rounded bg-white object-contain p-0.5" />
                <span>{cms.branding.agencyName}</span>
              </div>
              <p className="mt-2 text-xs text-stone-400 leading-relaxed">
                {cms.branding.tagline}. Dedicated guidance portal for students planning higher education at public universities in Italy ({cms.branding.officeAddress}).
              </p>
              <div className="mt-4 flex flex-col gap-2">
                <a
                  href={liveWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full wa-brand-btn px-4 py-2 text-xs font-bold text-white transition btn-interactive shadow-xs"
                >
                  <WhatsAppIcon className="h-4 w-4 fill-current shrink-0" />
                  <span>WhatsApp Helpline</span>
                </a>
                <a
                  href={BRAND.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full fb-brand-btn px-4 py-2 text-xs font-bold text-white transition btn-interactive shadow-xs"
                >
                  <FacebookIcon className="h-4 w-4 fill-current shrink-0" />
                  <span>Facebook Community Hub</span>
                </a>
                <div className="flex items-center gap-2 pt-1 text-[11px] text-stone-400">
                  <a href={`tel:${BRAND.phoneIt.replace(/\s/g, "")}`} className="hover:text-white transition underline">
                    {BRAND.phoneIt}
                  </a>
                  <span>·</span>
                  <a href={`mailto:${cms.branding.supportEmail}`} className="hover:text-white transition underline truncate max-w-[170px]">
                    {cms.branding.supportEmail}
                  </a>
                </div>
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-white">Admissions & Tools</p>
              <ul className="mt-3 space-y-2 text-xs">
                <li><Link to="/universities" className="hover:text-white transition">47 Public Universities</Link></li>
                <li><Link to="/deadlines" className="hover:text-white transition">Live Deadlines & Fees</Link></li>
                <li><Link to="/cost-calculator" className="hover:text-white transition">All Universities Cost Calculator</Link></li>
                <li><Link to="/cents-seat-tracker" className="hover:text-white transition">CEnT-S Live Seat Tracker</Link></li>
                <li><Link to="/finder" className="hover:text-white transition">AI Course Finder</Link></li>
                <li><Link to="/checklist" className="hover:text-white transition">Step-by-Step Checklist</Link></li>
                <li><Link to="/visitors" className="hover:text-white transition">Live Visitor Report</Link></li>
                <li><Link to="/login" className="hover:text-white text-stone-400 transition flex items-center gap-1.5"><Lock className="h-3 w-3 text-primary inline" /> Portal Login Gateway</Link></li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-white">Scholarships & Life</p>
              <ul className="mt-3 space-y-2 text-xs">
                <li><Link to="/scholarships" className="hover:text-white transition">DSU Regional Scholarships</Link></li>
                <li><Link to="/erasmus" className="hover:text-white transition">Erasmus Mundus & Exchange</Link></li>
                <li><Link to="/cities" className="hover:text-white transition">City Living Costs</Link></li>
                <li><Link to="/regions" className="hover:text-white transition">Italian Regions</Link></li>
                <li><Link to="/map" className="hover:text-white transition">Campus Map</Link></li>
                <li><Link to="/reviews" className="hover:text-white transition">Student Community Reviews</Link></li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-white">Official Consular Links</p>
              <ul className="mt-3 space-y-2 text-xs">
                <li><a href="https://www.universitaly.it/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition flex items-center gap-1">Universitaly Portal <ExternalLink className="h-3 w-3 inline" /></a></li>
                <li><a href="https://www.cimea.it/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition flex items-center gap-1">CIMEA Verification <ExternalLink className="h-3 w-3 inline" /></a></li>
                <li><a href="https://tolc.cisiaonline.it/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition flex items-center gap-1">CISIA TOLC & CEnT-S <ExternalLink className="h-3 w-3 inline" /></a></li>
                <li><a href="https://studyinitaly.esteri.it/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition flex items-center gap-1">Study in Italy (MAECI) <ExternalLink className="h-3 w-3 inline" /></a></li>
                <li><a href="https://vistoperitalia.esteri.it/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition flex items-center gap-1">Visto per l'Italia <ExternalLink className="h-3 w-3 inline" /></a></li>
              </ul>
            </div>
          </div>

          <div className="mt-12 border-t border-stone-800 pt-6 text-center text-xs text-stone-500 flex flex-wrap items-center justify-between gap-3">
            <p>© {new Date().getFullYear()} Euro-Bangla Student Helpline. Independent informational resource.</p>
            <p>Always verify official intake calls and consular requirements on universitaly.it and university portals.</p>
            <VisitorCounterBadge enabled={cms.showPublicVisitorCounter} />
          </div>
        </div>
      </footer>

      <VisitorTracker />

      {/* Movable Floating Quick WhatsApp Counselor Button */}
      <FloatingWhatsApp />

      {/* Floating Messenger AI Assistant: Help Me Bot (Movable / Draggable) */}
      <HelpMeBot />
    </QueryClientProvider>
  );
}

function NotFoundComponent() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="font-display text-4xl font-bold text-primary">Page Not Found</h1>
      <p className="mt-3 text-muted-foreground text-sm">
        The page you are looking for does not exist or has been relocated.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link to="/" className="rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground hover:opacity-90 transition">
          Return to Home
        </Link>
        <Link to="/universities" className="rounded-full border bg-card px-5 py-2.5 text-xs font-bold text-foreground hover:bg-muted transition">
          Browse Universities
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error }: { error: unknown }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="font-display text-3xl font-bold text-destructive">Something went wrong</h1>
      <p className="mt-3 text-xs text-muted-foreground">
        {error instanceof Error ? error.message : "An unexpected error occurred while loading this page."}
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <button
          onClick={() => window.location.reload()}
          className="rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground hover:opacity-90 transition"
        >
          Reload Page
        </button>
        <Link to="/" className="rounded-full border bg-card px-5 py-2.5 text-xs font-bold text-foreground hover:bg-muted transition">
          Back to Safety
        </Link>
      </div>
    </div>
  );
}
