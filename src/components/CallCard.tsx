import { callStatus, daysLeft, STATUS_LABEL, parseFee, type CallRow, type CallStatus } from "@/lib/deadlines";
import { bySlug } from "@/data/universities";
import { Link } from "@tanstack/react-router";
import { ShieldCheck, HelpCircle, ExternalLink, ArrowRight, Check } from "@/components/Icons";

export function StatusBadge({ status }: { status: CallStatus }) {
  const styles: Record<CallStatus, string> = {
    open: "bg-status-open text-cream",
    soon: "bg-status-soon text-ink",
    upcoming: "bg-muted text-muted-foreground",
    tba: "bg-muted text-muted-foreground",
    closed: "bg-status-closed text-cream",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${styles[status]}`}>
      {status === "open" && (
        <span className="w-1.5 h-1.5 rounded-full bg-cream animate-pulse mr-1.5"></span>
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

export function CallCard({ call, showUni = true }: { call: CallRow; showUni?: boolean }) {
  const s = callStatus(call);
  const u = bySlug(call.university_slug);
  const left = daysLeft(call.close_date);

  const { isFree, label: feeLabel } = parseFee(call.fee);
  const cert = call.certificate || u?.english;
  const uniTitle = call.university_name || u?.name || call.university_slug;

  return (
    <div className={`flex flex-col justify-between rounded-3xl border border-border/80 bg-card p-5 shadow-soft card-hover-lift ${s === "closed" ? "opacity-65" : ""}`}>
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            {showUni && (
              u ? (
                <Link to="/blog/$slug" params={{ slug: u.slug }} className="font-display text-lg font-bold text-foreground hover:text-primary transition-colors">
                  {uniTitle}
                </Link>
              ) : (
                <span className="font-display text-lg font-bold text-foreground">
                  {uniTitle}
                </span>
              )
            )}
            <p className="mt-0.5 text-xs font-semibold text-muted-foreground">
              {call.call_name} · {call.level}{u ? ` · ${u.city}` : ""}
            </p>
          </div>
          <StatusBadge status={s} />
        </div>

        {/* Feature Badges */}
        <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-bold">
          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 ${isFree ? "bg-olive/15 text-olive" : "bg-primary/10 text-primary"}`}>
            Fee: {feeLabel}
          </span>
          {cert && (
            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-foreground/80">
              <Check className="h-3 w-3 text-emerald-600 shrink-0" />
              <span>{cert.includes("MOI") ? "MOI / Proficiency Accepted" : cert}</span>
            </span>
          )}
        </div>

        {call.verified ? (
          <p className="mt-3 text-xs font-bold text-olive flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 shrink-0 text-olive" />
            <span>Verified on official portal · 2026/27 Intake</span>
          </p>
        ) : (
          <p className="mt-3 text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
            <HelpCircle className="h-3.5 w-3.5 shrink-0" />
            <span>Estimated from last intake — confirm on portal</span>
          </p>
        )}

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
            <p className="font-bold text-foreground">{s === "open" ? (left !== null && left > 0 ? `${left}d left` : "Open Now") : STATUS_LABEL[s]}</p>
          </div>
        </div>

        {call.notes && <p className="mt-3 text-xs text-muted-foreground leading-relaxed line-clamp-2">{call.notes}</p>}
      </div>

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
              className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 hover:bg-primary/20 text-primary px-3 py-1 text-xs font-bold transition btn-interactive"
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
