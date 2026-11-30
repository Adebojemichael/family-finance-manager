// Import the database functions from the transaction service
import {
  findCategoryInHousehold,
  getHouseholdTransactions,
  createTransaction,
  getHouseholdSummary,
} from "../services/transaction.service.js";
// Import the Zod schema to validate incoming transaction data
import { createTransactionSchema } from "../validators/transaction.validator.js";

// Controller for GET /api/households/:householdId/transactions
export async function handleGetTransactions(req, res) {
  // req.householdId was already validated and attached by requireHouseholdMember
  const transactions = await getHouseholdTransactions(req.householdId);

  // Return 200 (OK) with the transaction count and ledger list
  res.status(200).json({
    status: "ok",
    count: transactions.length,
    data: transactions,
  });
}

// Controller for POST /api/households/:householdId/transactions
export async function handleCreateTransaction(req, res) {
  // Step 1: Validate incoming JSON fields with Zod
  const parsed = createTransactionSchema.safeParse(req.body);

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

  const { type, amount, category_id, description, transaction_date } = parsed.data;

  // Step 2: If a category_id was provided, verify it exists in THIS household and matches the type
  if (category_id) {
    const category = await findCategoryInHousehold(category_id, req.householdId);

    if (!category) {
      return res.status(404).json({
        status: "error",
        message: "Category not found in this household",
      });
    }

    // Prevent logging an INCOME transaction under an EXPENSE category (or vice versa)
    if (category.type !== type) {
      return res.status(400).json({
        status: "error",
        message: `Category "${category.name}" is an ${category.type} category and cannot be used for ${type}`,
      });
    }
  }

  // Step 3: Save the transaction using req.householdId (from middleware) and req.user.userId (from JWT)
  const newTransaction = await createTransaction({
    household_id: req.householdId,
    user_id: req.user.userId,
    category_id,
    type,
    amount,
    description,
    transaction_date,
  });

  // Return 201 (Created) with the saved transaction
  res.status(201).json({
    status: "ok",
    data: newTransaction,
  });
}

// Controller for GET /api/households/:householdId/summary
export async function handleGetSummary(req, res) {
  const summary = await getHouseholdSummary(req.householdId);

  // Return 200 (OK) with aggregated totals for this household
  res.status(200).json({
    status: "ok",
    data: {
      household_id: req.householdId,
      ...summary,
    },
  });
}