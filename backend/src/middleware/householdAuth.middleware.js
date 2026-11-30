// Import our PostgreSQL connection pool
import pool from "../config/db.js";
// Reuse our existing Zod validator for :householdId URL parameters
import { householdIdParamSchema } from "../validators/membership.validator.js";

// Middleware to verify that the logged-in user is a member of the requested household
// IMPORTANT: Must always run AFTER requireAuth so req.user.userId already exists
export async function requireHouseholdMember(req, res, next) {
  // Step 1: Validate and convert :householdId from a URL string to a positive integer
  const parsedId = householdIdParamSchema.safeParse(req.params.householdId);

  if (!parsedId.success) {
    return res.status(400).json({
      status: "error",
      message: parsedId.error.issues[0].message,
    });
  }

  const householdId = parsedId.data;
  const userId = req.user.userId;

  // Step 2: Check if a membership row exists linking this user to this household
  const query = `
    SELECT id, household_id, user_id, role, is_approver
    FROM household_memberships
    WHERE household_id = $1 AND user_id = $2;
  `;
  const result = await pool.query(query, [householdId, userId]);

  // Step 3: If no membership exists, block access with 403 (Forbidden)
  if (result.rows.length === 0) {
    return res.status(403).json({
      status: "error",
      message: "Access denied: you are not a member of this household",
    });
  }

  // Step 4: Attach the validated householdId and membership details to req for downstream controllers
  req.householdId = householdId;
  req.membership = result.rows[0];

  // Step 5: User is confirmed as a member—allow the request to continue
  next();
}