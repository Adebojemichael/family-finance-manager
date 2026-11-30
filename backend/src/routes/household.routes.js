import { Router } from "express";

import {
  handleGetHouseholds,
  handleCreateHousehold,
} from "../controllers/household.controller.js";
import {
  handleGetHouseholdMembers,
  handleAddHouseholdMember,
} from "../controllers/membership.controller.js";
import {
  handleGetCategories,
  handleCreateCategory,
} from "../controllers/category.controller.js";
import {
  handleGetTransactions,
  handleCreateTransaction,
  handleGetSummary,
} from "../controllers/transaction.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import {
  requireHouseholdMember,
  requireHouseholdAdmin,
} from "../middleware/householdAuth.middleware.js";

const householdRouter = Router();

// 1. Every route below requires a valid JWT
householdRouter.use(requireAuth);

// 2. Top-level household routes (no :householdId param yet)
householdRouter.get("/", handleGetHouseholds);
householdRouter.post("/", handleCreateHousehold);

// 3. Secure-by-default guard for ALL nested /:householdId/* routes
householdRouter.use("/:householdId", requireHouseholdMember);

// 4. Member routes (GET = any member, POST = ADMIN only)
householdRouter.get("/:householdId/members", handleGetHouseholdMembers);
householdRouter.post(
  "/:householdId/members",
  requireHouseholdAdmin,
  handleAddHouseholdMember
);

// 5. Ledger routes (protected automatically by requireHouseholdMember above)
householdRouter.get("/:householdId/categories", handleGetCategories);
householdRouter.post("/:householdId/categories", handleCreateCategory);
householdRouter.get("/:householdId/transactions", handleGetTransactions);
householdRouter.post("/:householdId/transactions", handleCreateTransaction);
householdRouter.get("/:householdId/summary", handleGetSummary);

export default householdRouter;