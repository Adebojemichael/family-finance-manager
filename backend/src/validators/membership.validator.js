// Import z from Zod to build validation schemas
import { z } from "zod";

// Validate the :householdId URL parameter
// URL parameters always arrive as strings (e.g., "1"), so z.coerce.number() converts "1" -> 1 first
export const householdIdParamSchema = z.coerce
  .number({ message: "householdId must be a valid number" })
  .int("householdId must be a whole number")
  .positive("householdId must be a positive number");

// Define the exact shape and rules required when adding a user to a household
export const addMemberSchema = z.object({
  // Must be a positive whole number matching an existing user's id
  user_id: z
    .number({ message: "user_id is required and must be a number" })
    .int("user_id must be a whole number")
    .positive("user_id must be a positive number"),

  // Matches the PostgreSQL CHECK constraint: ONLY "ADMIN" or "MEMBER" allowed
  // Defaults to "MEMBER" if omitted
  role: z.enum(["ADMIN", "MEMBER"]).default("MEMBER"),

  // Optional boolean flag; defaults to false to match the PostgreSQL column default
  is_approver: z.boolean().default(false),
});