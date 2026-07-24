import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Login() {
  const { login, isAuthenticated, loading } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <main className="page container narrow-container">
        <div className="state-panel" role="status">
          <span className="spinner" aria-hidden="true" />
          <h2>Preparing the dashboard</h2>
          <p>We are restoring your session so you can continue.</p>
        </div>
      </main>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
    if (error) setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      await login(form);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page container narrow-container">
      <section className="auth-card" aria-labelledby="login-heading">
        <div className="auth-card-copy">
          <p className="eyebrow">Welcome back</p>
          <h1 id="login-heading">Sign in to your account</h1>
          <p>Access your catalogue and manage your products securely.</p>
        </div>

        <form className="product-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          <div className="form-section">
            <div className="field">
              <label htmlFor="email">Email address</label>
              <input id="email" name="email" type="email" value={form.email} onChange={handleChange} required />
            </div>

            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" name="password" type="password" value={form.password} onChange={handleChange} required />
            </div>
          </div>

          <div className="form-actions auth-actions">
            <Link className="button button-secondary" to="/register">
              Create account
            </Link>
            <button className="button button-primary" type="submit" disabled={submitting}>
              {submitting ? "Signing in..." : "Log in"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}

export default Login;
