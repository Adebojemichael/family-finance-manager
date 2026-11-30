import pool from "../config/db.js";
import { householdIdParamSchema } from "../validators/membership.validator.js";

// Middleware to verify the logged-in user is a member of :householdId
export async function requireHouseholdMember(req, res, next) {
  // Validate and convert :householdId from a URL string to a positive integer
  const parsed = householdIdParamSchema.safeParse(req.params.householdId);

  if (!parsed.success) {
    return res.status(400).json({
      status: "error",
      message: parsed.error.issues[0]?.message || "Invalid householdId",
    });
  }

  const householdId = parsed.data;

  // Check whether this user belongs to the requested household
  const query = `
    SELECT id, household_id, user_id, role, is_approver
    FROM household_memberships
    WHERE household_id = $1 AND user_id = $2;
  `;

  const result = await pool.query(query, [householdId, req.user.userId]);
  const membership = result.rows[0];

  if (!membership) {
    return res.status(403).json({
      status: "error",
      message: "Access denied: you are not a member of this household",
    });
  }

  // Attach both the validated ID and membership record for downstream controllers
  req.householdId = householdId;
  req.membership = membership;

  next();
}

// Middleware to verify the logged-in member has the ADMIN role in this household
// IMPORTANT: Must always run AFTER requireHouseholdMember so req.membership already exists
export function requireHouseholdAdmin(req, res, next) {
  if (!req.membership || req.membership.role !== "ADMIN") {
    return res.status(403).json({
      status: "error",
      message: "Access denied: only household admins can perform this action",
    });
  }

  next();
}