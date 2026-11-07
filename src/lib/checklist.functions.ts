import { createServerFn } from "@tanstack/react-start";
import unis from "@/data/universities.json";
import { uniFacts, cityLife, NATIONAL } from "@/data/student-life";
import { guides } from "@/data/guides";

type Uni = { slug: string; name: string; city: string; region: string; website: string; source_url?: string | null };
export type Status = "researching" | "applied" | "offer" | "visa" | "arrived";
export type ChecklistItem = { phase: string; task: string; detail: string; sources: { title: string; url: string }[] };
export type ChecklistResult = { university: string | null; items: ChecklistItem[]; error: string | null };

const STATUS_TEXT: Record<Status, string> = {
  researching: "still researching / not applied yet",
  applied: "applied, waiting for the admission result",
  offer: "received an offer/admission letter, not yet applied for visa",
  visa: "visa applied or approved, preparing to travel",
  arrived: "already arrived in Italy",
};

function buildSources(u: Uni) {
  const s: { title: string; url: string }[] = [];
  const add = (title: string, url: string | null | undefined) => { if (url) s.push({ title, url }); };
  add(`${u.name} – official website`, u.website);
  add(`${u.name} – programmes / application portal`, u.source_url);
  const f = uniFacts(u.slug);
  add(`${u.name} – housing`, f?.housing_url);
  add(`${u.name} – international office`, f?.intl_office_url);
  const c = cityLife(u.city);
  add(`${u.city} transit${c?.transit?.operator ? ` (${c.transit.operator})` : ""}`, c?.transit?.operator_url);
  add(`Agenzia delle Entrate office – ${u.city}`, c?.agenzia_entrate?.url);
  add(`Questura – ${u.city}`, c?.questura?.url);
  add("Codice fiscale for non-residents (Agenzia delle Entrate)", NATIONAL.codiceFiscaleUrl);
  add("Permesso di soggiorno portal", NATIONAL.permessoUrl);
  add("National health service (SSN) for foreigners", NATIONAL.ssnUrl);
  add("Universitaly – pre-enrolment & visa", "https://www.universitaly.it/");
  add("Study in Italy (Ministry of Foreign Affairs)", "https://studyinitaly.esteri.it/");
  add("Italian visa requirements (Visto per l'Italia)", "https://vistoperitalia.esteri.it/");
  add("CIMEA – qualification recognition", "https://www.cimea.it/");
  for (const g of guides) add(`Our guide: ${g.title}`, `/guides/${g.slug}`);
  add(`Our ${u.name} student-life guide`, `/blog/${u.slug}`);
  return s;
}

export const generateChecklist = createServerFn({ method: "POST" })
  .inputValidator((d: { slug: string; level: string; status: Status; notes: string }) => ({
    slug: String(d.slug ?? ""),
    level: ["bachelors", "masters", "phd"].includes(d.level) ? d.level : "masters",
    status: (Object.keys(STATUS_TEXT) as Status[]).includes(d.status) ? d.status : "researching",
    notes: String(d.notes ?? "").slice(0, 400),
  }))
  .handler(async ({ data }): Promise<ChecklistResult> => {
    const u = (unis as Uni[]).find((x) => x.slug === data.slug);
    if (!u) return { university: null, items: [], error: "Please pick a university from the list." };
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) return { university: u.name, items: [], error: "AI checklist is not configured." };
    const sources = buildSources(u);
    const catalog = sources.map((s, i) => `${i}|${s.title}`).join("\n");

    const res = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "X-Lovable-AIG-SDK": "fetch" },
      body: JSON.stringify({
        model: "openai/gpt-6-astra",
        stream: true,
        store: false,
        reasoning: { effort: "low" },
        instructions:
          "You create practical, personalised checklists for international (often South Asian) students going to study in Italy. Only include steps still ahead of the student given their status. Group steps into phases in chronological order (e.g. Application, Documents & CIMEA, Visa, Before departure, First week in Italy, First month). Be concrete and short. Do NOT invent dates, fees, addresses or rules; tell the student to confirm details on the linked source. Each item must cite 1-3 source ids from the numbered source list; never cite anything else. 10-20 items.",
        input: `University: ${u.name} (${u.city}, ${u.region})\nDegree level: ${data.level}\nCurrent status: ${STATUS_TEXT[data.status]}\nExtra notes from student: ${data.notes || "none"}\n\nSources (id|title):\n${catalog}`,
        text: { format: { type: "json_schema", name: "checklist", strict: true, schema: {
          type: "object", additionalProperties: false, required: ["items"],
          properties: { items: { type: "array", items: {
            type: "object", additionalProperties: false, required: ["phase", "task", "detail", "source_ids"],
            properties: { phase: { type: "string" }, task: { type: "string" }, detail: { type: "string" }, source_ids: { type: "array", items: { type: "integer" } } },
          } } },
        } } },
      }),
    });
    if (!res.ok || !res.body) {
      console.error("checklist error", res.status, await res.text().catch(() => ""));
      const msg = res.status === 429 ? "Too many requests right now — please try again in a minute."
        : res.status === 402 ? "AI credits have run out for this site."
        : "The checklist service is unavailable right now.";
      return { university: u.name, items: [], error: msg };
    }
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
        try {
          const ev = JSON.parse(line.slice(5).trim());
          if (ev.type === "response.output_text.delta") text += ev.delta;
          if (ev.type === "response.refusal.delta" || ev.type === "error") return { university: u.name, items: [], error: "The AI could not complete this request." };
        } catch { /* partial */ }
      }
    }
    let raw: { phase: string; task: string; detail: string; source_ids: number[] }[] = [];
    try { raw = JSON.parse(text).items ?? []; } catch { return { university: u.name, items: [], error: "Could not read the AI response. Please try again." }; }
    const items = raw.map((r) => ({
      phase: r.phase, task: r.task, detail: r.detail,
      sources: [...new Set(r.source_ids)].map((id) => sources[id]).filter((s): s is { title: string; url: string } => !!s),
    }));
    return { university: u.name, items, error: null };
  });
