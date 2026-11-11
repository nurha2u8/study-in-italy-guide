import { describe, it, expect } from "vitest";
import {
  generateSmartEducationalFallback,
  isExplicitNonStudyTopic,
  findRelevantUniversities,
  NON_STUDY_REFUSAL_MESSAGE,
} from "./bot-knowledge";
import { handleBotApiRequest } from "./bot-api";

describe("Bot Knowledge & Fallbacks", () => {
  it("strictly detects non-study queries", () => {
    expect(isExplicitNonStudyTopic("who won the game")).toBe(true);
    expect(isExplicitNonStudyTopic("crypto trading tips")).toBe(true);
    expect(isExplicitNonStudyTopic("how to apply for scholarships")).toBe(false);
  });

  it("returns refusal message for non-study queries", () => {
    const res = generateSmartEducationalFallback("tell me about crypto trading");
    expect(res).toBe(NON_STUDY_REFUSAL_MESSAGE);
  });

  it("finds relevant Italian universities by name, slug, or abbreviation", () => {
    const padova = findRelevantUniversities("University of Padua");
    expect(padova.length).toBeGreaterThan(0);
    expect(padova[0]?.name).toContain("Padua");

    const polimi = findRelevantUniversities("polimi requirements");
    expect(polimi.length).toBeGreaterThan(0);

    const bicocca = findRelevantUniversities("bicocca cgpa");
    expect(bicocca.length).toBeGreaterThan(0);
  });

  it("generates verified answers for scholarships & DSU", () => {
    const res = generateSmartEducationalFallback("tell me about scholarships in Italy");
    expect(res).toContain("DSU");
    expect(res).toContain("Tuition Fee Exemption");
    expect(res).toContain("€7,000 to €8,500/year");
  });

  it("generates verified answers for English & MOI without IELTS", () => {
    const res = generateSmartEducationalFallback("can I study in Italy without IELTS using MOI?");
    expect(res).toContain("MOI");
    expect(res).toContain("Padua");
  });

  it("generates verified answers for finding universities", () => {
    const res = generateSmartEducationalFallback("help me to find universities");
    expect(res).toContain("Politecnico di Milano");
    expect(res).toContain("University of Padua");
  });
});

describe("Bot API Endpoint Handler", () => {
  it("handles valid JSON bot request and returns 200 with reply", async () => {
    const req = new Request("https://it.alii.uk/api/bot", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "cf-connecting-ip": "192.0.2.1",
      },
      body: JSON.stringify({
        messages: [{ role: "user", content: "Tell me about DSU scholarships" }],
      }),
    });

    const res = await handleBotApiRequest(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toHaveProperty("reply");
    expect(typeof data.reply).toBe("string");
    expect(data.reply.length).toBeGreaterThan(20);
  }, 30000);

  it("returns strict refusal for non-study questions", async () => {
    const req = new Request("https://it.alii.uk/api/bot", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "cf-connecting-ip": "192.0.2.2",
      },
      body: JSON.stringify({
        messages: [{ role: "user", content: "write code for me" }],
      }),
    });

    const res = await handleBotApiRequest(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.reply).toBe(NON_STUDY_REFUSAL_MESSAGE);
  });

  it("immediately returns universities in 1 command when asked to find best university", () => {
    const res = generateSmartEducationalFallback("help me to find best university for me");
    expect(res).toContain("University of Padua");
    expect(res).toContain("University of Siena");
    expect(res).toContain("DSU regional scholarships");
  });

  it("immediately returns matching universities for complex student profile in 1 command", () => {
    const res = generateSmartEducationalFallback(
      "Bachelor’s | Business Management | GPA 4.0/5 | IELTS 6.0 | 2022 | September 2027 | No test | DSU needed | Affordable city"
    );
    expect(res).toContain("University of Siena");
    expect(res).toContain("University of Pisa");
    expect(res).toContain("University of Turin");
    expect(res).toContain("DSU Toscana");
  });

  it("handles Bengali Marketing query with detailed Master's subjects and universities", () => {
    const res = generateSmartEducationalFallback(
      "আমি মার্কেটিং ডিপার্টমেন্টে পরি আমার জন্যে কোন সাবজেক্ট ভালো হবে মাস্টার্স এর জন্যে এবং কোন ইউনিভার্সিটি?"
    );
    expect(res).toContain("মার্কেটিং");
    expect(res).toContain("MSc in Marketing and Global Markets");
    expect(res).toContain("University of Milano-Bicocca");
    expect(res).toContain("DSU");
  });

  it("handles English Marketing query with specific Master's programmes", () => {
    const res = generateSmartEducationalFallback(
      "I am a student in the marketing department; which subject would be best for my master's degree, and which university should I choose?"
    );
    expect(res).toContain("Marketing and Global Markets");
    expect(res).toContain("University of Milano-Bicocca");
    expect(res).toContain("University of Pavia");
    expect(res).toContain("DSU");
  });

  it("preserves Marketing context across multi-turn conversation when user says 'for master's'", () => {
    const history = [
      { role: "user", content: "I am from marketing department" },
      { role: "assistant", content: "We offer guidance for marketing students." },
    ];
    const res = generateSmartEducationalFallback("for master's", undefined, history);
    expect(res).toContain("Marketing and Global Markets");
    expect(res).toContain("University of Milano-Bicocca");
    expect(res).not.toContain("engineering & architecture");
  });

  it("handles Bengali scholarship query in fluent Bengali", () => {
    const res = generateSmartEducationalFallback("স্কলারশিপ সম্পর্কে বিস্তারিত বলুন");
    expect(res).toContain("100% সরকারি রিজিওনাল DSU স্কলারশিপ");
    expect(res).toContain("টিউশন ফি মওকুফ");
  });

  it("handles Bengali university recommendations query in fluent Bengali", () => {
    const res = generateSmartEducationalFallback("কোন কোন বিশ্ববিদ্যালয় ভালো হবে?");
    expect(res).toContain("University of Padua");
    expect(res).toContain("University of Macerata");
    expect(res).toContain("DSU");
  });

  it("answers student visa and bank balance queries with exact figures", () => {
    const resEng = generateSmartEducationalFallback("how much bank balance is required for Italy student visa?");
    expect(resEng).toContain("€6,000 – €8,000");
    expect(resEng).toContain("Universitaly Summary");

    const resBen = generateSmartEducationalFallback("ইতালি স্টুডেন্ট ভিসার জন্য কত ব্যাংক ব্যালেন্স লাগে?");
    expect(resBen).toContain("€৬,০০০ থেকে €৮,০০০ ইউরো");
    expect(resBen).toContain("১০ থেকে ১২ লাখ টাকা");
  });

  it("answers CIMEA qualification recognition questions accurately", () => {
    const res = generateSmartEducationalFallback("what is CIMEA and how to get it?");
    expect(res).toContain("Statement of Comparability");
    expect(res).toContain("cimea.it");
  });

  it("answers Universitaly pre-enrolment questions clearly", () => {
    const res = generateSmartEducationalFallback("how to apply on Universitaly portal?");
    expect(res).toContain("universitaly.it");
    expect(res).toContain("Riepilogo");
  });

  it("answers part-time student work rights and stay back questions", () => {
    const res = generateSmartEducationalFallback("can international students work part time in Italy?");
    expect(res).toContain("20 Hours per Week");
    expect(res).toContain("Permesso per Ricerca Lavoro");
  });

  it("answers study gap and low CGPA questions positively", () => {
    const res = generateSmartEducationalFallback("can I study in Italy with a 5 year study gap and low cgpa?");
    expect(res).toContain("no upper age limit");
    expect(res).toContain("University of Macerata");
  });

  it("does not falsely refuse study-related questions that mention programming or weather", () => {
    expect(isExplicitNonStudyTopic("can I study python programming in computer science in Italy?")).toBe(false);
    expect(isExplicitNonStudyTopic("how is the weather in Milan for international students?")).toBe(false);
  });
});
