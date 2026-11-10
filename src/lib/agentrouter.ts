/**
 * AgentRouter Integration for AI Matching, Evaluation & Help Me Bot
 * Uses OpenAI Responses API (/v1/responses) with gpt-6.1-sol / gpt-6-astra
 * Security: Keys are loaded strictly from environment variables to prevent public leakage.
 */

export interface MessageInput {
  role: "user" | "assistant" | "system";
  content: string;
}

function getApiKeys(): string[] {
  const raw =
    (typeof process !== "undefined" && (process.env.AGENTROUTER_API_KEYS || process.env.AGENTROUTER_API_KEY)) ||
    "";
  return raw
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);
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
  model = "gpt-6.1-sol"
}: {
  prompt?: string;
  messages?: MessageInput[];
  instructions?: string;
  model?: string;
}): Promise<string | null> {
  const keys = getApiKeys();
  if (keys.length === 0) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("[AgentRouter] Warning: No AGENTROUTER_API_KEYS configured in environment variables.");
    }
    return null;
  }

  for (let attempt = 0; attempt < keys.length; attempt++) {
    const activeKey = keys[(keyIndex + attempt) % keys.length];

    for (const url of ENDPOINTS) {
      try {
        const payload: Record<string, any> = {
          model: model || "gpt-6.1-sol",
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
          body: JSON.stringify(payload)
        });

        if (res.status === 402 || res.status === 429) {
          // Quota exhausted or rate limited -> rotate key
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

        if (text) {
          return text;
        }
      } catch (err) {
        // failover to next endpoint or key
      }
    }
  }

  return null;
}
