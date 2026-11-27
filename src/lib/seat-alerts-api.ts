/**
 * CEnT-S Seat Alerts Registration & Cron Notifier Handler
 *
 * Handles POST /api/seat-alerts/register & scheduled @CASA seat alerts directly on https://it.alii.uk:
 * 1. Normalizes & validates Bangladeshi (`01[3-9]XXXXXXXX` / `8801...`) and E.164 numbers:
 *    - `phone` (e.g. "+8801635281552") for D1 / Supabase / wp.alii.uk CRM storage
 *    - `digits` (e.g. "8801635281552") for Meta WhatsApp Cloud API `to` field
 * 2. Upserts subscriber in Cloudflare D1 (`seat_alert_subscribers`) + optional Supabase upsert,
 *    and syncs subscriber contact + tag `"cents-seat-alert"` to wp.alii.uk (`wacrm` v1 API).
 * 3. Sends both instant confirmation and scheduled @CASA seat-opening alerts via Meta Cloud API
 *    Template Message (`type: "template"`, selecting approved WABA custom template with graceful
 *    fallback to `hello_world` `en_US`), logging exact `wamid` or Meta/CRM error responses into
 *    D1 `messages` and server logs.
 */

import {
  normalizeSeatAlertPhone,
  type PhoneNormalizationResult,
} from "./seat-alerts-phone";
import { OFFICIAL_CISIA_CALENDAR_URL, parseCisiaAtHomeSessions } from "./cents";
import { getServerEnv } from "./server-env";

export const WP_CRM_BASE_URL = "https://wp.alii.uk";
export const META_GRAPH_API_VERSION = "v22.0";
export const DEFAULT_WHATSAPP_TEMPLATE = "hello_world";
export const DEFAULT_WHATSAPP_TEMPLATE_LANG = "en_US";
export const CENTS_CRM_TAG = "cents-seat-alert";

export interface D1PreparedStatementLike {
  bind(...values: unknown[]): D1PreparedStatementLike;
  run(): Promise<{ meta?: { changes?: number } }>;
  first?<T = Record<string, unknown>>(): Promise<T | null>;
  all?<T = Record<string, unknown>>(): Promise<{ results?: T[] }>;
}

export interface D1DatabaseLike {
  prepare(query: string): D1PreparedStatementLike;
}

export interface SeatAlertsEnv {
  DB?: D1DatabaseLike;
  WHATSAPP_TOKEN?: string;
  PHONE_NUMBER_ID?: string;
  WABA_ID?: string;
  WHATSAPP_CONFIRM_TEMPLATE?: string;
  WHATSAPP_CONFIRM_TEMPLATE_LANG?: string;
  WHATSAPP_ALERT_TEMPLATE?: string;
  WHATSAPP_ALERT_TEMPLATE_LANG?: string;
  WACRM_API_URL?: string;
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

interface ResolvedTemplateConfig {
  templateName: string;
  templateLang: string;
}

interface MetaTemplateSendResult {
  sent: boolean;
  messageId?: string;
  templateUsed: string;
  httpStatus?: number;
  responseBody?: string;
  error?: string;
}

// In-memory store fallback when D1 is absent (local dev / Vitest unit tests)
const MEM_SUBSCRIBERS = new Map<string, StoredSeatAlertSubscriber>();

// In-memory sliding-window IP rate limiter: max 10 requests per 10 minutes
type RateLimitEntry = { count: number; windowStart: number };
const IP_RATE_LIMITS = new Map<string, RateLimitEntry>();
const MAX_REQUESTS_PER_WINDOW = 10;
const WINDOW_DURATION_MS = 10 * 60 * 1000;

// Short-lived cache for approved WABA templates (5 min)
let WABA_TEMPLATE_CACHE: {
  wabaId: string;
  expiresAt: number;
  templates: Array<{ name: string; language: string; status: string; category: string }>;
} | null = null;

export function resetSeatAlertsMemoryForTest(): void {
  MEM_SUBSCRIBERS.clear();
  IP_RATE_LIMITS.clear();
  WABA_TEMPLATE_CACHE = null;
}

export function getSeatAlertsMemorySubscribersForTest(): Map<string, StoredSeatAlertSubscriber> {
  return MEM_SUBSCRIBERS;
}

export { normalizeSeatAlertPhone, type PhoneNormalizationResult };

function readConfigValue(env: SeatAlertsEnv | undefined, key: string): string {
  const fromEnv = env?.[key];
  if (typeof fromEnv === "string" && fromEnv.trim()) {
    return fromEnv.trim();
  }
  const fromRuntime = getServerEnv(key);
  return typeof fromRuntime === "string" ? fromRuntime.trim() : "";
}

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

async function discoverApprovedWabaTemplate(
  wabaId: string,
  token: string,
  purpose: "confirm" | "alert"
): Promise<ResolvedTemplateConfig | null> {
  if (!wabaId || !token) return null;

  const now = Date.now();
  if (!WABA_TEMPLATE_CACHE || WABA_TEMPLATE_CACHE.wabaId !== wabaId || WABA_TEMPLATE_CACHE.expiresAt <= now) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4000);
      const res = await fetch(
        `https://graph.facebook.com/${META_GRAPH_API_VERSION}/${wabaId}/message_templates?fields=name,language,status,category&limit=50`,
        {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        }
      ).finally(() => clearTimeout(timer));

      if (!res.ok) return null;
      const json = (await res.json().catch(() => ({}))) as {
        data?: Array<{ name?: string; language?: string; status?: string; category?: string }>;
      };
      const approved = (json.data || [])
        .filter((t) => t.status === "APPROVED" && t.name)
        .map((t) => ({
          name: String(t.name),
          language: String(t.language || DEFAULT_WHATSAPP_TEMPLATE_LANG),
          status: String(t.status || ""),
          category: String(t.category || ""),
        }));

      WABA_TEMPLATE_CACHE = {
        wabaId,
        expiresAt: now + 5 * 60 * 1000,
        templates: approved,
      };
    } catch {
      return null;
    }
  }

  const approved = WABA_TEMPLATE_CACHE?.templates || [];
  const preferredPattern =
    purpose === "alert"
      ? /(cents|seat|alert)/i
      : /(cents.*confirm|seat.*confirm|seat_alert|cents)/i;
  const customMatch = approved.find(
    (t) => t.name !== DEFAULT_WHATSAPP_TEMPLATE && preferredPattern.test(t.name)
  );
  if (customMatch) {
    return { templateName: customMatch.name, templateLang: customMatch.language };
  }
  const anyHello = approved.find((t) => t.name === DEFAULT_WHATSAPP_TEMPLATE);
  if (anyHello) {
    return { templateName: anyHello.name, templateLang: anyHello.language };
  }
  return null;
}

async function resolveConfirmationTemplateConfig(
  env: SeatAlertsEnv | undefined,
  purpose: "confirm" | "alert" = "confirm"
): Promise<ResolvedTemplateConfig> {
  let dbTemplate: string | null = null;
  let dbLang: string | null = null;

  if (env?.DB) {
    try {
      const tKey = purpose === "alert" ? "seat_alerts_alert_template" : "seat_alerts_template";
      const lKey = purpose === "alert" ? "seat_alerts_alert_template_lang" : "seat_alerts_template_lang";

      const tStmt = env.DB.prepare("SELECT value FROM bot_settings WHERE key = ?1").bind(tKey);
      if (typeof tStmt.first === "function") {
        const row = await tStmt.first<{ value?: string }>();
        if (row?.value?.trim()) dbTemplate = row.value.trim();
      }
      const lStmt = env.DB.prepare("SELECT value FROM bot_settings WHERE key = ?1").bind(lKey);
      if (typeof lStmt.first === "function") {
        const row = await lStmt.first<{ value?: string }>();
        if (row?.value?.trim()) dbLang = row.value.trim();
      }
    } catch {
      // bot_settings lookup is optional
    }
  }

  const envTemplateKey = purpose === "alert" ? "WHATSAPP_ALERT_TEMPLATE" : "WHATSAPP_CONFIRM_TEMPLATE";
  const envLangKey = purpose === "alert" ? "WHATSAPP_ALERT_TEMPLATE_LANG" : "WHATSAPP_CONFIRM_TEMPLATE_LANG";

  const envTemplate = readConfigValue(env, envTemplateKey) || readConfigValue(env, "WHATSAPP_CONFIRM_TEMPLATE");
  const envLang = readConfigValue(env, envLangKey) || readConfigValue(env, "WHATSAPP_CONFIRM_TEMPLATE_LANG");

  if (envTemplate || dbTemplate) {
    return {
      templateName: envTemplate || dbTemplate || DEFAULT_WHATSAPP_TEMPLATE,
      templateLang: envLang || dbLang || DEFAULT_WHATSAPP_TEMPLATE_LANG,
    };
  }

  // Optional WABA dynamic template discovery when WABA_ID is configured
  const wabaId = readConfigValue(env, "WABA_ID");
  const waToken = readConfigValue(env, "WHATSAPP_TOKEN");
  if (wabaId && waToken) {
    const discovered = await discoverApprovedWabaTemplate(wabaId, waToken, purpose);
    if (discovered) return discovered;
  }

  return {
    templateName: DEFAULT_WHATSAPP_TEMPLATE,
    templateLang: DEFAULT_WHATSAPP_TEMPLATE_LANG,
  };
}

async function logSeatAlertMessage(
  db: D1DatabaseLike | undefined,
  digitsOnly: string,
  sender: "student" | "ai",
  body: string,
  msgType: "text" | "system" | "error",
  waMessageId: string | null
): Promise<void> {
  if (!db) return;
  try {
    await db
      .prepare(
        `INSERT INTO messages (phone, sender, body, msg_type, wa_message_id, model_used, timestamp)
         VALUES (?1, ?2, ?3, ?4, ?5, NULL, ?6)`
      )
      .bind(digitsOnly, sender, body.slice(0, 1500), msgType, waMessageId, Date.now())
      .run();
  } catch {
    // Non-fatal if standalone D1 database does not contain bot messages table
  }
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

  // Upsert conversation row and log registration event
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
    await logSeatAlertMessage(db, digitsOnly, "student", note, "system", null);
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
): Promise<MetaTemplateSendResult> {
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
      return { ok: res.ok, status: res.status, rawText, templateUsed: name };
    };

    let attempt = await sendAttempt(templateName, templateLang);

    // Gracefully fall back to Meta's approved `hello_world` utility template if custom template fails/is pending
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
        templateUsed: attempt.templateUsed,
        httpStatus: attempt.status,
        responseBody: attempt.rawText,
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

    console.log(
      `[seat-alerts] Meta WhatsApp Cloud API delivered template '${attempt.templateUsed}' to ${recipientDigits}: wamid=${messageId || "none"}`
    );

    return {
      sent: true,
      ...(messageId ? { messageId } : {}),
      templateUsed: attempt.templateUsed,
      httpStatus: attempt.status,
      responseBody: attempt.rawText,
    };
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.error(`[seat-alerts] Meta WhatsApp Cloud API request error for ${recipientDigits}:`, err);
    return { sent: false, templateUsed: templateName, error: errMsg };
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
): Promise<{
  synced: boolean;
  whatsappSent: boolean;
  messageId?: string;
  contactId?: string;
  reason?: string;
}> {
  const apiKey = readConfigValue(env, "WACRM_API_KEY");
  if (!apiKey) {
    return { synced: false, whatsappSent: false, reason: "WACRM_API_KEY not configured" };
  }

  const baseUrl = (
    readConfigValue(env, "WACRM_API_URL") ||
    readConfigValue(env, "WACRM_BASE_URL") ||
    WP_CRM_BASE_URL
  ).replace(/\/+$/, "");

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    // 1. Create or find contact + assign "cents-seat-alert" tag via wp.alii.uk Bearer v1 API
    const contactRes = await fetch(`${baseUrl}/api/v1/contacts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        phone: normalizedPhone,
        name: studentName,
        ...(email ? { email } : {}),
        tags: [CENTS_CRM_TAG],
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
        reason: `wp.alii.uk contact sync HTTP ${contactRes.status}: ${contactText.slice(0, 200)}`,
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

    // If contact already existed (HTTP 200), ensure name/email stay fresh
    if (contactId && contactRes.status === 200) {
      await fetch(`${baseUrl}/api/v1/contacts/${contactId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          name: studentName,
          ...(email ? { email } : {}),
        }),
        signal: controller.signal,
      }).catch(() => {});
    }

    // 2. If direct Meta Cloud API did not already deliver, dispatch template via wp.alii.uk /api/v1/messages
    if (shouldSendTemplateViaCrm) {
      const msgRes = await fetch(`${baseUrl}/api/v1/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          to: normalizedPhone,
          type: "template",
          name: studentName,
          template: {
            name: templateName,
            language: templateLang,
          },
        }),
        signal: controller.signal,
      });

      const msgText = await msgRes.text().catch(() => "");
      if (!msgRes.ok) {
        console.error(
          `[seat-alerts] wp.alii.uk template dispatch failed (${msgRes.status}): ${msgText.slice(0, 400)}`
        );
        return {
          synced: true,
          ...(contactId ? { contactId } : {}),
          whatsappSent: false,
          reason: `wp.alii.uk template HTTP ${msgRes.status}: ${msgText.slice(0, 200)}`,
        };
      }

      const msgJson = (() => {
        try {
          return JSON.parse(msgText) as { data?: { whatsapp_message_id?: string } };
        } catch {
          return {};
        }
      })();
      const waMsgId = msgJson?.data?.whatsapp_message_id;

      return {
        synced: true,
        ...(contactId ? { contactId } : {}),
        whatsappSent: true,
        ...(waMsgId ? { messageId: waMsgId } : {}),
      };
    }

    return {
      synced: true,
      ...(contactId ? { contactId } : {}),
      whatsappSent: false,
    };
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

/**
 * Scheduled CEnT-S @CASA seat-checker and template alert broadcaster.
 * Invoked every 30 minutes by Cloudflare Worker `scheduled()` trigger.
 */
export async function syncCisiaSeatsAndNotify(env?: SeatAlertsEnv): Promise<{
  ok: boolean;
  totalSessions: number;
  newlyAvailableCount: number;
  subscribersAlerted: number;
  errors: number;
}> {
  if (!env?.DB) {
    return { ok: false, totalSessions: 0, newlyAvailableCount: 0, subscribersAlerted: 0, errors: 0 };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(OFFICIAL_CISIA_CALENDAR_URL, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
      },
      signal: controller.signal,
    }).finally(() => clearTimeout(timer));

    if (!res.ok) {
      console.warn(`[seat-alerts] Scheduled CISIA fetch returned ${res.status}`);
      return { ok: false, totalSessions: 0, newlyAvailableCount: 0, subscribersAlerted: 0, errors: 1 };
    }

    const html = await res.text();
    const sessions = parseCisiaAtHomeSessions(html);
    if (sessions.length === 0) {
      return { ok: true, totalSessions: 0, newlyAvailableCount: 0, subscribersAlerted: 0, errors: 0 };
    }

    await env.DB
      .prepare(
        `CREATE TABLE IF NOT EXISTS cents_sessions_cache (
          id TEXT PRIMARY KEY,
          university TEXT NOT NULL,
          test_date TEXT NOT NULL,
          seats INTEGER,
          status TEXT NOT NULL,
          last_seen INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
        )`
      )
      .run();

    const cachedStmt = env.DB.prepare("SELECT id, status FROM cents_sessions_cache");
    const cachedRows = typeof cachedStmt.all === "function"
      ? (await cachedStmt.all<{ id: string; status: string }>()).results || []
      : [];
    const cachedMap = new Map(cachedRows.map((r) => [r.id, r.status]));

    const newlyAvailable = [];
    const now = Date.now();
    for (const s of sessions) {
      const prevStatus = cachedMap.get(s.id);
      if (s.status === "available" && prevStatus !== "available") {
        newlyAvailable.push(s);
      }
      await env.DB
        .prepare(
          `INSERT INTO cents_sessions_cache (id, university, test_date, seats, status, last_seen)
           VALUES (?1, ?2, ?3, ?4, ?5, ?6)
           ON CONFLICT(id) DO UPDATE SET
             university = ?2,
             test_date = ?3,
             seats = ?4,
             status = ?5,
             last_seen = ?6`
        )
        .bind(s.id, s.university, s.testDate, s.seats, s.status, now)
        .run();
    }

    if (newlyAvailable.length === 0) {
      return { ok: true, totalSessions: sessions.length, newlyAvailableCount: 0, subscribersAlerted: 0, errors: 0 };
    }

    const subStmt = env.DB.prepare(
      "SELECT phone, full_name, email FROM seat_alert_subscribers WHERE active = 1"
    );
    const subscribers = typeof subStmt.all === "function"
      ? (await subStmt.all<{ phone: string; full_name: string | null; email: string | null }>()).results || []
      : [];

    const waToken = readConfigValue(env, "WHATSAPP_TOKEN");
    const waPhoneId = readConfigValue(env, "PHONE_NUMBER_ID");
    const { templateName, templateLang } = await resolveConfirmationTemplateConfig(env, "alert");

    let subscribersAlerted = 0;
    let errors = 0;

    const summaryText = newlyAvailable
      .slice(0, 3)
      .map((s) => `${s.university} (${s.testDate}${s.seats != null ? `, ${s.seats} seats` : ""})`)
      .join("; ");

    for (const sub of subscribers) {
      const norm = normalizeSeatAlertPhone(sub.phone);
      if (!norm.ok) continue;

      if (waToken && waPhoneId) {
        const sendRes = await sendMetaTemplateConfirmation(
          waPhoneId,
          waToken,
          norm.digits,
          templateName,
          templateLang
        );
        if (sendRes.sent) {
          subscribersAlerted++;
          await logSeatAlertMessage(
            env.DB,
            norm.digits,
            "ai",
            `[Seat Alert Template: ${sendRes.templateUsed}] Open @CASA sessions: ${summaryText}`,
            "text",
            sendRes.messageId || null
          );
        } else {
          errors++;
          await logSeatAlertMessage(
            env.DB,
            norm.digits,
            "ai",
            `[Meta Seat Alert Error (${sendRes.templateUsed})]: ${sendRes.error || "Unknown Meta error"}`,
            "error",
            null
          );
        }
      } else {
        const crmRes = await syncToWpAliiCrm(
          env,
          norm.phone,
          sub.full_name || "Student",
          sub.email,
          true,
          templateName,
          templateLang
        );
        if (crmRes.whatsappSent) {
          subscribersAlerted++;
          await logSeatAlertMessage(
            env.DB,
            norm.digits,
            "ai",
            `[CRM Seat Alert Template: ${templateName}] Open @CASA sessions: ${summaryText}`,
            "text",
            crmRes.messageId || null
          );
        } else {
          errors++;
          await logSeatAlertMessage(
            env.DB,
            norm.digits,
            "ai",
            `[Seat Alert Dispatch Failed]: ${crmRes.reason || "No WhatsApp credentials configured"}`,
            "error",
            null
          );
        }
      }
    }

    return {
      ok: true,
      totalSessions: sessions.length,
      newlyAvailableCount: newlyAvailable.length,
      subscribersAlerted,
      errors,
    };
  } catch (err) {
    console.error("[seat-alerts] Scheduled CISIA seat-checker error:", err);
    return { ok: false, totalSessions: 0, newlyAvailableCount: 0, subscribersAlerted: 0, errors: 1 };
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
          is_active: false,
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
    } else {
      const supabaseUrl = readConfigValue(env, "SEAT_ALERTS_SUPABASE_URL");
      const supabaseServiceKey = readConfigValue(env, "SEAT_ALERTS_SUPABASE_SERVICE_KEY");
      if (supabaseUrl && supabaseServiceKey) {
        await upsertSubscriberInSupabase(
          supabaseUrl,
          supabaseServiceKey,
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
    }

    // Dispatch automatic Meta Cloud API Template confirmation (`to: "8801XXXXXXXXX"`)
    const { templateName, templateLang } = await resolveConfirmationTemplateConfig(env, "confirm");
    let whatsappSent = false;
    let metaMessageId: string | undefined;
    let metaError: string | undefined;

    const waToken = readConfigValue(env, "WHATSAPP_TOKEN");
    const waPhoneId = readConfigValue(env, "PHONE_NUMBER_ID");

    if (waToken && waPhoneId) {
      const metaRes = await sendMetaTemplateConfirmation(
        waPhoneId,
        waToken,
        digitsOnly,
        templateName,
        templateLang
      );
      whatsappSent = metaRes.sent;
      metaMessageId = metaRes.messageId;
      metaError = metaRes.error;

      if (metaRes.sent) {
        await logSeatAlertMessage(
          env?.DB,
          digitsOnly,
          "ai",
          `[Template: ${metaRes.templateUsed}] CEnT-S Seat Alerts confirmation delivered.`,
          "text",
          metaRes.messageId || null
        );
      } else {
        await logSeatAlertMessage(
          env?.DB,
          digitsOnly,
          "ai",
          `[Meta Template Error (${metaRes.templateUsed})]: ${metaRes.error || "Unknown Meta error"}`,
          "error",
          null
        );
      }
    } else {
      console.warn(
        `[seat-alerts] Direct Meta Cloud API skipped for ${digitsOnly}: WHATSAPP_TOKEN or PHONE_NUMBER_ID missing`
      );
    }

    // Sync contact + "cents-seat-alert" tag to wp.alii.uk CRM (and fallback template send if Meta didn't run)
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
      metaMessageId = crmResult.messageId || metaMessageId;
      await logSeatAlertMessage(
        env?.DB,
        digitsOnly,
        "ai",
        `[CRM Template: ${templateName}] CEnT-S Seat Alerts confirmation delivered via wp.alii.uk.`,
        "text",
        crmResult.messageId || null
      );
    } else if (!waToken && crmResult.reason) {
      await logSeatAlertMessage(
        env?.DB,
        digitsOnly,
        "ai",
        `[CRM Template Error]: ${crmResult.reason}`,
        "error",
        null
      );
    }

    return new Response(
      JSON.stringify({
        ok: true,
        phone: normalizedPhone,
        whatsapp_digits: digitsOnly,
        student_name: studentName,
        email: cleanEmail,
        is_active: true,
        whatsapp_sent: whatsappSent,
        wa_sent: whatsappSent,
        crm_synced: crmResult.synced,
        ...(metaMessageId ? { wamid: metaMessageId } : {}),
        ...(metaError && !whatsappSent ? { delivery_note: metaError } : {}),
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
