/**
 * CEnT-S Seat Alerts Registration API Handler
 *
 * Handles POST /api/seat-alerts/register on https://it.alii.uk directly:
 * 1. Normalizes & validates Bangladeshi (`01[3-9]XXXXXXXX` / `8801...`) and E.164 numbers.
 * 2. Upserts the subscriber in Cloudflare D1 (`seat_alert_subscribers`), or optional
 *    explicitly configured Supabase / in-memory store (test fallback), so duplicate
 *    re-registrations update `full_name`, `email`, and `active = 1` without unique errors.
 * 3. Performs optional best-effort outbound sync to https://wp.alii.uk (`wacrm` v1 API)
 *    with non-blocking error handling so Meta test-mode restrictions or CRM outages
 *    never fail saving a student's alert subscription.
 */

import {
  normalizeSeatAlertPhone,
  type PhoneNormalizationResult,
} from "./seat-alerts-phone";

export const WP_CRM_BASE_URL = "https://wp.alii.uk";
export const SEAT_ALERTS_HELPLINE_WA_LINK = "https://wa.me/8801410005623?text=START";

export interface D1DatabaseLike {
  prepare(query: string): {
    bind(...values: unknown[]): {
      run(): Promise<{ meta?: { changes?: number } }>;
    };
    run(): Promise<{ meta?: { changes?: number } }>;
  };
}

export interface SeatAlertsEnv {
  DB?: D1DatabaseLike;
  WACRM_BASE_URL?: string;
  WACRM_API_KEY?: string;
  WACRM_SEND_CONFIRMATION?: string;
  SEAT_ALERTS_SUPABASE_URL?: string;
  SEAT_ALERTS_SUPABASE_SERVICE_KEY?: string;
  [key: string]: unknown;
}

export interface StoredSeatAlertSubscriber {
  phone: string;
  full_name: string | null;
  email: string | null;
  is_active: boolean;
  created_at: number;
  updated_at: number;
}

// In-memory store fallback when D1 is absent (local dev / Vitest unit tests)
const MEM_SUBSCRIBERS = new Map<string, StoredSeatAlertSubscriber>();

// In-memory sliding-window IP rate limiter: max 10 requests per 10 minutes
type RateLimitEntry = { count: number; windowStart: number };
const IP_RATE_LIMITS = new Map<string, RateLimitEntry>();
const MAX_REQUESTS_PER_WINDOW = 10;
const WINDOW_DURATION_MS = 10 * 60 * 1000;

export function resetSeatAlertsMemoryForTest(): void {
  MEM_SUBSCRIBERS.clear();
  IP_RATE_LIMITS.clear();
}

export function getSeatAlertsMemorySubscribersForTest(): Map<string, StoredSeatAlertSubscriber> {
  return MEM_SUBSCRIBERS;
}

export { normalizeSeatAlertPhone, type PhoneNormalizationResult };

function checkProxyIpRateLimit(ip: string): { allowed: boolean; resetMinutes: number } {
  const now = Date.now();
  const entry = IP_RATE_LIMITS.get(ip);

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

async function upsertSubscriberInD1(
  db: D1DatabaseLike,
  normalizedPhone: string,
  digitsOnly: string,
  fullName: string | null,
  email: string | null
): Promise<void> {
  const now = Date.now();

  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS seat_alert_subscribers (
        phone TEXT PRIMARY KEY,
        full_name TEXT,
        email TEXT,
        active INTEGER NOT NULL DEFAULT 1,
        created_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
      )`
    )
    .run();

  // Upsert canonical E.164 phone record cleanly
  await db
    .prepare(
      `INSERT INTO seat_alert_subscribers (phone, full_name, email, active, created_at)
       VALUES (?1, ?2, ?3, 1, ?4)
       ON CONFLICT(phone) DO UPDATE SET
         full_name = COALESCE(?2, seat_alert_subscribers.full_name),
         email = COALESCE(?3, seat_alert_subscribers.email),
         active = 1,
         created_at = ?4`
    )
    .bind(normalizedPhone, fullName, email, now)
    .run();

  // Remove any legacy digit-only duplicate (e.g. "8801635281552" alongside "+8801635281552")
  if (digitsOnly && digitsOnly !== normalizedPhone) {
    await db
      .prepare("DELETE FROM seat_alert_subscribers WHERE phone = ?1")
      .bind(digitsOnly)
      .run()
      .catch(() => {});
  }

  // Best-effort audit entry in bot conversations/messages tables if present in shared D1
  try {
    await db
      .prepare(
        `INSERT INTO conversations (phone, student_name, alerts_subscribed, bot_paused, last_message_at)
         VALUES (?1, ?2, 1, 0, ?3)
         ON CONFLICT(phone) DO UPDATE SET
           student_name = COALESCE(?2, conversations.student_name),
           alerts_subscribed = 1,
           last_message_at = ?3`
      )
      .bind(digitsOnly, fullName, now)
      .run();

    const note = `[CEnT-S Seat Alerts Registered]: ${fullName || "Student"} (${normalizedPhone})${email ? ` • Email: ${email}` : ""}`;
    await db
      .prepare(
        `INSERT INTO messages (phone, sender, body, msg_type, wa_message_id, model_used, timestamp)
         VALUES (?1, 'student', ?2, 'system', NULL, NULL, ?3)`
      )
      .bind(digitsOnly, note, now)
      .run();
  } catch {
    // Non-fatal if standalone D1 database does not have bot messaging tables
  }
}

async function unsubscribeInD1(
  db: D1DatabaseLike,
  normalizedPhone: string,
  digitsOnly: string
): Promise<boolean> {
  try {
    const res = await db
      .prepare("UPDATE seat_alert_subscribers SET active = 0 WHERE phone = ?1 OR phone = ?2")
      .bind(normalizedPhone, digitsOnly)
      .run();
    await db
      .prepare("UPDATE conversations SET alerts_subscribed = 0 WHERE phone = ?1 OR phone = ?2")
      .bind(digitsOnly, normalizedPhone)
      .run()
      .catch(() => {});
    return (res.meta?.changes || 0) > 0;
  } catch (err) {
    console.error("[seat-alerts] Failed to unsubscribe in D1:", err);
    throw err;
  }
}

async function upsertSubscriberInSupabase(
  supabaseUrl: string,
  serviceKey: string,
  normalizedPhone: string,
  fullName: string | null,
  email: string | null
): Promise<void> {
  const baseUrl = supabaseUrl.replace(/\/+$/, "");
  const res = await fetch(`${baseUrl}/rest/v1/seat_alert_subscribers?on_conflict=phone`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: JSON.stringify({
      phone: normalizedPhone,
      full_name: fullName,
      email,
      is_active: true,
    }),
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => "");
    throw new Error(`Supabase upsert failed (${res.status}): ${errBody.slice(0, 300)}`);
  }
}

async function syncToWpAliiCrm(
  env: SeatAlertsEnv | undefined,
  normalizedPhone: string,
  studentName: string,
  email: string | null
): Promise<{ synced: boolean; whatsappSent: boolean; reason?: string }> {
  const apiKey = typeof env?.WACRM_API_KEY === "string" ? env.WACRM_API_KEY.trim() : "";
  if (!apiKey) {
    return { synced: false, whatsappSent: false };
  }

  const baseUrl = (
    typeof env?.WACRM_BASE_URL === "string" && env.WACRM_BASE_URL.trim()
      ? env.WACRM_BASE_URL.trim()
      : WP_CRM_BASE_URL
  ).replace(/\/+$/, "");

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    // 1. Upsert contact and assign tag in https://wp.alii.uk (/api/v1/contacts)
    const contactRes = await fetch(`${baseUrl}/api/v1/contacts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
      },
      body: JSON.stringify({
        phone: normalizedPhone,
        name: studentName,
        ...(email ? { email } : {}),
        tags: ["CEnT-S Seat Alerts"],
      }),
      signal: controller.signal,
    });

    if (!contactRes.ok) {
      const errText = await contactRes.text().catch(() => "");
      console.error(
        `[seat-alerts] wp.alii.uk contact sync failed (${contactRes.status}): ${errText.slice(0, 400)}`
      );
      return {
        synced: false,
        whatsappSent: false,
        reason: `wp.alii.uk contact sync HTTP ${contactRes.status}`,
      };
    }

    const contactJson = (await contactRes.json().catch(() => ({}))) as {
      data?: { id?: string };
    };
    const contactId = contactJson?.data?.id;

    // 2. Optional WhatsApp confirmation only when explicitly enabled
    if (contactId && env?.WACRM_SEND_CONFIRMATION === "true") {
      const msgRes = await fetch(`${baseUrl}/api/v1/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
        },
        body: JSON.stringify({
          contact_id: contactId,
          message_type: "text",
          content_text:
            `✅ Thank you for registering for CEnT-S Seat Alerts!\n\n` +
            `Hi ${studentName}, your WhatsApp number (${normalizedPhone}) is now registered with Euro-Bangla Student Helpline (https://it.alii.uk).`,
        }),
        signal: controller.signal,
      });

      if (!msgRes.ok) {
        const msgErr = await msgRes.text().catch(() => "");
        // Meta test-mode / 24h window restrictions must NOT fail registration
        console.warn(
          `[seat-alerts] wp.alii.uk confirmation dispatch deferred (${msgRes.status}): ${msgErr.slice(0, 400)}`
        );
        return {
          synced: true,
          whatsappSent: false,
          reason: `WhatsApp confirmation deferred (${msgRes.status})`,
        };
      }

      return { synced: true, whatsappSent: true };
    }

    return { synced: true, whatsappSent: false };
  } catch (err) {
    console.error("[seat-alerts] wp.alii.uk outbound sync error:", err);
    return {
      synced: false,
      whatsappSent: false,
      reason: err instanceof Error ? err.message : "CRM sync error",
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function handleSeatAlertsApiRequest(
  request: Request,
  env?: SeatAlertsEnv,
  _ctx?: unknown
): Promise<Response> {
  const origin = request.headers.get("origin") || "";
  const referer = request.headers.get("referer") || "";

  // 1. Same-Origin & Referer Protection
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

  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: corsHeaders,
    });
  }

  if (request.method !== "POST") {
    return new Response(
      JSON.stringify({ ok: false, error: "Method Not Allowed" }),
      {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json", Allow: "POST, OPTIONS" },
      }
    );
  }

  // 2. Enforce request size (< 2KB)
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

  // 3. Enforce client IP rate limiting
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
        parsedBody = JSON.parse(rawBody) as Record<string, unknown>;
      } catch {
        return new Response(
          JSON.stringify({ ok: false, error: "Invalid JSON payload." }),
          {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
    }

    const rawAction = String(parsedBody["action"] || "").trim().toLowerCase();
    const rawPhone = String(parsedBody["phone"] || parsedBody["whatsapp"] || "");
    const normalizedResult = normalizeSeatAlertPhone(rawPhone);

    if (!normalizedResult.ok) {
      return new Response(
        JSON.stringify({ ok: false, code: "INVALID_PHONE", error: normalizedResult.error }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const normalizedPhone = normalizedResult.phone;
    const digitsOnly = normalizedResult.digits;

    // Handle unsubscribe action cleanly
    if (rawAction === "unsubscribe" || rawAction === "stop") {
      if (env?.DB) {
        await unsubscribeInD1(env.DB, normalizedPhone, digitsOnly);
      } else {
        const existing = MEM_SUBSCRIBERS.get(normalizedPhone);
        if (existing) {
          MEM_SUBSCRIBERS.set(normalizedPhone, {
            ...existing,
            is_active: false,
            updated_at: Date.now(),
          });
        }
      }
      return new Response(
        JSON.stringify({
          ok: true,
          phone: normalizedPhone,
          message: "Unsubscribed from seat alerts.",
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Validate optional email address explicitly
    const rawEmail = String(parsedBody["email"] ?? "").trim();
    let cleanEmail: string | null = null;
    if (rawEmail) {
      const candidate = rawEmail.slice(0, 100);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidate)) {
        return new Response(
          JSON.stringify({
            ok: false,
            code: "INVALID_EMAIL",
            error: "Please enter a valid email address.",
          }),
          {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
      cleanEmail = candidate;
    }

    const rawName = String(
      parsedBody["name"] || parsedBody["fullName"] || parsedBody["full_name"] || ""
    );
    const cleanName = rawName.replace(/<[^>]*>/g, "").trim().slice(0, 80);
    const studentName = cleanName || "Student";

    // Persist subscriber using upsert on normalized E.164 phone
    if (env?.DB) {
      await upsertSubscriberInD1(env.DB, normalizedPhone, digitsOnly, studentName, cleanEmail);
    } else if (
      typeof env?.SEAT_ALERTS_SUPABASE_URL === "string" &&
      env.SEAT_ALERTS_SUPABASE_URL &&
      typeof env?.SEAT_ALERTS_SUPABASE_SERVICE_KEY === "string" &&
      env.SEAT_ALERTS_SUPABASE_SERVICE_KEY
    ) {
      await upsertSubscriberInSupabase(
        env.SEAT_ALERTS_SUPABASE_URL,
        env.SEAT_ALERTS_SUPABASE_SERVICE_KEY,
        normalizedPhone,
        studentName,
        cleanEmail
      );
    } else {
      const now = Date.now();
      const prev = MEM_SUBSCRIBERS.get(normalizedPhone);
      MEM_SUBSCRIBERS.set(normalizedPhone, {
        phone: normalizedPhone,
        full_name: studentName || prev?.full_name || null,
        email: cleanEmail ?? prev?.email ?? null,
        is_active: true,
        created_at: prev?.created_at ?? now,
        updated_at: now,
      });
    }

    // Optional non-blocking sync to wp.alii.uk CRM
    const crmResult = await syncToWpAliiCrm(env, normalizedPhone, studentName, cleanEmail);

    return new Response(
      JSON.stringify({
        ok: true,
        phone: normalizedPhone,
        student_name: studentName,
        email: cleanEmail,
        whatsapp_sent: crmResult.whatsappSent,
        wa_sent: crmResult.whatsappSent,
        ...(crmResult.whatsappSent ? {} : { wa_link: SEAT_ALERTS_HELPLINE_WA_LINK }),
        message: crmResult.whatsappSent
          ? "Registered! Confirmation sent to your WhatsApp."
          : "Registration saved! Tap below to send START on WhatsApp so instant alerts reach your number.",
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (err) {
    console.error("[seat-alerts] Registration server error:", err);
    return new Response(
      JSON.stringify({
        ok: false,
        code: "SERVER_ERROR",
        error: "Server error while saving your alert subscription. Please try again shortly.",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
}
