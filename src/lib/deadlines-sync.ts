import fallbackCalls from "@/data/calls.json";
import universitiesRaw from "@/data/universities.json";
import { dhakaNow, deadlineStatus, type CallRow } from "./deadlines";
import {
  appendSyncLog,
  ensureDeadlinesSchema,
  replaceDeadlines,
  type DeadlineRecord,
  type DeadlinesD1,
} from "./deadlines-store";

/**
 * Parser and safe-sync engine for the AbroadWithShariar Italian University List.
 *
 * Source structure (verified against the live page): one
 * `<table class="uni-dir-table">`, one row per admission call, with cells:
 *   # | Universities | Apply Link | Tutorial | Fees(EUR) | Certificate |
 *   Open Date | Deadline | Application Call | Status
 * Dates are `dd-Mon-yyyy`, or `—` when TBA. The Status column is stale HTML
 * (the page recalculates it in the browser), so it is never stored.
 */

export const DEADLINE_SOURCE_URL = "https://abroadwithshariar.com/italian-university-list/";
export const MIN_UNIVERSITIES_FOR_SYNC = 20;
const FETCH_TIMEOUT_MS = 15_000;

export interface ParsedDeadlines {
  records: DeadlineRecord[];
  universityCount: number;
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " ",
  mdash: "—", ndash: "–", hellip: "…", rsquo: "’", lsquo: "‘",
  ldquo: "“", rdquo: "”", euro: "€",
};

function decodeEntities(value: string): string {
  return value
    .replace(/&#(\d+);/g, (_, d: string) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h: string) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&([a-z]+);/gi, (match, name: string) => NAMED_ENTITIES[name] ?? match);
}

function cleanText(fragment: string): string {
  return decodeEntities(fragment.replace(/<[^>]*>/g, " "))
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

const MONTHS: Record<string, number> = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
};

/**
 * Parse one source date into ISO YYYY-MM-DD. Accepts `17-Dec-2025`,
 * `17 Dec 2025` and ISO input. Returns null for TBA and anything unrecognised.
 */
export function parseSourceDate(raw: string): string | null {
  const text = raw.trim();
  const iso = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) return text;
  const named = text.match(/^(\d{1,2})[\s-]+([A-Za-z]{3,})[\s-]+(\d{4})$/);
  if (!named) return null;
  const month = MONTHS[named[2]!.slice(0, 3).toLowerCase()];
  if (month === undefined) return null;
  const day = named[1]!.padStart(2, "0");
  return `${named[3]}-${String(month + 1).padStart(2, "0")}-${day}`;
}

/**
 * Normalise the source fee. Zero (`00`, `0`) becomes `Free`, numbers become
 * `€N`, and `—` or blank becomes null. Anything else is kept as written.
 */
export function normalizeFee(raw: string): string | null {
  const text = raw.trim();
  if (!text || text === "—" || text === "-") return null;
  if (/^\d+$/.test(text)) return Number(text) === 0 ? "Free" : `€${Number(text)}`;
  if (/^free$/i.test(text)) return "Free";
  return text;
}

/** `1st Call` -> `1st call`. Unknown wording is lowercased and kept. */
export function normalizeCallLabel(raw: string): string {
  const text = raw.trim().replace(/\s+/g, " ");
  if (!text) return "1st call";
  return text.toLowerCase();
}

/** Degree level from the programme wording in the university name, else `All`. */
export function degreeLevelFor(name: string): string {
  if (/\bbachelor/i.test(name)) return "Bachelor's";
  if (/\bmaster|\bmsc\b/i.test(name)) return "Master's";
  if (/\bphd\b|\bdottorato\b/i.test(name)) return "PhD";
  return "All";
}

const NAME_SLUGS = new Map<string, string>();
for (const uni of universitiesRaw as Array<{ name: string; slug: string }>) {
  NAME_SLUGS.set(uni.name.toLowerCase(), uni.slug);
}
// The call snapshot already maps source names to the site's call slugs.
for (const call of fallbackCalls as CallRow[]) {
  if (call.university_name) NAME_SLUGS.set(call.university_name.toLowerCase(), call.university_slug);
}

export function slugForUniversity(name: string): string {
  const known = NAME_SLUGS.get(name.toLowerCase());
  if (known) return known;
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "unknown-university";
}

function stripTbaDash(text: string): string {
  return text === "—" || text === "-" ? "" : text;
}

/** Pure parser over the raw HTML of the source page. */
export function parseDeadlineSource(html: string, now: Date = dhakaNow()): ParsedDeadlines {
  const table = html.match(/<table[^>]*class=["'][^"']*uni-dir-table[^"']*["'][^>]*>([\s\S]*?)<\/table>/i);
  if (!table) return { records: [], universityCount: 0 };

  const rows = table[1]?.match(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi) ?? [];
  const records: DeadlineRecord[] = [];
  const seenIds = new Map<string, number>();
  const universities = new Set<string>();

  for (const row of rows) {
    const cells = [...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map((m) => m[1] ?? "");
    if (cells.length < 10) continue; // header and responsive rows

    const hrefOf = (cell: string | undefined) => cell?.match(/href=["']([^"']+)["']/i)?.[1] ?? null;
    const name = cleanText(cells[1] ?? "");
    if (!name) continue;

    const openRaw = stripTbaDash(cleanText(cells[6] ?? ""));
    const deadlineRaw = stripTbaDash(cleanText(cells[7] ?? ""));
    const callLabel = normalizeCallLabel(cleanText(cells[8] ?? ""));
    const certificate = stripTbaDash(cleanText(cells[5] ?? "")) || null;
    const openDate = parseSourceDate(openRaw);
    const closeDate = parseSourceDate(deadlineRaw);

    const slug = slugForUniversity(name);
    const baseId = `${slug}__${callLabel.replace(/\s+/g, "-")}`;
    const occurrence = (seenIds.get(baseId) ?? 0) + 1;
    seenIds.set(baseId, occurrence);
    const id = occurrence === 1 ? baseId : `${baseId}-${occurrence}`;

    universities.add(name);
    records.push({
      id,
      university_slug: slug,
      university_name: name,
      call_label: callLabel,
      degree_level: degreeLevelFor(name),
      open_date: openDate,
      close_date: closeDate,
      raw_date_text: `${openRaw || "TBA"} → ${deadlineRaw || "TBA"}`,
      application_fee: normalizeFee(cleanText(cells[4] ?? "")),
      english_requirement: certificate,
      moi_accepted: certificate ? /\bMOI\b/i.test(certificate) : false,
      status: deadlineStatus(openDate, closeDate, now),
      source_url: DEADLINE_SOURCE_URL,
      portal_url: hrefOf(cells[2]),
      open_date_str: openRaw || null,
      deadline_str: deadlineRaw || null,
      tutorial_url: hrefOf(cells[3]),
    });
  }
  return { records, universityCount: universities.size };
}

/** Legacy CallRow view of one parsed record, for the existing aws-sync contract. */
export function recordToCallRow(record: DeadlineRecord): CallRow {
  return {
    id: record.id,
    university_slug: record.university_slug,
    university_name: record.university_name,
    call_name: record.call_label.replace(/\bcall$/i, "Call"),
    level: record.degree_level ?? "All",
    open_date: record.open_date,
    close_date: record.close_date,
    open_date_str: record.open_date_str ?? null,
    deadline_str: record.deadline_str ?? null,
    fee: record.application_fee,
    portal_url: record.portal_url,
    tutorial_url: record.tutorial_url ?? null,
    // Deliberately no stored status: the central status rule derives it from dates.
    status: null,
    days_left: null,
    notes: null,
    verified: true,
    source_url: "Official Intake Registry",
    checked_on: new Date().toISOString().slice(0, 10),
    certificate: record.english_requirement,
  };
}

export type SyncOutcome =
  | { ok: true; universities: number; calls: number; syncedAt: string }
  | { ok: false; reason: "fetch_failed" | "parse_guard_failed"; universities: number; calls: number; syncedAt: string; error: string };

async function fetchSourceHtml(fetchImpl: typeof fetch): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetchImpl(DEADLINE_SOURCE_URL, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    if (!response.ok) throw new Error(`source responded HTTP ${response.status}`);
    return await response.text();
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Fetch, parse and store the source. Failure never touches stored rows:
 * a fetch error or fewer than MIN_UNIVERSITIES_FOR_SYNC universities is
 * logged to deadline_sync_logs and the last good dataset stays in place.
 */
export async function syncDeadlinesFromSource(
  db: DeadlinesD1,
  options: { fetchImpl?: typeof fetch; now?: Date } = {},
): Promise<SyncOutcome> {
  const now = options.now ?? new Date();
  const syncedAt = now.toISOString();
  await ensureDeadlinesSchema(db);

  let html: string;
  try {
    html = await fetchSourceHtml(options.fetchImpl ?? fetch);
  } catch (error) {
    const message = `fetch failed: ${error instanceof Error ? error.name : "unknown error"}`;
    await appendSyncLog(db, { syncedAt, universities: 0, calls: 0, status: "error", error: message });
    console.error("[deadlines-sync]", message);
    return { ok: false, reason: "fetch_failed", universities: 0, calls: 0, syncedAt, error: message };
  }

  const parsed = parseDeadlineSource(html, dhakaNow(now.getTime()));
  if (parsed.universityCount < MIN_UNIVERSITIES_FOR_SYNC) {
    const message = `parsed ${parsed.universityCount} universities (minimum ${MIN_UNIVERSITIES_FOR_SYNC}); kept last good dataset`;
    await appendSyncLog(db, {
      syncedAt,
      universities: parsed.universityCount,
      calls: parsed.records.length,
      status: "error",
      error: message,
    });
    console.error("[deadlines-sync]", message);
    return {
      ok: false,
      reason: "parse_guard_failed",
      universities: parsed.universityCount,
      calls: parsed.records.length,
      syncedAt,
      error: message,
    };
  }

  await replaceDeadlines(db, parsed.records, syncedAt);
  await appendSyncLog(db, {
    syncedAt,
    universities: parsed.universityCount,
    calls: parsed.records.length,
    status: "ok",
  });
  return { ok: true, universities: parsed.universityCount, calls: parsed.records.length, syncedAt };
}
