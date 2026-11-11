import type { AuthChangeEvent, Session, User } from "@supabase/supabase-js";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { universities, bySlug } from "@/data/universities";
import { ScholarshipAdmin, ReviewAdmin } from "@/components/AdminExtras";
import { ProgramVerificationAdmin } from "@/components/ProgramVerificationAdmin";
import { ReportsAdmin } from "@/components/ProgramReports";
import { ConsultationAdmin } from "@/components/Consultation";
import { sortCalls, callStatus, STATUS_LABEL, type CallRow } from "@/lib/deadlines";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Admin Portal – Euro-Bangla Student Helpline" },
      { name: "description", content: "Administrative management portal." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Admin,
});

const empty = { university_slug: universities[0]?.slug ?? "", call_name: "First Call", level: "Bachelor & Master", open_date: "", close_date: "", fee: "", portal_url: "", notes: "" };

function Admin() {
  const [userId, setUserId] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    supabase.auth.getUser().then(({ data }: { data: { user: User | null } }) => setUserId(data.user?.id ?? null));
    const { data } = supabase.auth.onAuthStateChange((e: AuthChangeEvent, s: Session | null) => { if (e === "SIGNED_IN" || e === "SIGNED_OUT") setUserId(s?.user.id ?? null); });
    return () => data.subscription.unsubscribe();
  }, []);
  if (userId === undefined) return <p className="p-10 text-center">Loading…</p>;
  if (!userId) return <SignIn />;
  return <Dashboard userId={userId} />;
}

function SignIn() {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState<number | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockoutUntil && Date.now() < lockoutUntil) {
      const waitSec = Math.ceil((lockoutUntil - Date.now()) / 1000);
      return setMsg(`Too many failed login attempts. Please wait ${waitSec} seconds.`);
    }

    setMsg("");
    setSubmitting(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password: pw });
      if (error) {
        const next = failedAttempts + 1;
        setFailedAttempts(next);
        if (next >= 5) {
          setLockoutUntil(Date.now() + 60 * 1000);
          setMsg("Too many failed attempts. Login locked for 60 seconds.");
        } else {
          setMsg(error.message);
        }
      } else {
        setFailedAttempts(0);
        setLockoutUntil(null);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto mt-16 grid max-w-sm gap-3 rounded-2xl border bg-card p-6 shadow-soft">
      <h1 className="text-2xl font-bold">Admin Sign In</h1>
      <p className="text-xs text-muted-foreground">Authorized staff and administrators only.</p>
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Staff Email"
        className="rounded-lg border bg-background px-3 py-2 text-sm"
      />
      <input
        type="password"
        required
        minLength={6}
        value={pw}
        onChange={(e) => setPw(e.target.value)}
        placeholder="Password"
        className="rounded-lg border bg-background px-3 py-2 text-sm"
      />
      <button
        type="submit"
        disabled={submitting}
        className="rounded-full bg-primary py-2 font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
      >
        {submitting ? "Signing in…" : "Sign In"}
      </button>
      {msg && <p className="text-sm font-semibold text-destructive">{msg}</p>}
    </form>
  );
}

function Dashboard({ userId }: { userId: string }) {
  const qc = useQueryClient();
  const role = useQuery({ queryKey: ["isAdmin", userId], queryFn: async () => (await supabase.rpc("has_role", { _user_id: userId, _role: "admin" })).data === true });
  const calls = useQuery({ queryKey: ["admin-calls"], queryFn: async () => ((await supabase.from("application_calls").select("*")).data ?? []) as CallRow[] });
  const [form, setForm] = useState<typeof empty & { id?: string }>(empty);
  const [err, setErr] = useState("");

  if (role.isLoading) return <p className="p-10 text-center">Loading…</p>;
  if (!role.data) return (
    <div className="p-10 text-center">
      <p>This account is not an admin.</p>
      <button onClick={() => supabase.auth.signOut()} className="mt-4 text-primary underline">Sign out</button>
    </div>
  );

  const refresh = () => { qc.invalidateQueries({ queryKey: ["admin-calls"] }); qc.invalidateQueries({ queryKey: ["calls"] }); };
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setErr("");
    const row = { ...form, open_date: form.open_date || null, close_date: form.close_date || null, fee: form.fee || null, portal_url: form.portal_url || null, notes: form.notes || null };
    const { id, ...rest } = row;
    const { error } = id ? await supabase.from("application_calls").update(rest).eq("id", id) : await supabase.from("application_calls").insert(rest);
    if (error) return setErr(error.message);
    setForm(empty); refresh();
  };
  const del = async (id: string) => { if (confirm("Delete this call?")) { await supabase.from("application_calls").delete().eq("id", id); refresh(); } };
  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Manage deadlines</h1>
        <button onClick={() => supabase.auth.signOut()} className="text-sm text-primary">Sign out</button>
      </div>
      <form onSubmit={save} className="mt-6 grid gap-3 rounded-2xl border bg-card p-5 md:grid-cols-4">
        <label className="grid gap-1 text-sm md:col-span-2">University
          <select value={form.university_slug} onChange={set("university_slug")} className="rounded-lg border bg-background px-3 py-2">
            {universities.map((u) => <option key={u.slug} value={u.slug}>{u.name}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-sm">Call
          <select value={form.call_name} onChange={set("call_name")} className="rounded-lg border bg-background px-3 py-2">
            {["First Call", "Second Call", "Third Call", "Fourth Call", "Fifth Call", "Sixth Call", "Rolling"].map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-sm">Level / programmes<input value={form.level} onChange={set("level")} className="rounded-lg border bg-background px-3 py-2" /></label>
        <label className="grid gap-1 text-sm">Opens<input type="date" value={form.open_date} onChange={set("open_date")} className="rounded-lg border bg-background px-3 py-2" /></label>
        <label className="grid gap-1 text-sm">Deadline<input type="date" value={form.close_date} onChange={set("close_date")} className="rounded-lg border bg-background px-3 py-2" /></label>
        <label className="grid gap-1 text-sm">Fee (€)<input value={form.fee} onChange={set("fee")} className="rounded-lg border bg-background px-3 py-2" /></label>
        <label className="grid gap-1 text-sm">Portal link<input type="url" value={form.portal_url} onChange={set("portal_url")} className="rounded-lg border bg-background px-3 py-2" /></label>
        <label className="grid gap-1 text-sm md:col-span-3">Notes<input value={form.notes} onChange={set("notes")} className="rounded-lg border bg-background px-3 py-2" /></label>
        <div className="flex items-end gap-2">
          <button className="rounded-full bg-primary px-5 py-2 font-semibold text-primary-foreground">{form.id ? "Update" : "Add call"}</button>
          {form.id && <button type="button" onClick={() => setForm(empty)} className="text-sm">Cancel</button>}
        </div>
        {err && <p className="text-sm text-destructive md:col-span-4">{err}</p>}
      </form>

      <div className="mt-6 overflow-x-auto rounded-2xl border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left"><tr>{["University", "Call", "Opens", "Deadline", "Status", ""].map((h) => <th key={h} className="px-3 py-2">{h}</th>)}</tr></thead>
          <tbody>
            {sortCalls(calls.data ?? []).map((c) => (
              <tr key={c.id} className="border-t">
                <td className="px-3 py-2">{bySlug(c.university_slug)?.name ?? c.university_slug}</td>
                <td className="px-3 py-2">{c.call_name} · {c.level}</td>
                <td className="px-3 py-2">{c.open_date ?? "—"}</td>
                <td className="px-3 py-2">{c.close_date ?? "—"}</td>
                <td className="px-3 py-2">{STATUS_LABEL[callStatus(c)]}</td>
                <td className="whitespace-nowrap px-3 py-2">
                  <button onClick={() => setForm({ id: c.id, university_slug: c.university_slug, call_name: c.call_name, level: c.level, open_date: c.open_date ?? "", close_date: c.close_date ?? "", fee: c.fee ?? "", portal_url: c.portal_url ?? "", notes: c.notes ?? "" })} className="text-primary">Edit</button>
                  <button onClick={() => del(c.id)} className="ml-3 text-destructive">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ScholarshipAdmin />
      <ReviewAdmin />
      <ConsultationAdmin />
      <ReportsAdmin />
      <ProgramVerificationAdmin />
    </div>
  );
}
