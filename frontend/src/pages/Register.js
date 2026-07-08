import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState("job_seeker");
  const [form, setForm] = useState({ name: "", email: "", password: "", company_name: "" });
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const res = await register({ ...form, role });
    if (res.success) navigate("/");
    else setError(res.error);
  };

  return (
    <div className="auth-page">
      <form className="auth-card fade-in-up" onSubmit={submit}>
        <h2>Create your account</h2>
        <p className="auth-subtitle">Join JobNest to find work or hire talent</p>

        {error && <div className="alert-error">{error}</div>}

        <div className="role-toggle">
          <button type="button" className={role === "job_seeker" ? "active" : ""} onClick={() => setRole("job_seeker")}>
            Job Seeker
          </button>
          <button type="button" className={role === "company" ? "active" : ""} onClick={() => setRole("company")}>
            Company
          </button>
        </div>

        <label>{role === "company" ? "Contact Name" : "Full Name"}</label>
        <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />

        {role === "company" && (
          <>
            <label>Company Name</label>
            <input required value={form.company_name} onChange={(e) => setForm({ ...form, company_name: e.target.value })} />
          </>
        )}

        <label>Email</label>
        <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />

        <label>Password</label>
        <input type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />

        <button className="btn btn-primary btn-block" disabled={loading}>
          {loading ? "Creating account..." : "Sign Up"}
        </button>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </div>
  );
}
