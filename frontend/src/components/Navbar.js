import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const dashboardLink = () => {
    if (!user) return null;
    if (user.role === "job_seeker") return { to: "/dashboard", label: "Dashboard" };
    if (user.role === "company") return { to: "/company", label: "Dashboard" };
    if (user.role === "admin") return { to: "/admin", label: "Admin Panel" };
    return null;
  };
  const dash = dashboardLink();

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="brand">
          <span className="brand-icon">◆</span> JobNest
        </Link>

        <button className="nav-toggle" onClick={() => setOpen(!open)} aria-label="menu">
          <span /><span /><span />
        </button>

        <div className={`nav-links ${open ? "open" : ""}`}>
          <Link to="/jobs" onClick={() => setOpen(false)}>Browse Jobs</Link>
          {dash && <Link to={dash.to} onClick={() => setOpen(false)}>{dash.label}</Link>}
          {user && <Link to="/profile" onClick={() => setOpen(false)}>Profile</Link>}

          {!user ? (
            <>
              <Link to="/login" className="btn btn-ghost" onClick={() => setOpen(false)}>Log In</Link>
              <Link to="/register" className="btn btn-primary" onClick={() => setOpen(false)}>Sign Up</Link>
            </>
          ) : (
            <button className="btn btn-outline" onClick={handleLogout}>Logout</button>
          )}
        </div>
      </div>
    </nav>
  );
}
