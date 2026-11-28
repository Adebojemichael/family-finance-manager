// Import z from Zod to build validation schemas
import { z } from "zod";

// Define the exact shape and rules required when creating a user
export const createUserSchema = z.object({
  // Must be a string, removes extra spaces at start/end, minimum 2 characters
  full_name: z
    .string({ required_error: "full_name is required" })
    .trim()
    .min(2, "Full name must be at least 2 characters"),

  // Must be a valid email format, trimmed and converted to lowercase
  email: z
    .string({ required_error: "email is required" })
    .trim()
    .toLowerCase()
    .email("Please provide a valid email address"),

  // Must be at least 8 characters long
  password: z
    .string({ required_error: "password is required" })
    .min(8, "Password must be at least 8 characters"),
});