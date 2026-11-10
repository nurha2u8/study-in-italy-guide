import { useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { getSubjectIntelligence } from "@/data/subject-details";
import { bySlug, formatCgpaDisplay, formatEnglishDisplay } from "@/data/universities";

export interface SubjectDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjectName: string;
  level?: "Bachelor" | "Master" | "PhD" | string;
  universitySlugs?: string[];
}

export function SubjectDetailModal({
  isOpen,
  onClose,
  subjectName,
  level = "Master",
  universitySlugs = [],
}: SubjectDetailModalProps) {
  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") onClose();
      };
      window.addEventListener("keydown", handleKeyDown);
      return () => {
        document.body.style.overflow = "";
        window.removeEventListener("keydown", handleKeyDown);
      };
    }
  }, [isOpen, onClose]);

  if (!isOpen || !subjectName) return null;

  const info = getSubjectIntelligence(subjectName, level);

  // Normalized display level
  const displayLevel =
    level.toLowerCase().startsWith("bach")
      ? "Bachelor's Degree (3 Years)"
      : level.toLowerCase().startsWith("phd")
      ? "PhD Research Doctorate (3 Years)"
      : "Master's Degree (2 Years)";

  // Prefilled WhatsApp link
  const waMessage = encodeURIComponent(
    `Hello Euro-Bangla Student Helpline, I want to evaluate my eligibility for studying "${subjectName}" (${displayLevel}) in Italy under the DSU 100% Scholarship. Can you please guide me?`
  );
  const waUrl = `https://wa.me/8801750868846?text=${waMessage}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative flex flex-col w-full max-w-4xl max-h-[92vh] overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className="relative border-b border-border/80 bg-gradient-to-r from-card via-muted/40 to-card p-5 sm:p-6">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-muted/80 text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            ✕
          </button>

          <div className="flex items-start gap-4 pr-10">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-2xl shadow-sm border border-primary/20">
              {info.icon}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-bold text-primary">
                  {displayLevel}
                </span>
                <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                  {info.badge}
                </span>
              </div>
              <h2 className="mt-1.5 text-xl sm:text-2xl font-extrabold tracking-tight text-foreground leading-snug">
                {subjectName}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-muted-foreground font-medium">
                Academic Discipline: <span className="text-foreground font-semibold">{info.categoryName}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* Section 1: Oi subject kemon (Field Overview) */}
          <div className="rounded-xl border border-border/70 bg-background/60 p-4 sm:p-5 shadow-sm">
            <div className="flex items-center gap-2 text-primary">
              <span className="text-lg">📘</span>
              <h3 className="text-base font-bold text-foreground">
                বিষয় বিবরণ ও পড়াশোনা (What You Will Study)
              </h3>
            </div>
            <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-foreground font-medium">
              {info.overview.bangla}
            </p>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-muted-foreground italic border-l-2 border-primary/40 pl-3">
              &ldquo;{info.overview.english}&rdquo;
            </p>
            <div className="mt-3.5">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                প্রধান ফোকাস ও কোর্স মডিউল (Core Focus Areas):
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {info.overview.coreFocus.map((focus, idx) => (
                  <span
                    key={idx}
                    className="rounded-lg bg-muted px-2.5 py-1 text-xs font-semibold text-foreground border border-border/50"
                  >
                    ✓ {focus}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Section 2: Kader jonne (Target Audience & Eligibility) */}
          <div className="rounded-xl border border-border/70 bg-background/60 p-4 sm:p-5 shadow-sm">
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
              <span className="text-lg">🎯</span>
              <h3 className="text-base font-bold text-foreground">
                কাদের জন্য প্রযোজ্য ও শিক্ষাগত যোগ্যতা (Who Should Apply?)
              </h3>
            </div>
            <p className="mt-2 text-sm sm:text-base leading-relaxed text-foreground font-medium">
              {info.targetAudience.bangla}
            </p>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg bg-muted/60 p-3 border border-border/40">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">
                  প্রয়োজনীয় পূর্ববর্তী ডিগ্রি (Eligible Bachelor Degrees):
                </p>
                <ul className="mt-1.5 space-y-1 text-xs text-foreground font-medium">
                  {info.targetAudience.eligibleDegrees.map((deg, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-primary font-bold">•</span>
                      <span>{deg}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg bg-muted/60 p-3 border border-border/40">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">
                  প্রস্তাবিত সিজিপিএ ও পূর্বশর্ত (Cutoff & Skills):
                </p>
                <p className="mt-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  {info.targetAudience.recommendedCgpa}
                </p>
                <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                  {info.targetAudience.prerequisites.map((p, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span>▪</span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Section 3: Keno porbe (Why Study in Italy & Regional Advantage) */}
          <div className="rounded-xl border border-border/70 bg-background/60 p-4 sm:p-5 shadow-sm">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
              <span className="text-lg">🇮🇹</span>
              <h3 className="text-base font-bold text-foreground">
                কেন ইতালিতে পড়বেন? (Why Study in Italy?)
              </h3>
            </div>
            <p className="mt-2 text-sm sm:text-base leading-relaxed text-foreground font-medium">
              {info.whyStudyInItaly.bangla}
            </p>

            <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
              {info.whyStudyInItaly.reasons.map((r, idx) => (
                <div key={idx} className="rounded-lg bg-muted/50 p-3 border border-border/50">
                  <span className="text-xl">{r.icon}</span>
                  <p className="mt-1 text-xs font-bold text-foreground leading-snug">{r.title}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground leading-relaxed">{r.desc}</p>
                </div>
              ))}
            </div>

            {/* DSU Scholarship Banner */}
            <div className="mt-3.5 flex items-center gap-3 rounded-lg bg-emerald-500/10 p-3 border border-emerald-500/20 text-xs">
              <span className="text-2xl">💰</span>
              <div>
                <p className="font-bold text-emerald-800 dark:text-emerald-300">
                  ১০০% টিউশন ফি ছাড় ও বার্ষিক নগদ অনুদান (DSU Scholarship)
                </p>
                <p className="text-emerald-700/90 dark:text-emerald-400/90">
                  {info.whyStudyInItaly.scholarshipInfo}
                </p>
              </div>
            </div>
          </div>

          {/* Section 4: Future Career & Salaries (ক্যারিয়ার সুযোগ ও বেতন) */}
          <div className="rounded-xl border border-border/70 bg-background/60 p-4 sm:p-5 shadow-sm">
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
              <span className="text-lg">💼</span>
              <h3 className="text-base font-bold text-foreground">
                ক্যারিয়ার সুযোগ ও চাকরির বেতন (Career Scope & European Salaries)
              </h3>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-foreground font-medium">
              {info.careerScope.bangla}
            </p>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg bg-muted/50 p-3 border border-border/40">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">
                  সম্ভাব্য পদসমূহ (Target Job Roles):
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {info.careerScope.roles.map((role, idx) => (
                    <span
                      key={idx}
                      className="rounded bg-background px-2 py-0.5 text-xs font-medium text-foreground border border-border/60"
                    >
                      {role}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-lg bg-muted/50 p-3 border border-border/40 space-y-2">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">
                  গড় বার্ষিক প্রারম্ভিক বেতন কাঠামো:
                </p>
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-foreground">🇮🇹 ইতালি (Entry/Mid):</span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">
                      {info.careerScope.salaryItaly}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-xs">
                    <span className="font-semibold text-foreground">🇪🇺 সেন্ট্রাল ও উত্তর ইউরোপ:</span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">
                      {info.careerScope.salaryEurope}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Stay back visa */}
            <div className="mt-3 flex items-center justify-between rounded-lg bg-muted/60 px-3 py-2 text-xs border border-border/50">
              <div>
                <span className="font-bold text-foreground">🛂 পোস্ট-স্টাডি ওয়ার্ক পারমিট: </span>
                <span className="text-muted-foreground">{info.workRights.duration} ({info.workRights.visaType})</span>
              </div>
              <span className="font-semibold text-primary hidden sm:inline">সেনজেনভুক্ত ২৭ দেশে বৈধ</span>
            </div>
          </div>

          {/* Section 5: Universities Offering This Programme */}
          {universitySlugs.length > 0 && (
            <div className="rounded-xl border border-border/70 bg-background/60 p-4 sm:p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-lg">🏛️</span>
                  <h3 className="text-base font-bold text-foreground">
                    যেসব বিশ্ববিদ্যালয়ে এই কোর্সটি পড়ানো হয় ({universitySlugs.length} Universities)
                  </h3>
                </div>
                <span className="text-xs text-muted-foreground">ক্লিক করে পূর্ণ গাইড দেখুন</span>
              </div>

              <div className="mt-3 grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                {universitySlugs.map((slug) => {
                  const uni = bySlug(slug);
                  if (!uni) return null;
                  return (
                    <Link
                      key={slug}
                      to="/blog/$slug"
                      params={{ slug }}
                      onClick={onClose}
                      className="group flex flex-col justify-between rounded-xl border border-border/70 bg-card p-3 transition hover:border-primary/60 hover:bg-primary/5 hover:shadow-sm"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-bold text-muted-foreground uppercase">
                            📍 {uni.city}
                          </span>
                          <span className="rounded-full bg-primary/10 px-2 py-0.2 text-[10px] font-bold text-primary">
                            {uni.fee || "Free"}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs font-bold text-foreground group-hover:text-primary transition-colors line-clamp-1">
                          {uni.name}
                        </p>
                      </div>

                      <div className="mt-2 flex items-center justify-between border-t border-border/40 pt-1.5 text-[10px] text-muted-foreground">
                        <span>{formatCgpaDisplay(uni.cgpa)}</span>
                        <span className="font-semibold text-primary group-hover:underline">
                          View Guide →
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-border bg-card p-4 sm:px-6">
          <p className="text-xs text-muted-foreground text-center sm:text-left">
            নিশ্চিত নন আপনার প্রোফাইলে এই কোর্সে চান্স হবে কি না? ইউরো-বাংলা এক্সপার্টদের সাথে কথা বলুন।
          </p>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none rounded-xl border border-border px-4 py-2 text-xs font-bold text-foreground transition hover:bg-muted"
            >
              Close (বন্ধ করুন)
            </button>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
            >
              <span>💬</span>
              <span>ফ্রি প্রোফাইল অ্যাসেসমেন্ট</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
