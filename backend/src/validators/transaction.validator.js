// Import z from Zod to define validation rules
import { z } from "zod";

// Validation rules for POST /api/households/:householdId/transactions
export const createTransactionSchema = z.object({
  // Matches the PostgreSQL CHECK constraint: ONLY "INCOME" or "EXPENSE" allowed
  type: z.enum(["INCOME", "EXPENSE"], {
    message: "Transaction type must be either INCOME or EXPENSE",
  }),

  // Must be a positive number; max matches NUMERIC(12, 2) in PostgreSQL
  amount: z
    .number({ message: "Amount is required and must be a number" })
    .positive("Amount must be greater than 0")
    .max(9999999999.99, "Amount exceeds maximum allowed value"),

  // Optional category link; accepts a positive integer ID or null
  category_id: z
    .number({ message: "category_id must be a number" })
    .int("category_id must be a whole number")
    .positive("category_id must be a positive number")
    .nullable()
    .optional(),

  // Optional note describing the transaction (matches varchar(255) in PostgreSQL)
  description: z
    .string()
    .trim()
    .max(255, "Description must be at most 255 characters")
    .optional(),

  // Optional ISO date string (YYYY-MM-DD); if omitted, PostgreSQL uses CURRENT_DATE
  transaction_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "transaction_date must be in YYYY-MM-DD format")
    .optional(),
});