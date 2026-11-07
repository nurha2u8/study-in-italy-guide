import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { universities } from "@/data/universities";
import { callStatus, STATUS_LABEL } from "@/lib/deadlines";
import type { ScholarshipRow, ReviewRow } from "@/lib/scholarships";

const blank = { agency: "", region: "", university_slugs: [] as string[], portal_url: "", open_date: "", close_date: "", notes: "" };

export function ScholarshipAdmin() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["admin-sch"], queryFn: async () => ((await supabase.from("regional_scholarships").select("*").order("region")).data ?? []) as ScholarshipRow[] });
  const [f, setF] = useState<typeof blank & { id?: string }>(blank);
  const [err, setErr] = useState("");
  const refresh = () => { qc.invalidateQueries({ queryKey: ["admin-sch"] }); qc.invalidateQueries({ queryKey: ["scholarships"] }); };
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setErr("");
    const { id, ...r } = f;
    const row = { ...r, portal_url: r.portal_url || null, open_date: r.open_date || null, close_date: r.close_date || null, notes: r.notes || null };
    const { error } = id ? await supabase.from("regional_scholarships").update(row).eq("id", id) : await supabase.from("regional_scholarships").insert(row);
    if (error) return setErr(error.message);
    setF(blank); refresh();
  };
  const inp = "rounded-lg border bg-background px-3 py-2";
  return (
    <section className="mt-12">
      <h2 className="text-2xl font-bold">Regional scholarships</h2>
      <form onSubmit={save} className="mt-4 grid gap-3 rounded-2xl border bg-card p-5 md:grid-cols-4">
        <input required placeholder="Agency" value={f.agency} onChange={(e) => setF({ ...f, agency: e.target.value })} className={`${inp} md:col-span-2`} />
        <input required placeholder="Region" value={f.region} onChange={(e) => setF({ ...f, region: e.target.value })} className={inp} />
        <input type="url" placeholder="Portal link" value={f.portal_url} onChange={(e) => setF({ ...f, portal_url: e.target.value })} className={inp} />
        <label className="grid gap-1 text-sm">Opens<input type="date" value={f.open_date} onChange={(e) => setF({ ...f, open_date: e.target.value })} className={inp} /></label>
        <label className="grid gap-1 text-sm">Deadline<input type="date" value={f.close_date} onChange={(e) => setF({ ...f, close_date: e.target.value })} className={inp} /></label>
        <label className="grid gap-1 text-sm md:col-span-2">Universities (hold Ctrl to pick several)
          <select multiple value={f.university_slugs} onChange={(e) => setF({ ...f, university_slugs: [...e.target.selectedOptions].map((o) => o.value) })} className={`${inp} h-24`}>
            {universities.map((u) => <option key={u.slug} value={u.slug}>{u.name}</option>)}
          </select>
        </label>
        <input placeholder="Notes" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} className={`${inp} md:col-span-3`} />
        <button className="rounded-full bg-primary px-5 py-2 font-semibold text-primary-foreground">{f.id ? "Update" : "Add"}</button>
        {err && <p className="text-sm text-destructive md:col-span-4">{err}</p>}
      </form>
      <div className="mt-4 grid gap-2">
        {(q.data ?? []).map((s) => (
          <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-card px-4 py-2 text-sm">
            <span><b>{s.agency}</b> · {s.region} · {s.open_date ?? "—"} → {s.close_date ?? "—"} · {STATUS_LABEL[callStatus(s)]}</span>
            <span>
              <button onClick={() => setF({ id: s.id, agency: s.agency, region: s.region, university_slugs: s.university_slugs, portal_url: s.portal_url ?? "", open_date: s.open_date ?? "", close_date: s.close_date ?? "", notes: s.notes ?? "" })} className="text-primary">Edit</button>
              <button onClick={async () => { if (confirm("Delete?")) { await supabase.from("regional_scholarships").delete().eq("id", s.id); refresh(); } }} className="ml-3 text-destructive">Delete</button>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ReviewAdmin() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["admin-reviews"], queryFn: async () => ((await supabase.from("reviews").select("*").order("created_at", { ascending: false })).data ?? []) as ReviewRow[] });
  const del = async (id: string) => {
    if (!confirm("Delete this review?")) return;
    await supabase.from("reviews").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin-reviews"] }); qc.invalidateQueries({ queryKey: ["reviews"] });
  };
  return (
    <section className="mt-12">
      <h2 className="text-2xl font-bold">Reviews</h2>
      <div className="mt-4 grid gap-2">
        {(q.data ?? []).length === 0 && <p className="text-sm text-muted-foreground">No reviews yet.</p>}
        {(q.data ?? []).map((r) => (
          <div key={r.id} className="flex items-start justify-between gap-3 rounded-lg border bg-card px-4 py-2 text-sm">
            <span><b>{r.name}</b> ({r.rating}★): {r.comment}</span>
            <button onClick={() => del(r.id)} className="text-destructive">Delete</button>
          </div>
        ))}
      </div>
    </section>
  );
}
