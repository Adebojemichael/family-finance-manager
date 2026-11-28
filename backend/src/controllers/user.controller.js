// Import the database functions from the user service
import { getAllUsers, createUser } from "../services/user.service.js";
// Import the Zod schema to validate incoming request bodies
import { createUserSchema } from "../validators/user.validator.js";

// Controller for GET /api/users
// In Express 5, if an async function throws an error, Express automatically forwards it to errorHandler
export async function handleGetUsers(req, res) {
  const users = await getAllUsers();

  // Return 200 (OK) with the list of users
  res.status(200).json({
    status: "ok",
    count: users.length,
    data: users,
  });
}

// Controller for POST /api/users
export async function handleCreateUser(req, res) {
  // Validate req.body against createUserSchema without throwing an unhandled crash
  const parsed = createUserSchema.safeParse(req.body);

  // If validation fails, return 400 (Bad Request) with the exact field errors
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

  // Extract the cleaned, validated data (trimmed name, lowercased email)
  const { full_name, email, password } = parsed.data;

  // Call the service to save the user
  // NOTE: We will replace raw password with real bcrypt hashing in the Auth phase
  const newUser = await createUser({
    full_name,
    email,
    password_hash: password,
  });

  // Return 201 (Created) with the newly saved user
  res.status(201).json({
    status: "ok",
    data: newUser,
  });
}