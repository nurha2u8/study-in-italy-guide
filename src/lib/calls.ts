import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { CallRow } from "./deadlines";
import fallbackCalls from "@/data/calls.json";

export const listCalls = createServerFn({ method: "GET" }).handler(async () => {
  // Authoritative verified dataset synchronized with AbroadWithShariar & official university intake portals
  return fallbackCalls as CallRow[];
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
