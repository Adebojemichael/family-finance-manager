// Import Router from Express
import { Router } from "express";

// Import the register, login, and getMe controllers
import {
  handleRegister,
  handleLogin,
  handleGetMe,
} from "../controllers/auth.controller.js";
// Import our JWT authentication middleware
import { requireAuth } from "../middleware/auth.middleware.js";

// Initialize a dedicated router for authentication endpoints
const authRouter = Router();

// POST /api/auth/register -> create a new account with a hashed password and return a JWT
authRouter.post("/register", handleRegister);

// POST /api/auth/login -> verify credentials and return a JWT
authRouter.post("/login", handleLogin);

// GET /api/auth/me -> returns the currently logged-in user
// requireAuth runs FIRST; handleGetMe only executes if the JWT is valid
authRouter.get("/me", requireAuth, handleGetMe);

// Export the router so app.js can mount it
export default authRouter;