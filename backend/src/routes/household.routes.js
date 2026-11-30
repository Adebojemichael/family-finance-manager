// Import Router from Express to create a modular route handler
import { Router } from "express";

// Import the controller functions (ES Modules require the .js extension)
import {
  handleGetHouseholds,
  handleCreateHousehold,
} from "../controllers/household.controller.js";
// Import the membership controller functions for nested /:householdId/members routes
import {
  handleGetHouseholdMembers,
  handleAddHouseholdMember,
} from "../controllers/membership.controller.js";
// Import the category controller functions for nested /:householdId/categories routes
import {
  handleGetCategories,
  handleCreateCategory,
} from "../controllers/category.controller.js";
// Import the transaction and summary controller functions
import {
  handleGetTransactions,
  handleCreateTransaction,
  handleGetSummary,
} from "../controllers/transaction.controller.js";
// Import our JWT authentication middleware
import { requireAuth } from "../middleware/auth.middleware.js";
// Import our household membership authorization middleware
import { requireHouseholdMember } from "../middleware/householdAuth.middleware.js";

// Initialize a dedicated router for household endpoints
const householdRouter = Router();

// Apply requireAuth to EVERY household and membership route below
householdRouter.use(requireAuth);

// GET /api/households -> fetch all households
householdRouter.get("/", handleGetHouseholds);

// POST /api/households -> create a new household (and auto-add creator as ADMIN)
householdRouter.post("/", handleCreateHousehold);

// GET /api/households/:householdId/members -> fetch all members of a specific household
householdRouter.get("/:householdId/members", handleGetHouseholdMembers);

// POST /api/households/:householdId/members -> add an existing user to a specific household
householdRouter.post("/:householdId/members", handleAddHouseholdMember);

// GET /api/households/:householdId/categories -> list categories (members only)
householdRouter.get(
  "/:householdId/categories",
  requireHouseholdMember,
  handleGetCategories
);

// POST /api/households/:householdId/categories -> create a category (members only)
householdRouter.post(
  "/:householdId/categories",
  requireHouseholdMember,
  handleCreateCategory
);

// GET /api/households/:householdId/transactions -> list household ledger newest first (members only)
householdRouter.get(
  "/:householdId/transactions",
  requireHouseholdMember,
  handleGetTransactions
);

// POST /api/households/:householdId/transactions -> record a new income or expense (members only)
householdRouter.post(
  "/:householdId/transactions",
  requireHouseholdMember,
  handleCreateTransaction
);

// GET /api/households/:householdId/summary -> fetch total income, expenses, and net balance (members only)
householdRouter.get(
  "/:householdId/summary",
  requireHouseholdMember,
  handleGetSummary
);

// Export the router so app.js can mount it
export default householdRouter;