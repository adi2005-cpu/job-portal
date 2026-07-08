import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [applied, setApplied] = useState(false);
  const [msg, setMsg] = useState("");
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    api.get(`/jobs/${id}`).then((res) => setJob(res.data)).catch(() => {});
  }, [id]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!user) return navigate("/login");
    try {
      await api.post(`/jobs/${id}/apply`, { cover_letter: coverLetter });
      setApplied(true);
      setMsg("Application submitted successfully!");
    } catch (err) {
      setMsg(err.response?.data?.error || "Failed to apply");
    }
  };

  const saveJob = async () => {
    if (!user) return navigate("/login");
    await api.post(`/jobs/${id}/save`);
    setMsg("Job saved to your list.");
  };

  if (!job) return <div className="loader"><div className="spinner" /></div>;

  return (
    <div className="container section job-detail fade-in-up">
      <div className="job-detail-header">
        <div className="job-logo lg">{(job.company_name || "?")[0].toUpperCase()}</div>
        <div>
          <h1>{job.title}</h1>
          <p className="job-company">{job.company_name} • {job.location || "Remote"}</p>
        </div>
      </div>

      <div className="job-tags">
        <span className="tag">{job.job_type}</span>
        <span className="tag">{job.experience_level}</span>
        {job.salary_min && <span className="tag">${job.salary_min.toLocaleString()} - ${job.salary_max?.toLocaleString()}</span>}
      </div>

      {msg && <div className="alert-success">{msg}</div>}

      <div className="job-detail-body">
        <h3>Job Description</h3>
        <p>{job.description}</p>
        {job.requirements && (
          <>
            <h3>Requirements</h3>
            <p>{job.requirements}</p>
          </>
        )}
      </div>

      {(!user || user.role === "job_seeker") && !applied && !showForm && (
        <div className="job-detail-actions">
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>Apply Now</button>
          <button className="btn btn-outline" onClick={saveJob}>Save Job</button>
        </div>
      )}

      {showForm && !applied && (
        <form className="apply-form fade-in-up" onSubmit={handleApply}>
          <label>Cover Letter (optional)</label>
          <textarea
            rows={5}
            placeholder="Tell the company why you're a great fit..."
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
          />
          <button className="btn btn-primary" type="submit">Submit Application</button>
        </form>
      )}

      {applied && <div className="alert-success">✓ You've applied to this job.</div>}
    </div>
  );
}
