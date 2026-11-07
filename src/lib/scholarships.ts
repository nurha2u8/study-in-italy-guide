import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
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
}

export interface ScholarshipRow {
  id: string; agency: string; region: string; university_slugs: string[];
  portal_url: string | null; open_date: string | null; close_date: string | null; notes: string | null;
}
export interface ReviewRow { id: string; name: string; country: string | null; rating: number; comment: string; created_at: string }

export const listScholarships = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient().from("regional_scholarships").select("id,agency,region,university_slugs,portal_url,open_date,close_date,notes");
  if (error) throw new Error(error.message);
  return (data ?? []) as ScholarshipRow[];
});

export const listReviews = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient().from("reviews").select("id,name,country,rating,comment,created_at").order("created_at", { ascending: false }).limit(200);
  if (error) throw new Error(error.message);
  return (data ?? []) as ReviewRow[];
});

export const scholarshipsQuery = queryOptions({ queryKey: ["scholarships"], queryFn: () => listScholarships() });
export const reviewsQuery = queryOptions({ queryKey: ["reviews"], queryFn: () => listReviews() });
