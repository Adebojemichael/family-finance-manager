import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app.js";

describe("Household Membership RBAC", () => {
  it("blocks non-members with 403, blocks MEMBER invites with 403, and allows ADMIN invites", async () => {
    const suffix = Date.now();

    // 1. Register three isolated test accounts: admin, familyMember, and outsider
    const adminRes = await request(app)
      .post("/api/auth/register")
      .send({
        full_name: "Admin User",
        email: `admin-${suffix}@example.com`,
        password: "password123",
      });
    const adminToken = adminRes.body.token;

    const memberRes = await request(app)
      .post("/api/auth/register")
      .send({
        full_name: "Member User",
        email: `member-${suffix}@example.com`,
        password: "password123",
      });
    const memberToken = memberRes.body.token;
    const memberEmail = `member-${suffix}@example.com`;

    const outsiderRes = await request(app)
      .post("/api/auth/register")
      .send({
        full_name: "Outsider User",
        email: `outsider-${suffix}@example.com`,
        password: "password123",
      });
    const outsiderToken = outsiderRes.body.token;
    const outsiderEmail = `outsider-${suffix}@example.com`;

    // 2. Admin creates a household
    const householdRes = await request(app)
      .post("/api/households")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "RBAC Test Family", currency_code: "NGN" });

    expect(householdRes.status).toBe(201);
    const householdId = householdRes.body.data.id;

    // 3. Outsider cannot list members (403)
    const outsiderList = await request(app)
      .get(`/api/households/${householdId}/members`)
      .set("Authorization", `Bearer ${outsiderToken}`);
    expect(outsiderList.status).toBe(403);

    // 4. Outsider cannot add members (403)
    const outsiderAdd = await request(app)
      .post(`/api/households/${householdId}/members`)
      .set("Authorization", `Bearer ${outsiderToken}`)
      .send({ email: memberEmail, role: "MEMBER" });
    expect(outsiderAdd.status).toBe(403);

    // 5. Nonexistent household ID returns 403 (prevents ID enumeration)
    const ghostHousehold = await request(app)
      .get("/api/households/999999/members")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(ghostHousehold.status).toBe(403);

    // 6. Admin invites familyMember as MEMBER (201)
    const adminInvite = await request(app)
      .post(`/api/households/${householdId}/members`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ email: memberEmail, role: "MEMBER" });
    expect(adminInvite.status).toBe(201);
    expect(adminInvite.body.data.role).toBe("MEMBER");

    // 7. MEMBER can now view the member list (200)
    const memberList = await request(app)
      .get(`/api/households/${householdId}/members`)
      .set("Authorization", `Bearer ${memberToken}`);
    expect(memberList.status).toBe(200);
    expect(memberList.body.count).toBe(2);

    // 8. MEMBER cannot invite someone else (403)
    const memberInviteAttempt = await request(app)
      .post(`/api/households/${householdId}/members`)
      .set("Authorization", `Bearer ${memberToken}`)
      .send({ email: outsiderEmail, role: "MEMBER" });
    expect(memberInviteAttempt.status).toBe(403);
  });
});