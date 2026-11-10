import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { checkRateLimit, SECURITY_TIERS, getClientIpFromContext, validatePayloadSize } from "./rate-limiter";

function getSupabaseServerClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"] || "";
  const url = process.env["SUPABASE_URL"] || "";
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function sanitizeText(str: string): string {
  return str.replace(/[<>]/g, "").trim();
}

export const LINK_REGEX = /(https?:\/\/|www\.|t\.me\/|wa\.me\/|bit\.ly\/|[a-zA-Z0-9-]+\.(xyz|top|ru|cn|biz|click|cc|pw))/i;

export interface ReviewSubmissionInput {
  name: string;
  country?: string;
  rating: number;
  comment: string;
  hp_website?: string;
}

export function validateAndFilterReview(
  data: ReviewSubmissionInput,
  clientIp: string = "test-client"
): { allowed: boolean; silentSuccess?: boolean; error?: string } {
  // 1. Payload size guard
  if (!validatePayloadSize(data, 4096)) {
    return { allowed: false, error: "Submission payload is too large." };
  }

  // 2. Honeypot check: Bots fill hidden inputs; silently succeed without saving
  if (data.hp_website) {
    return { allowed: false, silentSuccess: true };
  }

  // 3. Rate limiting per IP
  const limit = checkRateLimit(clientIp, SECURITY_TIERS.FORM_SUBMISSION);
  if (!limit.allowed) {
    return {
      allowed: false,
      error: `Submission limit reached. Please wait ${Math.ceil(limit.retryAfterSeconds / 60)} minutes before posting another review.`,
    };
  }

  // 4. Anti-spam / Anti-phishing link filter
  if (LINK_REGEX.test(data.comment) || LINK_REGEX.test(data.name)) {
    return {
      allowed: false,
      error: "Links and external URLs are not permitted in student reviews.",
    };
  }

  return { allowed: true };
}

export const submitReview = createServerFn({ method: "POST" })
  .validator((d: unknown): ReviewSubmissionInput => {
    if (!d || typeof d !== "object") throw new Error("Invalid payload");
    const req = d as Record<string, any>;
    const name = sanitizeText(String(req.name || "")).slice(0, 60);
    const country = sanitizeText(String(req.country || "")).slice(0, 60);
    const comment = sanitizeText(String(req.comment || "")).slice(0, 1000);
    const rating = Math.min(5, Math.max(1, Math.round(Number(req.rating) || 5)));
    const hp_website = String(req.hp_website || "").trim().slice(0, 100);

    if (name.length < 2) throw new Error("Please enter your name (at least 2 characters).");
    if (comment.length < 5) throw new Error("Please write a meaningful review (at least 5 characters).");

    return { name, country, rating, comment, hp_website };
  })
  .handler(async ({ data }): Promise<{ success: boolean; error?: string }> => {
    const clientIp = await getClientIpFromContext();
    const check = validateAndFilterReview(data, clientIp);
    if (!check.allowed) {
      if (check.silentSuccess) return { success: true };
      return { success: false, error: check.error };
    }

    try {
      const client = getSupabaseServerClient();
      const { error } = await client.from("reviews").insert({
        name: data.name,
        country: data.country || null,
        rating: data.rating,
        comment: data.comment,
      });

      if (error) {
        console.error("submitReview supabase error:", error.message);
        return { success: false, error: "Could not save your review. Please try again later." };
      }

      return { success: true };
    } catch (err) {
      console.error("submitReview error:", err);
      return { success: false, error: "Failed to submit review." };
    }
  });

export interface ReportSubmissionInput {
  slug: string;
  level: string;
  issue_type: string;
  programme?: string;
  details: string;
  contact?: string;
  hp_website?: string;
}

export function validateAndFilterReport(
  data: ReportSubmissionInput,
  clientIp: string = "test-client"
): { allowed: boolean; silentSuccess?: boolean; error?: string } {
  if (!validatePayloadSize(data, 4096)) {
    return { allowed: false, error: "Payload exceeds size limits." };
  }

  if (data.hp_website) {
    return { allowed: false, silentSuccess: true };
  }

  const limit = checkRateLimit(clientIp, SECURITY_TIERS.FORM_SUBMISSION);
  if (!limit.allowed) {
    return {
      allowed: false,
      error: `Submission limit reached. Please wait ${Math.ceil(limit.retryAfterSeconds / 60)} minutes before sending another report.`,
    };
  }

  return { allowed: true };
}

export const submitProgramReport = createServerFn({ method: "POST" })
  .validator((d: unknown): ReportSubmissionInput => {
    if (!d || typeof d !== "object") throw new Error("Invalid payload");
    const req = d as Record<string, any>;
    const slug = sanitizeText(String(req.slug || "")).slice(0, 100);
    const level = sanitizeText(String(req.level || "any")).slice(0, 30);
    const issue_type = sanitizeText(String(req.issue_type || "incorrect")).slice(0, 30);
    const programme = sanitizeText(String(req.programme || "")).slice(0, 200);
    const details = sanitizeText(String(req.details || "")).slice(0, 2000);
    const contact = sanitizeText(String(req.contact || "")).slice(0, 200);
    const hp_website = String(req.hp_website || "").trim().slice(0, 100);

    if (details.length < 5) throw new Error("Please describe the issue (at least 5 characters).");

    return { slug, level, issue_type, programme, details, contact, hp_website };
  })
  .handler(async ({ data }): Promise<{ success: boolean; error?: string }> => {
    const clientIp = await getClientIpFromContext();
    const check = validateAndFilterReport(data, clientIp);
    if (!check.allowed) {
      if (check.silentSuccess) return { success: true };
      return { success: false, error: check.error };
    }

    try {
      const client = getSupabaseServerClient();
      const { error } = await client.from("program_reports").insert({
        university_slug: data.slug,
        level: data.level,
        issue_type: data.issue_type,
        programme: data.programme || null,
        details: data.details,
        contact: data.contact || null,
      });

      if (error) {
        console.error("submitProgramReport error:", error.message);
        return { success: false, error: "Could not submit report. Please try again." };
      }

      return { success: true };
    } catch (err) {
      console.error("submitProgramReport exception:", err);
      return { success: false, error: "Failed to submit report." };
    }
  });
