import { describe, it, expect } from "vitest";
import { handleSeatAlertsApiRequest } from "./seat-alerts-api";

describe("Seat Alerts Proxy API Handler", () => {
  it("handles OPTIONS preflight with CORS headers", async () => {
    const req = new Request("https://it.alii.uk/api/seat-alerts/register", { method: "OPTIONS" });
    const res = await handleSeatAlertsApiRequest(req);
    expect(res.status).toBe(204);
    expect(res.headers.get("Access-Control-Allow-Origin")).toBe("*");
    expect(res.headers.get("Access-Control-Allow-Methods")).toContain("POST");
  });

  it("rejects non-POST/OPTIONS methods with 405 Method Not Allowed", async () => {
    const req = new Request("https://it.alii.uk/api/seat-alerts/register", { method: "GET" });
    const res = await handleSeatAlertsApiRequest(req);
    expect(res.status).toBe(405);
  });

  it("rejects malformed JSON body with 400 Bad Request", async () => {
    const req = new Request("https://it.alii.uk/api/seat-alerts/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{ not a json",
    });
    const res = await handleSeatAlertsApiRequest(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.ok).toBe(false);
  });
});
