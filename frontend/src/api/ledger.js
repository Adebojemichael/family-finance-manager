import { apiRequest } from "./client";

// GET /api/households/:householdId/summary -> returns total_income, total_expense, net_balance
export function getHouseholdSummary(householdId) {
  return apiRequest(`/households/${householdId}/summary`);
}

// GET /api/households/:householdId/categories -> returns categories for this household
export function getCategories(householdId) {
  return apiRequest(`/households/${householdId}/categories`);
}

// POST /api/households/:householdId/categories -> creates a new INCOME or EXPENSE category
export function createCategory(householdId, { name, type }) {
  return apiRequest(`/households/${householdId}/categories`, {
    method: "POST",
    body: JSON.stringify({ name, type }),
  });
}

// GET /api/households/:householdId/transactions -> returns joined ledger entries newest first
export function getTransactions(householdId) {
  return apiRequest(`/households/${householdId}/transactions`);
}

// POST /api/households/:householdId/transactions -> records a new income or expense
export function createTransaction(householdId, payload) {
  return apiRequest(`/households/${householdId}/transactions`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}