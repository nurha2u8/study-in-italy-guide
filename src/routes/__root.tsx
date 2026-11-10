import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Outlet, Link, createRootRouteWithContext, useRouter, HeadContent, Scripts, type ErrorComponentProps } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import logo from "@/assets/euro-bangla-logo.png";
import { BRAND } from "@/data/brand";

function NotFoundComponent() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 text-center">
      <div>
        <h1 className="font-display text-6xl font-bold text-primary">404</h1>
        <p className="mt-2 text-muted-foreground">This page doesn't exist.</p>
        <Link to="/" className="mt-6 inline-block rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground">
          Back to Homepage
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  useEffect(() => {
    console.error("Root Route Error caught:", error);
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16 text-center">
      <div className="max-w-md">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-2xl shadow-inner">
          🏛️
        </span>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-foreground">
          Temporary Loading Issue
        </h1>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          The view couldn't finish loading or your network connection was interrupted. All university deadlines and scholarship data remain safe and cached.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground shadow-soft hover:opacity-90 transition"
          >
            Try reloading
          </button>
          <Link
            to="/"
            className="rounded-full border bg-card px-5 py-2.5 text-sm font-semibold hover:bg-muted transition"
          >
            Return to Homepage
          </Link>
        </div>
        <div className="mt-4">
          <a
            href={BRAND.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-olive/30 bg-olive/10 px-4 py-2 text-xs font-semibold text-olive hover:bg-olive/20"
          >
            Chat with Helpline on WhatsApp ↗
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Study in Italy Guide – Euro-Bangla Student Helpline" },
      { name: "description", content: "Comprehensive guide to 45+ Italian public universities, live admission deadlines, DSU scholarships, CIMEA, visa and student living." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,700&family=Manrope:wght@400;500;600;700&display=swap" },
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

const PRIMARY_NAV = [
  { to: "/universities", label: "Universities" },
  { to: "/deadlines", label: "Deadlines & Fees" },
  { to: "/scholarships", label: "Scholarships (DSU)" },
  { to: "/finder", label: "Course Finder" },
  { to: "/guides", label: "Guides" },
  { to: "/map", label: "Campus Map" },
] as const;

const SECONDARY_NAV = [
  { to: "/cents-seat-tracker", label: "CEnT-S Seat Tracker", icon: "⚡", desc: "Live CISIA online exam slots" },
  { to: "/cost-calculator", label: "Cost Calculator", icon: "💰", desc: "Living expenses & DSU savings" },
  { to: "/eligibility", label: "Eligibility Checker", icon: "📊", desc: "Evaluate CGPA & requirements" },
  { to: "/checklist", label: "Application Checklist", icon: "📋", desc: "Step-by-step document tracker" },
  { to: "/reviews", label: "Student Reviews", icon: "⭐", desc: "Community ratings and advice" },
  { to: "/cities", label: "Browse by City", icon: "🏛️", desc: "30+ university cities & living costs" },
  { to: "/regions", label: "Browse by Region", icon: "🗺️", desc: "16 Italian regions & DSU rules" },
  { to: "/subjects", label: "Browse by Subject", icon: "🎓", desc: "Engineering, Business, Medicine & more" },
  { to: "/erasmus", label: "Erasmus & Exchange", icon: "🇪🇺", desc: "European exchange programmes" },
] as const;

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const [open, setOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <QueryClientProvider client={queryClient}>
      <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold leading-tight text-primary">
            <img src={logo} alt="Euro-Bangla Student Helpline" className="h-10 w-10 rounded-md bg-background object-contain shadow-sm" />
            <span>Euro-<span className="text-olive">Bangla</span><span className="block text-xs font-semibold text-muted-foreground">Student Helpline</span></span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-5 text-sm font-medium lg:flex">
            {PRIMARY_NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="text-muted-foreground transition hover:text-primary"
                activeProps={{ className: "text-primary font-bold" }}
              >
                {n.label}
              </Link>
            ))}

            {/* Desktop More Tools Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setDropdownOpen(true)}
              onMouseLeave={() => setDropdownOpen(false)}
            >
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                className="flex items-center gap-1 text-muted-foreground transition hover:text-primary py-1"
                aria-expanded={dropdownOpen}
              >
                <span>More</span>
                <span className={`text-[10px] transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`}>▾</span>
              </button>

              {dropdownOpen && (
                <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 z-50">
                  <div className="w-72 rounded-2xl border bg-card/95 backdrop-blur-md p-2 shadow-xl animate-in fade-in-0 zoom-in-95">
                    <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Student Tools & Evaluation
                    </div>
                    {SECONDARY_NAV.slice(0, 5).map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium hover:bg-muted transition text-foreground"
                      >
                        <span className="text-base">{item.icon}</span>
                        <div>
                          <p className="font-semibold">{item.label}</p>
                          <p className="text-[10px] text-muted-foreground">{item.desc}</p>
                        </div>
                      </Link>
                    ))}

                    <div className="my-1.5 border-t border-border/60"></div>

                    <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Explore Italy
                    </div>
                    {SECONDARY_NAV.slice(5).map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium hover:bg-muted transition text-foreground"
                      >
                        <span className="text-base">{item.icon}</span>
                        <div>
                          <p className="font-semibold">{item.label}</p>
                          <p className="text-[10px] text-muted-foreground">{item.desc}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Action CTAs */}
          <div className="hidden items-center gap-3 sm:flex">
            <Link
              to="/consultation"
              className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-soft transition hover:opacity-90"
            >
              Free Consultation
            </Link>
          </div>

          <button
            className="rounded-lg border px-3 py-1.5 text-sm lg:hidden hover:bg-muted"
            onClick={() => setOpen(!open)}
            aria-label="Toggle Navigation Menu"
          >
            {open ? "✕" : "☰"}
          </button>
        </div>

        {/* Mobile Slide-down Navigation */}
        {open && (
          <nav className="grid max-h-[80vh] overflow-y-auto border-t bg-background px-4 py-4 lg:hidden gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Main Navigation</p>
              <div className="grid gap-1">
                {PRIMARY_NAV.map((n) => (
                  <Link
                    key={n.to}
                    to={n.to}
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-3 py-2 text-sm font-semibold hover:bg-muted text-foreground"
                    activeProps={{ className: "bg-muted text-primary font-bold" }}
                  >
                    {n.label}
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Student Evaluation & Tools</p>
              <div className="grid gap-1">
                {SECONDARY_NAV.slice(0, 5).map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium hover:bg-muted text-foreground"
                  >
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Explore Italy</p>
              <div className="grid gap-1">
                {SECONDARY_NAV.slice(5).map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium hover:bg-muted text-foreground"
                  >
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t flex flex-col gap-2">
              <Link
                to="/consultation"
                onClick={() => setOpen(false)}
                className="w-full text-center rounded-full bg-primary py-2.5 text-sm font-bold text-primary-foreground shadow"
              >
                Book Free Consultation
              </Link>
              <a
                href={BRAND.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full text-center rounded-full border border-olive/30 bg-olive/10 py-2 text-xs font-semibold text-olive"
              >
                WhatsApp Helpline: {BRAND.whatsapp}
              </a>
            </div>
          </nav>
        )}
      </header>

      <main><Outlet /></main>

      {/* Footer */}
      <footer className="mt-20 bg-ink text-cream">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 text-sm md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 font-display text-lg font-bold">
              <img src={logo} alt="" className="h-8 w-8 rounded bg-background object-contain" />
              <span>{BRAND.name}</span>
            </div>
            <p className="mt-2 text-xs opacity-80 leading-relaxed">{BRAND.tagline}</p>
            <div className="mt-4 space-y-1.5 text-xs opacity-85">
              <p>📞 Phone (Italy): {BRAND.phoneIt}</p>
              <p>
                💬 WhatsApp:{" "}
                <a href={BRAND.whatsappUrl} target="_blank" rel="noopener noreferrer" className="underline font-semibold hover:text-gold">
                  {BRAND.whatsapp}
                </a>
              </p>
              <p className="break-all">
                ✉️ Email:{" "}
                <a href={`mailto:${BRAND.email}`} className="underline hover:text-gold">
                  {BRAND.email}
                </a>
              </p>
              <p>
                🌐 Facebook:{" "}
                <a href={BRAND.facebook} target="_blank" rel="noopener noreferrer" className="underline hover:text-gold">
                  Euro-Bangla Student Helpline ↗
                </a>
              </p>
            </div>
            <p className="mt-4 text-[11px] opacity-60 leading-relaxed">
              Independent student guidance helpline. Always confirm exact dates and criteria on official university portals and Universitaly.
            </p>
          </div>

          <div>
            <p className="font-bold text-xs uppercase tracking-wider text-gold mb-3">Quick Navigation</p>
            <div className="grid gap-2 opacity-85 text-xs">
              {PRIMARY_NAV.map((n) => (
                <Link key={n.to} to={n.to} className="hover:text-gold transition">
                  {n.label}
                </Link>
              ))}
              <Link to="/consultation" className="hover:text-gold transition font-semibold text-gold">
                Free Profile Evaluation & Consultation →
              </Link>
            </div>
          </div>

          <div>
            <p className="font-bold text-xs uppercase tracking-wider text-gold mb-3">Student Tools & Portals</p>
            <div className="grid gap-2 opacity-85 text-xs">
              <Link to="/cents-seat-tracker" className="hover:text-gold transition font-semibold text-gold">⚡ LIVE CEnT-S Seat Tracker</Link>
              <Link to="/cost-calculator" className="hover:text-gold transition font-semibold text-gold">💰 Study in Italy Cost Calculator</Link>
              <Link to="/eligibility" className="hover:text-gold transition">Eligibility Assessment</Link>
              <Link to="/checklist" className="hover:text-gold transition">Document Checklist</Link>
              <Link to="/cities" className="hover:text-gold transition">City Guide & Rent Costs</Link>
              <Link to="/reviews" className="hover:text-gold transition">Student Feedback & Reviews</Link>
              <div className="my-1 border-t border-cream/20"></div>
              <a href="https://www.universitaly.it/" target="_blank" rel="noopener noreferrer" className="hover:text-gold transition">
                Universitaly (Official Ministry Portal) ↗
              </a>
              <a href="https://www.cimea.it/EN/" target="_blank" rel="noopener noreferrer" className="hover:text-gold transition">
                CIMEA (Statement of Comparability) ↗
              </a>
              <a href="https://vistoperitalia.esteri.it/" target="_blank" rel="noopener noreferrer" className="hover:text-gold transition">
                Visa for Italy (Ministry of Foreign Affairs) ↗
              </a>
            </div>
          </div>
        </div>
        <div className="border-t border-cream/10 py-4 text-center text-xs opacity-60">
          © {new Date().getFullYear()} Euro-Bangla Student Helpline. All rights reserved.
        </div>
      </footer>
    </QueryClientProvider>
  );
}
