// Import our PostgreSQL connection pool
import pool from "../config/db.js";

// Fetch all households from the database, ordered by ID
export async function getAllHouseholds() {
  const query = `
    SELECT id, name, currency_code, created_at
    FROM households
    ORDER BY id ASC;
  `;

  // Execute the query and return only the array of rows
  const result = await pool.query(query);
  return result.rows;
}

// Insert a new household into PostgreSQL and return the created row
export async function createHousehold({ name, currency_code }) {
  // $1 and $2 are parameterized placeholders to prevent SQL injection
  const query = `
    INSERT INTO households (name, currency_code)
    VALUES ($1, $2)
    RETURNING id, name, currency_code, created_at;
  `;

  const values = [name, currency_code];
  const result = await pool.query(query, values);

  // Return the single newly created household object
  return result.rows[0];
}