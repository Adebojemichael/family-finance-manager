// Import our PostgreSQL connection pool
import pool from "../config/db.js";

// Fetch all members of a specific household, joined with the users table for names and emails
export async function getHouseholdMembers(householdId) {
  // hm and u are table aliases that keep the JOIN query concise and readable
  const query = `
    SELECT
      hm.id AS membership_id,
      hm.household_id,
      hm.user_id,
      u.full_name,
      u.email,
      hm.role,
      hm.is_approver,
      hm.joined_at
    FROM household_memberships hm
    JOIN users u ON hm.user_id = u.id
    WHERE hm.household_id = $1
    ORDER BY hm.joined_at ASC;
  `;

  const result = await pool.query(query, [householdId]);
  return result.rows;
}

// Link an existing user to an existing household and return the created membership row
export async function addHouseholdMember({
  household_id,
  user_id,
  role,
  is_approver,
}) {
  // Parameterized placeholders ($1-$4) prevent SQL injection
  const query = `
    INSERT INTO household_memberships (household_id, user_id, role, is_approver)
    VALUES ($1, $2, $3, $4)
    RETURNING id, household_id, user_id, role, is_approver, joined_at;
  `;

  const values = [household_id, user_id, role, is_approver];
  const result = await pool.query(query, values);

  // Return the single newly created membership object
  return result.rows[0];
}