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

      setName("");
      onHouseholdCreated(result.data);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="row g-4">
      {/* Left: Your Households List */}
      <div className="col-lg-7">
        <section className="mac-card p-4 h-100">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h2 className="h5 mac-heading mb-0">Your Households</h2>
            <span className="mac-badge-lime">{households.length} total</span>
          </div>

          {loading && (
            <div className="d-flex align-items-center gap-2 mac-subtle py-3">
              <span className="spinner-border spinner-border-sm" />
              Loading households...
            </div>
          )}

          {error && (
            <div className="alert alert-danger rounded-4 py-2 px-3 small" role="alert">
              {error}
            </div>
          )}

          {!loading && !error && households.length === 0 && (
            <div className="p-4 rounded-4 text-center" style={{ backgroundColor: "var(--mac-muted)" }}>
              <i className="bi bi-house-add fs-2 d-block mb-2" />
              <p className="fw-semibold mb-1">No household yet</p>
              <p className="mac-subtle small mb-0">
                Create your first household using the form to start tracking family finances.
              </p>
            </div>
          )}

          {households.length > 0 && (
            <div className="d-flex flex-column gap-2">
              {households.map((household) => {
                const isSelected = String(household.id) === String(selectedHouseholdId);

                return (
                  <button
                    key={household.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelectHousehold(household.id)}
                    className="d-flex align-items-center justify-content-between w-100 text-start p-3 rounded-4 border"
                    style={{
                      backgroundColor: isSelected ? "var(--mac-ink)" : "#ffffff",
                      color: isSelected ? "#ffffff" : "var(--mac-ink)",
                      borderColor: isSelected ? "var(--mac-ink)" : "var(--mac-border-subtle)",
                      transition: "all 0.2s ease",
                    }}
                  >
                    <div className="d-flex align-items-center gap-3 min-w-0">
                      <span
                        className="d-grid flex-shrink-0"
                        style={{
                          placeItems: "center",
                          width: "2.4rem",
                          height: "2.4rem",
                          borderRadius: "0.75rem",
                          backgroundColor: isSelected
                            ? "var(--mac-primary)"
                            : "var(--mac-muted)",
                          color: "var(--mac-ink)",
                        }}
                      >
                        <i className="bi bi-house-door-fill" />
                      </span>
                      <div className="min-w-0">
                        <div className="fw-semibold text-truncate">{household.name}</div>
                        <div
                          className="small"
                          style={{
                            color: isSelected
                              ? "rgba(255,255,255,0.65)"
                              : "var(--mac-text-subtle)",
                          }}
                        >
                          {household.currency_code} · {household.role}
                        </div>
                      </div>
                    </div>

                    {isSelected && (
                      <span className="mac-badge-lime flex-shrink-0">
                        <i className="bi bi-check2" />
                        Active
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Right: Create New Household */}
      <div className="col-lg-5">
        <section className="mac-card p-4 h-100">
          <h3 className="h5 mac-heading mb-1">Create a Household</h3>
          <p className="mac-subtle small mb-3">
            Set up a shared space for a family budget or group pool.
          </p>

          <form onSubmit={handleCreateSubmit} className="d-flex flex-column gap-3">
            <div>
              <label htmlFor="household-name" className="form-label fw-semibold small">
                Household name
              </label>
              <input
                id="household-name"
                type="text"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Adeboje Family Budget"
                required
              />
            </div>

            <div>
              <label htmlFor="household-currency" className="form-label fw-semibold small">
                Currency
              </label>
              <select
                id="household-currency"
                className="form-select"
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
              <div className="alert alert-danger rounded-4 py-2 px-3 small mb-0" role="alert">
                {formError}
              </div>
            )}

            <button
              type="submit"
              className="btn-mac btn-mac-primary w-100"
              disabled={submitting}
            >
              <i className="bi bi-plus-lg" />
              {submitting ? "Creating..." : "Create household"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

export default HouseholdPanel;