import { createRootRouteWithContext, Outlet, Link, HeadContent, Scripts } from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import appCss from "../styles.css?url";
import logo from "@/assets/euro-bangla-logo.png";
import { BRAND } from "@/data/brand";

interface RouterContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Study in Italy – Admissions, DSU Scholarships & University Guides | Euro-Bangla" },
      { name: "description", content: "Comprehensive guide to 47+ Italian public universities, live admission deadlines, DSU scholarships, CIMEA, visa and student living." },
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
  { to: "/deadlines", label: "Deadlines & Fees", badge: "Live" },
  { to: "/scholarships", label: "Scholarships (DSU)" },
  { to: "/finder", label: "Course Finder" },
  { to: "/cost-calculator", label: "Cost Calculator", badge: "All 47 Unis" },
  { to: "/map", label: "Campus Map" },
] as const;

const SECONDARY_NAV = [
  { to: "/cents-seat-tracker", label: "CEnT-S Seat Tracker", icon: "⚡", desc: "Live CISIA online exam slots", badge: "LIVE" },
  { to: "/cost-calculator", label: "Cost Calculator", icon: "💰", desc: "Living expenses & DSU savings across 47 unis" },
  { to: "/erasmus", label: "Erasmus & Exchange", icon: "🇪🇺", desc: "EMJM full grants & European exchange", badge: "EU" },
  { to: "/checklist", label: "Application Checklist", icon: "📋", desc: "Step-by-step document roadmap" },
  { to: "/eligibility", label: "Eligibility Checker", icon: "📊", desc: "Evaluate CGPA & requirements" },
  { to: "/reviews", label: "Student Reviews", icon: "⭐", desc: "Community ratings and advice" },
  { to: "/guides", label: "Guides & Tutorials", icon: "📚", desc: "CIMEA, Universitaly, Visa & DoV" },
  { to: "/cities", label: "Browse by City", icon: "🏛️", desc: "40+ university cities & living costs" },
  { to: "/regions", label: "Browse by Region", icon: "🗺️", desc: "16 Italian regions & DSU agencies" },
  { to: "/subjects", label: "Browse by Subject", icon: "🎓", desc: "Engineering, Business, Medicine & more" },
] as const;

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const [open, setOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <QueryClientProvider client={queryClient}>
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2.5">
          {/* Logo Branding */}
          <Link to="/" className="flex items-center gap-2.5 font-display text-lg font-bold leading-tight text-primary">
            <img src={logo} alt="Euro-Bangla Student Helpline" className="h-10 w-10 rounded-xl bg-background object-contain shadow-sm border border-border/50" />
            <span>
              Euro-<span className="text-olive">Bangla</span>
              <span className="block text-[11px] font-semibold text-muted-foreground tracking-tight">Student Helpline</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-4 text-xs font-semibold lg:flex">
            {PRIMARY_NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="relative py-1.5 px-2 text-muted-foreground transition hover:text-primary flex items-center gap-1"
                activeProps={{ className: "text-primary font-bold" }}
              >
                <span>{n.label}</span>
                {"badge" in n && (
                  <span className="rounded-full bg-primary/10 text-primary px-1.5 py-0.2 text-[9px] font-bold">
                    {n.badge}
                  </span>
                )}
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
                className="flex items-center gap-1 rounded-full border border-border/80 bg-card px-3 py-1.5 text-xs font-bold text-foreground transition hover:bg-muted shadow-xs"
                aria-expanded={dropdownOpen}
              >
                <span>Explore Tools</span>
                <span className={`text-[10px] transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`}>▾</span>
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 top-full pt-2 z-50">
                  <div className="w-80 rounded-3xl border bg-card/95 backdrop-blur-md p-3 shadow-xl">
                    <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Student Assessment & Applications
                    </div>
                    {SECONDARY_NAV.slice(0, 5).map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center justify-between rounded-2xl px-3 py-2 text-xs font-medium hover:bg-muted transition text-foreground"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-base">{item.icon}</span>
                          <div>
                            <p className="font-bold text-foreground">{item.label}</p>
                            <p className="text-[10px] text-muted-foreground">{item.desc}</p>
                          </div>
                        </div>
                        {"badge" in item && (
                          <span className="rounded-full bg-primary text-primary-foreground px-2 py-0.5 text-[9px] font-extrabold shadow-xs">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    ))}

                    <div className="my-2 border-t border-border/60"></div>

                    <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Explore Italian Higher Education
                    </div>
                    {SECONDARY_NAV.slice(5).map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 rounded-2xl px-3 py-2 text-xs font-medium hover:bg-muted transition text-foreground"
                      >
                        <span className="text-base">{item.icon}</span>
                        <div>
                          <p className="font-bold text-foreground">{item.label}</p>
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
          <div className="hidden items-center gap-2.5 sm:flex">
            <a
              href={`${BRAND.whatsappUrl}?text=${encodeURIComponent("Hello! I would like free student consultation for studying in Italy.")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-emerald-300 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition shadow-xs flex items-center gap-1.5"
            >
              <span>💬</span>
              <span>WhatsApp Help</span>
            </a>

            <Link
              to="/consultation"
              className="rounded-full bg-primary px-4 py-1.5 text-xs font-bold text-primary-foreground shadow-soft transition hover:opacity-90"
            >
              Free Consultation
            </Link>
          </div>

          <button
            className="rounded-xl border p-2 text-sm lg:hidden hover:bg-muted"
            onClick={() => setOpen(!open)}
            aria-label="Toggle Navigation Menu"
          >
            {open ? "✕" : "☰"}
          </button>
        </div>

        {/* Mobile Slide-down Navigation */}
        {open && (
          <nav className="grid max-h-[85vh] overflow-y-auto border-t bg-background px-4 py-5 lg:hidden gap-5 shadow-xl">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Main Navigation</p>
              <div className="grid gap-1">
                {PRIMARY_NAV.map((n) => (
                  <Link
                    key={n.to}
                    to={n.to}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold hover:bg-muted text-foreground"
                    activeProps={{ className: "bg-muted text-primary font-bold" }}
                  >
                    <span>{n.label}</span>
                    {"badge" in n && (
                      <span className="rounded-full bg-primary/10 text-primary px-2 py-0.5 text-[10px] font-bold">
                        {n.badge}
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Student Tools & Evaluation</p>
              <div className="grid gap-1">
                {SECONDARY_NAV.slice(0, 5).map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium hover:bg-muted text-foreground"
                  >
                    <div className="flex items-center gap-2.5">
                      <span>{item.icon}</span>
                      <span>{item.label}</span>
                    </div>
                    {"badge" in item && (
                      <span className="rounded-full bg-primary text-primary-foreground px-2 py-0.5 text-[9px] font-bold">
                        {item.badge}
                      </span>
                    )}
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
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium hover:bg-muted text-foreground"
                  >
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="border-t pt-4 grid gap-2">
              <a
                href={`${BRAND.whatsappUrl}?text=${encodeURIComponent("Hello! I would like free student consultation for studying in Italy.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full text-center rounded-full bg-emerald-600 py-3 text-xs font-bold text-white shadow hover:bg-emerald-700 transition"
              >
                💬 Chat on WhatsApp (+39 375 805 1318)
              </a>
              <Link
                to="/consultation"
                onClick={() => setOpen(false)}
                className="w-full text-center rounded-full bg-primary py-3 text-xs font-bold text-primary-foreground shadow hover:opacity-90 transition"
              >
                Book Free Consultation
              </Link>
            </div>
          </nav>
        )}
      </header>

      <main className="min-h-[calc(100vh-280px)]">
        <Outlet />
      </main>

      <footer className="mt-20 border-t bg-stone-900 text-stone-300">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4">
            <div>
              <div className="flex items-center gap-2 font-display text-lg font-bold text-white">
                <img src={logo} alt="Euro-Bangla" className="h-8 w-8 rounded bg-white object-contain p-0.5" />
                <span>Euro-Bangla</span>
              </div>
              <p className="mt-2 text-xs text-stone-400 leading-relaxed">
                Dedicated non-profit guidance portal for students from Bangladesh and South Asia planning higher education at public universities in Italy.
              </p>
              <div className="mt-4">
                <a
                  href={BRAND.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 transition"
                >
                  💬 WhatsApp Helpline
                </a>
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
                <li><a href="https://www.universitaly.it/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition">Universitaly Portal ↗</a></li>
                <li><a href="https://www.cimea.it/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition">CIMEA Verification ↗</a></li>
                <li><a href="https://tolc.cisiaonline.it/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition">CISIA TOLC & CEnT-S ↗</a></li>
                <li><a href="https://studyinitaly.esteri.it/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition">Study in Italy (MAECI) ↗</a></li>
                <li><a href="https://vistoperitalia.esteri.it/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition">Visto per l'Italia ↗</a></li>
              </ul>
            </div>
          </div>

          <div className="mt-12 border-t border-stone-800 pt-6 text-center text-xs text-stone-500 flex flex-wrap items-center justify-between gap-3">
            <p>© {new Date().getFullYear()} Euro-Bangla Student Helpline. Independent informational resource.</p>
            <p>Always verify official intake calls and consular requirements on universitaly.it and university portals.</p>
          </div>
        </div>
      </footer>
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
