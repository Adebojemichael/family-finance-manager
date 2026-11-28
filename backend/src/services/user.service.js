// Import our PostgreSQL connection pool
import pool from "../config/db.js";

// Fetch all users from the database (explicitly excluding password_hash)
export async function getAllUsers() {
  const query = `
    SELECT id, full_name, email, is_active, created_at
    FROM users
    ORDER BY id ASC;
  `;

  // Execute the query and return only the array of rows
  const result = await pool.query(query);
  return result.rows;
}

// Insert a new user into the database and return the created record
export async function createUser({ full_name, email, password_hash }) {
  // $1, $2, $3 are parameterized placeholders to prevent SQL injection
  const query = `
    INSERT INTO users (full_name, email, password_hash)
    VALUES ($1, $2, $3)
    RETURNING id, full_name, email, is_active, created_at;
  `;

  const values = [full_name, email, password_hash];
  const result = await pool.query(query, values);

  // Return the single newly created user object
  return result.rows[0];
}