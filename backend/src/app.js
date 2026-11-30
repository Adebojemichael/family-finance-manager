// Import the Express framework
import express from "express";
// Import cors so our React frontend (port 5173) can call this API (port 3000)
import cors from "cors";

// Import our modular routes and middleware
import healthRouter from "./routes/health.routes.js";
// Import the auth router for signup and login
import authRouter from "./routes/auth.routes.js";
// Import the user router we just created (ES Modules require the .js extension)
import userRouter from "./routes/user.routes.js";
// Import the household router we just created
import householdRouter from "./routes/household.routes.js";
import { notFoundHandler } from "./middleware/notFound.middleware.js";
// Import our central error-handling middleware
import { errorHandler } from "./middleware/error.middleware.js";

// Create the Express application instance
const app = express();

// Enable CORS so browsers allow requests from our React frontend origin
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
  })
);

// Built-in middleware: parses incoming JSON request bodies into req.body
app.use(express.json());

// Mount the health router at /api/health
app.use("/api/health", healthRouter);

// Mount the auth router at /api/auth
// Handles /api/auth/register and /api/auth/login
app.use("/api/auth", authRouter);

// Mount the user router at /api/users
// Any request starting with /api/users gets handed off to userRouter
app.use("/api/users", userRouter);

// Mount the household router at /api/households
// Any request starting with /api/households gets handed off to householdRouter
app.use("/api/households", householdRouter);

// Catch-all 404 middleware: MUST stay after all valid routes
// If Express reaches this line, no route above matched the request
app.use(notFoundHandler);

// Central error-handling middleware: MUST stay at the very bottom of app.js
// Any error thrown in a route or controller above lands here
app.use(errorHandler);

// Export the configured app for server.js and future tests
export default app;