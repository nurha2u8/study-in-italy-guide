import { describe, it, expect, beforeEach } from "vitest";
import {
  hashPassword,
  verifyPassword,
  signSessionToken,
  verifySessionToken,
  createSessionCookie,
  clearSessionCookie,
  parseSessionCookie,
  handlePortalApiRequest,
} from "./portal-api";

describe("Portal Authentication & Cryptography", () => {
  it("hashes password with salt and verifies successfully", async () => {
    const rawPass = "MySecurePassword2026!";
    const hash = await hashPassword(rawPass);
    expect(hash).toContain(":");
    expect(await verifyPassword(rawPass, hash)).toBe(true);
    expect(await verifyPassword("WrongPassword", hash)).toBe(false);
  });

  it("signs and verifies HMAC session tokens with expiration", async () => {
    const exp = Math.floor(Date.now() / 1000) + 3600;
    const token = await signSessionToken({
      id: "test-user-1",
      email: "test@eurobangla.com",
      name: "Test User",
      role: "admin",
      exp,
    });

    expect(token).toContain(".");
    const verified = await verifySessionToken(token);
    expect(verified).not.toBeNull();
    expect(verified?.id).toBe("test-user-1");
    expect(verified?.role).toBe("admin");

    // Expired token
    const expiredToken = await signSessionToken({
      id: "expired-user",
      email: "expired@eurobangla.com",
      name: "Expired",
      role: "student",
      exp: Math.floor(Date.now() / 1000) - 10,
    });
    expect(await verifySessionToken(expiredToken)).toBeNull();

    // Tampered token
    const tampered = token.slice(0, -4) + "abcd";
    expect(await verifySessionToken(tampered)).toBeNull();
  });

  it("creates, parses and clears session cookies properly", () => {
    const sampleToken = "payload.signature";
    const cookieHeader = createSessionCookie(sampleToken);
    expect(cookieHeader).toContain("eb_portal_session=payload.signature");
    expect(cookieHeader).toContain("HttpOnly");
    expect(cookieHeader).toContain("Secure");
    expect(cookieHeader).toContain("SameSite=Strict");

    const req = new Request("https://it.alii.uk/api/portal/me", {
      headers: { Cookie: `foo=bar; eb_portal_session=${sampleToken}; test=1` },
    });
    expect(parseSessionCookie(req)).toBe(sampleToken);

    const clearHeader = clearSessionCookie();
    expect(clearHeader).toContain("Max-Age=0");
  });
});

describe("Portal API Endpoints (In-Memory Fallback)", () => {
  it("authenticates seeded Super Admin and sets session cookie", async () => {
    const loginReq = new Request("https://it.alii.uk/api/portal/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: "admin@eurobangla.com", password: "Admin@EuroBangla2026" }),
    });

    const res = await handlePortalApiRequest(loginReq, {}, {});
    expect(res.status).toBe(200);
    const data = await res.json() as any;
    expect(data.ok).toBe(true);
    expect(data.redirectTo).toBe("/admin");

    const setCookie = res.headers.get("Set-Cookie");
    expect(setCookie).toContain("eb_portal_session=");
  });

  it("authenticates seeded Student and redirects to /student", async () => {
    const loginReq = new Request("https://it.alii.uk/api/portal/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: "EB-2026-001", password: "Student@2026" }),
    });

    const res = await handlePortalApiRequest(loginReq, {}, {});
    expect(res.status).toBe(200);
    const data = await res.json() as any;
    expect(data.ok).toBe(true);
    expect(data.role).toBe("student");
    expect(data.redirectTo).toBe("/student");
  });

  it("rejects invalid login credentials with 401", async () => {
    const badLoginReq = new Request("https://it.alii.uk/api/portal/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: "admin@eurobangla.com", password: "WrongPassword" }),
    });

    const res = await handlePortalApiRequest(badLoginReq, {}, {});
    expect(res.status).toBe(401);
    const data = await res.json() as any;
    expect(data.ok).toBe(false);
  });

  it("enforces brute-force rate limit (429) after multiple failed attempts", async () => {
    const ip = "192.168.10.55";
    for (let i = 0; i < 5; i++) {
      await handlePortalApiRequest(
        new Request("https://it.alii.uk/api/portal/login", {
          method: "POST",
          headers: { "Content-Type": "application/json", "CF-Connecting-IP": ip },
          body: JSON.stringify({ identifier: "admin@eurobangla.com", password: "BadPassword" }),
        }),
        {},
        {}
      );
    }

    const lockedReq = new Request("https://it.alii.uk/api/portal/login", {
      method: "POST",
      headers: { "Content-Type": "application/json", "CF-Connecting-IP": ip },
      body: JSON.stringify({ identifier: "admin@eurobangla.com", password: "Admin@EuroBangla2026" }),
    });

    const res = await handlePortalApiRequest(lockedReq, {}, {});
    expect(res.status).toBe(429);
    const data = await res.json() as any;
    expect(data.ok).toBe(false);
    expect(data.error).toContain("Too many failed attempts");
  });

  it("retrieves current user via /api/portal/me when valid session cookie provided", async () => {
    const token = await signSessionToken({
      id: "staff-super-admin-1",
      email: "admin@eurobangla.com",
      name: "Euro-Bangla Super Admin",
      role: "admin",
      exp: Math.floor(Date.now() / 1000) + 3600,
    });

    const req = new Request("https://it.alii.uk/api/portal/me", {
      headers: { Cookie: `eb_portal_session=${token}` },
    });

    const res = await handlePortalApiRequest(req, {}, {});
    expect(res.status).toBe(200);
    const data = await res.json() as any;
    expect(data.ok).toBe(true);
    expect(data.user.email).toBe("admin@eurobangla.com");
  });

  it("rejects /api/portal/me with 401 when no session cookie is provided", async () => {
    const req = new Request("https://it.alii.uk/api/portal/me");
    const res = await handlePortalApiRequest(req, {}, {});
    expect(res.status).toBe(401);
  });

  it("allows staff to list, create, update, and delete students", async () => {
    const adminToken = await signSessionToken({
      id: "staff-super-admin-1",
      email: "admin@eurobangla.com",
      name: "Euro-Bangla Super Admin",
      role: "admin",
      exp: Math.floor(Date.now() / 1000) + 3600,
    });

    // 1. Create student
    const createReq = new Request("https://it.alii.uk/api/portal/admin/students", {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: `eb_portal_session=${adminToken}` },
      body: JSON.stringify({
        id: "EB-TEST-999",
        name: "Test Candidate",
        email: "test.candidate@eurobangla.com",
        phone: "+8801999999999",
        degreeLevel: "Master",
      }),
    });
    const createRes = await handlePortalApiRequest(createReq, {}, {});
    expect(createRes.status).toBe(201);

    // 2. List students
    const listReq = new Request("https://it.alii.uk/api/portal/admin/students", {
      headers: { Cookie: `eb_portal_session=${adminToken}` },
    });
    const listRes = await handlePortalApiRequest(listReq, {}, {});
    expect(listRes.status).toBe(200);
    const listData = await listRes.json() as any;
    expect(listData.students.some((s: any) => s.id === "EB-TEST-999")).toBe(true);

    // 3. Update student
    const updateReq = new Request("https://it.alii.uk/api/portal/admin/students/EB-TEST-999", {
      method: "PUT",
      headers: { "Content-Type": "application/json", Cookie: `eb_portal_session=${adminToken}` },
      body: JSON.stringify({
        name: "Test Candidate Updated",
        degreeLevel: "Bachelor",
      }),
    });
    const updateRes = await handlePortalApiRequest(updateReq, {}, {});
    expect(updateRes.status).toBe(200);

    // 4. Delete student
    const deleteReq = new Request("https://it.alii.uk/api/portal/admin/students/EB-TEST-999", {
      method: "DELETE",
      headers: { Cookie: `eb_portal_session=${adminToken}` },
    });
    const deleteRes = await handlePortalApiRequest(deleteReq, {}, {});
    expect(deleteRes.status).toBe(200);
  });
});
