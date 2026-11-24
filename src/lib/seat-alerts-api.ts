/**
 * Same-Origin Proxy Endpoint for CEnT-S Seat Alerts Registration
 *
 * Forwards requests server-to-server from https://it.alii.uk/api/seat-alerts/register
 * to https://wp.alii.uk/api/seat-alerts/register (with automatic fallback to
 * https://whatsapp-automations-bot.nurha2u8.workers.dev/api/seat-alerts/register).
 *
 * This completely avoids browser CORS restrictions, adblocker interception,
 * and CSP connect-src violations.
 */

export const PRIMARY_UPSTREAM_URL = "https://wp.alii.uk/api/seat-alerts/register";
export const FALLBACK_UPSTREAM_URL = "https://whatsapp-automations-bot.nurha2u8.workers.dev/api/seat-alerts/register";

// In-memory sliding-window IP rate limiter: max 3 requests per 10 minutes
type RateLimitEntry = { count: number; windowStart: number };
const IP_RATE_LIMITS = new Map<string, RateLimitEntry>();
const MAX_REQUESTS_PER_WINDOW = 3;
const WINDOW_DURATION_MS = 10 * 60 * 1000; // 10 minutes

function checkProxyIpRateLimit(ip: string): { allowed: boolean; resetMinutes: number } {
  const now = Date.now();
  const entry = IP_RATE_LIMITS.get(ip);

  // Clean old entries periodically
  if (IP_RATE_LIMITS.size > 1000) {
    for (const [key, val] of IP_RATE_LIMITS.entries()) {
      if (now - val.windowStart >= WINDOW_DURATION_MS) {
        IP_RATE_LIMITS.delete(key);
      }
    }
  }

  if (!entry || now - entry.windowStart >= WINDOW_DURATION_MS) {
    IP_RATE_LIMITS.set(ip, { count: 1, windowStart: now });
    return { allowed: true, resetMinutes: 10 };
  }

  if (entry.count >= MAX_REQUESTS_PER_WINDOW) {
    const remainingMs = entry.windowStart + WINDOW_DURATION_MS - now;
    return { allowed: false, resetMinutes: Math.max(1, Math.ceil(remainingMs / 60000)) };
  }

  entry.count += 1;
  return { allowed: true, resetMinutes: 10 };
}

export async function handleSeatAlertsApiRequest(request: Request): Promise<Response> {
  const origin = request.headers.get("origin") || "";
  const referer = request.headers.get("referer") || "";

  // 1. Same-Origin & Referer Protection: Only allow requests originating from it.alii.uk (or localhost in dev)
  const isAllowedOrigin =
    (!origin && !referer) ||
    origin.startsWith("https://it.alii.uk") ||
    origin.startsWith("http://localhost") ||
    origin.startsWith("http://127.0.0.1") ||
    referer.startsWith("https://it.alii.uk") ||
    referer.startsWith("http://localhost") ||
    referer.startsWith("http://127.0.0.1");

  if (!isAllowedOrigin) {
    return new Response(
      JSON.stringify({ ok: false, error: "Forbidden: Request origin not allowed." }),
      {
        status: 403,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  const corsHeaders: Record<string, string> = {
    "Access-Control-Allow-Origin": origin || "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  // Handle preflight OPTIONS
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: corsHeaders,
    });
  }

  // Only POST is permitted for registration
  if (request.method !== "POST") {
    return new Response(
      JSON.stringify({ ok: false, error: "Method Not Allowed" }),
      {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json", Allow: "POST, OPTIONS" },
      }
    );
  }

  // 2. Validate request body size (< 2KB = 2048 bytes)
  const contentLength = parseInt(request.headers.get("content-length") || "0", 10);
  if (contentLength > 2048) {
    return new Response(
      JSON.stringify({ ok: false, error: "Payload Too Large: Maximum allowed body size is 2KB." }),
      {
        status: 413,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  // 3. Enforce client IP rate limiting: max 3 requests per 10 minutes
  const clientIp =
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-real-ip") ||
    "anonymous-client";

  const rateLimit = checkProxyIpRateLimit(clientIp);
  if (!rateLimit.allowed) {
    return new Response(
      JSON.stringify({
        ok: false,
        error: `Too many registration attempts from this IP. Please try again in ${rateLimit.resetMinutes} minutes.`,
      }),
      {
        status: 429,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
          "Retry-After": String(rateLimit.resetMinutes * 60),
        },
      }
    );
  }

  try {
    const rawBody = await request.text();
    if (rawBody.length > 2048) {
      return new Response(
        JSON.stringify({ ok: false, error: "Payload Too Large: Maximum allowed body size is 2KB." }),
        {
          status: 413,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    let parsedBody: Record<string, unknown> = {};
    if (rawBody && rawBody.trim()) {
      try {
        parsedBody = JSON.parse(rawBody);
      } catch {
        return new Response(
          JSON.stringify({ ok: false, error: "Invalid JSON payload" }),
          {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
    }

    // 4. Strip unexpected fields: strictly forward only valid fields
    const sanitizedPayload: Record<string, unknown> = {
      phone: String(parsedBody["phone"] || parsedBody["whatsapp"] || "").trim(),
      name: String(parsedBody["name"] || parsedBody["fullName"] || parsedBody["full_name"] || "").replace(/<[^>]*>/g, "").trim().slice(0, 80),
      email: parsedBody["email"] ? String(parsedBody["email"]).trim().slice(0, 100) : undefined,
      action: parsedBody["action"] ? String(parsedBody["action"]).trim().toLowerCase() : undefined,
    };

    const payloadString = JSON.stringify(sanitizedPayload);

    // 1. Try Primary Upstream: https://wp.alii.uk/api/seat-alerts/register
    let upstreamRes: Response | null = null;
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);
      upstreamRes = await fetch(PRIMARY_UPSTREAM_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payloadString,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
    } catch (primaryErr) {
      console.warn("Primary seat-alerts upstream failed, trying fallback:", primaryErr);
    }

    // 2. Automatic fallback to workers.dev if primary failed or returned server error (status >= 500)
    if (!upstreamRes || upstreamRes.status >= 500) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000);
        upstreamRes = await fetch(FALLBACK_UPSTREAM_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payloadString,
          signal: controller.signal,
        });
        clearTimeout(timeoutId);
      } catch (fallbackErr) {
        console.error("Fallback seat-alerts upstream also failed:", fallbackErr);
      }
    }

    if (!upstreamRes) {
      return new Response(
        JSON.stringify({ ok: false, error: "Failed to connect to helpline server. Please try again." }),
        {
          status: 502,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const resText = await upstreamRes.text();
    return new Response(resText, {
      status: upstreamRes.status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: any) {
    console.error("Error in handleSeatAlertsApiRequest proxy:", err);
    return new Response(
      JSON.stringify({ ok: false, error: err?.message || "Internal server error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
}
