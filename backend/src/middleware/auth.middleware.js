// Import jsonwebtoken to verify incoming tokens
import jwt from "jsonwebtoken";

// Middleware to protect routes: verifies the JWT in the Authorization header
export function requireAuth(req, res, next) {
  // Step 1: Read the Authorization header (expected format: "Bearer eyJhbGci...")
  const authHeader = req.headers.authorization;

  // Reject immediately if the header is missing or does not start with "Bearer "
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      status: "error",
      message: "Authentication required: missing or invalid Authorization header",
    });
  }

  // Step 2: Extract just the token string after "Bearer " (index 1 after splitting on space)
  const token = authHeader.split(" ")[1];

  try {
    // Step 3: Verify the token signature and expiration using the same JWT_SECRET from .env
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Step 4: Attach the decoded identity to req.user so downstream controllers know who is logged in
    req.user = {
      userId: decoded.userId,
      email: decoded.email,
    };

    // Step 5: Pass control to the next middleware or controller
    next();
  } catch (error) {
    // jwt.verify throws if the token is expired, malformed, or tampered with
    return res.status(401).json({
      status: "error",
      message: "Invalid or expired token",
    });
  }
}