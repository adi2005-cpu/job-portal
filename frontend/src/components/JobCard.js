import React from "react";
import { Link } from "react-router-dom";

export default function JobCard({ job, index = 0 }) {
  const salary =
    job.salary_min && job.salary_max
      ? `$${job.salary_min.toLocaleString()} - $${job.salary_max.toLocaleString()}`
      : "Salary not disclosed";

  return (
    <Link
      to={`/jobs/${job.id}`}
      className="job-card fade-in-up"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="job-card-top">
        <div className="job-logo">{(job.company_name || "?")[0].toUpperCase()}</div>
        <div>
          <h3>{job.title}</h3>
          <p className="job-company">{job.company_name}</p>
        </div>
      </div>
      <div className="job-tags">
        <span className="tag">{job.job_type}</span>
        <span className="tag">{job.location || "Remote"}</span>
        <span className="tag">{job.experience_level}</span>
      </div>
      <p className="job-desc">{(job.description || "").slice(0, 120)}...</p>
      <div className="job-card-bottom">
        <span className="salary">{salary}</span>
        <span className="applicants">{job.applicants_count ?? 0} applicants</span>
      </div>
    </Link>
  );
}
