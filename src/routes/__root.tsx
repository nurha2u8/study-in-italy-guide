import { createRootRouteWithContext, Outlet, Link, HeadContent, Scripts, useRouterState } from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, useEffect, useRef, type ReactNode } from "react";
import appCss from "../styles.css?url";
import logo from "@/assets/euro-bangla-logo.png";
import { BRAND } from "@/data/brand";
import { HelpMeBot } from "@/components/HelpMeBot";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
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
      { title: "Study in Italy – Admissions, DSU Scholarships & University Guides | Euro-Bangla" },
      { name: "description", content: "Comprehensive guide to 47+ Italian public universities, live admission deadlines, DSU scholarships, CIMEA, visa and student living." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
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
  return (
    <html lang="en">
      <head><HeadContent /></head>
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
    label: "Browse by Degree Class",
    desc: "Official MUR classifications (L-8, LM-18, etc.)",
    icon: BookOpen,
    iconColor: "text-primary",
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

// Bottom mobile app tabbar links
const MOBILE_BOTTOM_TABS = [
  { to: "/universities", label: "Universities", icon: Building2 },
  { to: "/deadlines", label: "Deadlines", icon: Calendar, badgeDot: true },
  { to: "/cost-calculator", label: "Calculator", icon: Coins },
  { to: "/cents-seat-tracker", label: "CEnT-S", icon: Zap, badgeDot: true },
];

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const currentPath = useRouterState({ select: (s) => s.location.pathname });

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setDropdownOpen(false);
  }, [currentPath]);

  // Handle escape key and click outside
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDropdownOpen(false);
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

  return (
    <QueryClientProvider client={queryClient}>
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
              alt="Euro-Bangla Student Helpline"
              className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-background object-contain shadow-xs border border-border/50 group-hover:scale-105 transition-transform"
            />
            <div className="flex flex-col leading-tight">
              <span className="text-sm sm:text-lg font-extrabold tracking-tight">
                Euro-<span className="text-olive">Bangla</span>
              </span>
              <span className="text-[9px] sm:text-[10px] font-bold text-muted-foreground tracking-tight leading-none">
                Student Helpline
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

                    {/* Bottom Banner Strip for Student & Staff Portals */}
                    <div className="border-t border-border/70 bg-muted/40 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <Link
                          to="/student"
                          onClick={() => setDropdownOpen(false)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition-all shadow-2xs group"
                        >
                          <Lock className="h-3.5 w-3.5 text-emerald-600 group-hover:scale-110 transition-transform" />
                          <span>Paid Student Portal</span>
                          <span className="px-1.5 py-0.2 rounded-full bg-emerald-600 text-white text-[8px] font-extrabold">PORTAL</span>
                        </Link>

                        <Link
                          to="/login"
                          onClick={() => setDropdownOpen(false)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-card hover:bg-muted text-foreground border border-border/80 text-xs font-bold transition-all shadow-2xs group"
                        >
                          <ShieldCheck className="h-3.5 w-3.5 text-blue-600 group-hover:scale-110 transition-transform" />
                          <span>Portal Login</span>
                        </Link>

                        <Link
                          to="/admin"
                          onClick={() => setDropdownOpen(false)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-card hover:bg-muted text-foreground border border-border/80 text-xs font-bold transition-all shadow-2xs group"
                        >
                          <User className="h-3.5 w-3.5 text-purple-600 group-hover:scale-110 transition-transform" />
                          <span>Admin</span>
                        </Link>
                      </div>

                      <a
                        href={`${BRAND.whatsappUrl}?text=${encodeURIComponent("Hello! I need free consultation for studying in Italy.")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors group"
                      >
                        <WhatsAppIcon className="h-3.5 w-3.5 text-emerald-600 fill-current group-hover:scale-110 transition-transform" />
                        <span>Need help choosing? WhatsApp Helpline</span>
                        <ChevronRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Desktop Action Buttons with Authentic Brand Logos */}
          <div className="hidden items-center gap-2.5 lg:flex shrink-0">
            <Link
              to="/student"
              className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 hover:bg-primary/20 text-primary px-3.5 py-1.5 text-xs font-bold shadow-2xs transition whitespace-nowrap btn-interactive"
            >
              <Lock className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Student Portal</span>
              <span className="xl:hidden">Portal</span>
            </Link>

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

        {/* Mobile Slide-down Drawer Menu */}
        {mobileMenuOpen && (
          <nav className="grid max-h-[80vh] overflow-y-auto border-t border-border/60 bg-background/98 backdrop-blur-xl px-4 py-5 lg:hidden gap-5 shadow-2xl animate-in slide-in-from-top-2 duration-200">
            {/* Quick Actions at Top of Drawer */}
            <div className="grid grid-cols-2 gap-2">
              <a
                href={`${BRAND.whatsappUrl}?text=${encodeURIComponent("Hello! I need free consultation for studying in Italy.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-2xl wa-brand-btn py-2.5 text-xs font-bold text-white shadow-sm"
              >
                <WhatsAppIcon className="h-4 w-4 fill-current" />
                <span>WhatsApp Helpline</span>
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

            {/* Paid Student Portal & Staff Gateway */}
            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/student"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-2xl bg-emerald-50 border border-emerald-200 py-2.5 text-xs font-bold text-emerald-800 shadow-xs"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>Student Portal</span>
              </Link>
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-2xl border border-border bg-card py-2.5 text-xs font-bold text-foreground shadow-xs"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Portal Login</span>
              </Link>
            </div>

            {/* Core Tools */}
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground mb-2">
                Main Admissions & Tools
              </p>
              <div className="grid gap-1">
                {[
                  { to: "/universities", label: "47 Public Universities", icon: Building2 },
                  { to: "/deadlines", label: "Deadlines & Fees", icon: Calendar, badge: "LIVE" },
                  { to: "/scholarships", label: "Scholarships (DSU)", icon: Coins },
                  { to: "/guides/phd-in-italy", label: "PhD in Italy (100% Funded)", icon: GraduationCap, badge: "NEW" },
                  { to: "/guides/declaration-of-value-dov", label: "DOV vs CIMEA Legalisation", icon: FileText, badge: "HOT" },
                  { to: "/cost-calculator", label: "All Universities Cost Calculator", icon: Coins },
                  { to: "/cents-seat-tracker", label: "CEnT-S Live Seat Tracker", icon: Zap, badge: "LIVE" },
                  { to: "/finder", label: "AI Programme Finder", icon: Search },
                  { to: "/checklist", label: "Application Checklist", icon: CheckSquare },
                  { to: "/erasmus", label: "Erasmus & Exchange", icon: Globe2 },
                  { to: "/map", label: "Interactive Campus Map", icon: MapPin },
                  { to: "/guides", label: "Guides & Visa Tutorials", icon: BookOpen },
                  { to: "/reviews", label: "Student Reviews", icon: Star },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold hover:bg-muted text-foreground transition"
                      activeProps={{ className: "bg-primary/10 text-primary font-bold" }}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 text-primary shrink-0" />
                        <span>{item.label}</span>
                      </div>
                      {"badge" in item && (
                        <span className="rounded-full bg-primary text-primary-foreground px-2 py-0.5 text-[9px] font-extrabold">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          </nav>
        )}
      </header>

      {/* Main Content Area (with bottom padding on mobile so content isn't covered by bottom tab bar and floating helpers) */}
      <main className="min-h-[calc(100vh-280px)] pb-36 sm:pb-32 lg:pb-0">
        <Outlet />
      </main>

      {/* MOBILE BOTTOM APP-STYLE TAB BAR */}
      <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden border-t border-border/80 bg-background/95 backdrop-blur-lg shadow-xl px-3 py-1.5">
        <div className="flex items-center justify-around">
          {MOBILE_BOTTOM_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = currentPath === tab.to || (tab.to !== "/" && currentPath.startsWith(tab.to));
            return (
              <Link
                key={tab.to}
                to={tab.to}
                className={`relative flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all ${
                  isActive ? "text-primary font-extrabold" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <div className="relative text-lg leading-none">
                  <Icon className="h-5 w-5 shrink-0" />
                  {"badgeDot" in tab && (
                    <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                  )}
                </div>
                <span className="text-[10px] tracking-tight mt-1 whitespace-nowrap">
                  {tab.label}
                </span>
              </Link>
            );
          })}

          {/* Bottom Bar Toggle for All Menu */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all ${
              mobileMenuOpen ? "text-primary font-extrabold" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {mobileMenuOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
            <span className="text-[10px] tracking-tight mt-1 whitespace-nowrap">
              {mobileMenuOpen ? "Close" : "Menu"}
            </span>
          </button>
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-20 border-t bg-stone-900 text-stone-300">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4">
            <div>
              <div className="flex items-center gap-2 font-display text-lg font-bold text-white">
                <img src={logo} alt="Euro-Bangla" className="h-8 w-8 rounded bg-white object-contain p-0.5" />
                <span>Euro-Bangla</span>
              </div>
              <p className="mt-2 text-xs text-stone-400 leading-relaxed">
                Dedicated guidance portal for students from Bangladesh, South Asia, and worldwide planning higher education at public universities in Italy.
              </p>
              <div className="mt-4 flex flex-col gap-2">
                <a
                  href={BRAND.whatsappUrl}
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
                  <a href={`mailto:${BRAND.email}`} className="hover:text-white transition underline truncate max-w-[170px]">
                    {BRAND.email}
                  </a>
                </div>
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-white">Admissions & Tools</p>
              <ul className="mt-3 space-y-2 text-xs">
                <li><Link to="/student" className="text-emerald-400 font-bold hover:underline flex items-center gap-1"><Lock className="h-3 w-3 inline" /> Paid Student Portal</Link></li>
                <li><Link to="/login" className="hover:text-white transition">Portal Login Gateway</Link></li>
                <li><Link to="/universities" className="hover:text-white transition">47 Public Universities</Link></li>
                <li><Link to="/deadlines" className="hover:text-white transition">Live Deadlines & Fees</Link></li>
                <li><Link to="/cost-calculator" className="hover:text-white transition">All Universities Cost Calculator</Link></li>
                <li><Link to="/cents-seat-tracker" className="hover:text-white transition">CEnT-S Live Seat Tracker</Link></li>
                <li><Link to="/finder" className="hover:text-white transition">AI Course Finder</Link></li>
                <li><Link to="/checklist" className="hover:text-white transition">Step-by-Step Checklist</Link></li>
                <li><Link to="/admin" className="hover:text-stone-400 text-stone-500 transition">Admin Center</Link></li>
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
          </div>
        </div>
      </footer>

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
