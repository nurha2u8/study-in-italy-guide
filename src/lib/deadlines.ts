export type CallStatus = "open" | "soon" | "upcoming" | "closed" | "tba";

/**
 * Safely decodes common HTML entities (e.g. &#038;, &amp;, &quot;) into clean plain text.
 */
export function decodeHtmlEntities(str: string | null | undefined): string {
  if (!str) return "";
  return str
    .replace(/&#038;/g, "&")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

export interface CallRow {
  id: string;
  num?: number;
  university_slug: string;
  university_name?: string;
  call_name: string;
  level: string;
  open_date: string | null;
  close_date: string | null;
  open_date_str?: string | null;
  deadline_str?: string | null;
  fee: string | null;
  portal_url: string | null;
  tutorial_url?: string | null;
  status?: string | null;
  days_left?: number | null;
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

export function callStatus(c: Partial<CallRow>, now = new Date()): CallStatus {
  const t = today(now);

  const o = c.open_date ? day(c.open_date) : null;
  const d = c.close_date ? day(c.close_date) : null;

  // 1. If explicitly marked closed in source data
  if (String(c.status || "").toLowerCase().trim() === "closed") {
    return "closed";
  }

  // 2. If open_date is in the future
  if (o && o > t) {
    return o - t <= SOON_DAYS * 86400000 ? "soon" : "upcoming";
  }

  // 3. A call is open ONLY if open_date is past/today AND close_date exists and has not passed
  if (o && d && o <= t && d >= t) {
    return "open";
  }

  // 4. If both dates are missing or explicitly TBA
  if (!o && !d) {
    return "tba";
  }
  if (c.deadline_str && c.deadline_str.toUpperCase().includes("TBA") && !d) {
    return "tba";
  }

  // 5. In all other cases (deadline passed, or deadline is missing while open_date is past): closed
  return "closed";
}

const RANK: Record<CallStatus, number> = { open: 0, soon: 1, upcoming: 2, tba: 3, closed: 4 };

/** Open first (most recently opened on top), then opening soon, upcoming, unknown, closed last. */
export function sortCalls<T extends CallRow>(calls: T[], now = new Date()): T[] {
  return [...calls].sort((a, b) => {
    const sa = callStatus(a, now), sb = callStatus(b, now);
    if (sa !== sb) return RANK[sa] - RANK[sb];
    if (a.num != null && b.num != null) return a.num - b.num;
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

/** Lifecycle of a call from its dates alone. Source-side status text is never used. */
export type DeadlineStatus = "open" | "closing_soon" | "upcoming" | "closed" | "rolling";

/** A call whose application window closes within this many days is "closing soon". */
export const CLOSING_SOON_DAYS = 14;

/**
 * Status from the open and close dates, evaluated against `now`.
 * - opens in the future -> upcoming
 * - no fixed close date (TBA or rolling) -> rolling
 * - close date already passed -> closed
 * - closes within CLOSING_SOON_DAYS -> closing_soon
 * - otherwise -> open
 */
export function deadlineStatus(
  openDate: string | null | undefined,
  closeDate: string | null | undefined,
  now: Date = dhakaNow(),
): DeadlineStatus {
  const t = today(now);
  const o = openDate ? day(openDate) : null;
  const d = closeDate ? day(closeDate) : null;

  if (o !== null && o > t) return "upcoming";
  if (d === null) return "rolling";
  if (d < t) return "closed";
  if (d - t <= CLOSING_SOON_DAYS * 86400000) return "closing_soon";
  return "open";
}

/**
 * The Dhaka calendar day as a Date whose UTC fields carry the local date.
 * Deadlines are compared on the site's own calendar, not the server's UTC day.
 */
export function dhakaNow(ms: number = Date.now()): Date {
  return new Date(ms + 6 * 60 * 60 * 1000);
}
