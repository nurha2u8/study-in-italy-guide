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
