// Import Router from Express to create a mini, modular route handler
import { Router } from "express";

// Import the controller function (ES Modules require the .js extension)
import { getHealthStatus } from "../controllers/health.controller.js";

// Initialize a new router instance
const healthRouter = Router();

// Map GET "/" on this router to the getHealthStatus controller
// (The "/api/health" prefix will be attached in app.js)
healthRouter.get("/", getHealthStatus);

// Export the router so app.js can mount it
export default healthRouter;