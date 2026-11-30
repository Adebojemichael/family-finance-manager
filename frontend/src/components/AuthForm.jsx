import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { loginUser, registerUser } from "../api/auth";

function AuthForm({ initialMode = "login", onAuthSuccess }) {
  const [mode, setMode] = useState(initialMode);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === "register";

  // Keep form mode synced when navigating between /login and /register
  useEffect(() => {
    setMode(initialMode);
    setError("");
  }, [initialMode]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const result = isRegister
        ? await registerUser({ full_name: fullName, email, password })
        : await loginUser({ email, password });

      onAuthSuccess(result.token, result.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-vh-100 d-flex flex-column justify-content-center py-4 px-3">
      <div className="container" style={{ maxWidth: "28rem" }}>
        <div className="mb-4 mac-reveal" style={{ "--i": 0 }}>
          <Link
            to="/"
            className="d-inline-flex align-items-center gap-2 text-decoration-none text-dark fw-semibold small"
          >
            <i className="bi bi-arrow-left" />
            Back to home
          </Link>
        </div>

        <section className="mac-card p-4 p-md-5 mac-reveal" style={{ "--i": 1 }}>
          <div className="d-flex align-items-center gap-2 mb-3">
            <span className="mac-brand-mark">FF</span>
            <span className="fw-bold mac-heading">FamilyFinance</span>
          </div>

          <h1 className="h3 mac-display mb-1">
            {isRegister ? "Create an account" : "Welcome back"}
          </h1>
          <p className="mac-subtle small mb-4">
            {isRegister
              ? "Start tracking your household ledger in minutes."
              : "Sign in to manage your shared family finances."}
          </p>

          <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
            {isRegister && (
              <div>
                <label htmlFor="full-name" className="form-label fw-semibold small">
                  Full name
                </label>
                <input
                  id="full-name"
                  type="text"
                  className="form-control"
                  placeholder="e.g. Amaka Okafor"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
            )}

            <div>
              <label htmlFor="email" className="form-label fw-semibold small">
                Email address
              </label>
              <input
                id="email"
                type="email"
                className="form-control"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="form-label fw-semibold small">
                Password
              </label>
              <input
                id="password"
                type="password"
                className="form-control"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <div className="alert alert-danger rounded-4 py-2 px-3 small mb-0" role="alert">
                <i className="bi bi-exclamation-circle me-2" />
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn-mac btn-mac-primary w-100 mt-1"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span className="spinner-border spinner-border-sm" />
                  Please wait...
                </>
              ) : isRegister ? (
                <>
                  Create account
                  <i className="bi bi-arrow-right" />
                </>
              ) : (
                <>
                  Sign in
                  <i className="bi bi-arrow-right" />
                </>
              )}
            </button>
          </form>

          <p className="text-center mac-subtle small mt-4 mb-0">
            {isRegister ? "Already have an account?" : "Need an account?"}{" "}
            <Link
              to={isRegister ? "/login" : "/register"}
              className="fw-semibold text-dark"
            >
              {isRegister ? "Sign in" : "Sign up"}
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}

export default AuthForm;