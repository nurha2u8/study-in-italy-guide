/**
 * CEnT-S Seat Alerts Registration API Handler
 *
 * Handles POST /api/seat-alerts/register directly on https://it.alii.uk:
 * 1. Normalizes & validates Bangladeshi (`01[3-9]XXXXXXXX` / `8801...`) and E.164 numbers.
 * 2. Upserts the subscriber in Cloudflare D1 (`seat_alert_subscribers`), or optional
 *    explicitly configured Supabase / in-memory store (test fallback), so duplicate
 *    re-registrations update `full_name`, `email`, and `active = 1` cleanly.
 * 3. Automatically dispatches an outbound WhatsApp Template confirmation message
 *    (`to: "8801XXXXXXXXX"`) via Meta Cloud API (with configurable utility template
 *    in env/D1 `bot_settings` or `hello_world` fallback) and optional `wp.alii.uk`
 *    CRM contact + template sync, logging exact upstream responses on error without
 *    blocking saving the subscription.
 */

import {
  normalizeSeatAlertPhone,
  type PhoneNormalizationResult,
} from "./seat-alerts-phone";

export const WP_CRM_BASE_URL = "https://wp.alii.uk";
export const META_GRAPH_API_VERSION = "v22.0";
export const DEFAULT_WHATSAPP_TEMPLATE = "hello_world";
export const DEFAULT_WHATSAPP_TEMPLATE_LANG = "en_US";

export interface D1DatabaseLike {
  prepare(query: string): {
    bind(...values: unknown[]): {
      run(): Promise<{ meta?: { changes?: number } }>;
      first?<T = Record<string, unknown>>(): Promise<T | null>;
    };
    run(): Promise<{ meta?: { changes?: number } }>;
    first?<T = Record<string, unknown>>(): Promise<T | null>;
  };
}

export interface SeatAlertsEnv {
  DB?: D1DatabaseLike;
  WHATSAPP_TOKEN?: string;
  PHONE_NUMBER_ID?: string;
  WHATSAPP_CONFIRM_TEMPLATE?: string;
  WHATSAPP_CONFIRM_TEMPLATE_LANG?: string;
  WACRM_BASE_URL?: string;
  WACRM_API_KEY?: string;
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

async function resolveConfirmationTemplateConfig(env: SeatAlertsEnv | undefined): Promise<{
  templateName: string;
  templateLang: string;
}> {
  let dbTemplate: string | null = null;
  let dbLang: string | null = null;

  if (env?.DB) {
    try {
      const stmt = env.DB.prepare(
        "SELECT value FROM bot_settings WHERE key = ?1"
      );
      const tStmt = stmt.bind("seat_alerts_template");
      if (typeof tStmt.first === "function") {
        const row = await tStmt.first<{ value?: string }>();
        if (row?.value?.trim()) dbTemplate = row.value.trim();
      }
      const lStmt = env.DB
        .prepare("SELECT value FROM bot_settings WHERE key = ?1")
        .bind("seat_alerts_template_lang");
      if (typeof lStmt.first === "function") {
        const row = await lStmt.first<{ value?: string }>();
        if (row?.value?.trim()) dbLang = row.value.trim();
      }
    } catch {
      // bot_settings lookup is optional
    }
  }

  const envTemplate =
    typeof env?.WHATSAPP_CONFIRM_TEMPLATE === "string" && env.WHATSAPP_CONFIRM_TEMPLATE.trim()
      ? env.WHATSAPP_CONFIRM_TEMPLATE.trim()
      : null;
  const envLang =
    typeof env?.WHATSAPP_CONFIRM_TEMPLATE_LANG === "string" && env.WHATSAPP_CONFIRM_TEMPLATE_LANG.trim()
      ? env.WHATSAPP_CONFIRM_TEMPLATE_LANG.trim()
      : null;

  return {
    templateName: envTemplate || dbTemplate || DEFAULT_WHATSAPP_TEMPLATE,
    templateLang: envLang || dbLang || DEFAULT_WHATSAPP_TEMPLATE_LANG,
  };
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

async function sendMetaTemplateConfirmation(
  phoneNumberId: string,
  token: string,
  recipientDigits: string,
  templateName: string,
  templateLang: string
): Promise<{ sent: boolean; messageId?: string; error?: string }> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const sendAttempt = async (name: string, lang: string) => {
      const res = await fetch(
        `https://graph.facebook.com/${META_GRAPH_API_VERSION}/${phoneNumberId}/messages`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            recipient_type: "individual",
            to: recipientDigits,
            type: "template",
            template: {
              name,
              language: { code: lang },
            },
          }),
          signal: controller.signal,
        }
      );
      const rawText = await res.text().catch(() => "");
      return { ok: res.ok, status: res.status, rawText };
    };

    let attempt = await sendAttempt(templateName, templateLang);

    // Fall back to Meta's built-in hello_world utility template if a custom template is missing/unapproved
    if (!attempt.ok && templateName !== DEFAULT_WHATSAPP_TEMPLATE) {
      console.error(
        `[seat-alerts] Meta template '${templateName}' (${templateLang}) failed (${attempt.status}): ${attempt.rawText}`
      );
      attempt = await sendAttempt(DEFAULT_WHATSAPP_TEMPLATE, DEFAULT_WHATSAPP_TEMPLATE_LANG);
    }

    if (!attempt.ok) {
      console.error(
        `[seat-alerts] Meta WhatsApp Cloud API failed for ${recipientDigits} (${attempt.status}): ${attempt.rawText}`
      );
      return {
        sent: false,
        error: `Meta HTTP ${attempt.status}: ${attempt.rawText.slice(0, 400)}`,
      };
    }

    const parsed = (() => {
      try {
        return JSON.parse(attempt.rawText) as { messages?: Array<{ id?: string }> };
      } catch {
        return {};
      }
    })();
    const messageId = parsed?.messages?.[0]?.id;

    return messageId ? { sent: true, messageId } : { sent: true };
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.error(`[seat-alerts] Meta WhatsApp Cloud API request error for ${recipientDigits}:`, err);
    return { sent: false, error: errMsg };
  } finally {
    clearTimeout(timeoutId);
  }
}

async function syncToWpAliiCrm(
  env: SeatAlertsEnv | undefined,
  normalizedPhone: string,
  studentName: string,
  email: string | null,
  shouldSendTemplateViaCrm: boolean,
  templateName: string,
  templateLang: string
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
    // 1. Create or find contact + assign "CEnT-S Seat Alerts" tag in https://wp.alii.uk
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

    const contactText = await contactRes.text().catch(() => "");
    if (!contactRes.ok) {
      console.error(
        `[seat-alerts] wp.alii.uk contact sync failed (${contactRes.status}): ${contactText.slice(0, 400)}`
      );
      return {
        synced: false,
        whatsappSent: false,
        reason: `wp.alii.uk contact sync HTTP ${contactRes.status}`,
      };
    }

    const contactJson = (() => {
      try {
        return JSON.parse(contactText) as { data?: { id?: string } };
      } catch {
        return {};
      }
    })();
    const contactId = contactJson?.data?.id;

    // 2. If Meta Cloud API wasn't invoked directly, send WhatsApp Template confirmation via wp.alii.uk
    if (shouldSendTemplateViaCrm && contactId) {
      const msgRes = await fetch(`${baseUrl}/api/v1/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
        },
        body: JSON.stringify({
          contact_id: contactId,
          message_type: "template",
          template_name: templateName,
          template_language: templateLang,
        }),
        signal: controller.signal,
      });

      if (!msgRes.ok) {
        const msgErr = await msgRes.text().catch(() => "");
        console.error(
          `[seat-alerts] wp.alii.uk template dispatch failed (${msgRes.status}): ${msgErr.slice(0, 400)}`
        );
        return {
          synced: true,
          whatsappSent: false,
          reason: `wp.alii.uk template HTTP ${msgRes.status}`,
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

    // Automatic outbound WhatsApp Template confirmation (8801XXXXXXXXX format)
    const { templateName, templateLang } = await resolveConfirmationTemplateConfig(env);
    let whatsappSent = false;

    const waToken = typeof env?.WHATSAPP_TOKEN === "string" ? env.WHATSAPP_TOKEN.trim() : "";
    const waPhoneId = typeof env?.PHONE_NUMBER_ID === "string" ? env.PHONE_NUMBER_ID.trim() : "";

    if (waToken && waPhoneId) {
      const metaRes = await sendMetaTemplateConfirmation(
        waPhoneId,
        waToken,
        digitsOnly,
        templateName,
        templateLang
      );
      whatsappSent = metaRes.sent;
      if (metaRes.sent && env?.DB) {
        try {
          await env.DB
            .prepare(
              `INSERT INTO messages (phone, sender, body, msg_type, wa_message_id, model_used, timestamp)
               VALUES (?1, 'ai', ?2, 'text', ?3, NULL, ?4)`
            )
            .bind(
              digitsOnly,
              `[Template: ${templateName}] CEnT-S Seat Alerts confirmation sent.`,
              metaRes.messageId || null,
              Date.now()
            )
            .run();
        } catch {
          // Non-fatal if standalone D1 doesn't have bot messages table
        }
      }
    }

    // Optional wp.alii.uk CRM contact sync + fallback template send if Meta wasn't called directly
    const crmResult = await syncToWpAliiCrm(
      env,
      normalizedPhone,
      studentName,
      cleanEmail,
      !whatsappSent,
      templateName,
      templateLang
    );
    if (crmResult.whatsappSent) {
      whatsappSent = true;
    }

    return new Response(
      JSON.stringify({
        ok: true,
        phone: normalizedPhone,
        whatsapp_digits: digitsOnly,
        student_name: studentName,
        email: cleanEmail,
        whatsapp_sent: whatsappSent,
        wa_sent: whatsappSent,
        message: "Alerts activated! A confirmation has been sent to your WhatsApp.",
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
