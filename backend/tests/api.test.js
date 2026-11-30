// Import Vitest testing utilities (including beforeAll for setup and afterAll for cleanup)
import { describe, it, expect, beforeAll, afterAll } from "vitest";
// Import Supertest to send simulated HTTP requests directly to our Express app
import request from "supertest";

// Import the configured Express app (no need to start server.js on port 3000)
import app from "../src/app.js";
// Import the PostgreSQL pool for test cleanup and graceful shutdown
import pool from "../src/config/db.js";

// Shared variables for primary test user, secondary non-member user, and created ledger resources
let authToken;
let testUserId;
let otherAuthToken;
let otherUserId;
let testHouseholdId;
let expenseCategoryId;

// Unique emails using a timestamp so repeated test runs never hit a 409 duplicate error
const timestamp = Date.now();
const testEmail = `vitest_${timestamp}@example.com`;
const otherEmail = `vitest_other_${timestamp}@example.com`;
const testPassword = "testPassword123";

// Runs ONCE before any test executes: registers two temporary users and captures their JWTs
beforeAll(async () => {
  const primaryRes = await request(app).post("/api/auth/register").send({
    full_name: "Vitest Runner",
    email: testEmail,
    password: testPassword,
  });

  expect(primaryRes.status).toBe(201);
  authToken = primaryRes.body.token;
  testUserId = primaryRes.body.data.id;

  // Second user is NOT added to testHouseholdId so we can verify 403 Forbidden authorization
  const otherRes = await request(app).post("/api/auth/register").send({
    full_name: "Outside User",
    email: otherEmail,
    password: testPassword,
  });

  expect(otherRes.status).toBe(201);
  otherAuthToken = otherRes.body.token;
  otherUserId = otherRes.body.data.id;
});

// Runs ONCE after all tests finish: deletes temporary rows in strict foreign-key order
afterAll(async () => {
  if (testHouseholdId) {
    // 1. Delete memberships first (household_memberships does not have ON DELETE CASCADE)
    await pool.query(
      "DELETE FROM household_memberships WHERE household_id = $1",
      [testHouseholdId]
    );
    // 2. Delete the household (cascades automatically to its categories and transactions)
    await pool.query("DELETE FROM households WHERE id = $1", [testHouseholdId]);
  }

  // 3. Now that no memberships or transactions reference them, delete both temporary users
  if (testUserId) {
    await pool.query("DELETE FROM users WHERE id = $1", [testUserId]);
  }
  if (otherUserId) {
    await pool.query("DELETE FROM users WHERE id = $1", [otherUserId]);
  }

  // Close the pool so Node exits cleanly
  await pool.end();
});

describe("Core API Foundation", () => {
  it("GET /api/health returns 200 and confirms database connection", async () => {
    const res = await request(app).get("/api/health");

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.database).toBe("connected");
    expect(res.body.dbTime).toBeDefined();
  });

  it("GET /api/does-not-exist returns 404 JSON from notFoundHandler", async () => {
    const res = await request(app).get("/api/does-not-exist");

    expect(res.status).toBe(404);
    expect(res.body.status).toBe("error");
  });
});

describe("Authentication Endpoints", () => {
  it("POST /api/auth/login returns 200 and a JWT for valid credentials", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: testEmail,
      password: testPassword,
    });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.token).toBeDefined();
    expect(res.body.data).not.toHaveProperty("password_hash");
  });

  it("POST /api/auth/login returns 401 for an incorrect password", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: testEmail,
      password: "wrongPassword999",
    });

    expect(res.status).toBe(401);
    expect(res.body.status).toBe("error");
  });

  it("GET /api/auth/me rejects requests without a token with 401", async () => {
    const res = await request(app).get("/api/auth/me");

    expect(res.status).toBe(401);
    expect(res.body.status).toBe("error");
  });

  it("GET /api/auth/me returns 200 and the user profile with a valid Bearer token", async () => {
    const res = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.data.email).toBe(testEmail);
    expect(res.body.data).not.toHaveProperty("password_hash");
  });
});

describe("Protected Users Endpoints", () => {
  it("GET /api/users blocks unauthenticated requests with 401", async () => {
    const res = await request(app).get("/api/users");

    expect(res.status).toBe(401);
  });

  it("GET /api/users returns 200 with a valid token and never exposes password_hash", async () => {
    const res = await request(app)
      .get("/api/users")
      .set("Authorization", `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(Array.isArray(res.body.data)).toBe(true);

    if (res.body.data.length > 0) {
      expect(res.body.data[0]).not.toHaveProperty("password_hash");
    }
  });

  it("POST /api/users rejects invalid input with 400 and Zod errors", async () => {
    const res = await request(app)
      .post("/api/users")
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        full_name: "A",
        email: "not-an-email",
        password: "123",
      });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Validation failed");
    expect(Array.isArray(res.body.errors)).toBe(true);
    expect(res.body.errors.length).toBe(3);
  });
});

describe("Protected Households & Memberships Endpoints", () => {
  it("GET /api/households blocks unauthenticated requests with 401", async () => {
    const res = await request(app).get("/api/households");

    expect(res.status).toBe(401);
  });

  it("GET /api/households returns 200 with a valid token", async () => {
    const res = await request(app)
      .get("/api/households")
      .set("Authorization", `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it("GET /api/households/abc/members rejects non-numeric householdId with 400", async () => {
    const res = await request(app)
      .get("/api/households/abc/members")
      .set("Authorization", `Bearer ${authToken}`);

    expect(res.status).toBe(400);
    expect(res.body.status).toBe("error");
  });
});

describe("Phase 3: Financial Ledger (Categories, Transactions & Summary)", () => {
  it("POST /api/households creates a household and auto-adds the creator as ADMIN", async () => {
    const createRes = await request(app)
      .post("/api/households")
      .set("Authorization", `Bearer ${authToken}`)
      .send({ name: "Vitest Family Ledger" });

    expect(createRes.status).toBe(201);
    expect(createRes.body.data.currency_code).toBe("NGN");
    testHouseholdId = createRes.body.data.id;

    // Confirm the transaction automatically added the creator as ADMIN and approver
    const membersRes = await request(app)
      .get(`/api/households/${testHouseholdId}/members`)
      .set("Authorization", `Bearer ${authToken}`);

    expect(membersRes.status).toBe(200);
    expect(membersRes.body.count).toBe(1);
    expect(membersRes.body.data[0].role).toBe("ADMIN");
    expect(membersRes.body.data[0].is_approver).toBe(true);
  });

  it("Blocks non-members from accessing another household's ledger with 403 Forbidden", async () => {
    const res = await request(app)
      .get(`/api/households/${testHouseholdId}/categories`)
      .set("Authorization", `Bearer ${otherAuthToken}`);

    expect(res.status).toBe(403);
    expect(res.body.status).toBe("error");
  });

  it("POST /api/households/:id/categories creates a category and blocks duplicates with 409", async () => {
    const createRes = await request(app)
      .post(`/api/households/${testHouseholdId}/categories`)
      .set("Authorization", `Bearer ${authToken}`)
      .send({ name: "Groceries", type: "EXPENSE" });

    expect(createRes.status).toBe(201);
    expect(createRes.body.data.name).toBe("Groceries");
    expenseCategoryId = createRes.body.data.id;

    // Submitting the exact same name + type in the same household triggers PostgreSQL 23505 -> 409
    const dupRes = await request(app)
      .post(`/api/households/${testHouseholdId}/categories`)
      .set("Authorization", `Bearer ${authToken}`)
      .send({ name: "Groceries", type: "EXPENSE" });

    expect(dupRes.status).toBe(409);
  });

  it("POST /api/households/:id/transactions rejects a category type mismatch with 400", async () => {
    const res = await request(app)
      .post(`/api/households/${testHouseholdId}/transactions`)
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        type: "INCOME",
        amount: 50000,
        category_id: expenseCategoryId,
        description: "Mismatched category test",
      });

    expect(res.status).toBe(400);
    expect(res.body.status).toBe("error");
  });

  it("Records income and expense transactions, lists them with JOINs, and calculates net balance", async () => {
    // 1. Log uncategorized income
    const incomeRes = await request(app)
      .post(`/api/households/${testHouseholdId}/transactions`)
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        type: "INCOME",
        amount: 250000,
        description: "Monthly pool deposit",
      });
    expect(incomeRes.status).toBe(201);

    // 2. Log categorized expense
    const expenseRes = await request(app)
      .post(`/api/households/${testHouseholdId}/transactions`)
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        type: "EXPENSE",
        amount: 45500.5,
        category_id: expenseCategoryId,
        description: "Weekly market run",
      });
    expect(expenseRes.status).toBe(201);

    // 3. Verify joined ledger list (ordered newest first, so expense is index 0)
    const listRes = await request(app)
      .get(`/api/households/${testHouseholdId}/transactions`)
      .set("Authorization", `Bearer ${authToken}`);

    expect(listRes.status).toBe(200);
    expect(listRes.body.count).toBe(2);
    expect(listRes.body.data[0].category_name).toBe("Groceries");
    expect(listRes.body.data[0].recorded_by).toBe("Vitest Runner");
    expect(listRes.body.data[1].category_name).toBeNull();

    // 4. Verify live SQL balance summary
    const summaryRes = await request(app)
      .get(`/api/households/${testHouseholdId}/summary`)
      .set("Authorization", `Bearer ${authToken}`);

    expect(summaryRes.status).toBe(200);
    expect(summaryRes.body.data.total_income).toBe("250000.00");
    expect(summaryRes.body.data.total_expense).toBe("45500.50");
    expect(summaryRes.body.data.net_balance).toBe("204499.50");
    expect(summaryRes.body.data.transaction_count).toBe(2);
  });
});