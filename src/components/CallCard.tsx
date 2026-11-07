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
  return (
    <div className={`rounded-xl border bg-card p-4 shadow-soft ${s === "closed" ? "opacity-60" : ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          {showUni && u && (
            <Link to="/blog/$slug" params={{ slug: u.slug }} className="font-display text-lg font-semibold hover:text-primary">{u.name}</Link>
          )}
          <p className="text-sm text-muted-foreground">{call.call_name} · {call.level}{u ? ` · ${u.city}` : ""}</p>
        </div>
        <StatusBadge status={s} />
      </div>
      {call.verified
        ? <p className="mt-2 text-xs font-semibold text-olive">✓ Verified on official portal{call.checked_on ? ` · ${fmt(call.checked_on)}` : ""}</p>
        : <p className="mt-2 text-xs font-semibold text-muted-foreground">⚠ Estimated from last year — confirm on the portal</p>}
      <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
        <div><p className="text-xs text-muted-foreground">Opens</p><p className="font-semibold">{fmt(call.open_date)}</p></div>
        <div><p className="text-xs text-muted-foreground">Deadline</p><p className="font-semibold">{fmt(call.close_date)}</p></div>
        <div><p className="text-xs text-muted-foreground">Fee</p><p className="font-semibold">{call.fee && /\d/.test(call.fee) ? `€${call.fee}` : call.fee ?? "—"}</p></div>
      </div>
      {s === "open" && left !== null && <p className="mt-2 text-xs font-semibold text-status-open">{left} days left</p>}
      {call.notes && <p className="mt-2 text-xs text-muted-foreground">{call.notes}</p>}
      {(call.portal_url || u) && (
        <a href={call.portal_url || u!.website} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-xs font-semibold text-primary underline">Official portal ↗</a>
      )}
    </div>
  );
}
