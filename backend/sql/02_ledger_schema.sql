-- =============================================================================
-- Phase 3: Financial Ledger Tables (categories & transactions)
-- =============================================================================

-- 1. Categories table: custom income/expense buckets owned by each household
CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    -- Links the category to a specific household; deleting the household deletes its categories
    household_id INTEGER NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    name VARCHAR(60) NOT NULL,
    -- Restricts type strictly to INCOME or EXPENSE
    type VARCHAR(10) NOT NULL CHECK (type IN ('INCOME', 'EXPENSE')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Prevents duplicate category names of the same type inside the same household
    -- (e.g., two "Groceries" EXPENSE categories in Household 1)
    UNIQUE (household_id, name, type)
);

-- 2. Transactions table: every recorded income or expense entry in a household
CREATE TABLE IF NOT EXISTS transactions (
    id SERIAL PRIMARY KEY,
    -- Every transaction belongs to a household
    household_id INTEGER NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    -- Tracks which user logged the transaction; RESTRICT prevents deleting a user who has financial history
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    -- Optional category link; if a category is deleted later, the transaction stays intact with NULL category
    category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    -- Must be either INCOME or EXPENSE
    type VARCHAR(10) NOT NULL CHECK (type IN ('INCOME', 'EXPENSE')),
    -- NUMERIC(12, 2) stores exact decimal currency values (up to 9,999,999,999.99) with zero rounding bugs
    -- CHECK ensures amounts are always strictly positive (direction is controlled by 'type')
    amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    description VARCHAR(255),
    -- Date the money actually moved (defaults to today, allows backdating past receipts)
    transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Composite index for fast ledger queries (e.g., "show Household 1's transactions newest first")
CREATE INDEX IF NOT EXISTS idx_transactions_household_date
    ON transactions (household_id, transaction_date DESC);