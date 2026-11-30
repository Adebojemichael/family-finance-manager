// Import our PostgreSQL connection pool
import pool from "../config/db.js";

// Fetch only the households that a specific logged-in user belongs to
export async function getHouseholdsByUserId(userId) {
  const query = `
    SELECT
      h.id,
      h.name,
      h.currency_code,
      h.created_at,
      hm.role,
      hm.is_approver
    FROM households h
    JOIN household_memberships hm ON h.id = hm.household_id
    WHERE hm.user_id = $1
    ORDER BY h.id ASC;
  `;

  const result = await pool.query(query, [userId]);
  return result.rows;
}

// Insert a new household AND add its creator as an ADMIN member in one atomic transaction
export async function createHousehold({ name, currency_code, creator_user_id }) {
  // Check out a single dedicated connection from the pool
  // Transactions MUST run all queries on the exact same client connection
  const client = await pool.connect();

  try {
    // Step 1: Start the transaction
    await client.query("BEGIN");

    // Step 2: Insert the new household ($1 and $2 prevent SQL injection)
    const householdQuery = `
      INSERT INTO households (name, currency_code)
      VALUES ($1, $2)
      RETURNING id, name, currency_code, created_at;
    `;
    const householdResult = await client.query(householdQuery, [
      name,
      currency_code,
    ]);
    const newHousehold = householdResult.rows[0];

    // Step 3: Automatically add the logged-in creator as an ADMIN and approver
    const membershipQuery = `
      INSERT INTO household_memberships (household_id, user_id, role, is_approver)
      VALUES ($1, $2, 'ADMIN', true);
    `;
    await client.query(membershipQuery, [newHousehold.id, creator_user_id]);

    // Step 4: Both inserts succeeded—permanently save both changes to PostgreSQL
    await client.query("COMMIT");

    // Return the newly created household along with the creator's membership role
    return {
      ...newHousehold,
      role: "ADMIN",
      is_approver: true,
    };
  } catch (error) {
    // If ANY query above failed, undo everything since BEGIN so no partial data is left behind
    await client.query("ROLLBACK");
    // Re-throw the error so Express 5 forwards it to our central errorHandler
    throw error;
  } finally {
    // ALWAYS release the client back to the pool so connections never leak
    client.release();
  }
}