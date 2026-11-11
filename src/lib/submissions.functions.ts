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
    const name = sanitizeText(String(req["name"] || "")).slice(0, 60);
    const country = sanitizeText(String(req["country"] || "")).slice(0, 60);
    const comment = sanitizeText(String(req["comment"] || "")).slice(0, 1000);
    const rating = Math.min(5, Math.max(1, Math.round(Number(req["rating"]) || 5)));
    const hp_website = String(req["hp_website"] || "").trim().slice(0, 100);

    if (name.length < 2) throw new Error("Please enter your name (at least 2 characters).");
    if (comment.length < 5) throw new Error("Please write a meaningful review (at least 5 characters).");

    return { name, country, rating, comment, hp_website };
  })
  .handler(async ({ data }): Promise<{ success: boolean; error?: string }> => {
    const clientIp = await getClientIpFromContext();
    const check = validateAndFilterReview(data, clientIp);
    if (!check.allowed) {
      if (check.silentSuccess) return { success: true };
      return { success: false, error: check.error ?? "Submission rejected." };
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
    const slug = sanitizeText(String(req["slug"] || "")).slice(0, 100);
    const level = sanitizeText(String(req["level"] || "any")).slice(0, 30);
    const issue_type = sanitizeText(String(req["issue_type"] || "incorrect")).slice(0, 30);
    const programme = sanitizeText(String(req["programme"] || "")).slice(0, 200);
    const details = sanitizeText(String(req["details"] || "")).slice(0, 2000);
    const contact = sanitizeText(String(req["contact"] || "")).slice(0, 200);
    const hp_website = String(req["hp_website"] || "").trim().slice(0, 100);

    if (details.length < 5) throw new Error("Please describe the issue (at least 5 characters).");

    return { slug, level, issue_type, programme, details, contact, hp_website };
  })
  .handler(async ({ data }): Promise<{ success: boolean; error?: string }> => {
    const clientIp = await getClientIpFromContext();
    const check = validateAndFilterReport(data, clientIp);
    if (!check.allowed) {
      if (check.silentSuccess) return { success: true };
      return { success: false, error: check.error ?? "Submission rejected." };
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

export interface ConsultationSubmissionInput {
  name: string;
  phone: string;
  email?: string;
  city?: string;
  level: string;
  intake?: string;
  last_degree?: string;
  cgpa?: string;
  english_test?: string;
  message?: string;
  hp_website?: string;
}

export function validateAndFilterConsultation(
  data: ConsultationSubmissionInput,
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
      error: `Submission limit reached. Please wait ${Math.ceil(limit.retryAfterSeconds / 60)} minutes before sending another request.`,
    };
  }

  if (data.name.trim().length < 2) {
    return { allowed: false, error: "Please enter your full name (at least 2 characters)." };
  }

  if (data.phone.trim().length < 6) {
    return { allowed: false, error: "Please enter a valid phone or WhatsApp number." };
  }

  return { allowed: true };
}

export const submitConsultationRequest = createServerFn({ method: "POST" })
  .validator((d: unknown): ConsultationSubmissionInput => {
    if (!d || typeof d !== "object") throw new Error("Invalid payload");
    const req = d as Record<string, any>;
    const name = sanitizeText(String(req["name"] || "")).slice(0, 120);
    const phone = sanitizeText(String(req["phone"] || "")).slice(0, 40);
    const email = req["email"] ? sanitizeText(String(req["email"])).slice(0, 200) : undefined;
    const city = req["city"] ? sanitizeText(String(req["city"])).slice(0, 120) : undefined;
    const level = sanitizeText(String(req["level"] || "Master's")).slice(0, 40);
    const intake = req["intake"] ? sanitizeText(String(req["intake"])).slice(0, 60) : undefined;
    const last_degree = req["last_degree"] ? sanitizeText(String(req["last_degree"])).slice(0, 200) : undefined;
    const cgpa = req["cgpa"] ? sanitizeText(String(req["cgpa"])).slice(0, 40) : undefined;
    const english_test = req["english_test"] ? sanitizeText(String(req["english_test"])).slice(0, 100) : undefined;
    const message = req["message"] ? sanitizeText(String(req["message"])).slice(0, 2000) : undefined;
    const hp_website = String(req["hp_website"] || "").trim().slice(0, 100);

    return { name, phone, level, hp_website,
      ...(email ? { email } : {}), ...(city ? { city } : {}),
      ...(intake ? { intake } : {}), ...(last_degree ? { last_degree } : {}),
      ...(cgpa ? { cgpa } : {}), ...(english_test ? { english_test } : {}),
      ...(message ? { message } : {}),
    };
  })
  .handler(async ({ data }): Promise<{ success: boolean; error?: string }> => {
    const clientIp = await getClientIpFromContext();
    const check = validateAndFilterConsultation(data, clientIp);
    if (!check.allowed) {
      if (check.silentSuccess) return { success: true };
      return { success: false, error: check.error ?? "Submission rejected." };
    }

    try {
      const client = getSupabaseServerClient();
      const { error } = await client.from("consultation_requests").insert({
        name: data.name,
        phone: data.phone,
        email: data.email || null,
        city: data.city || null,
        level: data.level,
        intake: data.intake || null,
        last_degree: data.last_degree || null,
        cgpa: data.cgpa || null,
        english_test: data.english_test || null,
        message: data.message || null,
      });

      if (error) {
        console.error("submitConsultationRequest error:", error.message);
        return { success: false, error: "Database unavailable." };
      }

      return { success: true };
    } catch (err) {
      console.error("submitConsultationRequest exception:", err);
      return { success: false, error: "Failed to submit request." };
    }
  });
