import raw from "./universities.json";

export interface University {
  slug: string;
  name: string;
  city: string;
  region: string;
  lat: number;
  lng: number;
  website: string;
  fee: string;
  english: string;
  cgpa: string;
  bachelors: string[];
  masters: string[];
  phd?: string[];
  source_url?: string;
  verified?: string;
}

export const universities = raw as University[];
export const bySlug = (s: string) => universities.find((u) => u.slug === s);

const group = (key: (u: University) => string) => {
  const m = new Map<string, University[]>();
  for (const u of universities) m.set(key(u), [...(m.get(key(u)) ?? []), u]);
  return [...m.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
};
export const byCity = () => group((u) => u.city);
export const byRegion = () => group((u) => u.region);

export function allSubjects() {
  const m = new Map<string, { level: "Bachelor" | "Master" | "PhD"; unis: Set<string> }>();
  for (const u of universities) {
    for (const [list, level] of [[u.bachelors, "Bachelor"], [u.masters, "Master"], [u.phd ?? [], "PhD"]] as const)
      for (const s of list) {
        const k = level + "|" + s;
        if (!m.has(k)) m.set(k, { level, unis: new Set() });
        m.get(k)!.unis.add(u.slug);
      }
  }
  return [...m.entries()].map(([k, v]) => ({ name: k.split("|")[1] ?? k, level: v.level, unis: [...v.unis] }));
}

/**
 * Format raw CGPA strings from scraped records into concise, clear student guidance
 */
export function formatCgpaDisplay(cgpa?: string): string {
  if (!cgpa) return "No Minimum Cutoff";
  const s = cgpa.trim();
  const lower = s.toLowerCase();
  if (lower.includes("no cgpa")) return "No Minimum Cutoff";
  if (s.includes("3.3")) return "Min. 3.30 (Eng) / 3.10";
  if (s.includes("3.1")) return "Min. 3.10 / 4.0";
  if (s.includes("3.0")) return "Min. 3.00 / 4.0";
  if (s.includes("2.8")) return "Min. 2.80 / 4.0";
  if (s.includes("2.65")) return "Min. 2.65 / 4.0";
  if (lower.includes("programme-specific") || lower.includes("different")) return "Programme Specific";
  return s;
}

/**
 * Format raw English language certificate requirements into readable badges
 */
export function formatEnglishDisplay(english?: string): string {
  if (!english) return "MOI (Uni) / IELTS 6.0 (Visa)";
  const lower = english.trim().toLowerCase();
  if (lower.includes("ielts required")) return "IELTS Required (Min. B2)";
  if (lower.includes("proficiency") && lower.includes("ielts")) return "MOI for Uni / IELTS for Visa";
  if (lower.includes("proficiency") || lower.includes("moi")) return "MOI for Uni / IELTS 6.0 for Visa";
  if (lower.includes("different")) return "MOI (Uni) / IELTS 6.0 (Visa)";
  return english;
}
