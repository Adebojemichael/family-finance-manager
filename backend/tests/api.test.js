// Import Vitest testing utilities
import { describe, it, expect, afterAll } from "vitest";
// Import Supertest to send simulated HTTP requests directly to our Express app
import request from "supertest";

// Import the configured Express app (NO need to start server.js on port 3000!)
import app from "../src/app.js";
// Import the PostgreSQL pool so we can close it cleanly after all tests finish
import pool from "../src/config/db.js";

// Close the database connection pool once all tests are done so Node exits cleanly
afterAll(async () => {
  await pool.end();
});

// Group related tests together with describe()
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

describe("Users Endpoints", () => {
  it("GET /api/users returns 200 and never exposes password_hash", async () => {
    const res = await request(app).get("/api/users");

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(Array.isArray(res.body.data)).toBe(true);

    // If at least one user exists, verify password_hash was excluded
    if (res.body.data.length > 0) {
      expect(res.body.data[0]).not.toHaveProperty("password_hash");
    }
  });

  it("POST /api/users rejects invalid input with 400 and Zod errors", async () => {
    const res = await request(app).post("/api/users").send({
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

describe("Households & Memberships Endpoints", () => {
  it("GET /api/households returns 200 and a list of households", async () => {
    const res = await request(app).get("/api/households");

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it("GET /api/households/abc/members rejects non-numeric householdId with 400", async () => {
    const res = await request(app).get("/api/households/abc/members");

    expect(res.status).toBe(400);
    expect(res.body.status).toBe("error");
  });
});