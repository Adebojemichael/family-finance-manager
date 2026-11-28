// Import bcryptjs for secure password hashing and comparison
import bcrypt from "bcryptjs";
// Import jsonwebtoken to sign authentication tokens
import jwt from "jsonwebtoken";

// Import database helper functions from user.service.js
import {
  createUser,
  findUserByEmail,
  findUserById,
} from "../services/user.service.js";
// Import Zod schemas for register and login
import { registerSchema, loginSchema } from "../validators/auth.validator.js";

// Helper function to generate a signed JWT for a user
function signToken(user) {
  // Payload stores non-sensitive identity info inside the token
  const payload = {
    userId: user.id,
    email: user.email,
  };

  // Sign the payload with our secret key from .env and set an expiration window
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

// Controller for POST /api/auth/register
export async function handleRegister(req, res) {
  // Step 1: Validate incoming registration fields with Zod
  const parsed = registerSchema.safeParse(req.body);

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

  const { full_name, email, password } = parsed.data;

  // Step 2: Hash the plain-text password with 10 salt rounds before saving to PostgreSQL
  // Plain-text passwords must NEVER be stored in the database
  const password_hash = await bcrypt.hash(password, 10);

  // Step 3: Save the new user (if email already exists, errorHandler catches code 23505 -> 409)
  const newUser = await createUser({
    full_name,
    email,
    password_hash,
  });

  // Step 4: Generate a JWT so the user is logged in immediately after signing up
  const token = signToken(newUser);

  // Return 201 (Created) with the JWT and safe user object
  res.status(201).json({
    status: "ok",
    token,
    data: newUser,
  });
}

// Controller for POST /api/auth/login
export async function handleLogin(req, res) {
  // Step 1: Validate incoming email and password
  const parsed = loginSchema.safeParse(req.body);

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

  const { email, password } = parsed.data;

  // Step 2: Look up the user by email
  const user = await findUserByEmail(email);

  // If no user exists, return 401 (Unauthorized) with a generic message
  if (!user) {
    return res.status(401).json({
      status: "error",
      message: "Invalid email or password",
    });
  }

  // Step 3: Compare the plain-text password against the stored bcrypt hash
  const isPasswordValid = await bcrypt.compare(password, user.password_hash);

  // Use the exact same generic 401 message so attackers cannot guess registered emails
  if (!isPasswordValid) {
    return res.status(401).json({
      status: "error",
      message: "Invalid email or password",
    });
  }

  // Step 4: Generate a fresh JWT for this login session
  const token = signToken(user);

  // Return 200 (OK) with the token and user profile (explicitly omitting password_hash)
  res.status(200).json({
    status: "ok",
    token,
    data: {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      is_active: user.is_active,
      created_at: user.created_at,
    },
  });
}

// Controller for GET /api/auth/me (protected by requireAuth)
export async function handleGetMe(req, res) {
  // req.user was attached by requireAuth after verifying the JWT
  const user = await findUserById(req.user.userId);

  // Handle the edge case where a valid token belongs to a deleted user
  if (!user) {
    return res.status(404).json({
      status: "error",
      message: "User not found",
    });
  }

  // Return 200 (OK) with the currently authenticated user's fresh database profile
  res.status(200).json({
    status: "ok",
    data: user,
  });
}