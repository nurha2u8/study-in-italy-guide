import { Link } from "@tanstack/react-router";
import { callStatus, daysLeft, STATUS_LABEL, type CallRow, type CallStatus } from "@/lib/deadlines";
import { bySlug } from "@/data/universities";

const STYLE: Record<CallStatus, string> = {
  open: "bg-status-open text-primary-foreground",
  soon: "bg-status-soon text-ink",
  upcoming: "bg-secondary text-secondary-foreground",
  tba: "bg-muted text-muted-foreground",
  closed: "bg-status-closed/20 text-muted-foreground",
};

export function StatusBadge({ status }: { status: CallStatus }) {
  return <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${STYLE[status]}`}>{STATUS_LABEL[status]}</span>;
}

const fmt = (d: string | null) => (d ? new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "TBA");

export function CallCard({ call, showUni = true }: { call: CallRow; showUni?: boolean }) {
  const s = callStatus(call);
  const u = bySlug(call.university_slug);
  const left = daysLeft(call.close_date);

  const isFree = !call.fee || call.fee.toLowerCase() === "no fee" || call.fee === "0";
  const feeLabel = isFree ? "Free Application (€0)" : `€${call.fee.replace(/[^\d]/g, "") || call.fee}`;

  const cert = call.certificate || u?.english;

  return (
    <div className={`flex flex-col justify-between rounded-2xl border bg-card p-5 shadow-soft transition hover:shadow-md ${s === "closed" ? "opacity-65" : ""}`}>
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            {showUni && u && (
              <Link to="/blog/$slug" params={{ slug: u.slug }} className="font-display text-lg font-bold text-foreground hover:text-primary">
                {u.name}
              </Link>
            )}
            <p className="mt-0.5 text-xs font-medium text-muted-foreground">
              {call.call_name} · {call.level}{u ? ` · ${u.city}` : ""}
            </p>
          </div>
          <StatusBadge status={s} />
        </div>

        {/* Feature Badges */}
        <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-semibold">
          <span className={`rounded-full px-2.5 py-0.5 ${isFree ? "bg-olive/15 text-olive" : "bg-primary/10 text-primary"}`}>
            Fee: {feeLabel}
          </span>
          {cert && (
            <span className="rounded-full bg-muted px-2.5 py-0.5 text-foreground/80">
              {cert.includes("MOI") ? "✓ MOI / Proficiency Accepted" : cert}
            </span>
          )}
        </div>

        {call.verified
          ? <p className="mt-3 text-xs font-semibold text-olive">✓ Verified on official portal{call.checked_on ? ` · ${fmt(call.checked_on)}` : ""}</p>
          : <p className="mt-3 text-xs font-semibold text-muted-foreground">⚠ Estimated from last year — confirm on portal</p>}

        <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-muted/30 p-2.5 text-xs">
          <div>
            <p className="text-muted-foreground">Opens</p>
            <p className="font-bold text-foreground">{fmt(call.open_date)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Deadline</p>
            <p className="font-bold text-foreground">{fmt(call.close_date)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Status</p>
            <p className="font-bold text-foreground">{s === "open" && left !== null ? `${left}d left` : STATUS_LABEL[s]}</p>
          </div>
        </div>

        {call.notes && <p className="mt-3 text-xs text-muted-foreground leading-relaxed">{call.notes}</p>}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs">
        {u && (
          <Link to="/blog/$slug" params={{ slug: u.slug }} className="font-semibold text-primary hover:underline">
            View University Guide →
          </Link>
        )}
        {(call.portal_url || u) && (
          <a
            href={call.portal_url || u!.source_url || u!.website}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-primary/30 px-3 py-1 font-semibold text-primary hover:bg-muted"
          >
            Apply on Portal ↗
          </a>
        )}
      </div>
    </div>
  );
}
