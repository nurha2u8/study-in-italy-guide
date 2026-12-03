import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  handleSeatAlertsApiRequest,
  normalizeSeatAlertPhone,
  resetSeatAlertsMemoryForTest,
  getSeatAlertsMemorySubscribersForTest,
  syncCisiaSeatsAndNotify,
  type D1DatabaseLike,
} from "./seat-alerts-api";
import { parseCisiaAtHomeSessions } from "./cents";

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
  cachedSessions?: Array<{
    id: string;
    status: string;
    university?: string;
    test_date?: string;
    seats?: number | null;
    last_seen?: number | null;
  }>;
  subscribers?: Array<{
    phone: string;
    full_name: string | null;
    email: string | null;
    notified_sessions?: string;
    preferred_lang?: string;
  }>;
  recentMessages?: Array<Record<string, unknown>>;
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
          if (sql.includes("FROM messages") && (initialRows?.recentMessages?.length || 0) > 0) {
            return initialRows!.recentMessages![0] as unknown as T;
          }
          return null as T | null;
        },
        async all<T>() {
          if (sql.includes("FROM cents_sessions_cache")) {
            return { results: (initialRows?.cachedSessions || []) as unknown as T[] };
          }
          if (sql.includes("FROM seat_alert_subscribers")) {
            return { results: (initialRows?.subscribers || []) as unknown as T[] };
          }
          if (sql.includes("FROM messages")) {
            return { results: (initialRows?.recentMessages || []) as unknown as T[] };
          }
          return { results: [] as T[] };
        },
      };
      return stmt;
    },
  };

  return { db, executed };
}

describe("Seat Alerts Registration & Hook Check API", () => {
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

  it("rejects non-POST/OPTIONS methods on /register with 405 Method Not Allowed", async () => {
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

  it("reports honest whatsappSent=false when no WhatsApp credentials are configured locally", async () => {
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
    expect(data.whatsappSent).toBe(false);
    expect(data.deliveryError).toContain("missing");
    expect(data.message).toBe(
      "Number saved for seat alerts, but WhatsApp confirmation could not be delivered right now"
    );
    expect(fetchSpy).not.toHaveBeenCalled();

    const stored = getSeatAlertsMemorySubscribersForTest().get("+8801635281552");
    expect(stored).toBeDefined();
    expect(stored?.full_name).toBe("Ali");
    expect(stored?.email).toBe("tst@alii.uk");
    expect(stored?.is_active).toBe(true);
  });

  it("sends Meta Cloud API Template Message using 8801XXXXXXXXX digits, falls back cleanly, and returns whatsappSent=true + wamid", async () => {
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
    expect(data.whatsappSent).toBe(true);
    expect(data.deliveryProvider).toBe("meta");
    expect(data.wamid).toBe("wamid.test123");
    expect(data.message).toBe("Alerts activated! A confirmation has been sent to your WhatsApp.");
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

  it("falls back to 24h session text if hello_world fails with #131058 on LIVE phone and succeeds", async () => {
    const { db, executed } = createRecordingMockDb();
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            error: {
              message: "(#131058) Hello World templates can only be sent from the Public Test Numbers",
              code: 131058,
            },
          }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        )
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ messages: [{ id: "wamid.sessiontext1" }] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      );

    const req = new Request("https://it.alii.uk/api/seat-alerts/register", {
      method: "POST",
      headers: { "Content-Type": "application/json", "cf-connecting-ip": "198.51.100.12" },
      body: JSON.stringify({ name: "Ali", phone: "01567986095", email: "tst@alii.uk" }),
    });

    const res = await handleSeatAlertsApiRequest(req, {
      DB: db,
      WHATSAPP_TOKEN: "mock-token",
      PHONE_NUMBER_ID: "1529512376903567",
    });

    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.whatsappSent).toBe(true);
    expect(data.deliveryProvider).toBe("meta");
    expect(data.wamid).toBe("wamid.sessiontext1");
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    const textPayload = JSON.parse(String(fetchSpy.mock.calls[1]?.[1]?.body));
    expect(textPayload.type).toBe("text");
    expect(textPayload.to).toBe("8801567986095");
    expect(executed.find((e) => e.args.includes("wamid.sessiontext1"))).toBeDefined();
  });

  it("returns whatsappSent=false with concise deliveryError and logs D1 error row when Meta returns 131047", async () => {
    const { db, executed } = createRecordingMockDb();
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          error: {
            message: "Re-engagement message (#131047)",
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
    expect(data.whatsappSent).toBe(false);
    expect(data.deliveryError).toContain("131047");
    expect(data.message).toBe(
      "Number saved for seat alerts, but WhatsApp confirmation could not be delivered right now"
    );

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

  it("syncs subscriber with tag 'cents-seat-alert' to wp.alii.uk and delivers fallback via /api/v1/messages", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ data: { id: "contact-123" } }), {
          status: 201,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: "(#131058) Hello World only test numbers" }), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ data: { whatsapp_message_id: "wamid.wacrm99" } }), {
          status: 201,
          headers: { "Content-Type": "application/json" },
        })
      );

    const req = new Request("https://it.alii.uk/api/seat-alerts/register", {
      method: "POST",
      headers: { "Content-Type": "application/json", "cf-connecting-ip": "198.51.100.3" },
      body: JSON.stringify({ name: "Ali", phone: "01567986095", email: "tst@alii.uk" }),
    });

    const res = await handleSeatAlertsApiRequest(req, {
      WACRM_API_URL: "https://wp.alii.uk",
      WACRM_API_KEY: "wacrm_live_testkey",
    });

    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.ok).toBe(true);
    expect(data.crm_synced).toBe(true);
    expect(data.whatsappSent).toBe(true);
    expect(data.deliveryProvider).toBe("wacrm");
    expect(data.wamid).toBe("wamid.wacrm99");
    expect(fetchSpy).toHaveBeenCalledTimes(3);
    expect(fetchSpy.mock.calls[0]?.[0]).toBe("https://wp.alii.uk/api/v1/contacts");
    const contactPayload = JSON.parse(String(fetchSpy.mock.calls[0]?.[1]?.body));
    expect(contactPayload.tags).toEqual(["cents-seat-alert"]);
    const msgPayload = JSON.parse(String(fetchSpy.mock.calls[1]?.[1]?.body));
    expect(msgPayload.template.name).toBe("hello_world");
    expect(msgPayload.template.language).toBe("en_US");
    const textPayload = JSON.parse(String(fetchSpy.mock.calls[2]?.[1]?.body));
    expect(textPayload.type).toBe("text");
    expect(textPayload.to).toBe("+8801567986095");
  });

  it("handles GET /api/seat-alerts/hook-check read-only without sending any WhatsApp messages", async () => {
    const { db } = createRecordingMockDb({
      recentMessages: [
        {
          phone: "8801567986095",
          sender: "ai",
          msg_type: "text",
          wa_message_id: "wamid.recent1",
          body: "[Template: hello_world] delivered",
          timestamp: 1795792500000,
        },
      ],
    });

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            verified_name: "Euro-Bangla Students Helpline",
            display_phone_number: "+880 1410-005623",
            account_mode: "LIVE",
            status: "CONNECTED",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            data: [{ name: "hello_world", language: "en_US", status: "APPROVED", category: "UTILITY" }],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ data: { account: { id: "acc-1", name: "Ali" } } }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      );

    const req = new Request("https://it.alii.uk/api/seat-alerts/hook-check", { method: "GET" });
    const res = await handleSeatAlertsApiRequest(req, {
      DB: db,
      PHONE_NUMBER_ID: "1529512376903567",
      WABA_ID: "1197015016338776",
      WHATSAPP_TOKEN: "mock-token",
      WACRM_API_URL: "https://wp.alii.uk",
      WACRM_API_KEY: "wacrm_live_testkey",
    });

    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.metaConnected).toBe(true);
    expect(data.wacrmHookConnected).toBe(true);
    expect(data.meta.approvedTemplates).toHaveLength(1);
    expect(data.recentDeliveryLogs).toHaveLength(1);
    expect(fetchSpy).toHaveBeenCalledTimes(3);
    expect(fetchSpy.mock.calls.every((c) => !c[1]?.method || c[1]?.method === "GET")).toBe(true);
  });

  it("uses Cloudflare Service Binding env.WACRM when available on GET /api/seat-alerts/hook-check", async () => {
    const wacrmBindingFetch = vi.fn(async () =>
      new Response(JSON.stringify({ data: { account: { id: "acc-sb", name: "Ali" } } }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ display_phone_number: "+880 1410-005623", account_mode: "LIVE" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ data: [{ name: "hello_world", language: "en_US", status: "APPROVED", category: "UTILITY" }] }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      );

    const req = new Request("https://it.alii.uk/api/seat-alerts/hook-check", { method: "GET" });
    const res = await handleSeatAlertsApiRequest(req, {
      WACRM: { fetch: wacrmBindingFetch },
      PHONE_NUMBER_ID: "1529512376903567",
      WABA_ID: "1197015016338776",
      WHATSAPP_TOKEN: "mock-token",
      WACRM_API_URL: "https://wp.alii.uk",
      WACRM_API_KEY: "wacrm_live_testkey",
    });

    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.wacrmHookConnected).toBe(true);
    expect(wacrmBindingFetch).toHaveBeenCalledTimes(1);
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

  it("enforces per-subscriber notified_sessions idempotency and sends eurobangla_followup with body parameter", async () => {
    const sampleCisiaHtml = `
      <table id="calendario">
        <tr><th>MODALITA</th><th>UNIVERSITA</th><th>REGIONE</th><th>CITTA</th><th>FINE</th><th>POSTI</th><th>STATO</th><th>DATA</th></tr>
        <tr><td>CENT@CASA</td><td>Sapienza University of Rome</td><td>Lazio</td><td>Roma</td><td>10/12/2026</td><td>15</td><td>POSTI DISPONIBILI</td><td>17/12/2026</td></tr>
      </table>
    `;
    const sessionId = parseCisiaAtHomeSessions(sampleCisiaHtml)[0]!.id;
    const { db, executed } = createRecordingMockDb({
      cachedSessions: [{ id: sessionId, status: "available" }],
      subscribers: [
        {
          phone: "+8801635281552",
          full_name: "Already Notified",
          email: null,
          notified_sessions: JSON.stringify([sessionId]),
          preferred_lang: "bn",
        },
        {
          phone: "+8801711000099",
          full_name: "New Subscriber",
          email: null,
          notified_sessions: "[]",
          preferred_lang: "bn",
        },
      ],
    });

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(sampleCisiaHtml, { status: 200 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            data: [
              { name: "hello_world", language: "en_US", status: "APPROVED", category: "UTILITY" },
              { name: "eurobangla_followup", language: "en", status: "APPROVED", category: "UTILITY" },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ messages: [{ id: "wamid.followup1" }] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      );

    const summary = await syncCisiaSeatsAndNotify({
      DB: db,
      WHATSAPP_TOKEN: "mock-token",
      PHONE_NUMBER_ID: "1529512376903567",
      WABA_ID: "1197015016338776",
    });

    expect(summary.ok).toBe(true);
    expect(summary.subscribersAlerted).toBe(1);
    expect(fetchSpy).toHaveBeenCalledTimes(3);
    const metaPayload = JSON.parse(String(fetchSpy.mock.calls[2]?.[1]?.body));
    expect(metaPayload.to).toBe("8801711000099");
    expect(metaPayload.template.name).toBe("eurobangla_followup");
    expect(metaPayload.template.language.code).toBe("en");
    expect(metaPayload.template.components[0].parameters[0].text).toContain("Sapienza University of Rome");

    const updated = executed.find(
      (e) => e.sql.includes("UPDATE seat_alert_subscribers SET notified_sessions") && e.args.includes("+8801711000099")
    );
    expect(updated).toBeDefined();
    expect(String(updated?.args[0])).toContain(sessionId);
  });

  it("resets closed session IDs in notified_sessions so reopening re-alerts subscribers", async () => {
    const soldOutHtml = `
      <table id="calendario">
        <tr><th>MODALITA</th><th>UNIVERSITA</th><th>REGIONE</th><th>CITTA</th><th>FINE</th><th>POSTI</th><th>STATO</th><th>DATA</th></tr>
        <tr><td>CENT@CASA</td><td>Sapienza University of Rome</td><td>Lazio</td><td>Roma</td><td>10/12/2026</td><td>0</td><td>ESAURITO</td><td>17/12/2026</td></tr>
      </table>
    `;
    const sessionId = parseCisiaAtHomeSessions(soldOutHtml)[0]!.id;
    const { db, executed } = createRecordingMockDb({
      cachedSessions: [{ id: sessionId, status: "available" }],
      subscribers: [
        {
          phone: "+8801635281552",
          full_name: "Ali",
          email: null,
          notified_sessions: JSON.stringify([sessionId]),
        },
      ],
    });

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response(soldOutHtml, { status: 200 }));
    const summary = await syncCisiaSeatsAndNotify({ DB: db });
    expect(summary.ok).toBe(true);
    expect(summary.subscribersAlerted).toBe(0);

    const cleared = executed.find(
      (e) => e.sql.includes("UPDATE seat_alert_subscribers SET notified_sessions") && e.args[0] === "[]"
    );
    expect(cleared).toBeDefined();
  });

  it("requires CRON_SECRET on /api/seat-alerts/cron and clears notified_sessions on unsubscribe", async () => {
    const unauthReq = new Request("https://it.alii.uk/api/seat-alerts/cron", { method: "POST" });
    const unauthRes = await handleSeatAlertsApiRequest(unauthReq, { CRON_SECRET: "secret-123" });
    expect(unauthRes.status).toBe(401);

    const { db, executed } = createRecordingMockDb();
    const unsubReq = new Request("https://it.alii.uk/api/seat-alerts/register", {
      method: "POST",
      headers: { "Content-Type": "application/json", "cf-connecting-ip": "198.51.100.44" },
      body: JSON.stringify({ phone: "01567986095", action: "unsubscribe" }),
    });
    const unsubRes = await handleSeatAlertsApiRequest(unsubReq, { DB: db });
    expect(unsubRes.status).toBe(200);
    const unsubSql = executed.find((e) => e.sql.includes("SET active = 0, notified_sessions = '[]'"));
    expect(unsubSql).toBeDefined();
  });

  it("dispatches immediate open-seat alert on subscribe when @CASA seats are open in cache", async () => {
    const { db, executed } = createRecordingMockDb({
      cachedSessions: [
        {
          id: "sapienza-university-of-rome|17/12/2026",
          status: "available",
          university: "Sapienza University of Rome",
          test_date: "17/12/2026",
          seats: 9,
        },
      ],
    });

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ messages: [{ id: "wamid.confirm1" }] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ messages: [{ id: "wamid.imm1" }] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      );

    const req = new Request("https://it.alii.uk/api/seat-alerts/register", {
      method: "POST",
      headers: { "Content-Type": "application/json", "cf-connecting-ip": "198.51.100.55" },
      body: JSON.stringify({ name: "Ali", phone: "01567986095" }),
    });

    const res = await handleSeatAlertsApiRequest(req, {
      DB: db,
      WHATSAPP_TOKEN: "mock-token",
      PHONE_NUMBER_ID: "1529512376903567",
    });

    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.whatsappSent).toBe(true);
    expect(data.immediateSeatAlertSent).toBe(true);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    const updated = executed.find(
      (e) => e.sql.includes("UPDATE seat_alert_subscribers SET notified_sessions")
    );
    expect(updated).toBeDefined();
  });

  it("filters out past-date D1 cache rows (< today Asia/Dhaka) in hook-check", async () => {
    const { db } = createRecordingMockDb({
      cachedSessions: [
        {
          id: "past-session-1",
          status: "available",
          university: "Past University",
          test_date: "26/11/2026",
          seats: 5,
          last_seen: Date.now() - 2 * 60 * 1000,
        },
        {
          id: "future-session-1",
          status: "full",
          university: "Sapienza University of Rome",
          test_date: "17/12/2027",
          seats: 0,
          last_seen: Date.now() - 2 * 60 * 1000,
        },
      ],
    });

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ display_phone_number: "+880 1410-005623", account_mode: "LIVE" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ data: [{ name: "eurobangla_followup", language: "en", status: "APPROVED", category: "UTILITY" }] }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ data: { account: { id: "acc-1" } } }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      );

    const req = new Request("https://it.alii.uk/api/seat-alerts/hook-check", { method: "GET" });
    const res = await handleSeatAlertsApiRequest(req, {
      DB: db,
      PHONE_NUMBER_ID: "1529512376903567",
      WABA_ID: "1197015016338776",
      WHATSAPP_TOKEN: "mock-token",
      WACRM_API_URL: "https://wp.alii.uk",
      WACRM_API_KEY: "wacrm_live_testkey",
    });

    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.cents.openCount).toBe(0);
    expect(data.cents.totalSessions).toBe(1);
    expect(data.cents.openSessions).toEqual([]);
    expect(data.cents.source).toBe("d1-cache");
    expect(fetchSpy).toHaveBeenCalledTimes(3);
  });

  it("refreshes stale D1 cache (> 15 minutes) automatically on hook-check even when ?live=1 is omitted", async () => {
    const staleTimestamp = Date.now() - 20 * 60 * 1000;
    const { db } = createRecordingMockDb({
      cachedSessions: [
        {
          id: "stale-past-1",
          status: "available",
          university: "Old Cached Uni",
          test_date: "26/11/2026",
          seats: 4,
          last_seen: staleTimestamp,
        },
      ],
    });

    const freshCisiaHtml = `
      <table id="calendario">
        <tr><th>MODALITA</th><th>UNIVERSITA</th><th>REGIONE</th><th>CITTA</th><th>FINE</th><th>POSTI</th><th>STATO</th><th>DATA</th></tr>
        <tr><td>CENT@CASA</td><td>Sapienza University of Rome</td><td>Lazio</td><td>Roma</td><td>10/12/2027</td><td>0</td><td>ESAURITO</td><td>17/12/2027</td></tr>
      </table>
    `;

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ display_phone_number: "+880 1410-005623", account_mode: "LIVE" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ data: [{ name: "eurobangla_followup", language: "en", status: "APPROVED", category: "UTILITY" }] }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ data: { account: { id: "acc-1" } } }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(new Response(freshCisiaHtml, { status: 200 }));

    const req = new Request("https://it.alii.uk/api/seat-alerts/hook-check", { method: "GET" });
    const res = await handleSeatAlertsApiRequest(req, {
      DB: db,
      PHONE_NUMBER_ID: "1529512376903567",
      WABA_ID: "1197015016338776",
      WHATSAPP_TOKEN: "mock-token",
      WACRM_API_URL: "https://wp.alii.uk",
      WACRM_API_KEY: "wacrm_live_testkey",
    });

    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.cents.source).toBe("cisia-live");
    expect(data.cents.openCount).toBe(0);
    expect(data.cents.totalSessions).toBe(1);
    expect(data.cents.lastChecked).toBeTruthy();
    expect(fetchSpy).toHaveBeenCalledTimes(4);
  });
});
