import { useState } from "react";
import { loginUser, registerUser } from "../api/auth";

function AuthForm({ onAuthSuccess }) {
  // Toggle between "login" and "register" modes
  const [mode, setMode] = useState("login");

  // Controlled form inputs
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Request feedback state
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === "register";

  function handleToggleMode() {
    setMode(isRegister ? "login" : "register");
    setError("");
  }

  async function handleSubmit(event) {
    // Prevent the browser from reloading the page on form submission
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const result = isRegister
        ? await registerUser({ full_name: fullName, email, password })
        : await loginUser({ email, password });

      // Hand the verified JWT and user profile up to App.jsx
      onAuthSuccess(result.token, result.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-section">
      <h1>Family Finance Manager</h1>
      <h2>{isRegister ? "Create an account" : "Log in"}</h2>

      <form className="auth-form" onSubmit={handleSubmit}>
        {isRegister && (
          <div className="form-group">
            <label htmlFor="full-name">Full name</label>
            <input
              id="full-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>
        )}

        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" disabled={submitting}>
          {submitting
            ? "Please wait..."
            : isRegister
              ? "Sign up"
              : "Log in"}
        </button>
      </form>

      <p className="auth-toggle">
        {isRegister ? "Already have an account?" : "Need an account?"}{" "}
        <button type="button" onClick={handleToggleMode}>
          {isRegister ? "Log in" : "Sign up"}
        </button>
      </p>
    </section>
  );
}

export default AuthForm;