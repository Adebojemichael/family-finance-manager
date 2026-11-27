// Import the Express framework
import express from "express";

// Import our modular routes and middleware
import healthRouter from "./routes/health.routes.js";
import { notFoundHandler } from "./middleware/notFound.middleware.js";

// Create the Express application instance
const app = express();

// Built-in middleware: parses incoming JSON request bodies into req.body
app.use(express.json());

// Mount the health router at /api/health
app.use("/api/health", healthRouter);

// Catch-all 404 middleware: MUST stay after all valid routes
// If Express reaches this line, no route above matched the request
app.use(notFoundHandler);

// Export the configured app for server.js and future tests
export default app;