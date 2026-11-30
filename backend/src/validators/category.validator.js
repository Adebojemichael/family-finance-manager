// Import z from Zod to define validation rules
import { z } from "zod";

// Validation rules for POST /api/households/:householdId/categories
export const createCategorySchema = z.object({
  // Must be a string, trimmed, 2 to 60 chars (matches varchar(60) in PostgreSQL)
  name: z
    .string({ required_error: "Category name is required" })
    .trim()
    .min(2, "Category name must be at least 2 characters")
    .max(60, "Category name must be at most 60 characters"),

  // Matches the PostgreSQL CHECK constraint: ONLY "INCOME" or "EXPENSE" allowed
  type: z.enum(["INCOME", "EXPENSE"], {
    message: "Category type must be either INCOME or EXPENSE",
  }),
});