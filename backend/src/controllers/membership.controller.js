import {
  findUserByEmail,
  getHouseholdMembers,
  addHouseholdMember,
} from "../services/membership.service.js";
import { addMemberSchema } from "../validators/membership.validator.js";

// Controller for GET /api/households/:householdId/members
export async function handleGetHouseholdMembers(req, res) {
  const members = await getHouseholdMembers(req.householdId);

  res.status(200).json({
    status: "ok",
    count: members.length,
    data: members,
  });
}

// Controller for POST /api/households/:householdId/members (ADMIN only)
export async function handleAddHouseholdMember(req, res) {
  const parsed = addMemberSchema.safeParse(req.body);

  if (!parsed.success) {
    const errors = parsed.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));

    return res.status(400).json({
      status: "error",
      message: "Validation failed",
      errors,
    });
  }

  const { email, role, is_approver } = parsed.data;

  // Verify the invited person already has an account
  const targetUser = await findUserByEmail(email);

  if (!targetUser) {
    return res.status(404).json({
      status: "error",
      message: "No account found with that email. Ask them to sign up first.",
    });
  }

  // Insert membership (if already in this household, PostgreSQL 23505 triggers 409 Conflict)
  const membership = await addHouseholdMember({
    household_id: req.membership.household_id,
    user_id: targetUser.id,
    role,
    is_approver: role === "ADMIN" ? true : is_approver,
  });

  res.status(201).json({
    status: "ok",
    data: {
      ...membership,
      full_name: targetUser.full_name,
      email: targetUser.email,
    },
  });
}