import { describe, it, expect } from "vitest";
import { validateAndFilterReview, validateAndFilterReport } from "./submissions.functions";

describe("Form Submissions Security & Anti-Spam", () => {
  describe("validateAndFilterReview", () => {
    it("silently drops bot submissions that fill the honeypot field", () => {
      const res = validateAndFilterReview({
        name: "Spam Bot",
        comment: "Buy cheap products now",
        rating: 5,
        hp_website: "http://spam-link.ru",
      });
      expect(res.allowed).toBe(false);
      expect(res.silentSuccess).toBe(true);
    });

    it("rejects comments containing external links or phishing URLs", () => {
      const res = validateAndFilterReview({
        name: "Attacker",
        comment: "Check out this free hack https://t.me/fake_channel",
        rating: 5,
      });
      expect(res.allowed).toBe(false);
      expect(res.error).toContain("Links and external URLs are not permitted");
    });

    it("allows valid student review", () => {
      const res = validateAndFilterReview({
        name: "Rahim Ahmed",
        country: "Bangladesh",
        comment: "Euro-Bangla helped me understand the DSU scholarship and pre-enrollment process perfectly!",
        rating: 5,
      });
      expect(res.allowed).toBe(true);
    });
  });

  describe("validateAndFilterReport", () => {
    it("silently drops bot reports that fill honeypot field", () => {
      const res = validateAndFilterReport({
        slug: "bologna",
        level: "masters",
        issue_type: "incorrect",
        details: "Fake bug report",
        hp_website: "http://botnet.com",
      });
      expect(res.allowed).toBe(false);
      expect(res.silentSuccess).toBe(true);
    });

    it("allows genuine student issue report", () => {
      const res = validateAndFilterReport({
        slug: "padova",
        level: "masters",
        issue_type: "missing",
        programme: "Data Science MSc",
        details: "The new intake deadline for Padova data science is now May 2nd.",
      });
      expect(res.allowed).toBe(true);
    });
  });
});
