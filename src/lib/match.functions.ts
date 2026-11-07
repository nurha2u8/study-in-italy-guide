import { createServerFn } from "@tanstack/react-start";
import unis from "@/data/universities.json";

type Uni = {
  slug: string; name: string; city: string; region: string; website: string;
  bachelors?: string[]; masters?: string[]; phd?: string[];
  source_url?: string | null; verified?: string | null;
};
export type Level = "bachelors" | "masters" | "phd" | "any";
export type Match = {
  programme: string; level: string; university: string; slug: string; city: string; region: string;
  sourceUrl: string; verified: boolean; verifiedNote: string | null; reason: string;
};

export function isVerified(u: Pick<Uni, "verified">) {
  return !!u.verified && !/not (yet )?verified/i.test(u.verified);
}

function candidates(level: Level, location: string) {
  const loc = location.trim().toLowerCase();
  const levels: Exclude<Level, "any">[] = level === "any" ? ["bachelors", "masters", "phd"] : [level];
  const out: { id: number; programme: string; level: string; u: Uni }[] = [];
  const list = (unis as Uni[]).filter((u) =>
    !loc || /anywhere|any|italy/.test(loc) ||
    [u.city, u.region, u.name].some((s) => s.toLowerCase().includes(loc) || loc.includes(s.toLowerCase())),
  );
  for (const u of list.length ? list : (unis as Uni[]))
    for (const l of levels)
      for (const p of u[l] ?? []) out.push({ id: out.length, programme: p, level: l, u });
  return { out, locationMatched: list.length > 0 || !loc };
}

export const matchProgrammes = createServerFn({ method: "POST" })
  .inputValidator((d: { interests: string; level: Level; location: string }) => {
    const interests = String(d.interests ?? "").trim().slice(0, 600);
    if (interests.length < 2) throw new Error("Please describe your subject interests.");
    const level = (["bachelors", "masters", "phd", "any"] as const).includes(d.level) ? d.level : "any";
    return { interests, level, location: String(d.location ?? "").slice(0, 100) };
  })
  .handler(async ({ data }): Promise<{ matches: Match[]; note: string | null; error: string | null }> => {
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) return { matches: [], note: null, error: "AI matching is not configured." };
    const { out, locationMatched } = candidates(data.level, data.location);
    if (!out.length) return { matches: [], note: null, error: "No programmes listed for that degree level yet." };
    const catalog = out.map((c) => `${c.id}|${c.programme}|${c.level}|${c.u.name}|${c.u.city}`).join("\n");

    const res = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "X-Lovable-AIG-SDK": "fetch" },
      body: JSON.stringify({
        model: "openai/gpt-6-astra",
        stream: true,
        store: false,
        reasoning: { effort: "low" },
        instructions:
          "You match international students to English-taught programmes in Italy. Choose ONLY from the catalog lines given (format id|programme|level|university|city). Return up to 12 best matches for the student's interests, most relevant first, each with a one-sentence reason. Never invent programmes. Return an empty list if nothing fits.",
        input: `Student interests: ${data.interests}\nPreferred location: ${data.location || "anywhere"}\n\nCatalog:\n${catalog}`,
        text: {
          format: {
            type: "json_schema", name: "matches", strict: true,
            schema: {
              type: "object", additionalProperties: false, required: ["matches"],
              properties: { matches: { type: "array", items: {
                type: "object", additionalProperties: false, required: ["id", "reason"],
                properties: { id: { type: "integer" }, reason: { type: "string" } },
              } } },
            },
          },
        },
      }),
    });
    if (!res.ok || !res.body) {
      const msg = res.status === 429 ? "Too many requests right now — please try again in a minute."
        : res.status === 402 ? "AI credits have run out for this site."
        : "The matching service is unavailable right now.";
      console.error("match error", res.status, await res.text().catch(() => ""));
      return { matches: [], note: null, error: msg };
    }

    // Consume SSE stream server-side and accumulate the output text.
    const reader = res.body.getReader();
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
        const payload = line.slice(5).trim();
        if (payload === "[DONE]") continue;
        try {
          const ev = JSON.parse(payload);
          if (ev.type === "response.output_text.delta") text += ev.delta;
          if (ev.type === "response.refusal.delta" || ev.type === "error") return { matches: [], note: null, error: "The AI could not complete this request." };
        } catch { /* partial */ }
      }
    }
    let ids: { id: number; reason: string }[] = [];
    try { ids = JSON.parse(text).matches ?? []; } catch { return { matches: [], note: null, error: "Could not read the AI response. Please try again." }; }

    // Admin verification records (per university + level) override static flags.
    type PV = { university_slug: string; level: string; verified: boolean; source_url: string | null; checked_on: string | null };
    let pv: PV[] = [];
    try {
      const url = process.env["SUPABASE_URL"], pk = process.env["SUPABASE_PUBLISHABLE_KEY"];
      if (url && pk) {
        const r = await fetch(`${url}/rest/v1/program_verifications?select=university_slug,level,verified,source_url,checked_on`, { headers: { apikey: pk } });
        if (r.ok) pv = await r.json();
      }
    } catch { /* fall back to static flags */ }
    const pvMap = new Map(pv.map((r) => [`${r.university_slug}:${r.level}`, r]));

    const seen = new Set<number>();
    const matches: Match[] = [];
    for (const m of ids) {
      const c = out[m.id];
      if (!c || seen.has(m.id)) continue;
      seen.add(m.id);
      const rec = pvMap.get(`${c.u.slug}:${c.level}`);
      matches.push({
        programme: c.programme, level: c.level, university: c.u.name, slug: c.u.slug, city: c.u.city, region: c.u.region,
        sourceUrl: rec?.source_url || c.u.source_url || c.u.website,
        verified: rec ? rec.verified : isVerified(c.u),
        verifiedNote: rec ? (rec.verified ? `Verified by admin on ${rec.checked_on}` : "Marked not yet verified by admin") : (c.u.verified ?? null),
        reason: m.reason,
      });
    }
    return { matches, note: locationMatched ? null : "No university matched that location, so all of Italy was searched.", error: null };
  });
