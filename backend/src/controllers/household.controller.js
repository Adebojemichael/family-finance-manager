// Import the database functions from the household service
import {
  getHouseholdsByUserId,
  createHousehold,
} from "../services/household.service.js";
// Import the Zod schema to validate incoming request bodies
import { createHouseholdSchema } from "../validators/household.validator.js";

// Controller for GET /api/households
// Returns only the households the authenticated user is a member of
export async function handleGetHouseholds(req, res) {
  const households = await getHouseholdsByUserId(req.user.userId);

  // Return 200 (OK) with the count and list of the user's households
  res.status(200).json({
    status: "ok",
    count: households.length,
    data: households,
  });
}

// Controller for POST /api/households
export async function handleCreateHousehold(req, res) {
  // Validate req.body against createHouseholdSchema safely
  const parsed = createHouseholdSchema.safeParse(req.body);

  // If validation fails, return 400 (Bad Request) with field-level error messages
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

  // Extract the cleaned data (trimmed name, uppercased/defaulted currency_code)
  const { name, currency_code } = parsed.data;

  // Save the household and auto-add the logged-in user (from requireAuth) as ADMIN
  const newHousehold = await createHousehold({
    name,
    currency_code,
    creator_user_id: req.user.userId,
  });

  // Return 201 (Created) with the newly saved household
  res.status(201).json({
    status: "ok",
    data: newHousehold,
  });
}