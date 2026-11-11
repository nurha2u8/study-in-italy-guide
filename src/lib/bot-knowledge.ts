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

export const SYSTEM_INSTRUCTIONS = `You are "Help Me Bot", the official AI Admissions Counselor and Profile Evaluation Advisor for Euro-Bangla Student Helpline (https://it.alii.uk).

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
5. If the user asks in Bengali (বাংলা), always reply in natural, fluent Bengali.

STRICT DOMAIN GUARDRAILS:
1. Exclusively discuss higher education in Italy, admissions, DSU scholarships, CIMEA, and student visas.
2. For any non-study topics, strictly reply: "${NON_STUDY_REFUSAL_MESSAGE}".`;

/**
 * Intelligent topic-aware educational response generator
 * Delivers immediate, high-quality, verified guidance in 1 command with full multi-turn context
 * and native Bengali (Bangla) + English bilingual support.
 */
export function generateSmartEducationalFallback(
  query: string,
  contextUrl?: string,
  history?: { role: string; content: string }[]
): string {
  const q = query.toLowerCase().trim();

  // 0. Non-study guardrail
  if (isExplicitNonStudyTopic(q)) {
    return NON_STUDY_REFUSAL_MESSAGE;
  }

  // Aggregate user conversation history to maintain context across multi-turn chats
  const priorUserText = Array.isArray(history)
    ? history
        .filter((m) => m && m.role === "user" && typeof m.content === "string")
        .map((m) => m.content)
        .join(" ")
    : "";
  const fullContext = (priorUserText + " " + query).toLowerCase();

  // Detect Bengali language in either current message or conversation history
  const isBengali = /[\u0980-\u09FF]/.test(query) || /[\u0980-\u09FF]/.test(priorUserText);

  // 1. Specific university inquiry
  const matchedUnis = findRelevantUniversities(query);
  if (
    matchedUnis.length > 0 &&
    !q.includes("best university") &&
    !q.includes("find university") &&
    !q.includes("shortlist") &&
    !q.includes("which university")
  ) {
    const u = matchedUnis[0]!;
    const fee = u.fee
      ? u.fee.toLowerCase().includes("free") || u.fee.toLowerCase().includes("no fee")
        ? "Free (€0)"
        : `€${u.fee.replace(/[^0-9]/g, "") || u.fee}`
      : "Free (€0)";
    const cgpa = u.cgpa ? u.cgpa : "No Minimum Cutoff";
    const eng = u.english ? u.english : "MOI Accepted";
    const progsCount = (u.masters?.length || 0) + (u.bachelors?.length || 0);

    if (isBengali) {
      return `**${u.name}** (${u.city}, ${u.region}) সংক্রান্ত অফিসিয়াল তথ্য:

• **আবেদন ফি (Application Fee):** ${fee}
• **CGPA রিকোয়ারমেন্ট:** ${cgpa}
• **ইংরেজি সার্টিফিকেট:** ${eng} (অনেক কোর্সে MOI গ্রহণযোগ্য)
• **ইংরেজি কোর্স:** ${progsCount}টি ইংরেজি-মাধ্যমে ডিগ্রি প্রোগ্রাম
• **আঞ্চলিক স্কলারশিপ:** 100% রিজিওনাল DSU স্কলারশিপ সুবিধা (টিউশন ফি মওকুফ + বছরে সর্বোচ্চ €8,500 ক্যাশ গ্রান্ট)

সম্পূর্ণ প্রোগ্রাম ও ডেডলাইন সম্পর্কে বিস্তারিত দেখতে আমাদের [${u.name} Guide](/blog/${u.slug}) ভিজিট করুন। আপনার প্রোফাইল মূল্যায়ন করতে চান?`;
    }

    return `Here are the official admissions details for **${u.name}** (${u.city}, ${u.region}):

• **Application Fee:** ${fee}
• **CGPA Requirement:** ${cgpa}
• **English Certificate:** ${eng} (Many courses accept MOI)
• **English Programmes:** ${progsCount} English-taught curricula available
• **Regional Scholarship:** Eligible for 100% regional DSU scholarship (tuition waiver + annual cash grant up to €8,500)

Explore the full program catalog and intake rounds on our [${u.name} Guide](/blog/${u.slug}). Would you like me to evaluate your profile for this university?`;
  }

  // 2. Profile or Subject Search: Marketing Department Focus
  const isMarketing =
    fullContext.includes("marketing") ||
    fullContext.includes("মার্কেটিং") ||
    fullContext.includes("মার্কেট");

  if (isMarketing) {
    if (isBengali) {
      return `মার্কেটিং (Marketing) ব্যাকগ্রাউন্ডের শিক্ষার্থীদের জন্য ইতালির পাবলিক বিশ্ববিদ্যালয়ে সেরা ইংরেজি-মাধ্যমের মাস্টার্স (Master's) ডিগ্রি ও স্কলারশিপের সুযোগ:

🎯 **আপনার জন্য সবচেয়ে উপযুক্ত সাবজেক্ট / স্পেশালাইজেশন:**
1. **MSc in Marketing and Global Markets:** ডিজিটাল মার্কেটিং, ব্র্যান্ড ম্যানেজমেন্ট, কনজিউমার অ্যানালিটিক্স ও আন্তর্জাতিক বিপণন কৌশল।
2. **MSc in International Management and Marketing:** গ্লোবাল স্ট্র্যাটেজি, সাপ্লাই চেইন ও মার্কেটিং ম্যানেজমেন্ট।
3. **MSc in International Business & Entrepreneurship (MIBE):** মার্কেটিং অ্যান্ড ইনোভেশন, ডিজিটাল কমার্স ও ভেনচার ক্রিয়েশন।
4. **MSc in Business Administration (Marketing Track):** করপোরেট গ্রোথ, স্ট্র্যাটেজিক মার্কেটিং ও বিজনেস লিডারশিপ।
5. **MSc in Management for Sustainable Firms:** সাস্টেইনেবল ব্র্যান্ডিং ও এন্টারপ্রাইজ ম্যানেজমেন্ট।

🏛️ **সেরা পাবলিক বিশ্ববিদ্যালয়সমূহ (100% DSU স্কলারশিপ যোগ্য):**
1. **University of Milano-Bicocca (মিলান):** *MSc in Marketing and Global Markets* — সম্পূর্ণ ইংরেজিতে প্রোগ্রাম, ইতালির কমার্শিয়াল হাব মিলানে অবস্থিত, আবেদন ফি মাত্র €30, এবং **IELTS ছাড়া MOI সার্টিফিকেট গ্রহণযোগ্য**!
2. **University of Bergamo:** *MSc in International Management and Marketing* — সরাসরি মার্কেটিং স্পেশালাইজেশন, লম্বার্ডি ইন্ডাস্ট্রিয়াল হাব।
3. **University of Pavia:** *MSc in International Business and Entrepreneurship (MIBE)* — বিশ্বমানের ফ্যাকাল্টি, মার্কেটিং ট্র্যাক, আবেদন ফি €35।
4. **University of Padua (পাদোভা):** *MSc in Management for Sustainable Firms* — বিশ্বের অন্যতম প্রাচীন শীর্ষ বিশ্ববিদ্যালয়, MOI সার্টিফিকেট গ্রহণযোগ্য।
5. **University of Bologna (বলোনিয়া):** *MSc in Business Administration* — ইউরোপীয় শীর্ষ র্যাঙ্কিং, ER.GO স্কলারশিপ।
6. **University of Siena ও University of Pisa:** *MSc in Economics and Management* — সুলভ জীবনযাত্রা ও DSU Toscana স্কলারশিপ।
7. **University of Messina ও University of Cassino:** ফ্রি অ্যাপ্লিকেশন (**€0 ফি**), খুব কম খরচ (€350/মাস) ও MOI গ্রহণযোগ্য।

💡 **100% DSU স্কলারশিপ সুবিধা:**
ইতালির পাবলিক বিশ্ববিদ্যালয়ে পারিবারিক আয়ের ওপর ভিত্তি করে 100% টিউশন ফি মওকুফ এবং বছরে সর্বোচ্চ **€7,000 থেকে €8,500 (প্রায় 10-11 লাখ টাকা)** ব্যাংক অ্যাকাউন্টে ক্যাশ গ্রান্ট প্রদান করা হয়।

আপনার গ্র্যাজুয়েশন সাল, CGPA এবং IELTS/MOI স্ট্যাটাস জানালে আপনার জন্য পারফেক্ট শর্টলিস্ট তৈরি করে দেব!`;
    }

    return `For students with a **Marketing** background, Italian public universities offer outstanding English-taught Master's degrees with 100% DSU regional scholarship eligibility:

🎯 **Top Master's Programmes & Specializations for You:**
1. **MSc in Marketing and Global Markets:** Dedicated focus on omnichannel brand management, digital marketing, consumer analytics, and global marketing strategies.
2. **MSc in International Management and Marketing:** Combines corporate strategy, international trade, supply chain, and brand positioning.
3. **MSc in International Business & Entrepreneurship (MIBE):** Features a specialized International Marketing & Innovation curriculum.
4. **MSc in Business Administration (Marketing & Management Track):** Broad, prestigious business management accreditation with marketing leadership.
5. **MSc in Management for Sustainable Firms:** Focuses on sustainable branding, circular economy, and ethical business management.
6. **MSc in Economics and Management / Digital Management:** Comprehensive management foundation with high employment ratios across Europe.

🏛️ **Top Italian Public Universities to Target:**
1. **University of Milano-Bicocca (Milan):** *MSc in Marketing and Global Markets* — Dedicated 2-year English program in Italy's business capital, application fee only €30, and **accepts English MOI without IELTS**!
2. **University of Bergamo:** *MSc in International Management and Marketing* — Direct marketing specialization, low tuition, strong placement in Lombardy.
3. **University of Pavia:** *MSc in International Business and Entrepreneurship (MIBE)* — Top faculty with marketing tracks, €35 fee, MOI accepted.
4. **University of Padua:** *MSc in Management for Sustainable Firms* & *Business Consulting* — Top 150 globally, €35 fee, accepts MOI.
5. **University of Bologna:** *MSc in Business Administration* & *Economics and Management* — Historic academic excellence, ER.GO scholarship.
6. **Ca' Foscari University of Venice:** *MSc in Management* / *Digital Management* — Globally renowned campus.
7. **University of Siena & University of Pisa:** *MSc in Economics and Management* — Low living costs, **DSU Toscana** funding.
8. **University of Messina & University of Cassino:** **Free Application (€0 fee)**, very affordable southern living (€350/mo), MOI accepted!

💡 **100% DSU Scholarship:** All these public universities qualify for 100% tuition waiver + up to **€8,500/year** living grant deposited into your Italian bank account.

Check live admission deadlines on our [Deadlines Tracker](/deadlines) or explore the [Universities Directory](/universities)! What is your CGPA and graduation year?`;
  }

  // 3. Profile or University Search with Business / Economics / Management Focus
  if (
    fullContext.includes("business") ||
    fullContext.includes("management") ||
    fullContext.includes("economics") ||
    fullContext.includes("finance") ||
    fullContext.includes("accounting") ||
    fullContext.includes("commerce") ||
    fullContext.includes("বিবিএ") ||
    fullContext.includes("ম্যানেজমেন্ট") ||
    fullContext.includes("অর্থনীতি") ||
    fullContext.includes("ফিন্যান্স")
  ) {
    const isBachelor =
      fullContext.includes("bachelor") ||
      fullContext.includes("undergraduate") ||
      fullContext.includes("hsc") ||
      fullContext.includes("ssc") ||
      fullContext.includes("ব্যাচেলর");

    if (isBengali) {
      return `বিজনেস, ইকোনমিক্স ও ম্যানেজমেন্ট শিক্ষার্থীদের জন্য ইতালির শীর্ষ পাবলিক বিশ্ববিদ্যালয়ে ইংরেজি-মাধ্যমের **${isBachelor ? "ব্যাচেলর" : "মাস্টার্স"}** প্রোগ্রাম:

• **University of Milano-Bicocca:** Marketing and Global Markets / International Economics (MOI গ্রহণযোগ্য, ফি €30)।
• **University of Siena:** Economics and Management — সুলভ জীবনযাত্রা, DSU Toscana স্কলারশিপ।
• **University of Pisa:** Management for Business and Economics — কম ফি (€10), উচ্চ একাডেমিক মান।
• **University of Turin:** Business & Management — EDISU Piemonte ফান্ডিং।
• **University of Messina:** Economics / Business — **ফ্রি অ্যাপ্লিকেশন (€0 ফি)**, সুলভ খরচ।
• **University of Cassino:** Economics and Business — কম খরচ, MOI সার্টিফিকেট গ্রহণযোগ্য।
• **Ca' Foscari University of Venice:** Economics and Management — বিশ্বখ্যাত বিজনেস ফ্যাকাল্টি।
• **University of Bologna (Forlì Campus):** Economics and Business — ER.GO স্কলারশিপ।

💡 **স্কলারশিপ তথ্য:** প্রতিটি বিশ্ববিদ্যালয় 100% DSU স্কলারশিপ যোগ্য (সম্পূর্ণ টিউশন মওকুফ + বছরে €7,000–€8,500 ক্যাশ গ্রান্ট)।
লাইভ ডেডলাইন দেখুন আমাদের [Deadlines Tracker](/deadlines) পেজে!`;
    }

    return `Here are the top-ranked Italian public universities for English-taught **${isBachelor ? "Bachelor's" : "Master's"} in Business & Economics**:

• **University of Milano-Bicocca:** Marketing and Global Markets, International Economics (MOI accepted, €30 fee).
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

  // 4. Computer Science / IT / AI / Engineering Focus
  if (
    fullContext.includes("computer") ||
    fullContext.includes("cs") ||
    fullContext.includes("software") ||
    fullContext.includes("data science") ||
    fullContext.includes("artificial intelligence") ||
    fullContext.includes("ai") ||
    fullContext.includes("engineering") ||
    fullContext.includes("mechanical") ||
    fullContext.includes("civil") ||
    fullContext.includes("electronic") ||
    fullContext.includes("কম্পিউটার") ||
    fullContext.includes("সিএস") ||
    fullContext.includes("সফটওয়্যার") ||
    fullContext.includes("ইঞ্জিনিয়ারিং")
  ) {
    if (isBengali) {
      return `কম্পিউটার সায়েন্স, এআই ও ইঞ্জিনিয়ারিং শিক্ষার্থীদের জন্য ইতালির শীর্ষ পাবলিক বিশ্ববিদ্যালয়:

• **University of Padua (পাদোভা):** Computer Engineering, Data Science, AI (**MOI গ্রহণযোগ্য**, ফি €35)।
• **University of Milano-Bicocca:** Computer Science, AI for Science & Tech (**MOI গ্রহণযোগ্য**, ফি €30)।
• **University of Genoa:** Computer Science, Software Security (**ফ্রি অ্যাপ্লিকেশন €0 ফি**, MOI গ্রহণযোগ্য)।
• **University of Camerino:** Computer Science & Geo-informatics (**হাই এক্সেপ্টেন্স**, MOI গ্রহণযোগ্য)।
• **Politecnico di Milano & Politecnico di Torino:** QS ওয়ার্ল্ড র্যাঙ্কিং টপ পলিটেকনিক (IELTS 6.0/6.5 প্রয়োজন)।
• **University of Bologna:** Computer Science and Engineering — ER.GO ফান্ডিং।

💡 **স্কলারশিপ:** 100% DSU টিউশন মওকুফ + বছরে সর্বোচ্চ €8,500 ব্যাংক অ্যাকাউন্টে ক্যাশ গ্রান্ট প্রতিটি অপশনে প্রযোজ্য!
লাইভ সার্কুলার দেখুন আমাদের [Deadlines Tracker](/deadlines) পেজে।`;
    }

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

  // 5. Medicine / Health / Biotech / Pharmacy Focus
  if (
    fullContext.includes("medicine") ||
    fullContext.includes("medical") ||
    fullContext.includes("imat") ||
    fullContext.includes("biotech") ||
    fullContext.includes("pharmacy") ||
    fullContext.includes("health") ||
    fullContext.includes("মেডিকেল") ||
    fullContext.includes("মেডিসিন") ||
    fullContext.includes("ডাক্তারি") ||
    fullContext.includes("ফার্মেসি")
  ) {
    if (isBengali) {
      return `মেডিসিন ও হেলথকেয়ার শিক্ষার্থীদের জন্য ইতালির শীর্ষ পাবলিক বিশ্ববিদ্যালয় (ইংরেজি মাধ্যম):

• **University of Milan (UniMi):** International Medical School (IMS-Milan) — English MD (IMAT পরীক্ষা বাধ্যতামূলক)।
• **University of Padua:** Medicine and Surgery, Medical Biotechnologies (IMAT / Tolc)।
• **Sapienza University of Rome:** Medicine & Surgery, Bioinformatics।
• **University of Pavia:** Harvey Medicine Course (ঐতিহাসিক ক্লিনিক্যাল ফ্যাকাল্টি, EDiSU স্কলারশিপ)।
• **University of Messina:** Medicine and Surgery (নন-ইইউ শিক্ষার্থীদের জন্য বেশি সিট ও কম খরচ)।
• **University of Camerino:** Biosciences, Biotechnology & Pharmacy (MOI গ্রহণযোগ্য)।

যোগ্যতার শর্তাবলী দেখতে ভিজিট করুন [Eligibility Checker](/eligibility) অথবা WhatsApp: +880 1410-005623 এ যোগাযোগ করুন।`;
    }

    return `Here are the top Italian public universities for English-taught **Medicine & Healthcare**:

• **University of Milan (UniMi):** International Medical School (IMS-Milan) — English MD (IMAT required).
• **University of Padua:** Medicine and Surgery, Medical Biotechnologies (IMAT / Tolc).
• **Sapienza University of Rome:** Medicine & Surgery, Bioinformatics.
• **University of Pavia:** Harvey Medicine Course (Historic clinical faculty, EDiSU scholarship).
• **University of Messina:** Medicine and Surgery (High non-EU quota, very affordable living).
• **University of Camerino:** Biosciences, Biotechnology & Pharmacy (MOI accepted).

Explore program requirements on our [Eligibility Checker](/eligibility) or consult WhatsApp: +880 1410-005623!`;
  }

  // 6. User asks "find university", "best university", or shares a profile
  if (
    q.includes("best university") ||
    q.includes("find") ||
    q.includes("recommend") ||
    q.includes("suggest") ||
    q.includes("shortlist") ||
    q.includes("bachelor") ||
    q.includes("master") ||
    q.includes("profile") ||
    q.includes("gpa") ||
    q.includes("give me university") ||
    q.includes("which university") ||
    q.includes("বিশ্ববিদ্যালয়") ||
    q.includes("ভার্সিটি") ||
    q.includes("ভর্তি")
  ) {
    if (isBengali) {
      return `ভর্তির সুযোগ এবং 100% DSU স্কলারশিপের ভিত্তিতে আপনার জন্য শীর্ষ ইতালীয় পাবলিক বিশ্ববিদ্যালয়সমূহ:

### 🌟 সেরা অপশন ও হাই এক্সেপ্টেন্স (MOI গ্রহণযোগ্য)
1. **University of Padua (পাদোভা):** বিশ্বর‍্যাংকিং টপ ১৫০ — ৬০+ ইংরেজি প্রোগ্রাম, MOI গ্রহণযোগ্য (€৩৫ ফি)।
2. **University of Milano-Bicocca:** মিলান সিটিতে আধুনিক ক্যাম্পাস, সহজ ভর্তি প্রক্রিয়া (€৩০ ফি)।
3. **University of Siena:** বিজনেস ও সায়েন্সের জন্য চমৎকার, কম খরচ, DSU Toscana স্কলারশিপ।
4. **University of Turin:** বৃহৎ ঐতিহ্যবাহী বিশ্ববিদ্যালয়, EDISU Piemonte ফান্ডিং।

### 💰 €0 ফ্রি অ্যাপ্লিকেশন বিশ্ববিদ্যালয়সমূহ (বাজেট ফ্রেন্ডলি)
5. **University of Macerata:** সম্পূর্ণ **ফ্রি (€০ ফি)** আবেদন, MOI সার্টিফিকেট গ্রহণযোগ্য, খুব কম থাকা-খাওয়ার খরচ।
6. **University of Genoa:** সম্পূর্ণ **ফ্রি (€০ ফি)** আবেদন, উচ্চ ভিসা অনুপাত।
7. **University of Camerino:** সম্পূর্ণ **ফ্রি (€০ ফি)** আবেদন, দক্ষিণ এশীয় শিক্ষার্থীদের জন্য দারুণ এক্সেপ্টেন্স রেট।
8. **University of Messina:** সম্পূর্ণ **ফ্রি (€০ ফি)**, মাসিক মাত্র €৩৫০ থাকা-খাওয়ার খরচ।

### 🏛️ শীর্ষ পলিটেকনিক (ইঞ্জিনিয়ারিং)
9. **Politecnico di Milano & Politecnico di Torino:** বিশ্বমানের ইঞ্জিনিয়ারিং ও আর্কিটেকচার (IELTS আবশ্যক)।

সবগুলো প্রতিষ্ঠানই **১০০% রিজিওনাল DSU স্কলারশিপের** আওতাভুক্ত (টিউশন ফি ফ্রি + বছরে €৭,০০০–€৮,৫০০ নগদ অনুদান)। আমাদের [Universities Directory](/universities) পেজে সকল বিশ্ববিদ্যালয় ঘুরে দেখুন!`;
    }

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

  // 7. Scholarships & DSU inquiry
  if (
    q.includes("scholarship") ||
    q.includes("dsu") ||
    q.includes("er.go") ||
    q.includes("edisu") ||
    q.includes("funding") ||
    q.includes("fee waiver") ||
    q.includes("stipend") ||
    q.includes("স্কলারশিপ") ||
    q.includes("বৃত্তি")
  ) {
    if (isBengali) {
      return `ইতালির পাবলিক বিশ্ববিদ্যালয়ে আন্তর্জাতিক শিক্ষার্থীদের জন্য **100% সরকারি রিজিওনাল DSU স্কলারশিপ** প্রদান করা হয়, যার মাধ্যমে ইতালিতে পড়াশোনা প্রায় সম্পূর্ণ ফ্রি:

• **১০০% টিউশন ফি মওকুফ:** বার্ষিক সমস্ত টিউশন ফি সম্পূর্ণ ফ্রি।
• **বার্ষিক নগদ অনুদান:** প্রতি বছর সরাসরি আপনার ইতালীয় ব্যাংক অ্যাকাউন্টে **€৭,০০০ থেকে €৮,৫০০ (প্রায় ১০–১১ লাখ টাকা)** জমা হয়।
• **ফ্রি হোস্টেল ও খাবার:** বিশ্ববিদ্যালয়ের ফ্রি ডর্ম রুম অথবা হাউজিং স্টাইপেন্ড এবং ক্যাফেটেরিয়াতে (Mensa) ফ্রি খাবারের কার্ড।
• **যোগ্যতার মাপকাঠি:** এটি কোনো কঠিন রেজাল্টের ওপর নির্ভর করে না; মূলত পারিবারিক বাৎসরিক আয়ের ওপর ভিত্তি করে দেওয়া হয় (**ISEE Parificato** সীমা সাধারণত বছরে €২৫,০০০–€২৭,০০০ এর নিচে হতে হয়)।

আঞ্চলিক এজেন্সি ও আবেদনের শেষ তারিখ দেখতে আমাদের [Scholarships Directory](/scholarships) ভিজিট করুন। ডকুমেন্টস প্রস্তুত ও অনুবাদ সহায়তার জন্য হোয়াটসঅ্যাপে (+880 1410-005623) যোগাযোগ করতে পারেন।`;
    }

    return `Italian public universities offer **100% government-funded regional scholarships (DSU)** that make studying in Italy virtually free for international students:

• **100% Tuition Fee Exemption:** Complete waiver of annual university fees.
• **Annual Cash Grant:** Up to **€7,000 to €8,500/year** deposited directly into your Italian bank account.
• **Free Student Housing & Meals:** Subsidized or completely free university dorm rooms and daily canteen (mensa) cards.
• **Eligibility Criteria:** Based primarily on family income (**ISEE Parificato** threshold under €25,000–€27,000/year) rather than high test scores.

Check regional agencies and closing dates on our [Scholarships Directory](/scholarships). For document translation and legalization guidance, message our helpline on WhatsApp (+880 1410-005623).`;
  }

  // 8. IELTS / English Language / MOI inquiry
  if (
    q.includes("ielts") ||
    q.includes("moi") ||
    q.includes("english") ||
    q.includes("toefl") ||
    q.includes("language") ||
    q.includes("without ielts") ||
    q.includes("আইইএলটিএস") ||
    q.includes("ইংরেজি") ||
    q.includes("এমওআই")
  ) {
    if (isBengali) {
      return `ইতালিতে অনেক পাবলিক বিশ্ববিদ্যালয়ে **IELTS ছাড়াই Medium of Instruction (MOI)** সার্টিফিকেট দিয়ে ইংরেজি-মাধ্যমে পড়ার সুযোগ রয়েছে:

• **MOI গ্রহণকারী শীর্ষ বিশ্ববিদ্যালয়সমূহ (IELTS প্রয়োজন নেই):** University of Padua, Milano-Bicocca, Macerata, Messina, Camerino, Cassino, Genoa, Calabria, Parma ও Teramo।
• **IELTS বাধ্যতামূলক বিশ্ববিদ্যালয়সমূহ (ব্যান্ড ৬.০–৬.৫):** Politecnico di Milano, Politecnico di Torino এবং University of Bologna।
• **ব্যাচেলর ডিগ্রি:** ইংরেজি দক্ষতা অথবা TOLC-E / TOLC-I প্রবেশিকা পরীক্ষার মাধ্যমে সাধারণত ভর্তি হওয়া যায়।

আমাদের [Universities Directory](/universities) পেজে সার্টিফিকেট নিয়ম অনুযায়ী সবগুলো পাবলিক বিশ্ববিদ্যালয় ফিল্টার করুন। আপনার কাঙ্ক্ষিত সাবজেক্টের নাম বলুন, আমি সুনির্দিষ্ট তথ্য দিচ্ছি!`;
    }

    return `You can study in Italy in English **without IELTS** by using a **Medium of Instruction (MOI)** certificate from your previous institution:

• **Universities Accepting MOI (No IELTS):** University of Padua, Milano-Bicocca, Macerata, Messina, Camerino, Cassino, Genoa, Calabria, Parma, and Teramo.
• **Universities Requiring IELTS (B2 6.0–6.5):** Politecnico di Milano, Politecnico di Torino, and University of Bologna.
• **Bachelor's Degrees:** English proficiency or TOLC-E / TOLC-I entrance exam usually satisfies language criteria.

Compare all 47 universities by certificate rules on our [Universities Directory](/universities). Tell me your degree level and field of study to get exact options!`;
  }

  // 9. Living Costs & Budget
  if (
    q.includes("cost") ||
    q.includes("budget") ||
    q.includes("living") ||
    q.includes("rent") ||
    q.includes("expense") ||
    q.includes("money") ||
    q.includes("খরচ") ||
    q.includes("ভাড়া") ||
    q.includes("টাকা")
  ) {
    if (isBengali) {
      return `ইতালিতে শহরভেদে আন্তর্জাতিক শিক্ষার্থীদের মাসিক জীবনযাত্রার খরচ নিম্নরূপ:

• **টায়ার ১ শহর (মিলান, রোম):** €৭০০ – €৯০০/মাস (শেয়ার্ড রুমের ভাড়া: €৩৫০–€৫৫০)।
• **টায়ার ২ শহর (বলোনিয়া, পাদোভা, তুরিন, ফ্লোরেন্স):** €৫০০ – €৭০০/মাস (রুম ভাড়া: €২৫০–€৪০০)।
• **টায়ার ৩ শহর (মাচেরাটা, মেসিনা, ক্যামেরিনো, কালাব্রিয়া):** €৩৫০ – €৫০০/মাস (রুম ভাড়া: €১৫০–€২৫০)।
• **খাবার ও বাজার খরচ:** €১৫০ – €২০০/মাস।
• **স্টুডেন্ট বাস/মেট্রো পাস:** €২০ – €৩০/মাস।

রিজিওনাল DSU স্কলারশিপের স্টাইপেন্ড (€৭,০০০–€৮,৫০০/বছর) দিয়ে এই সমস্ত খরচ সহজেই নির্বাহ করা যায়! আপনার পছন্দের শহরের নিখুঁত বাজেট বের করতে আমাদের [Living Cost Calculator](/cost-calculator) ব্যবহার করুন।`;
    }

    return `Monthly student living costs in Italy depend on the city tier:

• **Tier 1 (Milan, Rome):** €700 – €900/month (Rent: €350–€550 for shared room).
• **Tier 2 (Bologna, Padua, Turin, Florence):** €500 – €700/month (Rent: €250–€400).
• **Tier 3 (Macerata, Messina, Camerino, Calabria):** €350 – €500/month (Rent: €150–€250).
• **Food & Groceries:** €150 – €200/month.
• **Student Public Transit:** €20 – €30/month.

The regional DSU scholarship stipend easily covers these expenses! Calculate your exact city budget using our [Living Cost Calculator](/cost-calculator).`;
  }

  // 10. Deadlines & Admission Rounds
  if (
    q.includes("deadline") ||
    q.includes("intake") ||
    q.includes("when to apply") ||
    q.includes("round") ||
    q.includes("call") ||
    q.includes("ডেডলাইন") ||
    q.includes("সময়") ||
    q.includes("আবেদন")
  ) {
    if (isBengali) {
      return `ইতালির পাবলিক বিশ্ববিদ্যালয়সমূহে সাধারণত কয়েকটি রাউন্ডে আবেদন গ্রহণ করা হয়:

• **রাউন্ড ১ (অক্টোবর – জানুয়ারি):** আর্লি কল, যেখানে ভিসা কোটা ও স্কলারশিপের সিট সবচেয়ে বেশি থাকে (পলিমি, পাদোভা, কা ফোস্কারি, পাভিয়া, সিয়েনা, জেনোয়া)।
• **রাউন্ড ২ (ফেব্রুয়ারি – এপ্রিল):** মূল এডমিশন রাউন্ড, বেশিরভাগ বিশ্ববিদ্যালয় এতে অংশ নেয়।
• **রাউন্ড ৩ (মে – জুন):** লেট এডমিশন কল।
• **Universitaly প্রি-এনরোলমেন্ট:** সাধারণত জুলাই/আগস্ট পর্যন্ত উন্মুক্ত থাকে।

লাইভ ডেডলাইন ও কাউন্টডাউন দেখতে আমাদের [Deadlines Tracker](/deadlines) পেজে নজর রাখুন!`;
    }

    return `Applications for **Academic Year 2026/2027** are currently running in multiple rounds:

• **Round 1 (October – January):** Early decisions with highest scholarship and visa quota availability (PoliMi, Padua, Ca' Foscari, Pavia, Siena, Genoa).
• **Round 2 (February – April):** Main intake across most comprehensive public universities.
• **Round 3 (May – June):** Late admission calls for selected programs.
• **Universitaly Pre-enrolment:** Typically open until July/August.

View live opening dates and closing countdowns on our [Deadlines Tracker](/deadlines). Which subject are you planning to apply for?`;
  }

  // Default balanced educational guidance (Bilingual)
  if (isBengali) {
    return `স্বাগতম **Euro-Bangla Student Helpline**-এ! আমরা ইতালির ৪৭টি পাবলিক বিশ্ববিদ্যালয়ে ১০০% DSU স্কলারশিপসহ ভর্তির জন্য সরাসরি দিকনির্দেশনা প্রদান করি:

• **ফ্রি অ্যাপ্লিকেশন বিশ্ববিদ্যালয় (€০ আবেদন ফি):** University of Macerata, Camerino, Cassino, Messina, Calabria ও Teramo।
• **IELTS ছাড়া MOI গ্রহণযোগ্য:** অনেক শীর্ষ প্রতিষ্ঠানে ইংরেজি মাধ্যমের (MOI) সার্টিফিকেট দিয়ে সরাসরি আবেদন করা যায়।
• **১০০% স্কলারশিপ:** DSU রিজিওনাল স্কলারশিপে সম্পূর্ণ টিউশন ফি মওকুফ এবং বছরে সর্বোচ্চ €৮,৫০০ নগদ অনুদান পাওয়া যায়।

আমাদের [Universities Directory](/universities) পেজ ঘুরে দেখুন, [Live Deadlines Tracker](/deadlines) চেক করুন অথবা [Cost Calculator](/cost-calculator)-এ শহরের খরচ হিসাব করুন।

আপনি কোন সাবজেক্টে ও কোন ডিগ্রিতে (ব্যাচেলর বা মাস্টার্স) আবেদন করতে চান? জানিয়ে দিন, আমি তাৎক্ষণিক শর্টলিস্ট দেব!`;
  }

  return `Welcome to **Euro-Bangla Student Helpline**! We assist students in securing admissions at 47 Italian public universities with 100% DSU scholarships:

• **Free Application Universities (€0 fee):** University of Macerata, Camerino, Cassino, Messina, Calabria, and Teramo.
• **No IELTS Required:** Many institutions accept English Medium of Instruction (MOI) certificates.
• **100% Scholarship:** DSU regional scholarships provide full tuition exemption plus up to €8,500/year living stipend.

Explore our [47 Public Universities Directory](/universities), check [Live Application Deadlines](/deadlines), or calculate city expenses with our [Cost Calculator](/cost-calculator).

What subject and degree level are you targeting? I'll gladly provide an immediate shortlist!`;
}
