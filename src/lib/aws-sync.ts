import { createServerFn } from "@tanstack/react-start";
import fallbackCalls from "@/data/calls.json";
import universitiesRaw from "@/data/universities.json";
import type { CallRow } from "./deadlines";

/**
 * Automatic university/deadline synchronisation from AbroadWithShariar's
 * Italian University List page.
 *
 * Observed source behaviour: the page is a WordPress page containing a plain
 * server-rendered <table class="uni-dir-table"> with 84 call rows:
 *   # | Universities | Apply Link | Tutorial | Fees(EUR) | Certificate |
 *   Open Date | Deadline | Application Call | Status
 * DataTables only paginates it client-side; the raw HTML contains every row.
 *
 * The Status column is stale server-side HTML — the source recalculates it in
 * the browser from Open Date / Deadline. We therefore never store that value;
 * the site's central callStatus() derives status from the dates instead.
 */

export const AWS_UNIVERSITY_LIST_URL = "https://abroadwithshariar.com/italian-university-list/";
const CACHE_TTL_MS = 15 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 8000;

export interface CallsSyncResult {
  calls: CallRow[];
  fetchedAt: string;
  source: "live" | "snapshot" | "fallback";
  count: number;
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " ",
  mdash: "—", ndash: "–", hellip: "…", rsquo: "’", lsquo: "‘",
  ldquo: "“", rdquo: "”", euro: "€", pound: "£", deg: "°",
  agrave: "à", eacute: "é", iacute: "í", ograve: "ò", ugrave: "ù",
  Agrave: "À", Eacute: "É", Iacute: "Í", Ograve: "Ò", Ugrave: "Ù",
};

function decodeEntities(value: string): string {
  return value
    .replace(/&#(\d+);/g, (_, d: string) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h: string) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&([a-z]+);/gi, (match, name: string) => NAMED_ENTITIES[name] ?? match);
}

function clean(fragment: string): string {
  return decodeEntities(fragment.replace(/<[^>]*>/g, " "))
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function cellValue(cell: string): { text: string; href: string | null } {
  return {
    text: clean(cell),
    href: cell.match(/href=["']([^"']+)["']/i)?.[1] ?? null,
  };
}

const MONTHS: Record<string, number> = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
};

function toIsoDate(raw: string): string | null {
  const match = raw.match(/^(\d{1,2})-([A-Za-z]{3})-(\d{4})$/);
  if (!match) return null;
  const month = MONTHS[match[2]!.toLowerCase()];
  if (month === undefined) return null;
  const day = match[1]!.padStart(2, "0");
  return `${match[3]}-${String(month + 1).padStart(2, "0")}-${day}`;
}

function stableHash(input: string): string {
  let hash = 5381;
  for (let i = 0; i < input.length; i += 1) hash = ((hash << 5) + hash + input.charCodeAt(i)) >>> 0;
  return hash.toString(36);
}

const snapshot = fallbackCalls as CallRow[];

const UNIVERSITY_SLUGS = new Map<string, string>();
for (const uni of universitiesRaw as Array<{ name: string; slug: string }>) {
  UNIVERSITY_SLUGS.set(uni.name.toLowerCase(), uni.slug);
}
// The call snapshot wins: it already maps source names to the site's call slugs.
for (const call of snapshot) {
  if (call.university_name) UNIVERSITY_SLUGS.set(call.university_name.toLowerCase(), call.university_slug);
}

function slugFor(name: string): string {
  const known = UNIVERSITY_SLUGS.get(name.toLowerCase());
  if (known) return known;
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "unknown-university";
}

function levelFor(name: string, callName: string): string {
  const existing = snapshot.find((c) => c.university_name === name && c.call_name === callName);
  if (existing?.level) return existing.level;
  if (/\bbachelor\b/i.test(name)) return "Bachelor";
  if (/\bmaster/i.test(name)) return "Master";
  return "Bachelor & Master";
}

/** Pure parser over the raw HTML from the source page. */
export function parseAwsUniversityCalls(html: string): CallRow[] {
  const table = html.match(/<table[^>]*class=["'][^"']*uni-dir-table[^"']*["'][^>]*>([\s\S]*?)<\/table>/i);
  if (!table) return [];

  const rows = (table[1] ?? "").match(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi) ?? [];
  const today = new Date().toISOString().slice(0, 10);
  const calls: CallRow[] = [];

  rows.forEach((row, index) => {
    const cells = [...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map((m) => cellValue(m[1] ?? ""));
    if (cells.length < 10) return; // header / responsive rows

    const num = parseInt(cells[0]!.text, 10);
    const university = cells[1]!.text;
    if (!university) return;

    const portal = cells[2]!.href;
    const tutorial = cells[3]!.href;
    const fee = cells[4]!.text.replace(/^€/, "");
    const certificate = cells[5]!.text || null;
    const openRaw = cells[6]!.text;
    const deadlineRaw = cells[7]!.text;
    const callName = cells[8]!.text || "1st Call";
    const openDate = toIsoDate(openRaw);
    const closeDate = toIsoDate(deadlineRaw);
    const slug = slugFor(university);
    const id = `aws-${stableHash(`${university}|${callName}|${openRaw}|${deadlineRaw}`)}`;

    calls.push({
      id,
      num: Number.isFinite(num) ? num : index,
      university_slug: slug,
      university_name: university,
      call_name: callName,
      level: levelFor(university, callName),
      open_date: openDate,
      close_date: closeDate,
      open_date_str: openRaw || null,
      deadline_str: deadlineRaw || null,
      fee: fee && fee !== "—" ? fee : null,
      portal_url: portal,
      tutorial_url: tutorial,
      // Deliberately no stored status: callStatus() derives it from dates.
      status: null,
      days_left: null,
      notes: `${university} (${callName}).${fee && fee !== "—" ? ` Fee: €${fee}.` : ""}${certificate ? ` Certificate: ${certificate}.` : ""}${deadlineRaw ? ` Deadline: ${deadlineRaw}.` : ""}`,
      verified: true,
      source_url: "Official Intake Registry",
      checked_on: today,
      certificate,
    });
  });

  return calls;
}

async function fetchHtml(): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(AWS_UNIVERSITY_LIST_URL, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
    });
    return response.ok ? await response.text() : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function loadCalls(): Promise<CallsSyncResult> {
  const html = await fetchHtml();
  if (html) {
    const calls = parseAwsUniversityCalls(html);
    // A structural change on the source must not silently blank the page.
    if (calls.length >= 20) {
      return { calls, fetchedAt: new Date().toISOString(), source: "live", count: calls.length };
    }
  }
  return {
    calls: snapshot,
    fetchedAt: new Date().toISOString(),
    source: "snapshot",
    count: snapshot.length,
  };
}

type Cache = { data: CallsSyncResult; expiresAt: number };
const CACHE_KEY = Symbol.for("eurobangla.aws.callsCache");
const INFLIGHT_KEY = Symbol.for("eurobangla.aws.callsInflight");
type CacheScope = typeof globalThis & {
  [CACHE_KEY]?: Cache;
  [INFLIGHT_KEY]?: Promise<CallsSyncResult> | null;
};

async function getCachedCalls(force: boolean): Promise<CallsSyncResult> {
  const scope = globalThis as CacheScope;
  const cached = scope[CACHE_KEY];
  if (!force && cached && cached.expiresAt > Date.now()) return cached.data;
  if (!force && scope[INFLIGHT_KEY]) return scope[INFLIGHT_KEY]!;

  const request = loadCalls().then((data) => {
    scope[CACHE_KEY] = { data, expiresAt: Date.now() + CACHE_TTL_MS };
    return data;
  }).finally(() => {
    scope[INFLIGHT_KEY] = null;
  });

  scope[INFLIGHT_KEY] = request;
  return request;
}

/** Shared by the listCalls server function; returns live calls or the snapshot. */
export async function getLiveCallData(force = false): Promise<CallsSyncResult> {
  return getCachedCalls(force);
}

export const fetchLiveUniversityCalls = createServerFn({ method: "GET" }).handler(
  async (): Promise<CallsSyncResult> => getCachedCalls(false)
);

export const refreshUniversityCalls = createServerFn({ method: "POST" }).handler(
  async (): Promise<CallsSyncResult> => getCachedCalls(true)
);

export const getCallsSyncMeta = createServerFn({ method: "GET" }).handler(async () => {
  const data = await getCachedCalls(false);
  return { fetchedAt: data.fetchedAt, source: data.source, count: data.count };
});
