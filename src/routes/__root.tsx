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
        <h1 className="text-6xl font-bold">404</h1>
        <p className="mt-2 text-muted-foreground">This page doesn't exist.</p>
        <Link to="/" className="mt-6 inline-block rounded-full bg-primary px-5 py-2 text-primary-foreground">Go home</Link>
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
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <div>
        <h1 className="text-2xl font-bold">This page didn't load</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong while loading this view.
        </p>
        {error && (
          <p className="mx-auto mt-4 max-w-lg rounded-xl bg-destructive/10 p-3 font-mono text-xs text-destructive">
            {error instanceof Error ? error.message : String(error)}
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground shadow-sm hover:opacity-90"
          >
            Try again
          </button>
          <Link
            to="/"
            className="rounded-full border bg-card px-5 py-2 text-sm font-semibold hover:bg-muted"
          >
            Go home
          </Link>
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
      { title: "Study in Italy Guide" },
      { name: "description", content: "Universities, deadlines, cities and step-by-step guides for studying in Italy." },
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

const NAV = [
  { to: "/universities", label: "Universities" },
  { to: "/deadlines", label: "Deadlines" },
  { to: "/map", label: "Map" },
  { to: "/cities", label: "Cities" },
  { to: "/regions", label: "Regions" },
  { to: "/subjects", label: "Subjects" },
  { to: "/scholarships", label: "Scholarships" },
  { to: "/erasmus", label: "Erasmus" },
  { to: "/finder", label: "Finder" },
  { to: "/checklist", label: "Checklist" },
  { to: "/eligibility", label: "Eligibility" },
  { to: "/guides", label: "Guides" },
  { to: "/reviews", label: "Reviews" },
  { to: "/consultation", label: "Consultation" },
] as const;

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const [open, setOpen] = useState(false);
  return (
    <QueryClientProvider client={queryClient}>
      <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold leading-tight text-primary">
            <img src={logo} alt="" className="h-10 w-10 rounded-md bg-background object-contain" />
            <span>Euro-<span className="text-olive">Bangla</span><span className="block text-xs font-semibold text-muted-foreground">Student Helpline</span></span>
          </Link>
          <nav className="hidden gap-4 text-sm font-medium lg:flex">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} className="text-muted-foreground hover:text-primary" activeProps={{ className: "text-primary" }}>{n.label}</Link>
            ))}
          </nav>
          <Link to="/consultation" className="hidden rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground sm:inline-block">Free consultation</Link>
          <button className="rounded-md border px-3 py-1 text-sm lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
        </div>
        {open && (
          <nav className="grid gap-1 border-t px-4 py-3 lg:hidden">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="rounded-md px-2 py-2 hover:bg-muted">{n.label}</Link>
            ))}
          </nav>
        )}
      </header>
      <main><Outlet /></main>
      <footer className="mt-20 bg-ink text-cream">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 text-sm md:grid-cols-3">
          <div>
            <p className="font-display text-lg">{BRAND.name}</p>
            <p className="mt-1 opacity-80">{BRAND.tagline}</p>
            <p className="mt-2 opacity-80">📞 {BRAND.phoneIt} · <a href={BRAND.whatsappUrl} target="_blank" rel="noopener noreferrer" className="underline">WhatsApp {BRAND.whatsapp}</a></p>
            <p className="opacity-80 break-all">✉️ <a href={`mailto:${BRAND.email}`} className="underline">{BRAND.email}</a></p>
            <p className="opacity-80"><a href={BRAND.facebook} target="_blank" rel="noopener noreferrer" className="underline">Facebook page ↗</a> · <Link to="/consultation" className="underline">Free consultation</Link></p>
            <p className="mt-2 opacity-70">Independent guide for international students. Always confirm dates and requirements on the official university portals.</p>
          </div>
          <div className="grid gap-1 opacity-80">
            {NAV.map((n) => <Link key={n.to} to={n.to}>{n.label}</Link>)}
          </div>
          <div className="opacity-80">
            <a href="https://www.universitaly.it/" target="_blank" rel="noopener noreferrer" className="block">Universitaly</a>
            <a href="https://www.cimea.it/EN/" target="_blank" rel="noopener noreferrer" className="block">CIMEA</a>
            <a href="https://vistoperitalia.esteri.it/" target="_blank" rel="noopener noreferrer" className="block">Visa for Italy</a>
            <Link to="/admin" className="mt-3 block opacity-60">Admin</Link>
          </div>
        </div>
      </footer>
    </QueryClientProvider>
  );
}
