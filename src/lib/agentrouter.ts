/** AgentRouter Responses transport. Credentials are read only inside a server-only boundary. */
import { createServerOnlyFn } from "@tanstack/react-start";

export interface MessageInput {
  role: "user" | "assistant" | "system";
  content: string;
}

type JsonObject = Record<string, unknown>;
function object(value: unknown): JsonObject | undefined {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value as JsonObject : undefined;
}

export function extractAgentRouterText(value: unknown): string {
  const data = object(value);
  if (!data || data["error"]) return "";
  if (typeof data["output_text"] === "string") return data["output_text"].trim();
  const output = Array.isArray(data["output"]) ? data["output"] : [];
  const text = output.flatMap((item: unknown) => {
    const message = object(item);
    if (!message || (message["type"] !== "message" && message["role"] !== "assistant")) return [];
    if (typeof message["content"] === "string") return [message["content"]];
    return (Array.isArray(message["content"]) ? message["content"] : []).flatMap((part: unknown) => {
      const content = object(part);
      return typeof content?.["text"] === "string" ? [content["text"]] : [];
    });
  }).join("\n");
  return text.trim();
}

export async function readAgentRouterResponse(response: Response): Promise<string> {
  if (!response.headers.get("content-type")?.includes("text/event-stream")) {
    return extractAgentRouterText(await response.json());
  }
  if (!response.body) return "";
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "", text = "", completed = "";
  function consume(line: string) {
    if (!line.startsWith("data:")) return;
    const payload = line.slice(5).trim();
    if (!payload || payload === "[DONE]") return;
    const event = object(JSON.parse(payload));
    if (event?.["type"] === "response.failed" || event?.["type"] === "error") throw new Error("AgentRouter stream failed");
    if (event?.["type"] === "response.output_text.delta" && typeof event["delta"] === "string") text += event["delta"];
    if (event?.["type"] === "response.completed") completed = extractAgentRouterText(event["response"]);
  }
  try {
    for (;;) {
      const { done, value } = await reader.read();
      buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
      let newline;
      while ((newline = buffer.indexOf("\n")) >= 0) {
        consume(buffer.slice(0, newline).trim());
        buffer = buffer.slice(newline + 1);
      }
      if (done) break;
    }
    if (buffer.trim()) consume(buffer.trim());
    return (completed || text).trim();
  } finally { reader.releaseLock(); }
}

export const callAgentRouter = createServerOnlyFn(async ({
  prompt, messages, instructions, model = "gpt-5.6-sol",
}: {
  prompt?: string;
  messages?: MessageInput[];
  instructions?: string;
  model?: string;
}): Promise<string | null> => {
  const keys = (process.env["AGENTROUTER_API_KEYS"] || process.env["AGENTROUTER_API_KEY"] || "")
    .split(",").map(key => key.trim()).filter(Boolean);
  if (!keys.length) {
    console.warn("AgentRouter unavailable: configure a secure connection.");
    return null;
  }
  const input = messages?.length ? messages : prompt || "";
  const bengali = /[\u0980-\u09FF]/.test(typeof input === "string" ? input : input.map(m => m.content).join(" "));
  const languageInstruction = bengali ? "\nRespond in natural Bengali. Preserve official programme names and links. Never invent requirements, deadlines or guaranteed scholarships." : "";
  const started = Date.now();
  for (const key of keys.slice(0, 2)) {
    const remaining = 45000 - (Date.now() - started);
    if (remaining <= 0) break;
    try {
      const response = await fetch("https://agentrouter.org/v1/responses", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
        body: JSON.stringify({ model, input, instructions: (instructions || "") + languageInstruction, stream: true, store: false }),
        signal: AbortSignal.timeout(remaining),
      });
      if (!response.ok) {
        console.warn(`AgentRouter request failed (HTTP ${response.status}).`);
        if (response.status === 401 || response.status === 402 || response.status === 429) continue;
        return null;
      }
      const text = await readAgentRouterResponse(response);
      if (text) return text;
      console.warn("AgentRouter returned no assistant text.");
    } catch {
      console.warn("AgentRouter request timed out or returned an invalid response.");
    }
  }
  return null;
});
