import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  handleSeatAlertsApiRequest,
  normalizeSeatAlertPhone,
  resetSeatAlertsMemoryForTest,
  getSeatAlertsMemorySubscribersForTest,
  type D1DatabaseLike,
} from "./seat-alerts-api";

describe("Smart Phone Normalization", () => {
  it("normalizes Bangladeshi local numbers (01[3-9]XXXXXXXX) to +880...", () => {
    expect(normalizeSeatAlertPhone("01635281552")).toEqual({
      ok: true,
      phone: "+8801635281552",
      digits: "8801635281552",
    });
    expect(normalizeSeatAlertPhone(" 017-1234 (5678) ")).toEqual({
      ok: true,
      phone: "+8801712345678",
      digits: "8801712345678",
    });
  });

  it("normalizes 8801[3-9]XXXXXXXX to +8801[3-9]XXXXXXXX", () => {
    expect(normalizeSeatAlertPhone("8801712345678")).toEqual({
      ok: true,
      phone: "+8801712345678",
      digits: "8801712345678",
    });
  });

  it("accepts valid international E.164 numbers and strips formatting", () => {
    expect(normalizeSeatAlertPhone("+39 (333) 123-4567")).toEqual({
      ok: true,
      phone: "+393331234567",
      digits: "393331234567",
    });
  });

  it("rejects invalid or incomplete numbers with specific messages", () => {
    const empty = normalizeSeatAlertPhone("   ");
    expect(empty.ok).toBe(false);

    const tooShort = normalizeSeatAlertPhone("017123");
    expect(tooShort.ok).toBe(false);

    const badBdPrefix = normalizeSeatAlertPhone("01234567890");
    expect(badBdPrefix.ok).toBe(false);
  });
});

describe("Seat Alerts Registration API Handler", () => {
  beforeEach(() => {
    resetSeatAlertsMemoryForTest();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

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
    const data = (await res.json()) as any;
    expect(data.ok).toBe(false);
  });

  it("registers { name: 'Ali', phone: '01635281552', email: 'tst@alii.uk' } without sending real outbound WhatsApp messages", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    const req = new Request("https://it.alii.uk/api/seat-alerts/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "cf-connecting-ip": "198.51.100.1",
      },
      body: JSON.stringify({
        name: "Ali",
        phone: "01635281552",
        email: "tst@alii.uk",
      }),
    });

    const res = await handleSeatAlertsApiRequest(req);
    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.ok).toBe(true);
    expect(data.phone).toBe("+8801635281552");
    expect(data.student_name).toBe("Ali");
    expect(data.email).toBe("tst@alii.uk");
    expect(data.whatsapp_sent).toBe(false);

    // No outbound fetch calls should have been made when WACRM_API_KEY is unset
    expect(fetchSpy).not.toHaveBeenCalled();

    const stored = getSeatAlertsMemorySubscribersForTest().get("+8801635281552");
    expect(stored).toBeDefined();
    expect(stored?.full_name).toBe("Ali");
    expect(stored?.email).toBe("tst@alii.uk");
    expect(stored?.is_active).toBe(true);
  });

  it("upserts duplicate re-registrations after unsubscribe without unique errors", async () => {
    const subReq = new Request("https://it.alii.uk/api/seat-alerts/register", {
      method: "POST",
      headers: { "Content-Type": "application/json", "cf-connecting-ip": "198.51.100.2" },
      body: JSON.stringify({ name: "Ali", phone: "01635281552", email: "tst@alii.uk" }),
    });
    expect((await handleSeatAlertsApiRequest(subReq)).status).toBe(200);

    const stopReq = new Request("https://it.alii.uk/api/seat-alerts/register", {
      method: "POST",
      headers: { "Content-Type": "application/json", "cf-connecting-ip": "198.51.100.2" },
      body: JSON.stringify({ phone: "+880 1635-281552", action: "unsubscribe" }),
    });
    expect((await handleSeatAlertsApiRequest(stopReq)).status).toBe(200);
    expect(getSeatAlertsMemorySubscribersForTest().get("+8801635281552")?.is_active).toBe(false);

    const resubReq = new Request("https://it.alii.uk/api/seat-alerts/register", {
      method: "POST",
      headers: { "Content-Type": "application/json", "cf-connecting-ip": "198.51.100.2" },
      body: JSON.stringify({ name: "Ali Updated", phone: "8801635281552", email: "new@alii.uk" }),
    });
    const resubRes = await handleSeatAlertsApiRequest(resubReq);
    expect(resubRes.status).toBe(200);
    const saved = getSeatAlertsMemorySubscribersForTest().get("+8801635281552");
    expect(saved?.full_name).toBe("Ali Updated");
    expect(saved?.email).toBe("new@alii.uk");
    expect(saved?.is_active).toBe(true);
  });

  it("does not fail registration if wp.alii.uk outbound sync or Meta test-mode message fails", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ data: { id: "contact-123" } }), {
          status: 201,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: "Recipient phone number not in allowed list (#131030)" }), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        })
      );

    const req = new Request("https://it.alii.uk/api/seat-alerts/register", {
      method: "POST",
      headers: { "Content-Type": "application/json", "cf-connecting-ip": "198.51.100.3" },
      body: JSON.stringify({ name: "Ali", phone: "01635281552", email: "tst@alii.uk" }),
    });

    const res = await handleSeatAlertsApiRequest(req, {
      WACRM_API_KEY: "test-key",
      WACRM_SEND_CONFIRMATION: "true",
    });

    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.ok).toBe(true);
    expect(data.phone).toBe("+8801635281552");
    expect(data.whatsapp_sent).toBe(false);
    expect(data.wa_link).toContain("https://wa.me/");
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(fetchSpy.mock.calls[0]?.[0]).toBe("https://wp.alii.uk/api/v1/contacts");
    expect(fetchSpy.mock.calls[1]?.[0]).toBe("https://wp.alii.uk/api/v1/messages");
  });

  it("returns explicit 400 validation errors for bad phone vs 500 for database errors", async () => {
    const badPhoneReq = new Request("https://it.alii.uk/api/seat-alerts/register", {
      method: "POST",
      headers: { "Content-Type": "application/json", "cf-connecting-ip": "198.51.100.4" },
      body: JSON.stringify({ name: "Ali", phone: "12345" }),
    });
    const badPhoneRes = await handleSeatAlertsApiRequest(badPhoneReq);
    expect(badPhoneRes.status).toBe(400);
    const badPhoneData = (await badPhoneRes.json()) as any;
    expect(badPhoneData.code).toBe("INVALID_PHONE");

    const failingDb = {
      prepare: () => ({
        bind: () => ({
          run: async () => {
            throw new Error("D1 connection failure");
          },
        }),
        run: async () => {
          throw new Error("D1 connection failure");
        },
      }),
    } as unknown as D1DatabaseLike;

    const dbErrReq = new Request("https://it.alii.uk/api/seat-alerts/register", {
      method: "POST",
      headers: { "Content-Type": "application/json", "cf-connecting-ip": "198.51.100.4" },
      body: JSON.stringify({ name: "Ali", phone: "01635281552" }),
    });
    const dbErrRes = await handleSeatAlertsApiRequest(dbErrReq, { DB: failingDb });
    expect(dbErrRes.status).toBe(500);
    const dbErrData = (await dbErrRes.json()) as any;
    expect(dbErrData.code).toBe("SERVER_ERROR");
  });
});
