// Import z from Zod to define validation rules
import { z } from "zod";

// Validation rules for POST /api/auth/register (Sign Up)
export const registerSchema = z.object({
  full_name: z
    .string({ required_error: "full_name is required" })
    .trim()
    .min(2, "Full name must be at least 2 characters"),

  email: z
    .string({ required_error: "email is required" })
    .trim()
    .toLowerCase()
    .email("Please provide a valid email address"),

  password: z
    .string({ required_error: "password is required" })
    .min(8, "Password must be at least 8 characters"),
});

// Validation rules for POST /api/auth/login (Log In)
export const loginSchema = z.object({
  // Lowercase and trim email so "Chidi@Example.com" matches "chidi@example.com"
  email: z
    .string({ required_error: "email is required" })
    .trim()
    .toLowerCase()
    .email("Please provide a valid email address"),

  // On login, only check that a password was provided (bcrypt handles verification)
  password: z
    .string({ required_error: "password is required" })
    .min(1, "Password is required"),
});