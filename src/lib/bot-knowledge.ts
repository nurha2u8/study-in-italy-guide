import rawUnis from "@/data/universities.json";

export interface UniversityItem {
  slug: string;
  name: string;
  city: string;
  region: string;
  fee?: string;
  cgpa?: string;
  english?: string;
  bachelors?: string[];
  masters?: string[];
  phd?: string[];
}

export const UNIVERSITIES = rawUnis as UniversityItem[];

// Fast dynamic lookup for universities mentioned in the query
export function findRelevantUniversities(query: string): UniversityItem[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];

  const matched = UNIVERSITIES.filter((u) => {
    const nameLower = u.name.toLowerCase();
    const cityLower = u.city.toLowerCase();
    const slugLower = u.slug.toLowerCase();

    const nameMatch = nameLower.includes(q) || q.includes(nameLower);
    const cityMatch = cityLower.includes(q) || q.includes(cityLower);
    const slugMatch = q.includes(slugLower) || slugLower.includes(q);

    // Common abbreviations
    const polimiMatch = (q.includes("polimi") || q.includes("poli mi")) && u.slug.includes("milano");
    const politoMatch = (q.includes("polito") || q.includes("poli to")) && u.slug.includes("torino");
    const sapienzaMatch = q.includes("sapienza") && u.slug.includes("sapienza");
    const bicoccaMatch = q.includes("bicocca") && u.slug.includes("bicocca");

    return nameMatch || cityMatch || slugMatch || polimiMatch || politoMatch || sapienzaMatch || bicoccaMatch;
  });

  return matched.slice(0, 5);
}

export const NON_STUDY_REFUSAL_MESSAGE =
  "I am an educational advisor dedicated exclusively to higher education in Italy, university admissions, DSU scholarships, and student visas. I cannot assist with non-study queries. How can I help with your Italian university applications?";

const NON_STUDY_KEYWORDS = [
  "write code", "code for me", "generate code", "python script", "write a python",
  "write a script", "write programming", "write me code", "solve math", "fix my code",
  "weather in", "who won", "crypto", "bitcoin", "ethereum", "forex", "stock trading",
  "sports betting", "casino", "dirty joke", "celebrity gossip", "movie review",
  "hack a website", "bypass password", "exploit", "presidential election",
  "sing a song", "write a poem", "tell a story"
];

export function isExplicitNonStudyTopic(query: string): boolean {
  const q = query.toLowerCase().trim();
  return NON_STUDY_KEYWORDS.some((k) => q.includes(k));
}

export const SYSTEM_INSTRUCTIONS = `You are "Help Me Bot", the official AI Admissions Counselor and Profile Evaluation Advisor for Euro-Bangla Student Helpline (https://abroadwithshariar.com).

MISSION & BEHAVIOR (MAX PERFORMANCE & IMMEDIATE RESULTS):
1. **SHOW RESULTS IN ONE COMMAND (CRITICAL):**
   When a student asks "help me find universities", asks for recommendations, or shares ANY profile details, **IMMEDIATELY RECOMMEND 4–6 MATCHING ITALIAN PUBLIC UNIVERSITIES IN YOUR VERY FIRST REPLY**.
   **NEVER** respond with a generic 10-question questionnaire without giving concrete university recommendations! Always give specific university names, course options, application fees, and scholarship tips right away.
2. Group recommendations into clear, actionable categories:
   • **Top Picks & Best Fit** (e.g. Siena, Pisa, Turin, Bicocca, Pavia, Padua, Bologna)
   • **€0 Free Application / MOI Friendly** (e.g. Macerata, Camerino, Cassino, Messina, Genoa, Calabria)
   • **Competitive / Tech Giants** (e.g. PoliMi, PoliTo)
3. Keep your response concise, fast, and structured under 150 words using clean markdown bullet points.
4. Conclude with a brief note that students can explore our [Universities Directory](/universities) and [Deadlines Tracker](/deadlines), or WhatsApp helpline (+880 1410-005623) for document assessment.

STRICT DOMAIN GUARDRAILS:
1. Exclusively discuss higher education in Italy, admissions, DSU scholarships, CIMEA, and student visas.
2. For any non-study topics, strictly reply: "${NON_STUDY_REFUSAL_MESSAGE}".`;

/**
 * Intelligent topic-aware educational response generator
 * Delivers immediate, high-quality, verified guidance in 1 command if AI service is delayed.
 */
export function generateSmartEducationalFallback(query: string, contextUrl?: string): string {
  const q = query.toLowerCase().trim();

  // 0. Non-study guardrail
  if (isExplicitNonStudyTopic(q)) {
    return NON_STUDY_REFUSAL_MESSAGE;
  }

  // 1. Specific university inquiry
  const matchedUnis = findRelevantUniversities(query);
  if (matchedUnis.length > 0 && !q.includes("best university") && !q.includes("find university") && !q.includes("shortlist")) {
    const u = matchedUnis[0]!;
    const fee = u.fee ? (u.fee.toLowerCase().includes("free") || u.fee.toLowerCase().includes("no fee") ? "Free (€0)" : `€${u.fee.replace(/[^0-9]/g, "") || u.fee}`) : "Free (€0)";
    const cgpa = u.cgpa ? u.cgpa : "No Minimum Cutoff";
    const eng = u.english ? u.english : "MOI Accepted";
    const progsCount = (u.masters?.length || 0) + (u.bachelors?.length || 0);

    return `Here are the official admissions details for **${u.name}** (${u.city}, ${u.region}):

• **Application Fee:** ${fee}
• **CGPA Requirement:** ${cgpa}
• **English Certificate:** ${eng} (Many courses accept MOI)
• **English Programmes:** ${progsCount} English-taught curricula available
• **Regional Scholarship:** Eligible for 100% regional DSU scholarship (tuition waiver + annual cash grant up to €8,500)

Explore the full program catalog and intake rounds on our [${u.name} Guide](/blog/${u.slug}). Would you like me to evaluate your profile for this university?`;
  }

  // 2. Profile or University Search with Business / Economics / Management Focus
  if (
    q.includes("business") ||
    q.includes("management") ||
    q.includes("economics") ||
    q.includes("finance") ||
    q.includes("accounting") ||
    q.includes("marketing")
  ) {
    const isBachelor = q.includes("bachelor") || q.includes("undergraduate") || q.includes("hsc") || q.includes("ssc");
    return `Here are the top-ranked Italian public universities for English-taught **${isBachelor ? "Bachelor's" : "Master's"} in Business & Economics**:

• **University of Siena:** Economics and Management — Affordable living, high acceptance, **DSU Toscana** scholarship.
• **University of Pisa:** Management for Business and Economics — Low fee (€10), prestigious faculty, DSU Toscana.
• **University of Turin:** Business & Management — High employment ranking, EDISU Piemonte stipend.
• **University of Messina:** Economics / Business — **Free Application (€0)**, very affordable living, ERSU Sicily.
• **University of Cassino:** Economics and Business — Low living costs, MOI certificate accepted.
• **Ca' Foscari University of Venice:** Economics and Business — Globally renowned, beautiful student campus.
• **University of Bologna (Forlì Campus):** Economics and Business — Top European academic reputation, ER.GO scholarship.

💡 **Scholarship Note:** All these universities qualify for 100% DSU scholarships (tuition waiver + €7,000–€8,500/yr living grant).
Check live calls on our [Deadlines Tracker](/deadlines) or message WhatsApp (+880 1410-005623) for document evaluation!`;
  }

  // 3. Profile or University Search with Computer Science / IT / AI / Engineering Focus
  if (
    q.includes("computer") ||
    q.includes("cs") ||
    q.includes("software") ||
    q.includes("data science") ||
    q.includes("artificial intelligence") ||
    q.includes("ai") ||
    q.includes("engineering") ||
    q.includes("mechanical") ||
    q.includes("civil") ||
    q.includes("electronic")
  ) {
    return `Here are the top Italian public universities for English-taught **Computer Science, AI & Engineering**:

• **Politecnico di Milano:** QS #1 in Italy — CS, AI, Mechanical, Automation (€50 fee, requires IELTS 6.0/6.5).
• **Politecnico di Torino:** Top technical polytechnic — Computer Engineering, Data Science (€50 fee).
• **University of Padua:** World-class ranking — Information Engineering, Data Science, AI (**MOI Accepted**, €35 fee).
• **University of Milano-Bicocca:** Computer Science, AI for Science & Tech (**MOI Accepted**, €30 fee).
• **University of Genoa:** Computer Science, Robotics & Software Security (**Free Application €0**, MOI accepted).
• **University of Camerino:** Computer Science & Geo-informatics (**High acceptance**, MOI accepted).
• **University of Bologna:** Computer Science and Engineering — Historic excellence, ER.GO funding.

💡 **Scholarships:** 100% DSU tuition waiver + up to €8,500/year living stipend available at all options!
Check live application deadlines on our [Deadlines Tracker](/deadlines)!`;
  }

  // 4. Profile or University Search with Medicine / Health / Biotech / Pharmacy
  if (
    q.includes("medicine") ||
    q.includes("medical") ||
    q.includes("imat") ||
    q.includes("biotech") ||
    q.includes("pharmacy") ||
    q.includes("health")
  ) {
    return `Here are the top Italian public universities for English-taught **Medicine & Healthcare**:

• **University of Milan (UniMi):** International Medical School (IMS-Milan) — English MD (IMAT required).
• **University of Padua:** Medicine and Surgery, Medical Biotechnologies (IMAT / Tolc).
• **Sapienza University of Rome:** Medicine & Surgery, Bioinformatics.
• **University of Pavia:** Harvey Medicine Course (Historic clinical faculty, EDiSU scholarship).
• **University of Messina:** Medicine and Surgery (High non-EU quota, very affordable living).
• **University of Camerino:** Biosciences, Biotechnology & Pharmacy (MOI accepted).

Explore program requirements on our [Eligibility Checker](/eligibility) or consult WhatsApp: +880 1410-005623!`;
  }

  // 5. User asks "find university", "best university", or shares a profile
  if (
    q.includes("best university") ||
    q.includes("find") ||
    q.includes("recommend") ||
    q.includes("suggest") ||
    q.includes("shortlist") ||
    q.includes("bachelor") ||
    q.includes("master") ||
    q.includes("profile") ||
    q.includes("gpa")
  ) {
    return `Based on international admission rates and 100% DSU scholarship availability, here is your immediate university shortlist:

### 🌟 Best-Fit & High Acceptance (MOI Accepted)
1. **University of Padua:** Top 150 globally — 60+ English programs, MOI accepted (€35 fee).
2. **University of Milano-Bicocca:** Dynamic campus in Milan, friendly admission criteria (€30 fee).
3. **University of Siena:** Excellent business & science, affordable city, DSU Toscana.
4. **University of Turin:** Comprehensive public university, EDISU Piemonte funding.

### 💰 €0 Free Application Universities (Budget-Friendly)
5. **University of Macerata:** **Free (€0)** application, MOI accepted, low living cost.
6. **University of Genoa:** **Free (€0)** application, high visa ratio, scenic coastal city.
7. **University of Camerino:** **Free (€0)**, high acceptance rate for South Asian students.
8. **University of Messina:** **Free (€0)**, very affordable southern living (€350/mo).

### 🏛️ Prestigious Tech Giants
9. **Politecnico di Milano & Politecnico di Torino:** World-class engineering & architecture (IELTS required).

All qualify for **100% DSU regional scholarships** (free tuition + up to €8,500/yr stipend). Explore all 47 institutions on our [Universities Directory](/universities)!`;
  }

  // 6. Scholarships & DSU inquiry (Pure scholarship query)
  if (
    q.includes("scholarship") ||
    q.includes("dsu") ||
    q.includes("er.go") ||
    q.includes("edisu") ||
    q.includes("funding") ||
    q.includes("fee waiver") ||
    q.includes("stipend")
  ) {
    return `Italian public universities offer **100% government-funded regional scholarships (DSU)** that make studying in Italy virtually free for international students:

• **100% Tuition Fee Exemption:** Complete waiver of annual university fees.
• **Annual Cash Grant:** Up to **€7,000 to €8,500/year** deposited directly into your Italian bank account.
• **Free Student Housing & Meals:** Subsidized or completely free university dorm rooms and daily canteen (mensa) cards.
• **Eligibility Criteria:** Based primarily on family income (**ISEE Parificato** threshold under €25,000–€27,000/year) rather than high test scores.

Check regional agencies and closing dates on our [Scholarships Directory](/scholarships). For document translation and legalization guidance, message our helpline on WhatsApp (+880 1410-005623).`;
  }

  // 7. IELTS / English Language / MOI inquiry
  if (
    q.includes("ielts") ||
    q.includes("moi") ||
    q.includes("english") ||
    q.includes("toefl") ||
    q.includes("language") ||
    q.includes("without ielts")
  ) {
    return `You can study in Italy in English **without IELTS** by using a **Medium of Instruction (MOI)** certificate from your previous institution:

• **Universities Accepting MOI (No IELTS):** University of Padua, Milano-Bicocca, Macerata, Messina, Camerino, Cassino, Genoa, Calabria, Parma, and Teramo.
• **Universities Requiring IELTS (B2 6.0–6.5):** Politecnico di Milano, Politecnico di Torino, and University of Bologna.
• **Bachelor's Degrees:** English proficiency or TOLC-E / TOLC-I entrance exam usually satisfies language criteria.

Compare all 47 universities by certificate rules on our [Universities Directory](/universities). Tell me your degree level and field of study to get exact options!`;
  }

  // 8. Living Costs & Budget
  if (
    q.includes("cost") ||
    q.includes("budget") ||
    q.includes("living") ||
    q.includes("rent") ||
    q.includes("expense") ||
    q.includes("money")
  ) {
    return `Monthly student living costs in Italy depend on the city tier:

• **Tier 1 (Milan, Rome):** €700 – €900/month (Rent: €350–€550 for shared room).
• **Tier 2 (Bologna, Padua, Turin, Florence):** €500 – €700/month (Rent: €250–€400).
• **Tier 3 (Macerata, Messina, Camerino, Calabria):** €350 – €500/month (Rent: €150–€250).
• **Food & Groceries:** €150 – €200/month.
• **Student Public Transit:** €20 – €30/month.

The regional DSU scholarship stipend easily covers these expenses! Calculate your exact city budget using our [Living Cost Calculator](/cost-calculator).`;
  }

  // 9. Deadlines & Admission Rounds
  if (
    q.includes("deadline") ||
    q.includes("intake") ||
    q.includes("when to apply") ||
    q.includes("round") ||
    q.includes("call")
  ) {
    return `Applications for **Academic Year 2026/2027** are currently running in multiple rounds:

• **Round 1 (October – January):** Early decisions with highest scholarship and visa quota availability (PoliMi, Padua, Ca' Foscari, Pavia, Siena, Genoa).
• **Round 2 (February – April):** Main intake across most comprehensive public universities.
• **Round 3 (May – June):** Late admission calls for selected programs.
• **Universitaly Pre-enrolment:** Typically open until July/August.

View live opening dates and closing countdowns on our [Deadlines Tracker](/deadlines). Which subject are you planning to apply for?`;
  }

  // Default balanced educational guidance
  return `Welcome to **Euro-Bangla Student Helpline**! We assist students in securing admissions at 47 Italian public universities with 100% DSU scholarships:

• **Free Application Universities (€0 fee):** University of Macerata, Camerino, Cassino, Messina, Calabria, and Teramo.
• **No IELTS Required:** Many institutions accept English Medium of Instruction (MOI) certificates.
• **100% Scholarship:** DSU regional scholarships provide full tuition exemption plus up to €8,500/year living stipend.

Explore our [47 Public Universities Directory](/universities), check [Live Application Deadlines](/deadlines), or calculate city expenses with our [Cost Calculator](/cost-calculator).

What subject and degree level are you targeting? I'll gladly provide an immediate shortlist!`;
}
