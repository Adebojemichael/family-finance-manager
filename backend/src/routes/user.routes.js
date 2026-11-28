// Import Router from Express
import { Router } from "express";

// Import the controller functions
import { handleGetUsers, handleCreateUser } from "../controllers/user.controller.js";
// Import our JWT authentication middleware
import { requireAuth } from "../middleware/auth.middleware.js";

// Create a dedicated router for user endpoints
const userRouter = Router();

// Apply requireAuth to EVERY route defined below in this router
// Any request to /api/users must now include a valid Bearer token
userRouter.use(requireAuth);

// GET /api/users -> fetch all users (protected)
userRouter.get("/", handleGetUsers);

// POST /api/users -> create a new user (protected)
userRouter.post("/", handleCreateUser);

// Export the router so app.js can mount it
export default userRouter;