// Import the database functions from the membership service
import {
  getHouseholdMembers,
  addHouseholdMember,
} from "../services/membership.service.js";
// Import the Zod schemas to validate URL params and request bodies
import {
  householdIdParamSchema,
  addMemberSchema,
} from "../validators/membership.validator.js";

// Controller for GET /api/households/:householdId/members
export async function handleGetHouseholdMembers(req, res) {
  // Validate and convert req.params.householdId from a string into a positive integer
  const parsedId = householdIdParamSchema.safeParse(req.params.householdId);

  if (!parsedId.success) {
    return res.status(400).json({
      status: "error",
      message: parsedId.error.issues[0].message,
    });
  }

  // Fetch all joined member records for this household
  const members = await getHouseholdMembers(parsedId.data);

  // Return 200 (OK) with the member count and list
  res.status(200).json({
    status: "ok",
    count: members.length,
    data: members,
  });
}

// Controller for POST /api/households/:householdId/members
export async function handleAddHouseholdMember(req, res) {
  // Step 1: Validate the :householdId from the URL
  const parsedId = householdIdParamSchema.safeParse(req.params.householdId);

  if (!parsedId.success) {
    return res.status(400).json({
      status: "error",
      message: parsedId.error.issues[0].message,
    });
  }

  // Step 2: Validate the JSON request body (user_id, role, is_approver)
  const parsedBody = addMemberSchema.safeParse(req.body);

  if (!parsedBody.success) {
    const errors = parsedBody.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));

    return res.status(400).json({
      status: "error",
      message: "Validation failed",
      errors,
    });
  }

  // Step 3: Insert the membership using the validated URL ID and body fields
  const { user_id, role, is_approver } = parsedBody.data;
  const newMember = await addHouseholdMember({
    household_id: parsedId.data,
    user_id,
    role,
    is_approver,
  });

  // Return 201 (Created) with the newly saved membership
  res.status(201).json({
    status: "ok",
    data: newMember,
  });
}