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

    // Return the newly created household object
    return newHousehold;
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