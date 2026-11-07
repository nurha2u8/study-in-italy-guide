import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import raw from "@/data/universities.json";

type Uni = { slug: string; name: string; bachelors?: string[]; masters?: string[]; phd?: string[]; source_url?: string | null };
const LEVELS = [["bachelors", "Bachelor's"], ["masters", "Master's"], ["phd", "PhD"]] as const;
type Row = { university_slug: string; level: string; verified: boolean; source_url: string | null; checked_on: string | null; notes: string | null };

export function ProgramVerificationAdmin() {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const rows = useQuery({
    queryKey: ["program-verifications"],
    queryFn: async () => ((await supabase.from("program_verifications").select("*")).data ?? []) as Row[],
  });
  const map = new Map((rows.data ?? []).map((r) => [`${r.university_slug}:${r.level}`, r]));
  const unis = (raw as Uni[]).filter((u) => u.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <section className="mt-12">
      <h2 className="text-2xl font-bold">Programme list verification</h2>
      <p className="mt-1 text-sm text-muted-foreground">Mark each university's Bachelor's, Master's and PhD list as verified once checked on the official site. The Programme finder uses these flags.</p>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search university…" className="mt-4 w-full rounded-lg border bg-background px-3 py-2 md:w-80" />
      <div className="mt-4 grid gap-4">
        {unis.map((u) => (
          <div key={u.slug} className="rounded-2xl border bg-card p-4">
            <h3 className="font-bold">{u.name}</h3>
            <div className="mt-2 grid gap-2">
              {LEVELS.map(([lv, label]) => (
                <LevelRow key={lv} uni={u} level={lv} label={label} count={u[lv]?.length ?? 0}
                  row={map.get(`${u.slug}:${lv}`)} onSaved={() => qc.invalidateQueries({ queryKey: ["program-verifications"] })} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function LevelRow({ uni, level, label, count, row, onSaved }: { uni: Uni; level: string; label: string; count: number; row: Row | undefined; onSaved: () => void }) {
  const [verified, setVerified] = useState(row?.verified ?? false);
  const [source, setSource] = useState(row?.source_url ?? uni.source_url ?? "");
  const [date, setDate] = useState(row?.checked_on ?? "");
  const [msg, setMsg] = useState("");
  const save = async () => {
    setMsg("");
    if (verified && (!source || !date)) return setMsg("Add the official source and checked date to mark verified.");
    const { error } = await supabase.from("program_verifications").upsert(
      { university_slug: uni.slug, level, verified, source_url: source || null, checked_on: date || null, updated_at: new Date().toISOString() },
      { onConflict: "university_slug,level" },
    );
    setMsg(error ? error.message : "Saved"); if (!error) onSaved();
  };
  return (
    <div className="grid items-center gap-2 border-t pt-2 text-sm md:grid-cols-[9rem_6rem_1fr_9rem_auto]">
      <span className="font-semibold">{label} <span className="font-normal text-muted-foreground">({count})</span></span>
      <label className="flex items-center gap-1"><input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} /> Verified</label>
      <input type="url" value={source} onChange={(e) => setSource(e.target.value)} placeholder="Official source URL" className="rounded-lg border bg-background px-2 py-1" />
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="rounded-lg border bg-background px-2 py-1" />
      <div className="flex items-center gap-2">
        <button onClick={save} className="rounded-full bg-primary px-4 py-1 font-semibold text-primary-foreground">Save</button>
        {msg && <span className={msg === "Saved" ? "text-olive" : "text-destructive"}>{msg}</span>}
      </div>
    </div>
  );
}
