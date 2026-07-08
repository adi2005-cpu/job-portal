import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function CompanyDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);

  const load = () => api.get("/company/jobs").then((res) => setJobs(res.data));
  useEffect(() => { load(); }, []);

  const deleteJob = async (id) => {
    if (!window.confirm("Delete this job posting?")) return;
    await api.delete(`/jobs/${id}`);
    load();
  };

  const toggleStatus = async (job) => {
    await api.put(`/jobs/${job.id}`, { status: job.status === "open" ? "closed" : "open" });
    load();
  };

  return (
    <div className="container section fade-in-up">
      <div className="dash-header">
        <h1 className="page-title">{user?.name}'s Job Postings</h1>
        <button className="btn btn-primary" onClick={() => navigate("/company/post-job")}>+ Post New Job</button>
      </div>

      <div className="stat-cards">
        <div className="stat-card"><h3>{jobs.length}</h3><p>Total Jobs</p></div>
        <div className="stat-card"><h3>{jobs.filter(j => j.status === "open").length}</h3><p>Open</p></div>
        <div className="stat-card"><h3>{jobs.reduce((s, j) => s + (j.applicants_count || 0), 0)}</h3><p>Total Applicants</p></div>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>Title</th><th>Type</th><th>Applicants</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td>{job.title}</td>
                <td>{job.job_type}</td>
                <td>
                  <Link to={`/company/jobs/${job.id}/applicants`}>{job.applicants_count} applicants</Link>
                </td>
                <td><span className={`badge badge-${job.status === "open" ? "green" : "gray"}`}>{job.status}</span></td>
                <td className="actions-cell">
                  <button className="link-btn" onClick={() => navigate(`/company/post-job/${job.id}`)}>Edit</button>
                  <button className="link-btn" onClick={() => toggleStatus(job)}>{job.status === "open" ? "Close" : "Reopen"}</button>
                  <button className="link-btn danger" onClick={() => deleteJob(job.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {jobs.length === 0 && <p className="empty-state">You haven't posted any jobs yet.</p>}
      </div>
    </div>
  );
}
