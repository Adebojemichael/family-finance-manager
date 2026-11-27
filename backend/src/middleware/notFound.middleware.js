// Middleware to catch any request that did not match a defined route above it
export function notFoundHandler(req, res) {
  // Return a 404 (Not Found) status with a consistent JSON error format
  res.status(404).json({
    status: "error",
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}