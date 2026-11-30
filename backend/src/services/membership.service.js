import pool from "../config/db.js";

// Look up a registered user by email (case-insensitive)
export async function findUserByEmail(email) {
  const query = `
    SELECT id, full_name, email
    FROM users
    WHERE LOWER(email) = LOWER($1);
  `;

  const result = await pool.query(query, [email]);
  return result.rows[0] || null;
}

// Fetch all members of a specific household, joined with their user profiles
export async function getHouseholdMembers(householdId) {
  const query = `
    SELECT
      hm.id,
      hm.household_id,
      hm.user_id,
      u.full_name,
      u.email,
      hm.role,
      hm.is_approver
    FROM household_memberships hm
    JOIN users u ON hm.user_id = u.id
    WHERE hm.household_id = $1
    ORDER BY hm.role ASC, u.full_name ASC;
  `;

  const result = await pool.query(query, [householdId]);
  return result.rows;
}

// Insert a user into household_memberships and return the created record
export async function addHouseholdMember({
  household_id,
  user_id,
  role,
  is_approver,
}) {
  const query = `
    INSERT INTO household_memberships (household_id, user_id, role, is_approver)
    VALUES ($1, $2, $3, $4)
    RETURNING id, household_id, user_id, role, is_approver;
  `;

  const result = await pool.query(query, [
    household_id,
    user_id,
    role,
    is_approver,
  ]);
  return result.rows[0];
}