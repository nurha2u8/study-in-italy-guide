import { createServerFn } from "@tanstack/react-start";
import { callAgentRouter, type MessageInput } from "@/lib/agentrouter";
import { checkRateLimit, SECURITY_TIERS, getClientIpFromContext, validatePayloadSize } from "@/lib/rate-limiter";
import {
  SYSTEM_INSTRUCTIONS,
  NON_STUDY_REFUSAL_MESSAGE,
  isExplicitNonStudyTopic,
  findRelevantUniversities,
  generateSmartEducationalFallback,
  type UniversityItem
} from "@/lib/bot-knowledge";

export interface BotRequest {
  messages: { role: "user" | "assistant"; content: string }[];
  contextUrl?: string;
}

export interface BotResponse {
  reply: string;
  suggestedActions?: { label: string; action: string }[];
  error?: string;
}

export { generateSmartEducationalFallback, type UniversityItem };

export const askHelpMeBot = createServerFn({ method: "POST" })
  .validator((d: unknown): BotRequest => {
    if (!d || typeof d !== "object") {
      throw new Error("Invalid request payload");
    }
    const req = d as Record<string, any>;
    if (!Array.isArray(req.messages) || req.messages.length === 0) {
      throw new Error("Messages array is required");
    }
    const cleanMessages = req.messages
      .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
      .map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content.trim().slice(0, 2000),
      }));

    if (cleanMessages.length === 0) {
      throw new Error("At least one valid message is required");
    }

    // Token protection: Bound history to most recent 8 messages and cap total character budget
    const boundedMessages = cleanMessages.slice(-8);
    let charBudget = 5000;
    const finalMessages = [];
    for (let i = boundedMessages.length - 1; i >= 0; i--) {
      const msg = boundedMessages[i]!;
      if (charBudget <= 0) break;
      finalMessages.unshift({
        role: msg.role,
        content: msg.content.slice(0, Math.min(msg.content.length, charBudget)),
      });
      charBudget -= msg.content.length;
    }

    return {
      messages: finalMessages.length > 0 ? finalMessages : [cleanMessages[cleanMessages.length - 1]!],
      contextUrl: typeof req.contextUrl === "string" ? req.contextUrl.slice(0, 200) : undefined,
    };
  })
  .handler(async ({ data }): Promise<BotResponse> => {
    // DDoS Protection: Payload size guard
    if (!validatePayloadSize(data, 16384)) {
      return {
        reply: "⚠️ Request payload is too large. Please shorten your message and try again.",
        error: "PAYLOAD_TOO_LARGE"
      };
    }

    // DDoS Protection: Sliding-window rate limit per client IP
    const clientIp = await getClientIpFromContext();
    const limit = checkRateLimit(clientIp, SECURITY_TIERS.AI_BOT);
    if (!limit.allowed) {
      return {
        reply: `⚠️ Rate limit reached. Please wait ${limit.retryAfterSeconds} seconds before sending another message, or message our counselors directly on WhatsApp (+880 1410-005623).`,
        error: "RATE_LIMITED"
      };
    }

    const lastUserMessage = data.messages[data.messages.length - 1];
    if (!lastUserMessage || lastUserMessage.role !== "user") {
      return { reply: "How can I help you with your Italian university admissions today?" };
    }

    const query = lastUserMessage.content.toLowerCase();

    // Fast local heuristic to block explicit non-study topics immediately
    if (isExplicitNonStudyTopic(query)) {
      return {
        reply: NON_STUDY_REFUSAL_MESSAGE,
      };
    }

    // Convert messages for AgentRouter API
    const messagesInput: MessageInput[] = data.messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    // Add contextual hint if user is currently on a specific university or page
    let contextualInstructions = SYSTEM_INSTRUCTIONS;
    if (data.contextUrl) {
      contextualInstructions += `\n\nCURRENT CONTEXT: The student is currently browsing page "${data.contextUrl}". Prioritize relevant details for this context.`;
    }

    // If a specific university is mentioned, inject its facts directly
    const relevantUnis = findRelevantUniversities(lastUserMessage.content);
    if (relevantUnis.length > 0) {
      const facts = relevantUnis.map(u => `• ${u.name} (${u.city}, ${u.region}) | Fee: ${u.fee || 'Free'} | CGPA: ${u.cgpa || 'No Cutoff'} | English: ${u.english || 'MOI Accepted'} | Slug: ${u.slug}`).join('\n');
      contextualInstructions += `\n\nRELEVANT UNIVERSITIES MATCHED:\n${facts}`;
    }

    try {
      const aiReply = await callAgentRouter({
        messages: messagesInput,
        instructions: contextualInstructions,
        model: "gpt-5.6-sol",
      });

      if (aiReply && aiReply.trim()) {
        return {
          reply: aiReply.trim(),
        };
      }
    } catch {
      // Fallback below
    }

    // High quality intelligent topic-aware fallback ensures the user ALWAYS receives verified answers
    return {
      reply: generateSmartEducationalFallback(lastUserMessage.content, data.contextUrl, data.messages),
    };
  });
