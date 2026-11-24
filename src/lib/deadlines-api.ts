import { getLiveCallData, AWS_UNIVERSITY_LIST_URL } from "./aws-sync";
import { callStatus, daysLeft, type CallRow } from "./deadlines";

export interface DeadlinesApiResponse {
  success: boolean;
  source: string;
  last_synced_at: string;
  total_calls: number;
  open_count: number;
  upcoming_count: number;
  closed_count: number;
  total_universities: number;
  open_universities: number;
  upcoming_universities: number;
  closed_universities: number;
  calls: Array<{
    num?: number | undefined;
    university_name: string;
    university_slug: string;
    call_name: string;
    level: string;
    open_date: string | null;
    close_date: string | null;
    open_date_str: string | null;
    deadline_str: string | null;
    fee: string | null;
    certificate: string | null;
    portal_url: string | null;
    tutorial_url?: string | null | undefined;
    status: string;
    days_left: number | null;
  }>;
}

export async function handleDeadlinesApiRequest(
  request: Request,
  _env?: unknown,
  ctx?: any
): Promise<Response> {
  const url = new URL(request.url);

  // 1. Handle CORS preflight
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    });
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(JSON.stringify({ error: "Method Not Allowed" }), {
      status: 405,
      headers: {
        "Content-Type": "application/json",
        Allow: "GET, HEAD, OPTIONS",
        "Access-Control-Allow-Origin": "*",
      },
    });
  }

  // 2. Fetch live or cached data
  const force = url.searchParams.get("force") === "true";
  const syncResult = await getLiveCallData(force);

  // If data is older than 15 minutes, trigger background sync via ctx.waitUntil
  const lastFetched = new Date(syncResult.fetchedAt).getTime();
  const isStale = Date.now() - lastFetched > 15 * 60 * 1000;
  if (isStale && ctx && typeof ctx.waitUntil === "function") {
    ctx.waitUntil(getLiveCallData(true));
  }

  const callsWithComputed = syncResult.calls.map((c) => {
    const st = callStatus(c);
    const left = daysLeft(c.close_date);
    return {
      num: c.num,
      university_name: c.university_name || c.university_slug,
      university_slug: c.university_slug,
      call_name: c.call_name,
      level: c.level || "Bachelor & Master",
      open_date: c.open_date,
      close_date: c.close_date,
      open_date_str: c.open_date_str || null,
      deadline_str: c.deadline_str || null,
      fee: c.fee || null,
      certificate: c.certificate || null,
      portal_url: c.portal_url || null,
      tutorial_url: c.tutorial_url || null,
      status:
        st === "open"
          ? "Open"
          : st === "soon"
            ? "Opening Soon"
            : st === "upcoming"
              ? "Upcoming"
              : st === "closed"
                ? "Closed"
                : "TBA",
      days_left: left,
    };
  });

  const openCount = callsWithComputed.filter((c) => c.status === "Open").length;
  const upcomingCount = callsWithComputed.filter(
    (c) => c.status === "Upcoming" || c.status === "Opening Soon"
  ).length;
  const closedCount = callsWithComputed.filter((c) => c.status === "Closed").length;

  // University-level status aggregation (57 unique universities)
  const uniMap = new Map<string, typeof callsWithComputed>();
  for (const c of callsWithComputed) {
    const u = c.university_name || c.university_slug;
    if (!uniMap.has(u)) uniMap.set(u, []);
    uniMap.get(u)!.push(c);
  }
  let openUnis = 0;
  let upUnis = 0;
  let closedUnis = 0;
  for (const [, calls] of uniMap.entries()) {
    const hasOpen = calls.some((c) => c.status === "Open");
    const hasUpcoming = calls.some((c) => c.status === "Opening Soon" || c.status === "Upcoming");
    if (hasOpen) openUnis++;
    else if (hasUpcoming) upUnis++;
    else closedUnis++;
  }

  const responsePayload: DeadlinesApiResponse = {
    success: true,
    source: AWS_UNIVERSITY_LIST_URL,
    last_synced_at: syncResult.fetchedAt,
    total_calls: callsWithComputed.length,
    open_count: openCount,
    upcoming_count: upcomingCount,
    closed_count: closedCount,
    total_universities: uniMap.size,
    open_universities: openUnis,
    upcoming_universities: upUnis,
    closed_universities: closedUnis,
    calls: callsWithComputed,
  };

  return new Response(JSON.stringify(responsePayload), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=300, s-maxage=900, stale-while-revalidate=1800",
    },
  });
}
