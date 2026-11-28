// Import z from Zod to define input validation rules
import { z } from "zod";

// Define the exact shape and rules required when creating a household
export const createHouseholdSchema = z.object({
  // Must be a string, trimmed of extra spaces, 2 to 100 chars (matches varchar(100) in PostgreSQL)
  name: z
    .string({ required_error: "Household name is required" })
    .trim()
    .min(2, "Household name must be at least 2 characters")
    .max(100, "Household name must be at most 100 characters"),

  // Optional 3-letter currency code (matches varchar(3) in PostgreSQL)
  // Automatically uppercased (e.g., "ngn" -> "NGN") and defaults to "NGN" if omitted
  currency_code: z
    .string()
    .trim()
    .toUpperCase()
    .length(3, "Currency code must be a 3-letter ISO code (e.g., NGN, USD, CAD)")
    .default("NGN"),
});