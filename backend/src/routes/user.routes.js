// Import Router from Express
import { Router } from "express";

// Import the controller functions
import { handleGetUsers, handleCreateUser } from "../controllers/user.controller.js";

// Create a dedicated router for user endpoints
const userRouter = Router();

// GET /api/users -> fetch all users
userRouter.get("/", handleGetUsers);

// POST /api/users -> create a new user
userRouter.post("/", handleCreateUser);

// Export the router so app.js can mount it
export default userRouter;