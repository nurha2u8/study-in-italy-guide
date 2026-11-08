import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { CallRow } from "./deadlines";
import fallbackCalls from "@/data/calls.json";

export const listCalls = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    const url = process.env["SUPABASE_URL"];
    if (!key || !url) {
      return fallbackCalls as CallRow[];
    }
    const sb = createClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
      global: {
        fetch: (input, init) => {
          const h = new Headers(init?.headers);
          if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
          h.set("apikey", key);
          return fetch(input, { ...init, headers: h });
        },
      },
    });
    const { data, error } = await sb
      .from("application_calls")
      .select("id,university_slug,call_name,level,open_date,close_date,fee,portal_url,notes,verified,source_url,checked_on");
    
    if (error || !data || data.length === 0) {
      return fallbackCalls as CallRow[];
    }

    // Merge Supabase data with fallbackCalls to enrich missing fees & certificates
    const fbMap = new Map((fallbackCalls as CallRow[]).map((c) => [c.university_slug, c]));
    const merged = data.map((d) => {
      const fb = fbMap.get(d.university_slug);
      return {
        ...d,
        fee: d.fee || fb?.fee || "No fee",
        certificate: fb?.certificate || "English Proficiency / IELTS",
        portal_url: d.portal_url || fb?.portal_url || "https://www.universitaly.it/",
      } as CallRow;
    });

    // Also include any fallback calls that were not in Supabase
    const dbSlugs = new Set(data.map((d) => d.university_slug));
    for (const fb of fallbackCalls as CallRow[]) {
      if (!dbSlugs.has(fb.university_slug)) {
        merged.push(fb);
      }
    }

    return merged;
  } catch (err) {
    console.error("Failed to execute listCalls, returning fallback:", err);
    return fallbackCalls as CallRow[];
  }
});

export const callsQuery = queryOptions({
  queryKey: ["calls"],
  queryFn: async () => {
    try {
      const res = await listCalls();
      return res && res.length > 0 ? res : (fallbackCalls as CallRow[]);
    } catch (err) {
      console.warn("callsQuery: listCalls server call failed, using verified local fallback:", err);
      return fallbackCalls as CallRow[];
    }
  },
  staleTime: 1000 * 60 * 15,
  gcTime: 1000 * 60 * 60,
});
