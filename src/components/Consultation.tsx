import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { submitConsultationRequest } from "@/lib/submissions.functions";
import { BRAND } from "@/data/brand";
import logo from "@/assets/euro-bangla-logo.png";

const empty = { name: "", phone: "", email: "", city: "", level: "Master's", last_degree: "", cgpa: "", english_test: "", intake: "", message: "" };
const inp = "rounded-lg border bg-background px-3 py-2 font-normal";

export function ConsultationForm() {
  const [f, setF] = useState(empty);
  const [hpWebsite, setHpWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [waLink, setWaLink] = useState<string | null>(null);
  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setWaLink(null);

    // Bot detection: Silent discard if honeypot filled
    if (hpWebsite) {
      setF(empty);
      return setMsg({ ok: true, t: "Your request has been received!" });
    }

    if (typeof window !== "undefined") {
      const last = Number(sessionStorage.getItem("last_consultation_time") || "0");
      if (Date.now() - last < 10000) {
        return setMsg({ ok: false, t: "Please wait a few seconds before submitting again." });
      }
      sessionStorage.setItem("last_consultation_time", String(Date.now()));
    }

    if (f.name.trim().length < 2 || f.phone.trim().length < 6) {
      return setMsg({ ok: false, t: "Please enter your name and a phone / WhatsApp number." });
    }
    setBusy(true);

    const lines = [
      "🎓 *Study in Italy Consultation Request*",
      `*Name:* ${f.name.trim()}`,
      `*Phone/WhatsApp:* ${f.phone.trim()}`,
      f.email.trim() ? `*Email:* ${f.email.trim()}` : null,
      f.city.trim() ? `*City/District:* ${f.city.trim()}` : null,
      `*Target Degree:* ${f.level}`,
      f.intake.trim() ? `*Preferred Intake:* ${f.intake.trim()}` : null,
      f.last_degree.trim() ? `*Last Degree & Subject:* ${f.last_degree.trim()}` : null,
      f.cgpa.trim() ? `*CGPA/GPA:* ${f.cgpa.trim()}` : null,
      f.english_test.trim() ? `*English Test / Score:* ${f.english_test.trim()}` : null,
      f.message.trim() ? `*Message:* ${f.message.trim()}` : null,
    ].filter(Boolean).join("\n");

    const waUrl = `${BRAND.whatsappUrl}?text=${encodeURIComponent(lines)}`;
    setWaLink(waUrl);

    try {
      await submitConsultationRequest({
        data: {
          name: f.name.trim(),
          phone: f.phone.trim(),
          email: f.email.trim() || undefined,
          city: f.city.trim() || undefined,
          level: f.level,
          last_degree: f.last_degree.trim() || undefined,
          cgpa: f.cgpa.trim() || undefined,
          english_test: f.english_test.trim() || undefined,
          intake: f.intake.trim() || undefined,
          message: f.message.trim() || undefined,
          hp_website: hpWebsite,
        },
      });
    } catch (err) {
      console.warn("Could not record consultation request via server:", err);
    }
    setBusy(false);

    // Automatically trigger WhatsApp in browser
    if (typeof window !== "undefined") {
      try {
        window.open(waUrl, "_blank");
      } catch {
        // popup blocker fallback handled by UI button
      }
    }

    setMsg({
      ok: true,
      t: "Thank you! Your request was saved. WhatsApp has been opened with your details pre-filled. If it didn't open automatically, tap the button below:",
    });
    setF(empty);
  }

  return (
    <section id="consultation" className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-16">
      <div className="grid gap-8 overflow-hidden rounded-3xl border bg-card p-6 shadow-soft md:grid-cols-[1fr_1.4fr] md:p-10">
        <div>
          <img src={logo} alt={`${BRAND.name} logo`} className="h-28 w-28 rounded-2xl bg-background object-contain" />
          <p className="mt-4 text-sm font-bold uppercase tracking-wider text-olive">Free consultation</p>
          <h2 className="mt-1 text-3xl font-bold">Apply with {BRAND.name}</h2>
          <p className="mt-2 text-muted-foreground">{BRAND.tagline}. Tell us about your studies and we'll help you choose universities, prepare documents, CIMEA and your visa file — free first consultation.</p>
          <p className="mt-3 text-sm italic">{BRAND.motto}</p>
          <ul className="mt-5 grid gap-2 text-sm">
            <li>📞 Italy: <a href={`tel:${BRAND.phoneIt.replace(/\s/g, "")}`} className="font-semibold text-primary">{BRAND.phoneIt}</a></li>
            <li>💬 WhatsApp: <a href={BRAND.whatsappUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary">{BRAND.whatsapp}</a></li>
            <li>✉️ <a href={`mailto:${BRAND.email}`} className="font-semibold text-primary break-all">{BRAND.email}</a></li>
            <li>📍 {BRAND.offices}</li>
            <li>👍 <a href={BRAND.facebook} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary">Facebook page ↗</a></li>
          </ul>
        </div>
        <form onSubmit={submit} className="grid gap-3 text-sm sm:grid-cols-2">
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

          <label className="grid gap-1 font-semibold">Full name *<input required value={f.name} onChange={set("name")} maxLength={120} className={inp} /></label>
          <label className="grid gap-1 font-semibold">Phone / WhatsApp *<input required value={f.phone} onChange={set("phone")} maxLength={40} placeholder="+880…" className={inp} /></label>
          <label className="grid gap-1 font-semibold">Email<input type="email" value={f.email} onChange={set("email")} maxLength={200} className={inp} /></label>
          <label className="grid gap-1 font-semibold">Your city / district<input value={f.city} onChange={set("city")} maxLength={120} className={inp} /></label>
          <label className="grid gap-1 font-semibold">I want to apply for
            <select value={f.level} onChange={set("level")} className={inp}><option>Bachelor's</option><option>Master's</option><option>PhD</option><option>Not sure yet</option></select>
          </label>
          <label className="grid gap-1 font-semibold">Preferred intake<input value={f.intake} onChange={set("intake")} maxLength={60} placeholder="e.g. September 2027" className={inp} /></label>
          <label className="grid gap-1 font-semibold">Last degree & subject<input value={f.last_degree} onChange={set("last_degree")} maxLength={200} placeholder="e.g. BSc in CSE" className={inp} /></label>
          <label className="grid gap-1 font-semibold">CGPA / GPA<input value={f.cgpa} onChange={set("cgpa")} maxLength={40} placeholder="e.g. 3.25 / 4.00" className={inp} /></label>
          <label className="grid gap-1 font-semibold sm:col-span-2">English test<input value={f.english_test} onChange={set("english_test")} maxLength={100} placeholder="e.g. IELTS 6.5 (no band less than 6), MOI, none yet" className={inp} /></label>
          <label className="grid gap-1 font-semibold sm:col-span-2">Message<textarea value={f.message} onChange={set("message")} maxLength={2000} rows={3} placeholder="Subjects or universities you're interested in, questions…" className="rounded-lg border bg-background p-3 font-normal" /></label>
          <button disabled={busy} className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground disabled:opacity-60 sm:col-span-2 hover:opacity-90 transition">
            {busy ? "Sending…" : "Get free consultation & open WhatsApp →"}
          </button>
          {msg && (
            <div className={`sm:col-span-2 rounded-xl p-4 text-center ${msg.ok ? "bg-olive/15 text-foreground" : "bg-destructive/10 text-destructive"}`}>
              <p className="font-semibold text-sm">{msg.t}</p>
              {waLink && (
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-2.5 text-sm font-bold text-white shadow-md hover:bg-[#20ba5a] transition"
                >
                  💬 Open in WhatsApp Now
                </a>
              )}
            </div>
          )}
        </form>
      </div>
    </section>
  );
}

type Req = typeof empty & { id: string; status: string; created_at: string };

export function ConsultationAdmin() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["consultations"], queryFn: async () => ((await supabase.from("consultation_requests").select("*").order("created_at", { ascending: false })).data ?? []) as Req[] });
  const setStatus = async (id: string, status: string) => { await supabase.from("consultation_requests").update({ status }).eq("id", id); qc.invalidateQueries({ queryKey: ["consultations"] }); };
  const list = q.data ?? [];
  return (
    <section className="mt-12">
      <h2 className="text-2xl font-bold">Free consultation requests ({list.filter((r) => r.status === "new").length} new)</h2>
      {list.length === 0 && <p className="mt-2 text-sm text-muted-foreground">No requests yet.</p>}
      <div className="mt-4 grid gap-3">
        {list.map((r) => (
          <div key={r.id} className={`rounded-2xl border bg-card p-4 text-sm ${r.status === "closed" ? "opacity-60" : ""}`}>
            <div className="flex flex-wrap justify-between gap-2">
              <strong>{r.name} · {r.level}</strong>
              <span className="text-muted-foreground">{new Date(r.created_at).toLocaleString()} · {r.status}</span>
            </div>
            <p className="mt-1">📞 <a href={`https://wa.me/${r.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="text-primary underline">{r.phone}</a>{r.email && <> · {r.email}</>}{r.city && <> · {r.city}</>}</p>
            <p className="mt-1 text-muted-foreground">{[r.last_degree, r.cgpa && `CGPA ${r.cgpa}`, r.english_test, r.intake && `Intake ${r.intake}`].filter(Boolean).join(" · ")}</p>
            {r.message && <p className="mt-1 whitespace-pre-wrap">{r.message}</p>}
            <div className="mt-2 flex gap-3">
              {["new", "contacted", "closed"].filter((s) => s !== r.status).map((s) => <button key={s} onClick={() => setStatus(r.id, s)} className="text-primary">Mark {s}</button>)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
