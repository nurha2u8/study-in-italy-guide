import { callStatus, daysLeft, deadlineStatus, STATUS_LABEL, parseFee, decodeHtmlEntities, type CallRow, type CallStatus, type DeadlineStatus } from "@/lib/deadlines";
import { bySlug } from "@/data/universities";
import { Link } from "@tanstack/react-router";
import { ShieldCheck, HelpCircle, ExternalLink, ArrowRight, Check, Sparkles } from "@/components/Icons";

export function StatusBadge({ status }: { status: CallStatus }) {
  const styles: Record<CallStatus, string> = {
    open: "bg-emerald-600 text-white shadow-xs",
    soon: "bg-amber-500 text-stone-900 font-extrabold shadow-xs",
    upcoming: "bg-blue-600/90 text-white",
    tba: "bg-muted text-muted-foreground",
    closed: "bg-stone-500 text-white",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${styles[status]}`}>
      {status === "open" && (
        <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping mr-1.5"></span>
      )}
      {STATUS_LABEL[status]}
    </span>
  );
}

const fmtDate = (iso: string | null, str?: string | null) => {
  if (str && str !== "TBA" && str !== "—") return str;
  if (!iso) return "TBA";
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
};

const DEADLINE_BADGE: Record<DeadlineStatus, { label: string; cls: string }> = {
  open: { label: "Open Now", cls: "bg-emerald-600 text-white shadow-xs" },
  closing_soon: { label: "Closing Soon", cls: "bg-red-600 text-white shadow-xs" },
  upcoming: { label: "Upcoming", cls: "bg-blue-600/90 text-white" },
  closed: { label: "Closed", cls: "bg-stone-500 text-white" },
  rolling: { label: "Rolling / TBA", cls: "bg-muted text-muted-foreground" },
};

export function DeadlineStatusBadge({ status }: { status: DeadlineStatus }) {
  const badge = DEADLINE_BADGE[status];
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${badge.cls}`}>
      {badge.label}
    </span>
  );
}

export function CallCard({ call, showUni = true }: { call: CallRow; showUni?: boolean }) {
  const s = callStatus(call);
  const dl = deadlineStatus(call.open_date, call.close_date);
  const u = bySlug(call.university_slug);
  const left = daysLeft(call.close_date);

  const { isFree, label: feeLabel } = parseFee(call.fee);
  const cert = call.certificate || u?.english;
  const uniTitle = call.university_name || u?.name || call.university_slug;

  const isBachelor = call.level?.toLowerCase().includes("bachelor");
  const isMaster = call.level?.toLowerCase().includes("master");

  return (
    <div className={`flex flex-col justify-between rounded-3xl border border-border/80 bg-card p-5 shadow-soft card-hover-lift transition-all ${s === "closed" ? "opacity-75" : ""}`}>
      <div>
        {/* Header with Title & Live Status */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            {showUni && (
              u ? (
                <Link to="/blog/$slug" params={{ slug: u.slug }} className="font-display text-base sm:text-lg font-bold text-foreground hover:text-primary transition-colors line-clamp-2">
                  {decodeHtmlEntities(uniTitle)}
                </Link>
              ) : (
                <span className="font-display text-base sm:text-lg font-bold text-foreground line-clamp-2">
                  {decodeHtmlEntities(uniTitle)}
                </span>
              )
            )}
            <p className="mt-0.5 text-xs font-semibold text-muted-foreground">
              {decodeHtmlEntities(call.call_name)}{u ? ` · ${u.city}` : ""}
            </p>
          </div>
          <DeadlineStatusBadge status={dl} />
        </div>

        {/* Level & Requirement Badges */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
          {isBachelor && isMaster ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 text-purple-900 border border-purple-200 px-2.5 py-0.5">
              <span>🎓 Bachelor's & 🏛️ Master's</span>
            </span>
          ) : isBachelor ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 text-sky-900 border border-sky-200 px-2.5 py-0.5">
              <span>🎓 Bachelor's Only</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 text-indigo-900 border border-indigo-200 px-2.5 py-0.5">
              <span>🏛️ Master's Only</span>
            </span>
          )}

          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 ${isFree ? "bg-emerald-100 text-emerald-900 border border-emerald-200" : "bg-primary/10 text-primary border border-primary/20"}`}>
            Fee: {feeLabel}
          </span>

          {cert && (
            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-foreground/80 border border-border/60">
              <Check className="h-3 w-3 text-emerald-600 shrink-0" />
              <span>{cert.includes("MOI") ? "MOI for Uni / IELTS for Visa" : cert}</span>
            </span>
          )}
        </div>

        {/* Requirements rule note (prevents misinformation) */}
        <div className="mt-2.5 rounded-xl bg-background/80 border border-border/60 p-2 text-[11px] text-muted-foreground">
          {isBachelor && isMaster ? (
            <p>
              <strong className="text-foreground">Bachelor's:</strong> 12-Yr GPA + IELTS Mandatory (No MOI) · <strong className="text-foreground">Master's:</strong> CGPA + MOI / Visa IELTS 6.0
            </p>
          ) : isBachelor ? (
            <p className="text-sky-900 dark:text-sky-200">
              <strong>Bachelor's:</strong> High School GPA + IELTS Mandatory (MOI NOT accepted). Entrance: TOLC/SAT.
            </p>
          ) : (
            <p className="text-indigo-900 dark:text-indigo-200">
              <strong>Master's:</strong> University CGPA + MOI accepted by Uni (Embassy requires IELTS 6.0 for visa).
            </p>
          )}
        </div>

        {call.verified ? (
          <p className="mt-2.5 text-xs font-bold text-olive flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 shrink-0 text-olive" />
            <span>Verified on official portal · 2026/27 Intake</span>
          </p>
        ) : (
          <p className="mt-2.5 text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
            <HelpCircle className="h-3.5 w-3.5 shrink-0" />
            <span>Estimated from published calendar — verify on portal</span>
          </p>
        )}

        {/* Date Timeline Grid */}
        <div className="mt-3 grid grid-cols-3 gap-2 rounded-2xl bg-muted/40 p-2.5 text-xs">
          <div>
            <p className="text-[11px] text-muted-foreground font-semibold">Opens</p>
            <p className="font-bold text-foreground">{call.open_date_str || fmtDate(call.open_date)}</p>
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground font-semibold">Deadline</p>
            <p className="font-bold text-foreground">{call.deadline_str || fmtDate(call.close_date)}</p>
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground font-semibold">Status</p>
            <p className="font-bold text-foreground">
              {dl === "open" || dl === "closing_soon"
                ? left !== null && left >= 0
                  ? `Closes in ${left} ${left === 1 ? "day" : "days"}`
                  : "Open Now"
                : dl === "upcoming"
                  ? "Not open yet"
                  : dl === "closed"
                    ? "Closed"
                    : "Rolling / TBA"}
            </p>
          </div>
        </div>

        {call.notes && (
          <p className="mt-3 text-xs text-muted-foreground leading-relaxed line-clamp-2">
            {decodeHtmlEntities(call.notes)}
          </p>
        )}
      </div>

      {/* Footer Actions: Guide Link & Official Portal Button */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3 text-xs">
        {u ? (
          <Link to="/blog/$slug" params={{ slug: u.slug }} className="inline-flex items-center gap-1 font-bold text-primary hover:underline">
            <span>View University Guide</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        ) : (
          <span className="text-[11px] text-muted-foreground">Direct University Intake</span>
        )}

        <div className="flex items-center gap-2">
          {call.tutorial_url && (
            <a
              href={call.tutorial_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs font-bold text-muted-foreground hover:text-foreground transition"
            >
              <span>Tutorial</span>
            </a>
          )}
          {call.portal_url && (
            <a
              href={call.portal_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full portal-brand-btn px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition btn-interactive"
            >
              <span>Apply Portal</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
