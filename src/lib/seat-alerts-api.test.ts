import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  handleSeatAlertsApiRequest,
  normalizeSeatAlertPhone,
  resetSeatAlertsMemoryForTest,
  getSeatAlertsMemorySubscribersForTest,
  syncCisiaSeatsAndNotify,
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
    expect(normalizeSeatAlertPhone("   ").ok).toBe(false);
    expect(normalizeSeatAlertPhone("017123").ok).toBe(false);
    expect(normalizeSeatAlertPhone("01234567890").ok).toBe(false);
  });
});

function createRecordingMockDb(initialRows?: {
  cachedSessions?: Array<{ id: string; status: string }>;
  subscribers?: Array<{ phone: string; full_name: string | null; email: string | null }>;
}) {
  const executed: Array<{ sql: string; args: unknown[] }> = [];

  const db: D1DatabaseLike = {
    prepare(sql: string) {
      let boundArgs: unknown[] = [];
      const stmt = {
        bind(...values: unknown[]) {
          boundArgs = values;
          return stmt;
        },
        async run() {
          executed.push({ sql, args: boundArgs });
          return { meta: { changes: 1 } };
        },
        async first<T>() {
          return null as T | null;
        },
        async all<T>() {
          if (sql.includes("FROM cents_sessions_cache")) {
            return { results: (initialRows?.cachedSessions || []) as unknown as T[] };
          }
          if (sql.includes("FROM seat_alert_subscribers")) {
            return { results: (initialRows?.subscribers || []) as unknown as T[] };
          }
          return { results: [] as T[] };
        },
      };
      return stmt;
    },
  };

  return { db, executed };
}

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

  it("registers locally without sending real outbound WhatsApp messages and returns clean automatic confirmation message", async () => {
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
    expect(data.whatsapp_digits).toBe("8801635281552");
    expect(data.message).toBe("Alerts activated! A confirmation has been sent to your WhatsApp.");
    expect(fetchSpy).not.toHaveBeenCalled();

    const stored = getSeatAlertsMemorySubscribersForTest().get("+8801635281552");
    expect(stored).toBeDefined();
    expect(stored?.full_name).toBe("Ali");
    expect(stored?.email).toBe("tst@alii.uk");
    expect(stored?.is_active).toBe(true);
  });

  it("sends Meta Cloud API Template Message using 8801XXXXXXXXX digits, discovers/falls back to hello_world, and logs wamid in D1 messages", async () => {
    const { db, executed } = createRecordingMockDb();
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: { message: "Template not found (#132001)" } }), {
          status: 404,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ messages: [{ id: "wamid.test123" }] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      );

    const req = new Request("https://it.alii.uk/api/seat-alerts/register", {
      method: "POST",
      headers: { "Content-Type": "application/json", "cf-connecting-ip": "198.51.100.10" },
      body: JSON.stringify({ name: "Ali", phone: "01635281552", email: "tst@alii.uk" }),
    });

    const res = await handleSeatAlertsApiRequest(req, {
      DB: db,
      WHATSAPP_TOKEN: "mock-token",
      PHONE_NUMBER_ID: "1529512376903567",
      WHATSAPP_CONFIRM_TEMPLATE: "seat_alert_welcome",
    });

    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.ok).toBe(true);
    expect(data.whatsapp_sent).toBe(true);
    expect(data.wamid).toBe("wamid.test123");
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(fetchSpy.mock.calls[0]?.[0]).toBe("https://graph.facebook.com/v22.0/1529512376903567/messages");
    const firstPayload = JSON.parse(String(fetchSpy.mock.calls[0]?.[1]?.body));
    expect(firstPayload.to).toBe("8801635281552");
    expect(firstPayload.type).toBe("template");
    expect(firstPayload.template.name).toBe("seat_alert_welcome");

    const fallbackPayload = JSON.parse(String(fetchSpy.mock.calls[1]?.[1]?.body));
    expect(fallbackPayload.template.name).toBe("hello_world");
    expect(fallbackPayload.template.language.code).toBe("en_US");

    const loggedWamid = executed.find(
      (e) => e.sql.includes("INSERT INTO messages") && e.args.includes("wamid.test123")
    );
    expect(loggedWamid).toBeDefined();
  });

  it("logs exact Meta error into D1 messages without blocking registration on 131047/131030 errors", async () => {
    const { db, executed } = createRecordingMockDb();
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          error: {
            message: "Re-engagement message",
            type: "OAuthException",
            code: 131047,
          },
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      )
    );

    const req = new Request("https://it.alii.uk/api/seat-alerts/register", {
      method: "POST",
      headers: { "Content-Type": "application/json", "cf-connecting-ip": "198.51.100.11" },
      body: JSON.stringify({ name: "Ali", phone: "01635281552", email: "tst@alii.uk" }),
    });

    const res = await handleSeatAlertsApiRequest(req, {
      DB: db,
      WHATSAPP_TOKEN: "mock-token",
      PHONE_NUMBER_ID: "1529512376903567",
    });

    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.ok).toBe(true);
    expect(data.whatsapp_sent).toBe(false);
    expect(data.delivery_note).toContain("131047");

    const loggedError = executed.find(
      (e) => e.sql.includes("INSERT INTO messages") && String(e.args[2]).includes("131047")
    );
    expect(loggedError).toBeDefined();
    expect(loggedError?.args[3]).toBe("error");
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

  it("syncs subscriber with tag 'cents-seat-alert' to wp.alii.uk Bearer v1 API and handles downstream errors gracefully", async () => {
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
      WACRM_API_URL: "https://wp.alii.uk",
      WACRM_API_KEY: "wacrm_live_testkey",
    });

    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.ok).toBe(true);
    expect(data.phone).toBe("+8801635281552");
    expect(data.crm_synced).toBe(true);
    expect(data.whatsapp_sent).toBe(false);
    expect(data.message).toBe("Alerts activated! A confirmation has been sent to your WhatsApp.");
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(fetchSpy.mock.calls[0]?.[0]).toBe("https://wp.alii.uk/api/v1/contacts");
    expect((fetchSpy.mock.calls[0]?.[1]?.headers as Record<string, string>)["Authorization"]).toBe(
      "Bearer wacrm_live_testkey"
    );
    const contactPayload = JSON.parse(String(fetchSpy.mock.calls[0]?.[1]?.body));
    expect(contactPayload.tags).toEqual(["cents-seat-alert"]);

    expect(fetchSpy.mock.calls[1]?.[0]).toBe("https://wp.alii.uk/api/v1/messages");
    const msgPayload = JSON.parse(String(fetchSpy.mock.calls[1]?.[1]?.body));
    expect(msgPayload.to).toBe("+8801635281552");
    expect(msgPayload.type).toBe("template");
    expect(msgPayload.template.name).toBe("hello_world");
    expect(msgPayload.template.language).toBe("en_US");
  });

  it("scheduled seat checker detects newly open CISIA @CASA seats and sends Meta template alerts to normalized subscribers", async () => {
    const sampleCisiaHtml = `
      <table id="calendario">
        <tr><th>MODALITA</th><th>UNIVERSITA</th><th>REGIONE</th><th>CITTA</th><th>FINE</th><th>POSTI</th><th>STATO</th><th>DATA</th></tr>
        <tr><td>CENT@CASA</td><td>Sapienza University of Rome</td><td>Lazio</td><td>Roma</td><td>10/12/2026</td><td>42</td><td>POSTI DISPONIBILI</td><td>17/12/2026</td></tr>
      </table>
    `;
    const { db, executed } = createRecordingMockDb({
      cachedSessions: [],
      subscribers: [{ phone: "+8801635281552", full_name: "Ali", email: "tst@alii.uk" }],
    });

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(sampleCisiaHtml, { status: 200 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ messages: [{ id: "wamid.alert999" }] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      );

    const summary = await syncCisiaSeatsAndNotify({
      DB: db,
      WHATSAPP_TOKEN: "mock-token",
      PHONE_NUMBER_ID: "1529512376903567",
    });

    expect(summary.ok).toBe(true);
    expect(summary.totalSessions).toBe(1);
    expect(summary.newlyAvailableCount).toBe(1);
    expect(summary.subscribersAlerted).toBe(1);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(fetchSpy.mock.calls[1]?.[0]).toBe("https://graph.facebook.com/v22.0/1529512376903567/messages");
    const alertPayload = JSON.parse(String(fetchSpy.mock.calls[1]?.[1]?.body));
    expect(alertPayload.to).toBe("8801635281552");
    expect(alertPayload.type).toBe("template");

    const logged = executed.find(
      (e) => e.sql.includes("INSERT INTO messages") && e.args.includes("wamid.alert999")
    );
    expect(logged).toBeDefined();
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
