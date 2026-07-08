import React, { useEffect, useState } from "react";
import api from "../api";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [tab, setTab] = useState("users");

  const load = () => {
    api.get("/admin/stats").then((res) => setStats(res.data));
    api.get("/admin/users").then((res) => setUsers(res.data));
    api.get("/admin/jobs").then((res) => setJobs(res.data));
  };
  useEffect(() => { load(); }, []);

  const toggleActive = async (id) => {
    await api.put(`/admin/users/${id}/toggle-active`);
    load();
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Delete this user permanently?")) return;
    await api.delete(`/admin/users/${id}`);
    load();
  };

  return (
    <div className="container section fade-in-up">
      <h1 className="page-title">Admin Panel</h1>

      {stats && (
        <div className="stat-cards">
          <div className="stat-card"><h3>{stats.total_users}</h3><p>Total Users</p></div>
          <div className="stat-card"><h3>{stats.total_companies}</h3><p>Companies</p></div>
          <div className="stat-card"><h3>{stats.total_seekers}</h3><p>Job Seekers</p></div>
          <div className="stat-card"><h3>{stats.open_jobs}</h3><p>Open Jobs</p></div>
          <div className="stat-card"><h3>{stats.total_applications}</h3><p>Applications</p></div>
        </div>
      )}

      <div className="tabs">
        <button className={tab === "users" ? "active" : ""} onClick={() => setTab("users")}>Users</button>
        <button className={tab === "jobs" ? "active" : ""} onClick={() => setTab("jobs")}>All Jobs</button>
      </div>

      {tab === "users" && (
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td><td>{u.email}</td><td>{u.role}</td>
                  <td><span className={`badge badge-${u.is_active ? "green" : "red"}`}>{u.is_active ? "active" : "disabled"}</span></td>
                  <td className="actions-cell">
                    <button className="link-btn" onClick={() => toggleActive(u.id)}>{u.is_active ? "Disable" : "Enable"}</button>
                    <button className="link-btn danger" onClick={() => deleteUser(u.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "jobs" && (
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Title</th><th>Company</th><th>Type</th><th>Status</th><th>Applicants</th></tr></thead>
            <tbody>
              {jobs.map((j) => (
                <tr key={j.id}>
                  <td>{j.title}</td><td>{j.company_name}</td><td>{j.job_type}</td>
                  <td><span className={`badge badge-${j.status === "open" ? "green" : "gray"}`}>{j.status}</span></td>
                  <td>{j.applicants_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
