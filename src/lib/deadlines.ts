export type CallStatus = "open" | "soon" | "upcoming" | "closed" | "tba";

export interface CallRow {
  id: string;
  university_slug: string;
  call_name: string;
  level: string;
  open_date: string | null;
  close_date: string | null;
  fee: string | null;
  portal_url: string | null;
  notes: string | null;
  verified?: boolean;
  source_url?: string | null;
  checked_on?: string | null;
  certificate?: string | null;
}

/** Days before opening during which a call counts as "Opening soon". */
export const SOON_DAYS = 30;

const day = (s: string) => new Date(s + "T00:00:00Z").getTime();
const today = (now: Date) => Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());

export function callStatus(c: Pick<CallRow, "open_date" | "close_date">, now = new Date()): CallStatus {
  const t = today(now);
  if (c.close_date && day(c.close_date) < t) return "closed";
  if (!c.open_date) return c.close_date ? "open" : "tba";
  const o = day(c.open_date);
  if (o <= t) return "open";
  return o - t <= SOON_DAYS * 86400000 ? "soon" : "upcoming";
}

const RANK: Record<CallStatus, number> = { open: 0, soon: 1, upcoming: 2, tba: 3, closed: 4 };

/** Open first (most recently opened on top), then opening soon, upcoming, unknown, closed last. */
export function sortCalls<T extends CallRow>(calls: T[], now = new Date()): T[] {
  return [...calls].sort((a, b) => {
    const sa = callStatus(a, now), sb = callStatus(b, now);
    if (sa !== sb) return RANK[sa] - RANK[sb];
    if (sa === "open") return (b.open_date ?? "").localeCompare(a.open_date ?? "");
    if (sa === "closed") return (b.close_date ?? "").localeCompare(a.close_date ?? "");
    return (a.open_date ?? "9").localeCompare(b.open_date ?? "9");
  });
}

export const STATUS_LABEL: Record<CallStatus, string> = {
  open: "Open",
  soon: "Opening soon",
  upcoming: "Upcoming",
  tba: "Dates TBA",
  closed: "Closed",
};

export function daysLeft(close: string | null, now = new Date()) {
  if (!close) return null;
  return Math.round((day(close) - today(now)) / 86400000);
}

export function isClosingSoon(c: Pick<CallRow, "open_date" | "close_date">, days = 10, now = new Date()): boolean {
  if (callStatus(c, now) !== "open") return false;
  const left = daysLeft(c.close_date, now);
  return left !== null && left >= 0 && left <= days;
}

export function parseFee(fee: unknown): { isFree: boolean; numFee: number; label: string } {
  const s = String(fee ?? "").trim();
  const lower = s.toLowerCase();
  const isFree = !s || lower === "no fee" || lower === "0" || lower === "free";
  const numFee = parseInt(s.replace(/[^\d]/g, "") || "0", 10);
  const label = isFree ? "Free Application (€0)" : (/\d/.test(s) ? `€${s.replace(/[^\d]/g, "")}` : s);
  return { isFree, numFee, label };
}
