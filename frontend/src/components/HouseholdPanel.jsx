import { useState } from "react";
import { createHousehold } from "../api/households";

const CURRENCY_OPTIONS = ["NGN", "USD", "CAD", "GBP", "EUR"];

function HouseholdPanel({
  households,
  selectedHouseholdId,
  onSelectHousehold,
  onHouseholdCreated,
  loading,
  error,
}) {
  // Controlled inputs for the "Create household" form
  const [name, setName] = useState("");
  const [currencyCode, setCurrencyCode] = useState("NGN");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  async function handleCreateSubmit(event) {
    event.preventDefault();
    setFormError("");
    setSubmitting(true);

    try {
      const result = await createHousehold({
        name,
        currency_code: currencyCode,
      });

      // Clear the input and notify App.jsx so the new household appears and gets selected
      setName("");
      onHouseholdCreated(result.data);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <aside className="household-panel">
      <section className="household-list-section">
        <h2>Your households</h2>

        {loading && <p>Loading households...</p>}

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        {!loading && !error && households.length === 0 && (
          <p className="empty-state">
            You do not belong to any household yet. Create one below to start tracking finances.
          </p>
        )}

        {households.length > 0 && (
          <ul className="household-list">
            {households.map((household) => {
              const isSelected = household.id === selectedHouseholdId;

              return (
                <li key={household.id} className="household-item">
                  <button
                    type="button"
                    className={
                      isSelected
                        ? "household-button is-active"
                        : "household-button"
                    }
                    aria-pressed={isSelected}
                    onClick={() => onSelectHousehold(household.id)}
                  >
                    <span className="household-name">{household.name}</span>{" "}
                    <span className="household-meta">
                      ({household.currency_code} - {household.role})
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="household-create-section">
        <h3>Create a household</h3>

        <form className="household-form" onSubmit={handleCreateSubmit}>
          <div className="form-group">
            <label htmlFor="household-name">Household name</label>
            <input
              id="household-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Adeboje Family Budget"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="household-currency">Currency</label>
            <select
              id="household-currency"
              value={currencyCode}
              onChange={(e) => setCurrencyCode(e.target.value)}
            >
              {CURRENCY_OPTIONS.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </div>

          {formError && (
            <p className="form-error" role="alert">
              {formError}
            </p>
          )}

          <button type="submit" disabled={submitting}>
            {submitting ? "Creating..." : "Create household"}
          </button>
        </form>
      </section>
    </aside>
  );
}

export default HouseholdPanel;