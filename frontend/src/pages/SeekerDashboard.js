import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";

const STATUS_COLORS = {
  applied: "gray", reviewed: "blue", shortlisted: "amber", rejected: "red", hired: "green",
};

export default function SeekerDashboard() {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [saved, setSaved] = useState([]);
  const [tab, setTab] = useState("applications");

  useEffect(() => {
    api.get("/my-applications").then((res) => setApplications(res.data)).catch(() => {});
    api.get("/saved-jobs").then((res) => setSaved(res.data)).catch(() => {});
  }, []);

  return (
    <div className="container section fade-in-up">
      <h1 className="page-title">Welcome back, {user?.name?.split(" ")[0]}</h1>

      <div className="stat-cards">
        <div className="stat-card"><h3>{applications.length}</h3><p>Applications</p></div>
        <div className="stat-card"><h3>{applications.filter(a => a.status === "shortlisted").length}</h3><p>Shortlisted</p></div>
        <div className="stat-card"><h3>{saved.length}</h3><p>Saved Jobs</p></div>
      </div>

      <div className="tabs">
        <button className={tab === "applications" ? "active" : ""} onClick={() => setTab("applications")}>My Applications</button>
        <button className={tab === "saved" ? "active" : ""} onClick={() => setTab("saved")}>Saved Jobs</button>
      </div>

      {tab === "applications" && (
        <div className="table-wrap fade-in-up">
          <table className="data-table">
            <thead><tr><th>Job Title</th><th>Applied On</th><th>Status</th></tr></thead>
            <tbody>
              {applications.map((a) => (
                <tr key={a.id}>
                  <td>{a.job_title}</td>
                  <td>{new Date(a.applied_at).toLocaleDateString()}</td>
                  <td><span className={`badge badge-${STATUS_COLORS[a.status]}`}>{a.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          {applications.length === 0 && <p className="empty-state">You haven't applied to any jobs yet.</p>}
        </div>
      )}

      {tab === "saved" && (
        <div className="job-grid fade-in-up">
          {saved.map((job, i) => (
            <Link key={job.id} to={`/jobs/${job.id}`} className="job-card" style={{ animationDelay: `${i * 60}ms` }}>
              <h3>{job.title}</h3>
              <p className="job-company">{job.company_name}</p>
            </Link>
          ))}
          {saved.length === 0 && <p className="empty-state">No saved jobs yet.</p>}
        </div>
      )}
    </div>
  );
}
