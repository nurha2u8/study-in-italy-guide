import { describe, it, expect } from "vitest";
import { handleDeadlinesApiRequest } from "./deadlines-api";

describe("Deadlines API Endpoint Handler", () => {
  it("handles OPTIONS preflight with CORS headers", async () => {
    const req = new Request("https://it.alii.uk/api/deadlines", { method: "OPTIONS" });
    const res = await handleDeadlinesApiRequest(req);
    expect(res.status).toBe(204);
    expect(res.headers.get("Access-Control-Allow-Origin")).toBe("*");
    expect(res.headers.get("Access-Control-Allow-Methods")).toContain("GET");
  });

  it("rejects non-GET/HEAD methods with 405 Method Not Allowed", async () => {
    const req = new Request("https://it.alii.uk/api/deadlines", { method: "POST" });
    const res = await handleDeadlinesApiRequest(req);
    expect(res.status).toBe(405);
  });

  it("handles GET request and returns synced deadlines JSON with valid structure", async () => {
    const req = new Request("https://it.alii.uk/api/deadlines", { method: "GET" });
    const res = await handleDeadlinesApiRequest(req);
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toContain("application/json");
    expect(res.headers.get("Access-Control-Allow-Origin")).toBe("*");

    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.source).toBe("Official Intake Registry");
    expect(JSON.stringify(data).toLowerCase()).not.toContain("shariar");
    expect(typeof data.total_calls).toBe("number");
    expect(Array.isArray(data.calls)).toBe(true);
    expect(data.calls.length).toBeGreaterThanOrEqual(20);

    const first = data.calls[0];
    expect(first).toHaveProperty("university_name");
    expect(first).toHaveProperty("status");
    expect(first).toHaveProperty("deadline_str");
  });
});
