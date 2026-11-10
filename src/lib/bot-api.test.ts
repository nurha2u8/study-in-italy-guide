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
  }, 15000);

  it("returns strict refusal for non-study questions", async () => {
    const req = new Request("https://it.alii.uk/api/bot", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "cf-connecting-ip": "192.0.2.2",
      },
      body: JSON.stringify({
        messages: [{ role: "user", content: "crypto trading advice" }],
      }),
    });

    const res = await handleBotApiRequest(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.reply).toBe(NON_STUDY_REFUSAL_MESSAGE);
  });
});
