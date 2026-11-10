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

const fmt = (d: string | null) => (d ? new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "TBA");

export function CallCard({ call, showUni = true }: { call: CallRow; showUni?: boolean }) {
  const s = callStatus(call);
  const u = bySlug(call.university_slug);
  const left = daysLeft(call.close_date);

  const { isFree, label: feeLabel } = parseFee(call.fee);
  const cert = call.certificate || u?.english;

  return (
    <div className={`flex flex-col justify-between rounded-3xl border border-border/80 bg-card p-5 shadow-soft card-hover-lift ${s === "closed" ? "opacity-65" : ""}`}>
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            {showUni && u && (
              <Link to="/blog/$slug" params={{ slug: u.slug }} className="font-display text-lg font-bold text-foreground hover:text-primary transition-colors">
                {u.name}
              </Link>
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
            <span>Verified on official portal{call.checked_on ? ` · ${fmt(call.checked_on)}` : ""}</span>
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
            <p className="font-bold text-foreground">{fmt(call.open_date)}</p>
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground font-semibold">Deadline</p>
            <p className="font-bold text-foreground">{fmt(call.close_date)}</p>
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground font-semibold">Status</p>
            <p className="font-bold text-foreground">{s === "open" && left !== null ? `${left}d left` : STATUS_LABEL[s]}</p>
          </div>
        </div>

        {call.notes && <p className="mt-3 text-xs text-muted-foreground leading-relaxed line-clamp-2">{call.notes}</p>}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3 text-xs">
        {u && (
          <Link to="/blog/$slug" params={{ slug: u.slug }} className="inline-flex items-center gap-1 font-bold text-primary hover:underline">
            <span>View University Guide</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
        {(call.portal_url || u) && (
          <a
            href={call.portal_url || u?.source_url || u?.website || "https://www.universitaly.it/"}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-primary/30 px-3 py-1 font-bold text-primary hover:bg-primary/10 transition btn-interactive"
          >
            <span>Apply on Portal</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>
    </div>
  );
}
