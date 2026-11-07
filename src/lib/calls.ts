import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { CallRow } from "./deadlines";

export const listCalls = createServerFn({ method: "GET" }).handler(async () => {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  const sb = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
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
  if (error) throw new Error(error.message);
  return (data ?? []) as CallRow[];
});

export const callsQuery = queryOptions({ queryKey: ["calls"], queryFn: () => listCalls() });
