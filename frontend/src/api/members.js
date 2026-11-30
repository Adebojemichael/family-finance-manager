import { apiRequest } from "./client";

// GET /api/households/:householdId/members -> list all members of this household
export function getHouseholdMembers(householdId) {
  return apiRequest(`/households/${householdId}/members`);
}

// POST /api/households/:householdId/members -> add an existing user by email (ADMIN only)
export function addHouseholdMember(householdId, { email, role }) {
  return apiRequest(`/households/${householdId}/members`, {
    method: "POST",
    body: JSON.stringify({ email, role }),
  });
}