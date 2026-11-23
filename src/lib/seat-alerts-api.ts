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

export async function handleSeatAlertsApiRequest(request: Request): Promise<Response> {
  const origin = request.headers.get("origin");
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

  try {
    const rawBody = await request.text();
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

    const payloadString = JSON.stringify(parsedBody);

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
