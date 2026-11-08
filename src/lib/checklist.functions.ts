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

function findSourcesByKeywords(sources: { title: string; url: string }[], keywords: string[]) {
  return sources.filter((s) => keywords.some((k) => s.title.toLowerCase().includes(k.toLowerCase())));
}

function generateLocalChecklist(u: Uni, level: string, status: Status, sources: { title: string; url: string }[]): ChecklistItem[] {
  const lvl = level === "bachelors" ? "Bachelor's" : level === "masters" ? "Master's" : "PhD";
  const items: ChecklistItem[] = [];

  const add = (phase: string, task: string, detail: string, searchKeywords: string[]) => {
    let matched = findSourcesByKeywords(sources, searchKeywords);
    if (!matched.length) matched = [sources[0]!];
    items.push({ phase, task, detail, sources: matched.slice(0, 3) });
  };

  // 1. Research & Application
  if (status === "researching") {
    add(
      "1. Research & Preparation",
      `Review ${u.name} ${lvl} entry requirements`,
      `Verify admission prerequisites, minimum CGPA, accepted English certifications, and official application call deadlines for ${lvl} studies.`,
      ["programmes", "official website", "qualification"]
    );
    add(
      "1. Research & Preparation",
      "Prepare CV and Motivation Letter",
      "Format your academic curriculum vitae following the standard European Europass format and write a clear, tailored letter of motivation.",
      ["official website", "Our guide"]
    );
    add(
      "1. Research & Preparation",
      "Submit online application on portal",
      `Upload your academic transcripts, degree certificate, English proof, and passport on the official ${u.name} application portal.`,
      ["programmes", "official website"]
    );
  }

  // 2. Academic Recognition & Universitaly
  if (status === "researching" || status === "applied") {
    add(
      "2. Qualification Recognition & Universitaly",
      "Apply for CIMEA Statement of Comparability",
      "Register on the CIMEA Diplome portal to obtain your Statement of Comparability and Statement of Verification for Italian higher education.",
      ["CIMEA", "Universitaly"]
    );
    add(
      "2. Qualification Recognition & Universitaly",
      "Submit Universitaly pre-enrolment",
      `Create an account on the Universitaly portal, upload your ${u.name} admission letter, and request embassy pre-enrolment verification.`,
      ["Universitaly", "Study in Italy"]
    );
  }

  // 3. Scholarship & Financial Aid (DSU)
  if (status === "researching" || status === "applied" || status === "offer") {
    add(
      "3. Regional Scholarship & Financial Aid",
      "Gather ISEE Parificato documentation",
      `Prepare your family income certificates, property valuation, and bank balance from your home country, and have them translated into Italian and legalized.`,
      ["Study in Italy", "Our guide"]
    );
    add(
      "3. Regional Scholarship & Financial Aid",
      `Apply for regional DSU scholarship in ${u.region}`,
      `Submit your regional scholarship application online to qualify for university tuition fee waivers, free cafeteria meals, and yearly cash living allowances.`,
      ["Study in Italy", "official website"]
    );
  }

  // 4. Visa Application
  if (status === "applied" || status === "offer" || status === "visa") {
    add(
      "4. Italian Student Visa",
      "Book embassy/consulate visa appointment",
      "Book your National Visa (Type D - Study) appointment at the Italian Embassy or official VFS Global / visa application center in your country.",
      ["Visto per l'Italia", "Universitaly"]
    );
    add(
      "4. Italian Student Visa",
      "Prepare financial proof and accommodation dossier",
      "Assemble required personal financial means (approx €6,000/year), valid passport, Universitaly summary, and proof of initial accommodation in Italy.",
      ["Visto per l'Italia", "housing"]
    );
  }

  // 5. Pre-Departure
  if (status === "offer" || status === "visa") {
    add(
      "5. Pre-Departure",
      `Secure accommodation in ${u.city}`,
      `Explore university student residences, private student housing, or shared apartments in ${u.city} and secure an official lease contract.`,
      ["housing", "student-life"]
    );
    add(
      "5. Pre-Departure",
      "Pack legalized original certificates & book flights",
      "Carry all original legalized and apostilled educational certificates, CIMEA PDFs, visa letter, passport photos, and Euro cash in your carry-on luggage.",
      ["Our guide", "student-life"]
    );
  }

  // 6. Arrival in Italy
  if (status === "visa" || status === "arrived") {
    add(
      "6. First Week in Italy",
      `Obtain Codice Fiscale in ${u.city}`,
      `Visit the Agenzia delle Entrate office in ${u.city} with your passport and visa to receive your official Italian tax identification number.`,
      ["Codice fiscale", "Agenzia delle Entrate"]
    );
    add(
      "6. First Week in Italy",
      "Apply for Permesso di Soggiorno within 8 days",
      `Pick up the 'kit giallo' at any Poste Italiane post office, complete the residence permit form, pay the postal bollettino, and attend your fingerprinting appointment at Questura.`,
      ["Permesso di soggiorno", "Questura"]
    );
    add(
      "6. First Week in Italy",
      `Get Italian SIM card and ${u.city} public transport pass`,
      `Activate a local Italian mobile carrier plan (e.g. Iliad, TIM, Vodafone) and purchase a monthly student bus/metro pass.`,
      ["transit", "student-life"]
    );
  }

  // 7. University Matriculation & Healthcare
  if (status === "visa" || status === "arrived") {
    add(
      "7. University Enrolment & Settling In",
      `Complete in-person matriculation at ${u.name}`,
      `Present your original legalized academic degrees, CIMEA statements, and visa at the International Students Office to finalize your enrollment.`,
      ["international office", "official website"]
    );
    add(
      "7. University Enrolment & Settling In",
      "Register for Italian SSN public healthcare",
      "Pay the annual foreign student contribution via postal slip (F24) to register with the Italian National Health Service (ASL/SSN) and choose a general practitioner doctor.",
      ["National health service", "Our guide"]
    );
    add(
      "7. University Enrolment & Settling In",
      "Open an Italian bank account",
      "Open an Italian IBAN bank account (such as Intesa Sanpaolo, Revolut, or PostePay Evolution) to receive DSU scholarship stipends and manage tuition refunds.",
      ["student-life", "Our guide"]
    );
  }

  return items;
}

export const generateChecklist = createServerFn({ method: "POST" })
  .validator((d: { slug: string; level: string; status: Status; notes: string }) => ({
    slug: String(d?.slug ?? ""),
    level: ["bachelors", "masters", "phd"].includes(d?.level) ? d.level : "masters",
    status: (Object.keys(STATUS_TEXT) as Status[]).includes(d?.status) ? d.status : "researching",
    notes: String(d?.notes ?? "").slice(0, 400),
  }))
  .handler(async ({ data }): Promise<ChecklistResult> => {
    try {
      const u = (unis as Uni[]).find((x) => x.slug === data.slug);
      if (!u) return { university: null, items: [], error: "Please pick a university from the list." };
      const sources = buildSources(u);

      // If LOVABLE_API_KEY is available, try the AI gateway
      const key = process.env["LOVABLE_API_KEY"];
      if (key) {
        try {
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
                "You create practical, personalised checklists for international students going to study in Italy. Only include steps still ahead of the student given their status. Group steps into phases in chronological order. Each item must cite 1-3 source ids from the numbered source list.",
              input: `University: ${u.name} (${u.city}, ${u.region})\nDegree level: ${data.level}\nCurrent status: ${STATUS_TEXT[data.status]}\nExtra notes from student: ${data.notes || "none"}\n\nSources (id|title):\n${catalog}`,
              text: {
                format: {
                  type: "json_schema", name: "checklist", strict: true,
                  schema: {
                    type: "object", additionalProperties: false, required: ["items"],
                    properties: { items: { type: "array", items: {
                      type: "object", additionalProperties: false, required: ["phase", "task", "detail", "source_ids"],
                      properties: { phase: { type: "string" }, task: { type: "string" }, detail: { type: "string" }, source_ids: { type: "array", items: { type: "integer" } } },
                    } } },
                  },
                },
              },
            }),
          });

          if (res.ok && res.body) {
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
                } catch { /* partial */ }
              }
            }
            const parsed = JSON.parse(text);
            if (Array.isArray(parsed?.items) && parsed.items.length > 0) {
              const items = parsed.items.map((r: any) => ({
                phase: r.phase,
                task: r.task,
                detail: r.detail,
                sources: [...new Set(r.source_ids || [])].map((id: any) => sources[id]).filter((s): s is { title: string; url: string } => !!s),
              }));
              return { university: u.name, items, error: null };
            }
          }
        } catch (err) {
          console.warn("AI gateway failed, using local checklist generator:", err);
        }
      }

      // High quality deterministic checklist fallback
      const items = generateLocalChecklist(u, data.level, data.status, sources);
      return { university: u.name, items, error: null };
    } catch (err) {
      console.error("generateChecklist error:", err);
      return {
        university: null,
        items: [],
        error: err instanceof Error ? err.message : "Failed to generate checklist.",
      };
    }
  });
