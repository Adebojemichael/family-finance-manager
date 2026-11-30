// Import our PostgreSQL connection pool
import pool from "../config/db.js";

// Fetch all categories belonging to a specific household, grouped by type and sorted alphabetically
export async function getHouseholdCategories(householdId) {
  const query = `
    SELECT id, household_id, name, type, created_at
    FROM categories
    WHERE household_id = $1
    ORDER BY type ASC, name ASC;
  `;

  const result = await pool.query(query, [householdId]);
  return result.rows;
}

// Insert a new category for a specific household and return the created row
export async function createCategory({ household_id, name, type }) {
  // Parameterized placeholders ($1-$3) prevent SQL injection
  const query = `
    INSERT INTO categories (household_id, name, type)
    VALUES ($1, $2, $3)
    RETURNING id, household_id, name, type, created_at;
  `;

  const values = [household_id, name, type];
  const result = await pool.query(query, values);

  // Return the single newly created category object
  return result.rows[0];
}