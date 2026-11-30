import { useEffect, useState } from "react";
import MembersSection from "./MembersSection";
import {
  getHouseholdSummary,
  getCategories,
  createCategory,
  getTransactions,
  createTransaction,
} from "../api/ledger";

// Format PostgreSQL NUMERIC strings (e.g. "204499.50") using the household's currency code
function formatCurrency(amount, currencyCode) {
  const numericValue = Number(amount || 0);

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: currencyCode || "NGN",
    minimumFractionDigits: 2,
  }).format(numericValue);
}

// Extract YYYY-MM-DD safely without browser timezone shifting the date by a day
function formatDate(dateValue) {
  if (!dateValue) return "-";
  return String(dateValue).slice(0, 10);
}

function LedgerDashboard({ household }) {
  // Core ledger data fetched from PostgreSQL
  const [summary, setSummary] = useState(null);
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  // Category creation form state
  const [catName, setCatName] = useState("");
  const [catType, setCatType] = useState("EXPENSE");
  const [catSubmitting, setCatSubmitting] = useState(false);
  const [catError, setCatError] = useState("");

  // Transaction creation form state
  const [txType, setTxType] = useState("EXPENSE");
  const [txAmount, setTxAmount] = useState("");
  const [txCategoryId, setTxCategoryId] = useState("");
  const [txDescription, setTxDescription] = useState("");
  const [txDate, setTxDate] = useState("");
  const [txSubmitting, setTxSubmitting] = useState(false);
  const [txError, setTxError] = useState("");

  // Load summary, categories, and transactions in parallel whenever the active household changes
  useEffect(() => {
    let cancelled = false;

    async function loadLedger() {
      setLoading(true);
      setLoadError("");
      setCatError("");
      setTxError("");
      setTxCategoryId("");

      try {
        const [summaryRes, categoriesRes, transactionsRes] = await Promise.all([
          getHouseholdSummary(household.id),
          getCategories(household.id),
          getTransactions(household.id),
        ]);

        if (cancelled) return;

        setSummary(summaryRes.data);
        setCategories(categoriesRes.data);
        setTransactions(transactionsRes.data);
      } catch (err) {
        if (!cancelled) {
          setLoadError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadLedger();

    return () => {
      cancelled = true;
    };
  }, [household.id]);

  // Only show categories matching the currently selected transaction type (INCOME vs EXPENSE)
  const matchingCategories = categories.filter((cat) => cat.type === txType);

  function handleTxTypeChange(newType) {
    setTxType(newType);
    // Clear selected category so a mismatched INCOME/EXPENSE category cannot be submitted
    setTxCategoryId("");
  }

  async function handleCreateCategory(event) {
    event.preventDefault();
    setCatError("");
    setCatSubmitting(true);

    try {
      const result = await createCategory(household.id, {
        name: catName,
        type: catType,
      });

      setCategories((prev) => [...prev, result.data]);
      setCatName("");
    } catch (err) {
      setCatError(err.message);
    } finally {
      setCatSubmitting(false);
    }
  }

  async function handleCreateTransaction(event) {
    event.preventDefault();
    setTxError("");
    setTxSubmitting(true);

    // Build payload matching our backend Zod schema (numbers for amount/category_id; omit empty optional strings)
    const payload = {
      type: txType,
      amount: Number(txAmount),
      category_id: txCategoryId ? Number(txCategoryId) : null,
    };

    if (txDescription.trim()) {
      payload.description = txDescription.trim();
    }

    if (txDate) {
      payload.transaction_date = txDate;
    }

    try {
      await createTransaction(household.id, payload);

      // Re-fetch transactions and summary from PostgreSQL so totals and JOIN fields stay exact
      const [summaryRes, transactionsRes] = await Promise.all([
        getHouseholdSummary(household.id),
        getTransactions(household.id),
      ]);

      setSummary(summaryRes.data);
      setTransactions(transactionsRes.data);

      // Reset form inputs after saving
      setTxAmount("");
      setTxCategoryId("");
      setTxDescription("");
      setTxDate("");
    } catch (err) {
      setTxError(err.message);
    } finally {
      setTxSubmitting(false);
    }
  }

  return (
    <div className="ledger-dashboard">
      <header className="ledger-header">
        <h2>{household.name}</h2>
        <p className="ledger-meta">
          Currency: {household.currency_code} | Role: {household.role}
        </p>
      </header>

      {loading && <p>Loading ledger...</p>}

      {loadError && (
        <p className="form-error" role="alert">
          {loadError}
        </p>
      )}

      {!loading && !loadError && (
        <>
          {/* 1. Live Household Summary */}
          <section className="summary-section" aria-label="Household balance summary">
            <h3>Balance Summary</h3>
            <dl className="summary-grid">
              <div className="summary-card">
                <dt>Total Income</dt>
                <dd>{formatCurrency(summary?.total_income, household.currency_code)}</dd>
              </div>
              <div className="summary-card">
                <dt>Total Expenses</dt>
                <dd>{formatCurrency(summary?.total_expense, household.currency_code)}</dd>
              </div>
              <div className="summary-card">
                <dt>Net Balance</dt>
                <dd>{formatCurrency(summary?.net_balance, household.currency_code)}</dd>
              </div>
              <div className="summary-card">
                <dt>Transactions</dt>
                <dd>{summary?.transaction_count ?? 0}</dd>
              </div>
            </dl>
          </section>

          {/* 2. Categories Section */}
          <section className="categories-section">
            <h3>Categories</h3>

            {categories.length === 0 ? (
              <p className="empty-state">No categories yet. Add one below (optional).</p>
            ) : (
              <ul className="category-list">
                {categories.map((cat) => (
                  <li key={cat.id} className="category-item">
                    <span>{cat.name}</span>{" "}
                    <span className="category-badge">({cat.type})</span>
                  </li>
                ))}
              </ul>
            )}

            <form className="category-form" onSubmit={handleCreateCategory}>
              <div className="form-group">
                <label htmlFor="category-name">New category</label>
                <input
                  id="category-name"
                  type="text"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="e.g. Groceries, Salary, Power"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="category-type">Type</label>
                <select
                  id="category-type"
                  value={catType}
                  onChange={(e) => setCatType(e.target.value)}
                >
                  <option value="EXPENSE">EXPENSE</option>
                  <option value="INCOME">INCOME</option>
                </select>
              </div>

              {catError && (
                <p className="form-error" role="alert">
                  {catError}
                </p>
              )}

              <button type="submit" disabled={catSubmitting}>
                {catSubmitting ? "Adding..." : "Add category"}
              </button>
            </form>
          </section>

          {/* 3. Record New Transaction Form */}
          <section className="transaction-create-section">
            <h3>Record Transaction</h3>

            <form className="transaction-form" onSubmit={handleCreateTransaction}>
              <div className="form-group">
                <label htmlFor="tx-type">Type</label>
                <select
                  id="tx-type"
                  value={txType}
                  onChange={(e) => handleTxTypeChange(e.target.value)}
                >
                  <option value="EXPENSE">EXPENSE</option>
                  <option value="INCOME">INCOME</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="tx-amount">Amount ({household.currency_code})</label>
                <input
                  id="tx-amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={txAmount}
                  onChange={(e) => setTxAmount(e.target.value)}
                  placeholder="0.00"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="tx-category">Category (optional)</label>
                <select
                  id="tx-category"
                  value={txCategoryId}
                  onChange={(e) => setTxCategoryId(e.target.value)}
                >
                  <option value="">Uncategorized</option>
                  {matchingCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="tx-description">Description (optional)</label>
                <input
                  id="tx-description"
                  type="text"
                  value={txDescription}
                  onChange={(e) => setTxDescription(e.target.value)}
                  placeholder="e.g. Monthly pool deposit or groceries"
                />
              </div>

              <div className="form-group">
                <label htmlFor="tx-date">Date (optional, defaults to today)</label>
                <input
                  id="tx-date"
                  type="date"
                  value={txDate}
                  onChange={(e) => setTxDate(e.target.value)}
                />
              </div>

              {txError && (
                <p className="form-error" role="alert">
                  {txError}
                </p>
              )}

              <button type="submit" disabled={txSubmitting}>
                {txSubmitting ? "Saving..." : "Save transaction"}
              </button>
            </form>
          </section>

          {/* 4. Transactions Ledger Table */}
          <section className="transactions-list-section">
            <h3>Transaction History</h3>

            {transactions.length === 0 ? (
              <p className="empty-state">No transactions recorded in this household yet.</p>
            ) : (
              <table className="transactions-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Category</th>
                    <th>Description</th>
                    <th>Recorded By</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx.id} className={`tx-row tx-${tx.type.toLowerCase()}`}>
                      <td>{formatDate(tx.transaction_date)}</td>
                      <td>{tx.type}</td>
                      <td>{tx.category_name || "Uncategorized"}</td>
                      <td>{tx.description || "-"}</td>
                      <td>{tx.recorded_by}</td>
                      <td>{formatCurrency(tx.amount, household.currency_code)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
          {/* 5. Household Members (Admin Invite + Member List) */}
          <MembersSection household={household} />
        </>
      )}
    </div>
  );
}

export default LedgerDashboard;