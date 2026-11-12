import { reportSubmissionSchema } from "@/lib/submission-schemas";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { submitProgramReport } from "@/lib/submissions.functions";
import raw from "@/data/universities.json";

const LEVELS: Record<string, string> = { any: "Not sure / general", bachelors: "Bachelor's", masters: "Master's", phd: "PhD" };
const ISSUES: Record<string, string> = { missing: "Programme missing", incorrect: "Incorrect details", closed: "Programme no longer offered", link: "Broken link" };
const uniName = (slug: string) => (raw as { slug: string; name: string }[]).find((u) => u.slug === slug)?.name ?? slug;

export function ReportProgram({ slug }: { slug: string }) {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ level: "any", issue_type: "incorrect", programme: "", details: "", contact: "" });
  const [hpWebsite, setHpWebsite] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    if (f.details.trim().length < 5) return setMsg("Please describe the problem (at least 5 characters).");
    const validation = reportSubmissionSchema.safeParse({ ...f, slug, hp_website: hpWebsite });
    if (!validation.success) return setMsg(validation.error.issues[0]?.message ?? "Please check your details.");
    setBusy(true);

    try {
      const res = await submitProgramReport({
        data: {
          slug,
          level: f.level,
          issue_type: f.issue_type,
          programme: f.programme.trim() || undefined,
          details: f.details.trim(),
          contact: f.contact.trim() || undefined,
          hp_website: hpWebsite,
        },
      });

      setBusy(false);
      if (!res.success) {
        return setMsg(res.error || "Could not send report. Please try again.");
      }

      setF({ level: "any", issue_type: "incorrect", programme: "", details: "", contact: "" });
      setHpWebsite("");
      setMsg("Thanks! An admin will review your report.");
    } catch (err) {
      setBusy(false);
      setMsg(err instanceof Error ? err.message : "Could not send your report. Please try again.");
    }
  };

  if (!open) return (
    <div className="mt-8 rounded-2xl border border-dashed p-4 text-sm">
      Spotted a missing or wrong programme? <button onClick={() => setOpen(true)} className="font-semibold text-primary underline">Report it</button>
      {msg && <p className="mt-2 text-olive">{msg}</p>}
    </div>
  );
  return (
    <form onSubmit={submit} className="mt-8 grid gap-3 rounded-2xl border bg-card p-5 text-sm md:grid-cols-2">
      <h3 className="text-lg font-bold md:col-span-2">Report a programme issue</h3>
      
      {/* Honeypot field for bot mitigation */}
      <input
        type="text"
        name="hp_website"
        value={hpWebsite}
        onChange={(e) => setHpWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        style={{ display: "none" }}
        aria-hidden="true"
      />

      <label className="grid gap-1">Problem<select value={f.issue_type} onChange={set("issue_type")} className="rounded-lg border bg-background px-3 py-2">
        {Object.entries(ISSUES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <label className="grid gap-1">Degree level<select value={f.level} onChange={set("level")} className="rounded-lg border bg-background px-3 py-2">
        {Object.entries(LEVELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <label className="grid gap-1 md:col-span-2">Programme name (optional)<input value={f.programme} onChange={set("programme")} maxLength={200} className="rounded-lg border bg-background px-3 py-2" /></label>
      <label className="grid gap-1 md:col-span-2">What's wrong? Include an official link if you can<textarea required value={f.details} onChange={set("details")} maxLength={2000} rows={3} className="rounded-lg border bg-background p-3" /></label>
      <label className="grid gap-1 md:col-span-2">Your email (optional, private)<input type="email" value={f.contact} onChange={set("contact")} maxLength={200} className="rounded-lg border bg-background px-3 py-2" /></label>
      <div className="flex items-center gap-3 md:col-span-2">
        <button disabled={busy} className="rounded-full bg-primary px-5 py-2 font-semibold text-primary-foreground disabled:opacity-60">{busy ? "Sending…" : "Send report"}</button>
        <button type="button" onClick={() => setOpen(false)}>Cancel</button>
        {msg && <span className="text-destructive">{msg}</span>}
      </div>
    </form>
  );
}

type Report = { id: string; university_slug: string; level: string; programme: string | null; issue_type: string; details: string; contact: string | null; status: string; admin_note: string | null; created_at: string };

export function ReportsAdmin() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState("open");
  const q = useQuery({ queryKey: ["program-reports"], queryFn: async () => ((await supabase.from("program_reports").select("*").order("created_at", { ascending: false })).data ?? []) as Report[] });
  const list = (q.data ?? []).filter((r) => filter === "all" || r.status === filter);
  const update = async (id: string, status: string, admin_note: string) => {
    await supabase.from("program_reports").update({ status, admin_note: admin_note || null, resolved_at: status === "open" ? null : new Date().toISOString() }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["program-reports"] });
  };
  return (
    <section className="mt-12">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-2xl font-bold">Programme reports ({(q.data ?? []).filter((r) => r.status === "open").length} open)</h2>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-lg border bg-background px-3 py-2 text-sm">
          <option value="open">Open</option><option value="resolved">Resolved</option><option value="dismissed">Dismissed</option><option value="all">All</option>
        </select>
      </div>
      {list.length === 0 && <p className="mt-3 text-sm text-muted-foreground">No reports here.</p>}
      <div className="mt-4 grid gap-3">{list.map((r) => <ReportItem key={r.id} r={r} onUpdate={update} />)}</div>
    </section>
  );
}

function ReportItem({ r, onUpdate }: { r: Report; onUpdate: (id: string, status: string, note: string) => void }) {
  const [note, setNote] = useState(r.admin_note ?? "");
  return (
    <div className="rounded-2xl border bg-card p-4 text-sm">
      <div className="flex flex-wrap justify-between gap-2">
        <strong>{uniName(r.university_slug)} · {LEVELS[r.level] ?? r.level} · {ISSUES[r.issue_type] ?? r.issue_type}</strong>
        <span className="text-muted-foreground">{new Date(r.created_at).toLocaleDateString()} · {r.status}</span>
      </div>
      {r.programme && <p className="mt-1">Programme: {r.programme}</p>}
      <p className="mt-1 whitespace-pre-wrap">{r.details}</p>
      {r.contact && <p className="mt-1 text-muted-foreground">Contact: {r.contact}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Admin note (what you changed)" className="min-w-60 flex-1 rounded-lg border bg-background px-3 py-1" />
        <button onClick={() => onUpdate(r.id, "resolved", note)} className="rounded-full bg-primary px-4 py-1 font-semibold text-primary-foreground">Resolve</button>
        <button onClick={() => onUpdate(r.id, "dismissed", note)} className="rounded-full border px-4 py-1">Dismiss</button>
        {r.status !== "open" && <button onClick={() => onUpdate(r.id, "open", note)} className="text-primary">Reopen</button>}
      </div>
    </div>
  );
}
