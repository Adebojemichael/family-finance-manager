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

// Initialize a dedicated router for household endpoints
const householdRouter = Router();

// GET /api/households -> fetch all households
householdRouter.get("/", handleGetHouseholds);

// POST /api/households -> create a new household
householdRouter.post("/", handleCreateHousehold);

// GET /api/households/:householdId/members -> fetch all members of a specific household
householdRouter.get("/:householdId/members", handleGetHouseholdMembers);

// POST /api/households/:householdId/members -> add an existing user to a specific household
householdRouter.post("/:householdId/members", handleAddHouseholdMember);

// Export the router so app.js can mount it
export default householdRouter;