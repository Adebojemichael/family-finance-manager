// Import our PostgreSQL connection pool
import pool from "../config/db.js";

// Verify that a category belongs to the exact same household before linking it to a transaction
export async function findCategoryInHousehold(categoryId, householdId) {
  const query = `
    SELECT id, name, type
    FROM categories
    WHERE id = $1 AND household_id = $2;
  `;

  const result = await pool.query(query, [categoryId, householdId]);
  return result.rows[0] || null;
}

// Fetch all transactions for a household, newest first
// Uses LEFT JOIN for categories so uncategorized transactions (category_id IS NULL) are still returned
export async function getHouseholdTransactions(householdId) {
  const query = `
    SELECT
      t.id,
      t.household_id,
      t.user_id,
      u.full_name AS recorded_by,
      t.category_id,
      c.name AS category_name,
      t.type,
      t.amount,
      t.description,
      t.transaction_date,
      t.created_at
    FROM transactions t
    JOIN users u ON t.user_id = u.id
    LEFT JOIN categories c ON t.category_id = c.id
    WHERE t.household_id = $1
    ORDER BY t.transaction_date DESC, t.id DESC;
  `;

  const result = await pool.query(query, [householdId]);
  return result.rows;
}

// Insert a new transaction and return the saved record
export async function createTransaction({
  household_id,
  user_id,
  category_id,
  type,
  amount,
  description,
  transaction_date,
}) {
  // COALESCE($7, CURRENT_DATE) uses the supplied date, or falls back to today in PostgreSQL
  const query = `
    INSERT INTO transactions (
      household_id,
      user_id,
      category_id,
      type,
      amount,
      description,
      transaction_date
    )
    VALUES ($1, $2, $3, $4, $5, $6, COALESCE($7, CURRENT_DATE))
    RETURNING
      id,
      household_id,
      user_id,
      category_id,
      type,
      amount,
      description,
      transaction_date,
      created_at;
  `;

  const values = [
    household_id,
    user_id,
    category_id ?? null,
    type,
    amount,
    description ?? null,
    transaction_date ?? null,
  ];

  const result = await pool.query(query, values);
  return result.rows[0];
}

// Compute total income, total expenses, and net balance for a household directly in SQL
export async function getHouseholdSummary(householdId) {
  // COALESCE ensures an empty household returns 0.00 instead of NULL
  const query = `
    SELECT
      COALESCE(SUM(CASE WHEN type = 'INCOME' THEN amount ELSE 0 END), 0)::NUMERIC(12, 2) AS total_income,
      COALESCE(SUM(CASE WHEN type = 'EXPENSE' THEN amount ELSE 0 END), 0)::NUMERIC(12, 2) AS total_expense,
      COALESCE(
        SUM(CASE WHEN type = 'INCOME' THEN amount ELSE -amount END),
        0
      )::NUMERIC(12, 2) AS net_balance,
      COUNT(*)::INTEGER AS transaction_count
    FROM transactions
    WHERE household_id = $1;
  `;

  const result = await pool.query(query, [householdId]);
  return result.rows[0];
}