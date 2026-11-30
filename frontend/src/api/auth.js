import { apiRequest } from "./client";

// POST /api/auth/register -> creates a new account and returns { token, data }
export function registerUser({ full_name, email, password }) {
  return apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify({ full_name, email, password }),
  });
}

// POST /api/auth/login -> verifies credentials and returns { token, data }
export function loginUser({ email, password }) {
  return apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

// GET /api/auth/me -> verifies the stored JWT and returns { data: user }
export function getCurrentUser() {
  return apiRequest("/auth/me");
}