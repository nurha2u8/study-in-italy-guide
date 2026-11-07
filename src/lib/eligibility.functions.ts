import { createServerFn } from "@tanstack/react-start";
import unis from "@/data/universities.json";
import reqs from "@/data/requirements.json";

type Lvl = { gpa: string | null; ielts: string | null; other_english: string | null; tests: string | null; ielts_nblt?: string | null };
type Req = { slug: string; bachelor: Lvl; master: Lvl; notes?: string | null; sources?: string[] };
type Uni = { slug: string; name: string; city: string; website: string };

export type Fit = "strong" | "possible" | "unclear" | "unlikely";
export type EligibilityMatch = {
  slug: string; university: string; city: string; fit: Fit; explanation: string; gaps: string;
  published: Lvl; sources: string[];
};
export type EligibilityInput = { level: "bachelor" | "master"; gpa: string; scale: string; english: string; score: string; nblt: string; background: string };

async function readSse(res: Response): Promise<{ text: string; failed: boolean }> {
  const reader = res.body!.getReader();
  const dec = new TextDecoder();
  let buf = "", text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
      if (!line.startsWith("data:")) continue;
      const p = line.slice(5).trim();
      if (p === "[DONE]") continue;
      try {
        const ev = JSON.parse(p);
        if (ev.type === "response.output_text.delta") text += ev.delta;
        if (ev.type === "response.refusal.delta" || ev.type === "error") return { text, failed: true };
      } catch { /* partial */ }
    }
  }
  return { text, failed: false };
}

const s = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);

export const checkEligibility = createServerFn({ method: "POST" })
  .inputValidator((d: EligibilityInput): EligibilityInput => {
    const level = d.level === "bachelor" ? "bachelor" : "master";
    const out = { level, gpa: s(d.gpa, 20), scale: s(d.scale, 20), english: s(d.english, 40), score: s(d.score, 40), nblt: s(d.nblt, 10), background: s(d.background, 400) } as EligibilityInput;
    if (!out.gpa && !out.score) throw new Error("Enter at least your GPA/CGPA or your English score.");
    return out;
  })
  .handler(async ({ data }): Promise<{ matches: EligibilityMatch[]; error: string | null }> => {
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) return { matches: [], error: "AI comparison is not configured." };
    const uniMap = new Map((unis as Uni[]).map((u) => [u.slug, u]));
    const rows = (reqs as Req[]).filter((r) => uniMap.has(r.slug));
    const catalog = rows.map((r, id) => {
      const l = r[data.level];
      return `${id}|${uniMap.get(r.slug)!.name}|GPA: ${l.gpa ?? "not published"}|IELTS: ${l.ielts ?? "not published"}|IELTS no band less than: ${l.ielts_nblt ?? "not published"}|Other English: ${l.other_english ?? "not published"}|Tests: ${l.tests ?? "not published"}`;
    }).join("\n");

    const student = `Target degree: ${data.level === "bachelor" ? "Bachelor's" : "Master's"}\nGPA/CGPA: ${data.gpa || "not given"}${data.scale ? ` out of ${data.scale}` : ""}\nEnglish proof: ${data.english || "not given"} ${data.score}\nLowest IELTS band: ${data.nblt || "not given"}\nBackground: ${data.background || "not given"}`;

    const res = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "X-Lovable-AIG-SDK": "fetch" },
      body: JSON.stringify({
        model: "openai/gpt-6-astra",
        stream: true, store: false,
        reasoning: { effort: "low" },
        instructions:
          "You compare an international student's grades and English proof with PUBLISHED Italian university entry requirements (lines: id|university|requirements). Use ONLY the given text; 'not published' means unknown, never assume a value. Fit: strong = meets every published numeric requirement; possible = meets some, rest unpublished; unclear = almost nothing published; unlikely = clearly below a published minimum. Convert GPA scales carefully and say when a conversion is approximate. Pick the 15 most useful universities (strong and possible first, include unlikely ones only if clearly relevant). explanation: 1-2 plain sentences. gaps: what the student must still check or improve (one sentence, empty string if none). Never promise admission.",
        input: `${student}\n\nRequirements:\n${catalog}`,
        text: { format: { type: "json_schema", name: "fit", strict: true, schema: {
          type: "object", additionalProperties: false, required: ["results"],
          properties: { results: { type: "array", items: {
            type: "object", additionalProperties: false, required: ["id", "fit", "explanation", "gaps"],
            properties: { id: { type: "integer" }, fit: { type: "string", enum: ["strong", "possible", "unclear", "unlikely"] }, explanation: { type: "string" }, gaps: { type: "string" } },
          } } },
        } } },
      }),
    });
    if (!res.ok || !res.body) {
      console.error("eligibility error", res.status, await res.text().catch(() => ""));
      const msg = res.status === 429 ? "Too many requests right now — please try again in a minute."
        : res.status === 402 ? "AI credits have run out for this site."
        : "The comparison service is unavailable right now.";
      return { matches: [], error: msg };
    }
    const { text, failed } = await readSse(res);
    if (failed) return { matches: [], error: "The AI could not complete this request." };
    let results: { id: number; fit: Fit; explanation: string; gaps: string }[] = [];
    try { results = JSON.parse(text).results ?? []; } catch { return { matches: [], error: "Could not read the AI response. Please try again." }; }
    const order: Record<Fit, number> = { strong: 0, possible: 1, unclear: 2, unlikely: 3 };
    const seen = new Set<number>();
    const matches: EligibilityMatch[] = [];
    for (const r of results) {
      const row = rows[r.id];
      if (!row || seen.has(r.id)) continue;
      seen.add(r.id);
      const u = uniMap.get(row.slug)!;
      matches.push({ slug: u.slug, university: u.name, city: u.city, fit: r.fit, explanation: r.explanation, gaps: r.gaps,
        published: row[data.level], sources: row.sources?.length ? row.sources : [u.website] });
    }
    matches.sort((a, b) => order[a.fit] - order[b.fit]);
    return { matches, error: null };
  });
