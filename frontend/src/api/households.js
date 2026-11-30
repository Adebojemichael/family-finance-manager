import { apiRequest } from "./client";

// GET /api/households -> returns { count, data: [...] } for the logged-in user
export function getHouseholds() {
  return apiRequest("/households");
}

// POST /api/households -> creates a household and auto-adds the user as ADMIN
export function createHousehold({ name, currency_code }) {
  return apiRequest("/households", {
    method: "POST",
    body: JSON.stringify({ name, currency_code }),
  });
}