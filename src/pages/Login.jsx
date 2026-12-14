import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import "./AuthPages.css";

function Login() {
  const { user, loading: authLoading, authError, login, clearAuthError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = location.state?.from || "/recommendations";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!authLoading && user) {
      navigate(redirectTo, { replace: true });
    }
  }, [authLoading, user, navigate, redirectTo]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    clearAuthError();

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError("Please enter email and password.");
      return;
    }

    setSubmitting(true);
    const result = await login(cleanEmail, password);
    setSubmitting(false);

    if (!result.success) {
      setError(result.message || "Unable to log in.");
      return;
    }

    setSuccess("Welcome back! Redirecting to your dashboard...");
    navigate(redirectTo, { replace: true });
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <p className="auth-eyebrow">AI-VERSE DEMO ACCOUNT</p>
        <h1>Welcome Back</h1>
        <p className="auth-subtitle">
          Log in to access your saved tools, search history, and personalized AI dashboard.
          Stored locally in this browser (demo mode).
        </p>

        {authError && !error && (
          <p className="auth-alert auth-alert--error" role="alert">
            {authError}
          </p>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="auth-field">
            <label htmlFor="login-email">Email address</label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          {error && (
            <p className="auth-alert auth-alert--error" role="alert">
              {error}
            </p>
          )}

          {success && (
            <p className="auth-alert auth-alert--success" role="status">
              {success}
            </p>
          )}

          <button className="auth-submit" type="submit" disabled={submitting}>
            {submitting ? "Logging in..." : "Log In"}
          </button>
        </form>

        <p className="auth-footer">
          Don&apos;t have an account? <Link to="/signup">Sign up</Link>
        </p>
      </section>
    </main>
  );
}

export default Login;
