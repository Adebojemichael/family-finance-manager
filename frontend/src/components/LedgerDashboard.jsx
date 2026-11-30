import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getHouseholdSummary,
  getCategories,
  createCategory,
  getTransactions,
  createTransaction,
} from "../api/ledger";

function formatCurrency(amount, currencyCode) {
  const numericValue = Number(amount || 0);

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: currencyCode || "NGN",
    minimumFractionDigits: 2,
  }).format(numericValue);
}

function formatDate(dateValue) {
  if (!dateValue) return "-";
  return String(dateValue).slice(0, 10);
}

function LedgerDashboard({ household, view = "overview" }) {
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
  const [txSuccess, setTxSuccess] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadLedger() {
      setLoading(true);
      setLoadError("");
      setCatError("");
      setTxError("");
      setTxSuccess("");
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

  const matchingCategories = categories.filter((cat) => cat.type === txType);

  function handleTxTypeChange(newType) {
    setTxType(newType);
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
    setTxSuccess("");
    setTxSubmitting(true);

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

      const [summaryRes, transactionsRes] = await Promise.all([
        getHouseholdSummary(household.id),
        getTransactions(household.id),
      ]);

      setSummary(summaryRes.data);
      setTransactions(transactionsRes.data);

      setTxAmount("");
      setTxCategoryId("");
      setTxDescription("");
      setTxDate("");
      setTxSuccess("Transaction saved to ledger.");
    } catch (err) {
      setTxError(err.message);
    } finally {
      setTxSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="mac-card p-5 text-center mac-subtle">
        <span className="spinner-border spinner-border-sm me-2" />
        Loading {household.name} ledger...
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="alert alert-danger rounded-4" role="alert">
        {loadError}
      </div>
    );
  }

  const totalIncome = Number(summary?.total_income || 0);
  const totalExpense = Number(summary?.total_expense || 0);
  const maxBar = Math.max(totalIncome, totalExpense, 1);
  const incomePct = Math.max(12, Math.round((totalIncome / maxBar) * 100));
  const expensePct = Math.max(12, Math.round((totalExpense / maxBar) * 100));

  const recentTransactions = transactions.slice(0, 5);
  const incomeCategories = categories.filter((c) => c.type === "INCOME");
  const expenseCategories = categories.filter((c) => c.type === "EXPENSE");

  /* =========================================================
     VIEW 1: OVERVIEW (/overview)
     ========================================================= */
  if (view === "overview") {
    return (
      <div key="overview" className="d-flex flex-column gap-4">
        {/* Dark MAC Net Balance Hero Card */}
        <section className="mac-panel-dark p-4 p-md-5 mac-reveal" style={{ "--i": 0 }}>
          <div className="row g-4 align-items-end">
            <div className="col-lg-8">
              <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                <span className="mac-badge-lime">
                  <i className="bi bi-house-door-fill" />
                  {household.name}
                </span>
                <span className="badge rounded-pill text-bg-dark border border-secondary px-3 py-2">
                  {household.currency_code} · {household.role}
                </span>
              </div>

              <div className="small text-white-50">Net Household Balance</div>
              <div className="display-5 fw-bold mac-num text-white mt-1 mb-4">
                {formatCurrency(summary?.net_balance, household.currency_code)}
              </div>

              <div className="d-flex flex-wrap gap-2">
                <Link to="/transactions" className="btn-mac btn-mac-sm btn-mac-primary">
                  <i className="bi bi-plus-lg" />
                  Record transaction
                </Link>
                <Link to="/categories" className="btn-mac btn-mac-sm btn-mac-outline-light">
                  <i className="bi bi-tags" />
                  Categories
                </Link>
                <Link to="/members" className="btn-mac btn-mac-sm btn-mac-outline-light">
                  <i className="bi bi-people" />
                  Members
                </Link>
              </div>
            </div>

            {/* Animated Live Income vs Expense Visual Bars */}
            <div className="col-lg-4">
              <div
                className="d-flex align-items-end justify-content-around gap-3 px-3 pt-3 pb-2 rounded-4"
                style={{
                  height: "145px",
                  backgroundColor: "rgba(255, 255, 255, 0.05)",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                }}
              >
                <div className="d-flex flex-column align-items-center h-100 justify-content-end flex-fill">
                  <div
                    className="w-100 rounded-3 mac-bar"
                    style={{
                      "--i": 0,
                      height: `${incomePct}%`,
                      backgroundColor: "var(--mac-primary)",
                    }}
                  />
                  <span className="small text-white-50 mt-2">Income</span>
                </div>
                <div className="d-flex flex-column align-items-center h-100 justify-content-end flex-fill">
                  <div
                    className="w-100 rounded-3 mac-bar"
                    style={{
                      "--i": 1,
                      height: `${expensePct}%`,
                      backgroundColor: "var(--mac-danger)",
                    }}
                  />
                  <span className="small text-white-50 mt-2">Expenses</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3 Summary Stat Cards */}
        <div className="row g-3 g-md-4">
          <div className="col-md-4 mac-reveal" style={{ "--i": 1 }}>
            <div className="mac-card mac-card-hover p-4 h-100">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="small fw-semibold mac-subtle">Total Income</span>
                <span className="mac-badge-lime">
                  <i className="bi bi-arrow-down-left" />
                </span>
              </div>
              <div className="h3 fw-bold mac-num mb-0">
                {formatCurrency(summary?.total_income, household.currency_code)}
              </div>
            </div>
          </div>

          <div className="col-md-4 mac-reveal" style={{ "--i": 2 }}>
            <div className="mac-card mac-card-hover p-4 h-100">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="small fw-semibold mac-subtle">Total Expenses</span>
                <span className="mac-badge-danger">
                  <i className="bi bi-arrow-up-right" />
                </span>
              </div>
              <div className="h3 fw-bold mac-num mb-0" style={{ color: "var(--mac-danger)" }}>
                {formatCurrency(summary?.total_expense, household.currency_code)}
              </div>
            </div>
          </div>

          <div className="col-md-4 mac-reveal" style={{ "--i": 3 }}>
            <div className="mac-card mac-card-hover p-4 h-100">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="small fw-semibold mac-subtle">Recorded Entries</span>
                <span className="badge rounded-pill text-bg-light border px-3 py-2">
                  <i className="bi bi-receipt" />
                </span>
              </div>
              <div className="h3 fw-bold mac-num mb-0">
                {summary?.transaction_count ?? 0}
              </div>
            </div>
          </div>
        </div>

        {/* Recent Transactions Snapshot */}
        <section className="mac-card p-4 mac-reveal" style={{ "--i": 4 }}>
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h2 className="h5 mac-heading mb-0">Recent Activity</h2>
            <Link to="/transactions" className="small fw-semibold text-dark text-decoration-none">
              View all <i className="bi bi-arrow-right ms-1" />
            </Link>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="p-4 rounded-4 text-center" style={{ backgroundColor: "var(--mac-muted)" }}>
              <p className="fw-semibold mb-1">No transactions yet</p>
              <p className="mac-subtle small mb-3">
                Log your first income or expense to bring this ledger to life.
              </p>
              <Link to="/transactions" className="btn-mac btn-mac-sm btn-mac-primary">
                <i className="bi bi-plus-lg" />
                Record transaction
              </Link>
            </div>
          ) : (
            <div className="d-flex flex-column gap-2">
              {recentTransactions.map((tx) => {
                const isIncome = tx.type === "INCOME";
                return (
                  <div
                    key={tx.id}
                    className="d-flex align-items-center justify-content-between gap-3 p-3 rounded-4 border"
                    style={{ borderColor: "var(--mac-border-subtle)" }}
                  >
                    <div className="d-flex align-items-center gap-3 min-w-0">
                      <span
                        className="d-grid flex-shrink-0"
                        style={{
                          placeItems: "center",
                          width: "2.5rem",
                          height: "2.5rem",
                          borderRadius: "0.85rem",
                          backgroundColor: isIncome
                            ? "var(--mac-primary-soft)"
                            : "rgba(232, 87, 58, 0.12)",
                          color: isIncome ? "var(--mac-ink)" : "var(--mac-danger)",
                        }}
                      >
                        <i className={`bi ${isIncome ? "bi-arrow-down-left" : "bi-arrow-up-right"}`} />
                      </span>
                      <div className="min-w-0">
                        <div className="fw-semibold text-truncate">
                          {tx.description || tx.category_name || tx.type}
                        </div>
                        <div className="small mac-subtle text-truncate">
                          {tx.category_name || "Uncategorized"} · {formatDate(tx.transaction_date)} · {tx.recorded_by}
                        </div>
                      </div>
                    </div>

                    <div
                      className="fw-bold mac-num flex-shrink-0"
                      style={{ color: isIncome ? "var(--mac-primary-darker)" : "var(--mac-danger)" }}
                    >
                      {isIncome ? "+" : "-"}
                      {formatCurrency(tx.amount, household.currency_code)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    );
  }

  /* =========================================================
     VIEW 2: TRANSACTIONS (/transactions)
     ========================================================= */
  if (view === "transactions") {
    return (
      <div key="transactions" className="d-flex flex-column gap-4">
        <div className="d-flex flex-wrap align-items-end justify-content-between gap-2 mac-reveal" style={{ "--i": 0 }}>
          <div>
            <span className="mac-badge-lime mb-2">
              <i className="bi bi-arrow-left-right" />
              {household.name}
            </span>
            <h1 className="h2 mac-display mb-0">Transactions Ledger</h1>
          </div>
          <div className="fw-bold mac-num">
            Balance: {formatCurrency(summary?.net_balance, household.currency_code)}
          </div>
        </div>

        <div className="row g-4">
          {/* Record New Transaction Form */}
          <div className="col-lg-4 mac-reveal" style={{ "--i": 1 }}>
            <section className="mac-card p-4">
              <h2 className="h5 mac-heading mb-3">Record Transaction</h2>

              <form onSubmit={handleCreateTransaction} className="d-flex flex-column gap-3">
                {/* Quick Toggle Pills for EXPENSE / INCOME */}
                <div className="d-grid gap-2" style={{ gridTemplateColumns: "1fr 1fr" }}>
                  <button
                    type="button"
                    onClick={() => handleTxTypeChange("EXPENSE")}
                    className={`btn-mac btn-mac-sm ${
                      txType === "EXPENSE" ? "btn-mac-dark" : "btn-mac-outline"
                    }`}
                  >
                    Expense
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTxTypeChange("INCOME")}
                    className={`btn-mac btn-mac-sm ${
                      txType === "INCOME" ? "btn-mac-primary" : "btn-mac-outline"
                    }`}
                  >
                    Income
                  </button>
                </div>

                <div>
                  <label htmlFor="tx-amount" className="form-label fw-semibold small">
                    Amount ({household.currency_code})
                  </label>
                  <input
                    id="tx-amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    className="form-control"
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    placeholder="0.00"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="tx-category" className="form-label fw-semibold small">
                    Category (optional)
                  </label>
                  <select
                    id="tx-category"
                    className="form-select"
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

                <div>
                  <label htmlFor="tx-description" className="form-label fw-semibold small">
                    Description (optional)
                  </label>
                  <input
                    id="tx-description"
                    type="text"
                    className="form-control"
                    value={txDescription}
                    onChange={(e) => setTxDescription(e.target.value)}
                    placeholder="e.g. Monthly groceries or rent"
                  />
                </div>

                <div>
                  <label htmlFor="tx-date" className="form-label fw-semibold small">
                    Date (defaults to today)
                  </label>
                  <input
                    id="tx-date"
                    type="date"
                    className="form-control"
                    value={txDate}
                    onChange={(e) => setTxDate(e.target.value)}
                  />
                </div>

                {txError && (
                  <div className="alert alert-danger rounded-4 py-2 px-3 small mb-0" role="alert">
                    {txError}
                  </div>
                )}

                {txSuccess && (
                  <div className="alert alert-success rounded-4 py-2 px-3 small mb-0" role="status">
                    <i className="bi bi-check-circle me-2" />
                    {txSuccess}
                  </div>
                )}

                <button
                  type="submit"
                  className="btn-mac btn-mac-primary w-100"
                  disabled={txSubmitting}
                >
                  <i className="bi bi-check2-circle" />
                  {txSubmitting ? "Saving..." : "Save transaction"}
                </button>
              </form>
            </section>
          </div>

          {/* Transaction History (Cards on Mobile, Table on Desktop) */}
          <div className="col-lg-8 mac-reveal" style={{ "--i": 2 }}>
            <section className="mac-card p-4 h-100">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <h2 className="h5 mac-heading mb-0">Transaction History</h2>
                <span className="mac-subtle small fw-semibold">
                  {transactions.length} entries
                </span>
              </div>

              {transactions.length === 0 ? (
                <p className="mac-subtle mb-0">
                  No transactions recorded in this household yet.
                </p>
              ) : (
                <>
                  {/* Mobile Card List (< 768px) */}
                  <div className="d-flex flex-column gap-2 d-md-none">
                    {transactions.map((tx) => {
                      const isIncome = tx.type === "INCOME";
                      return (
                        <div
                          key={tx.id}
                          className="p-3 rounded-4 border"
                          style={{ borderColor: "var(--mac-border-subtle)" }}
                        >
                          <div className="d-flex justify-content-between align-items-start gap-2">
                            <div className="fw-semibold">
                              {tx.description || tx.category_name || tx.type}
                            </div>
                            <div
                              className="fw-bold mac-num"
                              style={{
                                color: isIncome ? "var(--mac-primary-darker)" : "var(--mac-danger)",
                              }}
                            >
                              {isIncome ? "+" : "-"}
                              {formatCurrency(tx.amount, household.currency_code)}
                            </div>
                          </div>
                          <div className="small mac-subtle mt-1">
                            {tx.category_name || "Uncategorized"} · {formatDate(tx.transaction_date)} · {tx.recorded_by}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Desktop Table (>= 768px) */}
                  <div className="table-responsive d-none d-md-block">
                    <table className="table align-middle mb-0">
                      <thead>
                        <tr className="small mac-subtle">
                          <th>Date</th>
                          <th>Type</th>
                          <th>Category</th>
                          <th>Description</th>
                          <th>By</th>
                          <th className="text-end">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {transactions.map((tx) => {
                          const isIncome = tx.type === "INCOME";
                          return (
                            <tr key={tx.id}>
                              <td className="small mac-num">{formatDate(tx.transaction_date)}</td>
                              <td>
                                <span className={isIncome ? "mac-badge-lime" : "mac-badge-danger"}>
                                  {tx.type}
                                </span>
                              </td>
                              <td className="small">{tx.category_name || "Uncategorized"}</td>
                              <td className="small">{tx.description || "-"}</td>
                              <td className="small mac-subtle">{tx.recorded_by}</td>
                              <td
                                className="text-end fw-bold mac-num"
                                style={{
                                  color: isIncome
                                    ? "var(--mac-primary-darker)"
                                    : "var(--mac-danger)",
                                }}
                              >
                                {isIncome ? "+" : "-"}
                                {formatCurrency(tx.amount, household.currency_code)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </section>
          </div>
        </div>
      </div>
    );
  }

  /* =========================================================
     VIEW 3: CATEGORIES (/categories)
     ========================================================= */
  return (
    <div key="categories" className="d-flex flex-column gap-4">
      <div className="mac-reveal" style={{ "--i": 0 }}>
        <span className="mac-badge-lime mb-2">
          <i className="bi bi-tags-fill" />
          {household.name}
        </span>
        <h1 className="h2 mac-display mb-0">Categories</h1>
      </div>

      <div className="row g-4">
        {/* Add Category Form */}
        <div className="col-lg-5 mac-reveal" style={{ "--i": 1 }}>
          <section className="mac-card p-4">
            <h2 className="h5 mac-heading mb-1">Add Category</h2>
            <p className="mac-subtle small mb-3">
              Organize household spending and income streams.
            </p>

            <form onSubmit={handleCreateCategory} className="d-flex flex-column gap-3">
              <div>
                <label htmlFor="category-name" className="form-label fw-semibold small">
                  Category name
                </label>
                <input
                  id="category-name"
                  type="text"
                  className="form-control"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="e.g. Groceries, Salary, Power"
                  required
                />
              </div>

              <div>
                <label htmlFor="category-type" className="form-label fw-semibold small">
                  Type
                </label>
                <select
                  id="category-type"
                  className="form-select"
                  value={catType}
                  onChange={(e) => setCatType(e.target.value)}
                >
                  <option value="EXPENSE">EXPENSE</option>
                  <option value="INCOME">INCOME</option>
                </select>
              </div>

              {catError && (
                <div className="alert alert-danger rounded-4 py-2 px-3 small mb-0" role="alert">
                  {catError}
                </div>
              )}

              <button
                type="submit"
                className="btn-mac btn-mac-primary w-100"
                disabled={catSubmitting}
              >
                <i className="bi bi-plus-lg" />
                {catSubmitting ? "Adding..." : "Add category"}
              </button>
            </form>
          </section>
        </div>

        {/* Categories List Grouped by Type */}
        <div className="col-lg-7 mac-reveal" style={{ "--i": 2 }}>
          <section className="mac-card p-4 h-100">
            <h2 className="h5 mac-heading mb-3">Household Categories</h2>

            {categories.length === 0 ? (
              <p className="mac-subtle mb-0">
                No categories yet. Add your first income or expense category on the left.
              </p>
            ) : (
              <div className="d-flex flex-column gap-4">
                <div>
                  <div className="small fw-semibold mac-subtle mb-2">
                    EXPENSE CATEGORIES ({expenseCategories.length})
                  </div>
                  <div className="d-flex flex-wrap gap-2">
                    {expenseCategories.length === 0 ? (
                      <span className="small mac-subtle">None yet</span>
                    ) : (
                      expenseCategories.map((cat) => (
                        <span key={cat.id} className="mac-badge-danger">
                          <i className="bi bi-tag-fill" />
                          {cat.name}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                <div>
                  <div className="small fw-semibold mac-subtle mb-2">
                    INCOME CATEGORIES ({incomeCategories.length})
                  </div>
                  <div className="d-flex flex-wrap gap-2">
                    {incomeCategories.length === 0 ? (
                      <span className="small mac-subtle">None yet</span>
                    ) : (
                      incomeCategories.map((cat) => (
                        <span key={cat.id} className="mac-badge-lime">
                          <i className="bi bi-tag-fill" />
                          {cat.name}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default LedgerDashboard;