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

  it("allows student to self-update allowed fields while locking financials against tampering", async () => {
    const studentToken = await signSessionToken({
      id: "EB-2026-001",
      email: "tanvir.student@eurobangla.com",
      name: "Tanvir Ahmed",
      role: "student",
      exp: Math.floor(Date.now() / 1000) + 3600,
    });

    const updateReq = new Request("https://it.alii.uk/api/portal/student/update", {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: `eb_portal_session=${studentToken}` },
      body: JSON.stringify({
        phone: "+8801799999999",
        visaChecklist: {
          cimeaDov: true,
          universitaly: true,
          bankSolvency: false,
          vfsAppointment: false,
          dsuScholarship: false,
          notes: "Waiting for VFS slot",
        },
        financials: {
          totalServiceFee: 10,
          totalPaid: 999999,
          totalDue: 0,
          currentDue: 0,
          paymentHistory: [
            {
              id: "pay-tampered",
              amount: 50000,
              date: "24 Nov 2026",
              method: "bKash",
              reference: "TRX123",
              status: "Verified",
            },
          ],
        },
      }),
    });

    const res = await handlePortalApiRequest(updateReq, {}, {});
    expect(res.status).toBe(200);
    const data = await res.json() as any;
    expect(data.ok).toBe(true);
    expect(data.student.phone).toBe("+8801799999999");
    expect(data.student.visaChecklist.cimeaDov).toBe(true);
    // Financial totals must NOT have been overwritten by student's input
    expect(data.student.financials.totalServiceFee).not.toBe(10);
    // Newly submitted payment receipt must be forced to 'Pending Verification'
    const newPayment = data.student.financials.paymentHistory.find((p: any) => p.id === "pay-tampered");
    expect(newPayment).toBeDefined();
    expect(newPayment.status).toBe("Pending Verification");
  });

  it("handles student password change with validation and syncs to student record", async () => {
    const studentToken = await signSessionToken({
      id: "EB-2026-001",
      email: "tanvir.student@eurobangla.com",
      name: "Tanvir Ahmed",
      role: "student",
      exp: Math.floor(Date.now() / 1000) + 3600,
    });

    // 1. Rejects wrong current password
    const wrongReq = new Request("https://it.alii.uk/api/portal/student/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: `eb_portal_session=${studentToken}` },
      body: JSON.stringify({
        currentPassword: "WrongPassword123!",
        newPassword: "BrandNewPass2026!",
        confirmPassword: "BrandNewPass2026!",
      }),
    });
    const wrongRes = await handlePortalApiRequest(wrongReq, {}, {});
    expect(wrongRes.status).toBe(400);

    // 2. Rejects password < 8 characters
    const shortReq = new Request("https://it.alii.uk/api/portal/student/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: `eb_portal_session=${studentToken}` },
      body: JSON.stringify({
        currentPassword: "Student@2026",
        newPassword: "short",
        confirmPassword: "short",
      }),
    });
    const shortRes = await handlePortalApiRequest(shortReq, {}, {});
    expect(shortRes.status).toBe(400);

    // 3. Succeeds with valid current password and matching new password
    const validReq = new Request("https://it.alii.uk/api/portal/student/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: `eb_portal_session=${studentToken}` },
      body: JSON.stringify({
        currentPassword: "Student@2026",
        newPassword: "NewSecurePassword2026!",
        confirmPassword: "NewSecurePassword2026!",
      }),
    });
    const validRes = await handlePortalApiRequest(validReq, {}, {});
    expect(validRes.status).toBe(200);
    const validData = await validRes.json() as any;
    expect(validData.ok).toBe(true);

    // 4. Verify login with new password succeeds
    const loginReq = new Request("https://it.alii.uk/api/portal/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: "EB-2026-001", password: "NewSecurePassword2026!" }),
    });
    const loginRes = await handlePortalApiRequest(loginReq, {}, {});
    expect(loginRes.status).toBe(200);
    const loginData = await loginRes.json() as any;
    expect(loginData.ok).toBe(true);
  });

  it("reads public CMS config and enforces admin-only updates to D1/memory", async () => {
    // 1. Public GET /api/cms/config returns defaults
    const pubRes = await handlePortalApiRequest(new Request("https://it.alii.uk/api/cms/config"), {}, {});
    expect(pubRes.status).toBe(200);
    const pubData = await pubRes.json() as any;
    expect(pubData.ok).toBe(true);
    expect(pubData.config.branding.eurToBdtRate).toBe(135);

    // 2. Unauthenticated PUT /api/portal/admin/cms is rejected (403)
    const unauthPut = new Request("https://it.alii.uk/api/portal/admin/cms", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pubData.config),
    });
    expect((await handlePortalApiRequest(unauthPut, {}, {})).status).toBe(403);

    // 3. Student session PUT /api/portal/admin/cms is rejected (403)
    const studentToken = await signSessionToken({
      id: "EB-2026-001",
      email: "student@example.com",
      name: "Student",
      role: "student",
      exp: Math.floor(Date.now() / 1000) + 3600,
    });
    const studentPut = new Request("https://it.alii.uk/api/portal/admin/cms", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Cookie: `eb_portal_session=${studentToken}`,
      },
      body: JSON.stringify(pubData.config),
    });
    expect((await handlePortalApiRequest(studentPut, {}, {})).status).toBe(403);

    // 4. Admin login + PUT /api/portal/admin/cms updates config persistently
    const adminLoginRes = await handlePortalApiRequest(
      new Request("https://it.alii.uk/api/portal/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: "admin@eurobangla.com", password: "Admin@EuroBangla2026" }),
      }),
      {},
      {}
    );
    const adminCookie = (adminLoginRes.headers.get("Set-Cookie") || "").split(";")[0] ?? "";

    const updatedPayload = {
      ...pubData.config,
      branding: {
        ...pubData.config.branding,
        eurToBdtRate: 142,
      },
      customDeadlines: [
        {
          id: "cms-dl-test-1",
          university: "Sapienza University of Rome",
          programme: "MSc Artificial Intelligence",
          degreeLevel: "Master",
          intake: "A.Y. 2026/27",
          deadlineDate: "2026-04-30",
          applicationFee: "€30",
          region: "Lazio",
          status: "Open",
          featured: true,
          notes: "CMS test call",
        },
      ],
    };

    const adminPutRes = await handlePortalApiRequest(
      new Request("https://it.alii.uk/api/portal/admin/cms", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Cookie: adminCookie,
        },
        body: JSON.stringify(updatedPayload),
      }),
      {},
      {}
    );
    expect(adminPutRes.status).toBe(200);
    const adminPutData = await adminPutRes.json() as any;
    expect(adminPutData.ok).toBe(true);
    expect(adminPutData.config.branding.eurToBdtRate).toBe(142);

    const verifyPubRes = await handlePortalApiRequest(new Request("https://it.alii.uk/api/cms/config"), {}, {});
    const verifyPubData = await verifyPubRes.json() as any;
    expect(verifyPubData.config.branding.eurToBdtRate).toBe(142);
    expect(verifyPubData.config.customDeadlines).toHaveLength(1);
    expect(verifyPubData.config.customDeadlines[0].university).toBe("Sapienza University of Rome");
  });

  it("manages co-admin staff CRUD, enforces self/last-admin delete guards, and authenticates new counselor", async () => {
    const adminLoginRes = await handlePortalApiRequest(
      new Request("https://it.alii.uk/api/portal/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: "admin@eurobangla.com", password: "Admin@EuroBangla2026" }),
      }),
      {},
      {}
    );
    const adminCookie = (adminLoginRes.headers.get("Set-Cookie") || "").split(";")[0] ?? "";

    // 1. List existing staff
    const listRes = await handlePortalApiRequest(
      new Request("https://it.alii.uk/api/portal/admin/staff", {
        headers: { Cookie: adminCookie },
      }),
      {},
      {}
    );
    expect(listRes.status).toBe(200);
    const listData = await listRes.json() as any;
    expect(listData.ok).toBe(true);
    expect(Array.isArray(listData.staff)).toBe(true);
    const superAdmin = listData.staff.find((s: any) => s.email === "admin@eurobangla.com");
    expect(superAdmin).toBeDefined();

    // 2. Self-delete is blocked
    const selfDelRes = await handlePortalApiRequest(
      new Request(`https://it.alii.uk/api/portal/admin/staff/${superAdmin.id}`, {
        method: "DELETE",
        headers: { Cookie: adminCookie },
      }),
      {},
      {}
    );
    expect(selfDelRes.status).toBe(400);

    // 3. Create counselor in staff table
    const createRes = await handlePortalApiRequest(
      new Request("https://it.alii.uk/api/portal/admin/staff", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: adminCookie,
        },
        body: JSON.stringify({
          id: "staff-counselor-test-1",
          name: "Test Counselor",
          email: "counselor.test@eurobangla.com",
          password: "CounselorPass2026!",
          role: "counselor",
          active: true,
        }),
      }),
      {},
      {}
    );
    expect(createRes.status).toBe(201);
    const createData = await createRes.json() as any;
    expect(createData.ok).toBe(true);
    expect(createData.staff.email).toBe("counselor.test@eurobangla.com");

    // 4. Newly created counselor can log in via /api/portal/login
    const counselorLoginRes = await handlePortalApiRequest(
      new Request("https://it.alii.uk/api/portal/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: "counselor.test@eurobangla.com", password: "CounselorPass2026!" }),
      }),
      {},
      {}
    );
    expect(counselorLoginRes.status).toBe(200);
    const counselorLoginData = await counselorLoginRes.json() as any;
    expect(counselorLoginData.ok).toBe(true);
    expect(counselorLoginData.redirectTo).toBe("/admin");

    // 5. Update counselor password & role via PUT
    const updateRes = await handlePortalApiRequest(
      new Request("https://it.alii.uk/api/portal/admin/staff/staff-counselor-test-1", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Cookie: adminCookie,
        },
        body: JSON.stringify({
          name: "Test Counselor Updated",
          role: "verifier",
          password: "UpdatedCounselor2026!",
          active: true,
        }),
      }),
      {},
      {}
    );
    expect(updateRes.status).toBe(200);
    const updateData = await updateRes.json() as any;
    expect(updateData.staff.role).toBe("verifier");

    // Verify new password works
    const reloginRes = await handlePortalApiRequest(
      new Request("https://it.alii.uk/api/portal/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: "counselor.test@eurobangla.com", password: "UpdatedCounselor2026!" }),
      }),
      {},
      {}
    );
    expect(reloginRes.status).toBe(200);

    // 6. Delete non-self secondary counselor succeeds
    const delRes = await handlePortalApiRequest(
      new Request("https://it.alii.uk/api/portal/admin/staff/staff-counselor-test-1", {
        method: "DELETE",
        headers: { Cookie: adminCookie },
      }),
      {},
      {}
    );
    expect(delRes.status).toBe(200);
  });

  it("syncs admin-set student portalPassword to password_hash on create and update", async () => {
    const adminLoginRes = await handlePortalApiRequest(
      new Request("https://it.alii.uk/api/portal/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: "admin@eurobangla.com", password: "Admin@EuroBangla2026" }),
      }),
      {},
      {}
    );
    const adminCookie = (adminLoginRes.headers.get("Set-Cookie") || "").split(";")[0] ?? "";

    // 1. Admin registers new student with portalPassword
    const createStudentRes = await handlePortalApiRequest(
      new Request("https://it.alii.uk/api/portal/admin/students", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: adminCookie,
        },
        body: JSON.stringify({
          id: "EB-SYNC-101",
          fullName: "Sync Test Student",
          email: "sync.test@example.com",
          phone: "+8801700000101",
          portalPassword: "InitialSyncPass2026!",
          totalDue: 35000,
          totalPaid: 10000,
        }),
      }),
      {},
      {}
    );
    expect(createStudentRes.status).toBe(201);
    const createData = await createStudentRes.json() as any;
    expect(createData.ok).toBe(true);

    // Student can log in with InitialSyncPass2026!
    const firstLogin = await handlePortalApiRequest(
      new Request("https://it.alii.uk/api/portal/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: "EB-SYNC-101", password: "InitialSyncPass2026!" }),
      }),
      {},
      {}
    );
    expect(firstLogin.status).toBe(200);

    // 2. Admin updates portalPassword via PUT /api/portal/admin/students/EB-SYNC-101
    const updateStudentRes = await handlePortalApiRequest(
      new Request("https://it.alii.uk/api/portal/admin/students/EB-SYNC-101", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Cookie: adminCookie,
        },
        body: JSON.stringify({
          ...createData.student,
          portalPassword: "RotatedAdminPass2026!",
        }),
      }),
      {},
      {}
    );
    expect(updateStudentRes.status).toBe(200);
    const updateData = await updateStudentRes.json() as any;
    expect(updateData.student.portalPassword).toBe("RotatedAdminPass2026!");
    expect(updateData.student.passwordUpdatedAt).toBeTruthy();

    // Old password fails; new password succeeds
    const oldLogin = await handlePortalApiRequest(
      new Request("https://it.alii.uk/api/portal/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: "EB-SYNC-101", password: "InitialSyncPass2026!" }),
      }),
      {},
      {}
    );
    expect(oldLogin.status).toBe(401);

    const newLogin = await handlePortalApiRequest(
      new Request("https://it.alii.uk/api/portal/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: "EB-SYNC-101", password: "RotatedAdminPass2026!" }),
      }),
      {},
      {}
    );
    expect(newLogin.status).toBe(200);
  });
});
