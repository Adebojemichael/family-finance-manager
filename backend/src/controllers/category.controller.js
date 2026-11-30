// Import the database functions from the category service
import {
  getHouseholdCategories,
  createCategory,
} from "../services/category.service.js";
// Import the Zod schema to validate incoming category data
import { createCategorySchema } from "../validators/category.validator.js";

// Controller for GET /api/households/:householdId/categories
export async function handleGetCategories(req, res) {
  // req.householdId was already validated and attached by requireHouseholdMember
  const categories = await getHouseholdCategories(req.householdId);

  // Return 200 (OK) with the count and list of categories
  res.status(200).json({
    status: "ok",
    count: categories.length,
    data: categories,
  });
}

// Controller for POST /api/households/:householdId/categories
export async function handleCreateCategory(req, res) {
  // Step 1: Validate the JSON request body (name and type)
  const parsed = createCategorySchema.safeParse(req.body);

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

  // Step 2: Insert the category into PostgreSQL
  // If a duplicate (household_id, name, type) exists, errorHandler catches code 23505 -> 409 Conflict
  const { name, type } = parsed.data;
  const newCategory = await createCategory({
    household_id: req.householdId,
    name,
    type,
  });

  // Return 201 (Created) with the newly saved category
  res.status(201).json({
    status: "ok",
    data: newCategory,
  });
}