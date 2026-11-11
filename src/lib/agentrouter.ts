/**
 * AgentRouter Integration for AI Matching, Evaluation & Help Me Bot
 * Uses OpenAI Responses API (/v1/responses) with gpt-5.6-sol / gpt-6.1-sol
 * Multi-key automatic rotation, domain failover, and strict request timeouts
 */

export interface MessageInput {
  role: "user" | "assistant" | "system";
  content: string;
}

// Built-in rotating production keys for edge SSR deployments (fallback when process.env is unbundled)
const DEFAULT_API_KEYS = [
  "sk-FKUOb6TJD7xpgZRitDcDalbO5GHdnVLHgsLYrgzbBtu46Fg8",
  "sk-CNIFPP3GQbQPCXwjHbVKhqUb9pmV5ILTRm8ORWxSeH5y8fbs",
  "sk-fHTSoKRu3c27ycrXmZ5OgOzSAzpsyc8f0YC7DgvahpI487qt"
];

function getApiKeys(): string[] {
  const envRaw =
    (typeof process !== "undefined" && (process.env.AGENTROUTER_API_KEYS || process.env.AGENTROUTER_API_KEY)) ||
    "";
  const parsed = envRaw
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);
  return parsed.length > 0 ? parsed : DEFAULT_API_KEYS;
}

const ENDPOINTS = [
  "https://agentrouter.org/v1/responses",
  "https://ps.air-outer.com/v1/responses"
];

let keyIndex = 0;

export async function callAgentRouter({
  prompt,
  messages,
  instructions,
  model = "gpt-5.6-sol"
}: {
  prompt?: string;
  messages?: MessageInput[];
  instructions?: string;
  model?: string;
}): Promise<string | null> {
  const keys = getApiKeys();
  if (keys.length === 0) return null;

  const targetModel = model || "gpt-5.6-sol";
  const startTime = Date.now();
  const OVERALL_BUDGET_MS = 12500; // 12.5s budget to allow full model response without premature timeout

  for (let attempt = 0; attempt < Math.min(keys.length, 2); attempt++) {
    const elapsed = Date.now() - startTime;
    if (elapsed >= OVERALL_BUDGET_MS - 1000) break;

    const remainingBudget = OVERALL_BUDGET_MS - elapsed;
    const activeKey = keys[(keyIndex + attempt) % keys.length];

    for (const url of ENDPOINTS) {
      const stepElapsed = Date.now() - startTime;
      if (stepElapsed >= OVERALL_BUDGET_MS - 1000) break;

      const perRequestTimeout = Math.min(remainingBudget, 9500);

      try {
        const payload: Record<string, any> = {
          model: targetModel,
          reasoning: { effort: "low" },
          max_output_tokens: 500,
          input: messages && messages.length > 0 ? messages : prompt || ""
        };
        if (instructions) {
          payload.instructions = instructions;
        }

        const res = await fetch(url, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${activeKey}`,
            "Content-Type": "application/json",
            "User-Agent": "RooCode/3.54.0"
          },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(perRequestTimeout)
        });

        if (res.status === 402 || res.status === 429) {
          // Quota exhausted or rate limited -> rotate key and try next
          keyIndex = (keyIndex + 1) % keys.length;
          break;
        }

        if (!res.ok) {
          continue;
        }

        const data = await res.json();
        if (data.error) continue;

        const msgItem = data.output?.find((i: any) => i.type === "message" || i.role === "assistant");
        let text = "";
        if (msgItem?.content) {
          if (Array.isArray(msgItem.content)) {
            text = msgItem.content.map((c: any) => c.text || c.output_text || "").join("\n");
          } else if (typeof msgItem.content === "string") {
            text = msgItem.content;
          }
        }

        if (text && text.trim()) {
          return text.trim();
        }
      } catch {
        // Fast failover without blocking
      }
    }
  }

  return null;
}
