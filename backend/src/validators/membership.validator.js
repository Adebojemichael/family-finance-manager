import { z } from "zod";

// Validates :householdId route parameters (used by requireHouseholdMember)
export const householdIdParamSchema = z.coerce
  .number({ message: "householdId must be a positive integer" })
  .int("householdId must be a positive integer")
  .positive("householdId must be a positive integer");

// Validation rules for POST /api/households/:householdId/members
export const addMemberSchema = z.object({
  email: z
    .string({ required_error: "Member email is required" })
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address"),

  role: z
    .enum(["ADMIN", "MEMBER"], {
      message: "Role must be either ADMIN or MEMBER",
    })
    .default("MEMBER"),

  is_approver: z.boolean().default(false),
});