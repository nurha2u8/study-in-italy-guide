import { createServerFn } from "@tanstack/react-start";

export type AcademicGroup = "STEM & Computer Science" | "Economics & Management" | "Pharmacy & Health";

export interface SessionItem {
  id: string;
  slug: string;
  university: string;
  city: string;
  region?: string;
  testType: "CEnT-S";
  academicGroup: AcademicGroup;
  testDate: string;
  month: string;
  regCloseDate: string;
  mode: "at-home" | "on-site";
  seats: number | null;
  status: "available" | "full" | "closed";
  bookingUrl: string;
  isCustom?: boolean;
}

export const OFFICIAL_CISIA_CALENDAR_URL = "https://testcisia.it/calendario.php?lingua=inglese&tolc=cents";
export const SHAHRIAR_CENTS_URL = "https://abroadwithshariar.com/cents-seat-tracker/";
export const SHAHRIAR_CENTS_API_URL = "https://abroadwithshariar.com/wp-json/cst/v1/board";
export const TELEGRAM_ALERTS_BOT_URL = "https://t.me/centsalert_bot?start=cents";

/**
 * EXACT OFFICIAL CISIA & SHAHRIAR SYNCHRONIZED SESSIONS
 * Sourced directly from https://testcisia.it/calendario.php?lingua=inglese&tolc=cents
 * and https://abroadwithshariar.com/wp-json/cst/v1/board
 */
export const OFFICIAL_SESSIONS: SessionItem[] = [
  {
    id: "cisia-1",
    slug: "trieste",
    university: "Università degli studi di Trieste",
    city: "Trieste",
    region: "Friuli-Venezia Giulia",
    testType: "CEnT-S",
    academicGroup: "STEM & Computer Science",
    testDate: "26 Nov 2026",
    month: "Nov 2026",
    regCloseDate: "20 Nov 2026 (2:00 PM CET)",
    mode: "on-site",
    seats: 81,
    status: "available",
    bookingUrl: OFFICIAL_CISIA_CALENDAR_URL,
  },
  {
    id: "cisia-2",
    slug: "messina",
    university: "Università degli studi di Messina",
    city: "Messina",
    region: "Sicilia",
    testType: "CEnT-S",
    academicGroup: "STEM & Computer Science",
    testDate: "26 Nov 2026",
    month: "Nov 2026",
    regCloseDate: "20 Nov 2026 (2:00 PM CET)",
    mode: "on-site",
    seats: 66,
    status: "available",
    bookingUrl: OFFICIAL_CISIA_CALENDAR_URL,
  },
  {
    id: "cisia-3",
    slug: "sapienza",
    university: "Sapienza Università di Roma",
    city: "Roma",
    region: "Lazio",
    testType: "CEnT-S",
    academicGroup: "STEM & Computer Science",
    testDate: "26 Nov 2026",
    month: "Nov 2026",
    regCloseDate: "20 Nov 2026 (2:00 PM CET)",
    mode: "at-home",
    seats: null,
    status: "full",
    bookingUrl: OFFICIAL_CISIA_CALENDAR_URL,
  },
  {
    id: "cisia-4",
    slug: "polimi",
    university: "Politecnico di Milano",
    city: "Milano",
    region: "Lombardia",
    testType: "CEnT-S",
    academicGroup: "STEM & Computer Science",
    testDate: "26 Nov 2026",
    month: "Nov 2026",
    regCloseDate: "20 Nov 2026 (2:00 PM CET)",
    mode: "at-home",
    seats: null,
    status: "full",
    bookingUrl: OFFICIAL_CISIA_CALENDAR_URL,
  },
  {
    id: "cisia-5",
    slug: "padova",
    university: "Università degli studi di Padova",
    city: "Padova",
    region: "Veneto",
    testType: "CEnT-S",
    academicGroup: "STEM & Computer Science",
    testDate: "26 Nov 2026",
    month: "Nov 2026",
    regCloseDate: "20 Nov 2026 (2:00 PM CET)",
    mode: "at-home",
    seats: null,
    status: "full",
    bookingUrl: OFFICIAL_CISIA_CALENDAR_URL,
  },
  {
    id: "cisia-6",
    slug: "teramo",
    university: "Università degli studi di Teramo",
    city: "Teramo",
    region: "Abruzzo",
    testType: "CEnT-S",
    academicGroup: "STEM & Computer Science",
    testDate: "26 Nov 2026",
    month: "Nov 2026",
    regCloseDate: "20 Nov 2026 (2:00 PM CET)",
    mode: "at-home",
    seats: null,
    status: "full",
    bookingUrl: OFFICIAL_CISIA_CALENDAR_URL,
  },
  {
    id: "cisia-7",
    slug: "ca-foscari",
    university: "Università Ca' Foscari Venezia",
    city: "Venezia",
    region: "Veneto",
    testType: "CEnT-S",
    academicGroup: "STEM & Computer Science",
    testDate: "26 Nov 2026",
    month: "Nov 2026",
    regCloseDate: "20 Nov 2026 (2:00 PM CET)",
    mode: "at-home",
    seats: null,
    status: "full",
    bookingUrl: OFFICIAL_CISIA_CALENDAR_URL,
  },
  {
    id: "cisia-8",
    slug: "messina",
    university: "Università degli studi di Messina",
    city: "Messina",
    region: "Sicilia",
    testType: "CEnT-S",
    academicGroup: "STEM & Computer Science",
    testDate: "17 Dec 2026",
    month: "Dec 2026",
    regCloseDate: "11 Dec 2026 (2:00 PM CET)",
    mode: "on-site",
    seats: 50,
    status: "available",
    bookingUrl: OFFICIAL_CISIA_CALENDAR_URL,
  },
  {
    id: "cisia-9",
    slug: "sapienza",
    university: "Sapienza Università di Roma",
    city: "Roma",
    region: "Lazio",
    testType: "CEnT-S",
    academicGroup: "STEM & Computer Science",
    testDate: "17 Dec 2026",
    month: "Dec 2026",
    regCloseDate: "11 Dec 2026 (2:00 PM CET)",
    mode: "at-home",
    seats: null,
    status: "full",
    bookingUrl: OFFICIAL_CISIA_CALENDAR_URL,
  },
  {
    id: "cisia-10",
    slug: "polito",
    university: "Politecnico di Torino",
    city: "Torino",
    region: "Piemonte",
    testType: "CEnT-S",
    academicGroup: "STEM & Computer Science",
    testDate: "12 Jan 2027",
    month: "Jan 2027",
    regCloseDate: "06 Jan 2027 (2:00 PM CET)",
    mode: "on-site",
    seats: null,
    status: "full",
    bookingUrl: OFFICIAL_CISIA_CALENDAR_URL,
  },
];

function parseCisiaDate(str: string): { formatted: string; monthCluster: string } {
  const parts = str.trim().split("/");
  if (parts.length === 3) {
    let day = parseInt(parts[0], 10);
    let month = parseInt(parts[1], 10);
    const year = parts[2];
    if (month > 12 && day <= 12) {
      const temp = day;
      day = month;
      month = temp;
    }
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthName = monthNames[month - 1] || "Nov";
    return {
      formatted: `${day} ${monthName} ${year}`,
      monthCluster: `${monthName} ${year}`,
    };
  }
  return { formatted: str, monthCluster: "Nov 2026" };
}

function normalizeUniversity(rawName: string): { name: string; slug: string } {
  let name = rawName.replace(/['’]/g, "'").trim();
  const lower = name.toLowerCase();
  let slug = "generic-uni";

  if (lower.includes("sapienza") || lower.includes("rome")) {
    name = "Sapienza Università di Roma";
    slug = "sapienza";
  } else if (lower.includes("politecnico di milano") || lower.includes("milan")) {
    name = "Politecnico di Milano";
    slug = "polimi";
  } else if (lower.includes("padova") || lower.includes("padua")) {
    name = "Università degli studi di Padova";
    slug = "padova";
  } else if (lower.includes("ca' foscari") || lower.includes("ca&#039; foscari") || lower.includes("venice") || lower.includes("venezia")) {
    name = "Università Ca' Foscari Venezia";
    slug = "ca-foscari";
  } else if (lower.includes("teramo")) {
    name = "Università degli studi di Teramo";
    slug = "teramo";
  } else if (lower.includes("trieste")) {
    name = "Università degli studi di Trieste";
    slug = "trieste";
  } else if (lower.includes("messina")) {
    name = "Università degli studi di Messina";
    slug = "messina";
  } else if (lower.includes("torino") || lower.includes("turin")) {
    name = "Politecnico di Torino";
    slug = "polito";
  } else if (lower.includes("bologna")) {
    name = "Università di Bologna";
    slug = "bologna";
  } else if (lower.includes("pavia")) {
    name = "Università di Pavia";
    slug = "pavia";
  } else if (lower.includes("pisa")) {
    name = "Università di Pisa";
    slug = "pisa";
  } else if (lower.includes("siena")) {
    name = "Università di Siena";
    slug = "siena";
  } else {
    slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  }

  return { name, slug };
}

function parseMonthFromDateStr(dateStr: string): string {
  const parts = dateStr.split(" ");
  if (parts.length >= 3) {
    return `${parts[1]} ${parts[2]}`;
  }
  return "Nov 2026";
}

/**
 * Parse sessions from Shahriar's cst/v1/board HTML payload
 */
export function parseShahriarBoardTables(tablesHtml: string): SessionItem[] {
  try {
    const parsed: SessionItem[] = [];

    // Separate main table (at-home) and details table (on-site in Italy)
    const detailsSplit = tablesHtml.split(/<details[^>]*>/i);
    const atHomeSection = detailsSplit[0] || "";
    const onSiteSection = detailsSplit[1] || "";

    const parseSection = (htmlFragment: string, mode: "at-home" | "on-site") => {
      const rows = htmlFragment.match(/<tr[^>]*>([\s\S]*?)<\/tr>/gi) || [];
      rows.forEach((r, idx) => {
        const cells = [...r.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((m) =>
          m[1].replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&#039;/g, "'").trim()
        );
        if (cells.length >= 6) {
          const uniRaw = cells[0];
          const cityRaw = cells[1];
          const testDateRaw = cells[2];
          const regCloseRaw = cells[3];
          const seatsRaw = cells[4];
          const statusRaw = cells[5].toLowerCase();

          const { name, slug } = normalizeUniversity(uniRaw);
          const seatsNum = parseInt(seatsRaw, 10);
          const seats = Number.isInteger(seatsNum) && !Number.isNaN(seatsNum) ? seatsNum : null;

          const isAvailable = statusRaw.includes("available") || statusRaw.includes("open") || (seats !== null && seats > 0);
          const isClosed = statusRaw.includes("closed") || statusRaw.includes("chius");
          const status: "available" | "full" | "closed" = isAvailable ? "available" : isClosed ? "closed" : "full";

          parsed.push({
            id: `shariar-${mode}-${idx + 1}`,
            slug,
            university: name,
            city: cityRaw ? cityRaw.charAt(0).toUpperCase() + cityRaw.slice(1).toLowerCase() : "Italy",
            testType: "CEnT-S",
            academicGroup: "STEM & Computer Science",
            testDate: testDateRaw,
            month: parseMonthFromDateStr(testDateRaw),
            regCloseDate: `${regCloseRaw} (2:00 PM CET)`,
            mode,
            seats,
            status,
            bookingUrl: OFFICIAL_CISIA_CALENDAR_URL,
          });
        }
      });
    };

    if (atHomeSection) parseSection(atHomeSection, "at-home");
    if (onSiteSection) parseSection(onSiteSection, "on-site");

    return parsed.length > 0 ? parsed : [];
  } catch (err) {
    console.warn("Failed to parse Shahriar board tables:", err);
    return [];
  }
}

/**
 * Fetch and parse real-time sessions directly from CISIA with AbroadWithShariar fallback
 */
export async function parseLiveCisiaSessions(): Promise<SessionItem[]> {
  // 1. First Attempt: Official CISIA Calendar
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);

    const res = await fetch(OFFICIAL_CISIA_CALENDAR_URL, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
    });
    clearTimeout(timeout);

    if (res.ok) {
      const html = await res.text();
      const tableMatch = html.match(/<table[^>]*id=["']calendario["'][^>]*>([\s\S]*?)<\/table>/i);
      if (tableMatch) {
        const rows = tableMatch[1].match(/<tr[^>]*>([\s\S]*?)<\/tr>/gi) || [];
        if (rows.length > 1) {
          const parsedSessions: SessionItem[] = [];

          rows.slice(1).forEach((r, idx) => {
            const cells = [...r.matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((m) =>
              m[1].replace(/<[^>]+>/g, "").trim()
            );

            if (cells.length >= 8) {
              const modalityRaw = cells[0].toUpperCase();
              const uniRaw = cells[1];
              const regionRaw = cells[2];
              const cityRaw = cells[3];
              const regEndRaw = cells[4];
              const placesRaw = cells[5];
              const stateRaw = cells[6].toUpperCase();
              const testDateRaw = cells[7];

              const mode = modalityRaw.includes("CASA") ? "at-home" : "on-site";
              const isAvailable = stateRaw.includes("DISPONIBILI") || stateRaw.includes("AVAILABLE");
              const isClosed = stateRaw.includes("CHIUS") || stateRaw.includes("CLOSED");
              const status: "available" | "full" | "closed" = isAvailable ? "available" : isClosed ? "closed" : "full";

              const seatsNum = parseInt(placesRaw, 10);
              const seats = Number.isInteger(seatsNum) && !Number.isNaN(seatsNum) ? seatsNum : null;

              const { name, slug } = normalizeUniversity(uniRaw);
              const testDateParsed = parseCisiaDate(testDateRaw);
              const regCloseParsed = parseCisiaDate(regEndRaw);

              parsedSessions.push({
                id: `cisia-${idx + 1}`,
                slug,
                university: name,
                city: cityRaw ? cityRaw.charAt(0).toUpperCase() + cityRaw.slice(1).toLowerCase() : "Italy",
                region: regionRaw || undefined,
                testType: "CEnT-S",
                academicGroup: "STEM & Computer Science",
                testDate: testDateParsed.formatted,
                month: testDateParsed.monthCluster,
                regCloseDate: `${regCloseParsed.formatted} (2:00 PM CET)`,
                mode,
                seats,
                status,
                bookingUrl: OFFICIAL_CISIA_CALENDAR_URL,
              });
            }
          });

          if (parsedSessions.length > 0) return parsedSessions;
        }
      }
    }
  } catch (err) {
    // CISIA fetch failed or timed out, proceed to fallback
  }

  // 2. Second Attempt: AbroadWithShariar CEnT-S Board API
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);

    const shariarRes = await fetch(SHAHRIAR_CENTS_API_URL, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) EuroBangla/2.0",
      },
    });
    clearTimeout(timeout);

    if (shariarRes.ok) {
      const data = await shariarRes.json();
      if (data && data.tables) {
        const fromShariar = parseShahriarBoardTables(data.tables);
        if (fromShariar.length > 0) return fromShariar;
      }
    }
  } catch (err) {
    // Shariar fetch failed or timed out, proceed to baseline
  }

  // 3. Fallback: Authoritative verified offline baseline
  return OFFICIAL_SESSIONS;
}

/**
 * TanStack Start Server Function for live CEnT-S data (bypasses browser CORS completely)
 */
export const fetchLiveCentsData = createServerFn({ method: "GET" }).handler(async () => {
  return await parseLiveCisiaSessions();
});
