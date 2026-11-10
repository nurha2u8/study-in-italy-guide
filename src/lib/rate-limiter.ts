/**
 * Production DDoS Protection & Sliding-Window Rate Limiting Engine
 * 
 * Protects server functions and AI endpoints against:
 * - Distributed Denial of Service (DDoS)
 * - Bot scraping & API quota exhaustion
 * - Excessive concurrent payload flooding
 */

export interface RateLimitConfig {
  maxRequests: number; // Maximum allowed requests
  windowMs: number;    // Window size in milliseconds
  tierName: string;    // Human readable identifier
}

interface RateLimitRecord {
  timestamps: number[];
}

// In-memory cache for sliding window tracking
const ipStore = new Map<string, RateLimitRecord>();

// Periodic garbage collection every 5 minutes to prevent memory leak
const CLEANUP_INTERVAL_MS = 5 * 60 * 1000;
let lastCleanup = Date.now();

function cleanupExpiredRecords(windowMs: number) {
  const now = Date.now();
  if (now - lastCleanup < CLEANUP_INTERVAL_MS) return;
  lastCleanup = now;

  const expirationThreshold = now - windowMs;
  for (const [key, record] of ipStore.entries()) {
    record.timestamps = record.timestamps.filter((t) => t > expirationThreshold);
    if (record.timestamps.length === 0) {
      ipStore.delete(key);
    }
  }
}

/**
 * Standard security tiers
 */
export const SECURITY_TIERS = {
  // AI Help Me Bot: 20 requests per minute per IP (prevents draining AI credits while allowing conversational chat)
  AI_BOT: { maxRequests: 20, windowMs: 60 * 1000, tierName: "Help Me Bot AI" },

  // AI Course Finder matching: 15 requests per minute
  AI_MATCHING: { maxRequests: 15, windowMs: 60 * 1000, tierName: "AI Course Matcher" },

  // Checklist & Eligibility: 25 requests per minute
  GENERAL_FUNCTIONS: { maxRequests: 25, windowMs: 60 * 1000, tierName: "General Application Services" },

  // Form Submissions (Consultations & Reports): 6 submissions per 10 minutes
  FORM_SUBMISSION: { maxRequests: 6, windowMs: 10 * 60 * 1000, tierName: "Form Submissions" },
} as const;

export interface RateLimitCheckResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
  clientIp: string;
}

/**
 * Extracts best-effort client IP from headers
 */
export function extractClientIp(headers?: Headers | Record<string, string | undefined> | null): string {
  if (!headers) return "anonymous-client";

  const getHeader = (name: string): string | undefined => {
    if (typeof (headers as Headers).get === "function") {
      return (headers as Headers).get(name) || undefined;
    }
    const val = (headers as Record<string, string | undefined>)[name.toLowerCase()];
    if (typeof val === "string") return val;
    return (headers as Record<string, string | undefined>)[name];
  };

  // Cloudflare Connecting IP is highest priority
  const cfIp = getHeader("cf-connecting-ip");
  if (cfIp) return cfIp.trim();

  // X-Forwarded-For (take the first IP in the list)
  const forwarded = getHeader("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  const realIp = getHeader("x-real-ip");
  if (realIp) return realIp.trim();

  return "default-edge-client";
}

/**
 * Retrieves client IP from the current TanStack Start server execution context
 */
export async function getClientIpFromContext(): Promise<string> {
  try {
    const serverModule = await import("@tanstack/react-start/server");
    const ip = serverModule.getRequestIP?.();
    if (ip && ip !== "127.0.0.1" && ip !== "::1") return ip;
    const headers = serverModule.getRequestHeaders?.() || serverModule.getRequest?.()?.headers;
    if (headers) {
      const extracted = extractClientIp(headers);
      if (extracted !== "default-edge-client") return extracted;
    }
    if (ip) return ip;
  } catch {
    // Context unavailable (e.g. during client hydration or testing)
  }
  return "anonymous-client";
}

/**
 * Evaluates rate limit for a client IP under a specific security tier
 */
export function checkRateLimit(
  clientIdentifier: string,
  config: RateLimitConfig
): RateLimitCheckResult {
  const now = Date.now();
  const windowStart = now - config.windowMs;
  const storeKey = `${config.tierName}:${clientIdentifier}`;

  cleanupExpiredRecords(config.windowMs);

  let record = ipStore.get(storeKey);
  if (!record) {
    record = { timestamps: [] };
    ipStore.set(storeKey, record);
  }

  // Filter timestamps within current sliding window
  record.timestamps = record.timestamps.filter((t) => t > windowStart);

  if (record.timestamps.length >= config.maxRequests) {
    const oldestTimestamp = record.timestamps[0] || windowStart;
    const retryAfterMs = oldestTimestamp + config.windowMs - now;
    const retryAfterSeconds = Math.max(1, Math.ceil(retryAfterMs / 1000));

    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
      clientIp: clientIdentifier,
    };
  }

  // Record this request
  record.timestamps.push(now);

  return {
    allowed: true,
    remaining: config.maxRequests - record.timestamps.length,
    retryAfterSeconds: 0,
    clientIp: clientIdentifier,
  };
}

/**
 * Throws or returns payload error if content exceeds max allowed size (default 16KB)
 */
export function validatePayloadSize(payload: unknown, maxBytes: number = 16384): boolean {
  if (!payload) return true;
  try {
    const size = typeof payload === "string" ? payload.length : JSON.stringify(payload).length;
    return size <= maxBytes;
  } catch {
    return false;
  }
}
