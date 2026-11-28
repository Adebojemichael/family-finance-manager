// Import Vitest testing utilities (including beforeAll for setup and afterAll for cleanup)
import { describe, it, expect, beforeAll, afterAll } from "vitest";
// Import Supertest to send simulated HTTP requests directly to our Express app
import request from "supertest";

// Import the configured Express app (no need to start server.js on port 3000)
import app from "../src/app.js";
// Import the PostgreSQL pool for test cleanup and graceful shutdown
import pool from "../src/config/db.js";

// Shared variables populated in beforeAll so protected-route tests can send a valid Bearer token
let authToken;
let testUserId;

// Unique email using a timestamp so repeated test runs never hit a 409 duplicate error
const testEmail = `vitest_${Date.now()}@example.com`;
const testPassword = "testPassword123";

// Runs ONCE before any test executes: registers a temporary user and captures their JWT
beforeAll(async () => {
  const res = await request(app).post("/api/auth/register").send({
    full_name: "Vitest Runner",
    email: testEmail,
    password: testPassword,
  });

  // Ensure setup succeeded before running the rest of the suite
  expect(res.status).toBe(201);
  authToken = res.body.token;
  testUserId = res.body.data.id;
});

// Runs ONCE after all tests finish: removes the temporary test user and closes the DB pool
afterAll(async () => {
  if (testUserId) {
    await pool.query("DELETE FROM users WHERE id = $1", [testUserId]);
  }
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
    // .set() attaches HTTP headers to the Supertest request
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