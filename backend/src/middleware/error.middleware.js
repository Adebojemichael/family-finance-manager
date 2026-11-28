// Central Express error-handling middleware
// IMPORTANT: Express ONLY recognizes this as an error handler if it has all 4 parameters (err, req, res, next)
export function errorHandler(err, req, res, next) {
  // PostgreSQL error code 23505 means a UNIQUE constraint was violated (e.g., duplicate email or duplicate member)
  if (err.code === "23505") {
    return res.status(409).json({
      status: "error",
      message: "A record with this unique value already exists",
    });
  }

  // PostgreSQL error code 23503 means a FOREIGN KEY constraint was violated (referenced row does not exist)
  if (err.code === "23503") {
    return res.status(404).json({
      status: "error",
      message: "Referenced record not found (check that the household and user exist)",
    });
  }

  // Log the real error in your terminal so you can debug it
  console.error("Unhandled error:", err.message);

  // Return a generic 500 error so sensitive database details never leak to the client
  res.status(500).json({
    status: "error",
    message: "Internal server error",
  });
}