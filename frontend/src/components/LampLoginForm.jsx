import React from "react";
import { Link } from "react-router-dom";
import { FaGoogle } from "react-icons/fa";

export default function LampLoginForm({ form, setForm, onSubmit, error, loading }) {
  return (
    <div className="lamp-card">
      <h1 className="lamp-title">Welcome Back</h1>

      {error && <div className="alert-error">{error}</div>}

      <form onSubmit={onSubmit}>
        <input
          type="email"
          required
          placeholder="Email"
          className="lamp-input"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />

        <input
          type="password"
          required
          placeholder="Password"
          className="lamp-input"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />

        <button className="lamp-signin-btn" type="submit" disabled={loading}>
          {loading ? "SIGNING IN..." : "SIGN IN"}
        </button>
      </form>

      <div className="lamp-divider">OR</div>

      <button className="lamp-google-btn" type="button" disabled title="Google sign-in not configured yet">
        <FaGoogle />
        Continue with Google
      </button>

      <p className="lamp-footer-text">
        Don't have an account? <Link to="/register">Sign up</Link>
      </p>
    </div>
  );
}
