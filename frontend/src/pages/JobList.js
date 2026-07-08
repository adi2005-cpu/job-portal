import React, { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api";
import JobCard from "../components/JobCard";

const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Internship", "Remote"];

export default function JobList() {
  const [params, setParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState(params.get("q") || "");
  const [location, setLocation] = useState(params.get("location") || "");
  const [jobType, setJobType] = useState(params.get("job_type") || "");
  const [page, setPage] = useState(1);

  const fetchJobs = useCallback(() => {
    setLoading(true);
    const query = new URLSearchParams();
    if (q) query.set("q", q);
    if (location) query.set("location", location);
    if (jobType) query.set("job_type", jobType);
    query.set("page", page);
    api.get(`/jobs?${query.toString()}`)
      .then((res) => { setJobs(res.data.jobs); setTotal(res.data.total); })
      .finally(() => setLoading(false));
  }, [q, location, jobType, page]);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);

  const applyFilters = (e) => {
    e.preventDefault();
    setPage(1);
    setParams({ q, location, job_type: jobType });
    fetchJobs();
  };

  return (
    <div className="container section">
      <h1 className="page-title">Browse Jobs</h1>

      <form className="filter-bar fade-in-up" onSubmit={applyFilters}>
        <input placeholder="Search title, keywords..." value={q} onChange={(e) => setQ(e.target.value)} />
        <input placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} />
        <select value={jobType} onChange={(e) => setJobType(e.target.value)}>
          <option value="">All Job Types</option>
          {JOB_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <button className="btn btn-primary" type="submit">Filter</button>
      </form>

      {loading ? (
        <div className="loader"><div className="spinner" /></div>
      ) : (
        <>
          <p className="result-count">{total} job{total !== 1 ? "s" : ""} found</p>
          <div className="job-grid">
            {jobs.map((job, i) => <JobCard key={job.id} job={job} index={i} />)}
          </div>
          {jobs.length === 0 && <p className="empty-state">No jobs match your search. Try different filters.</p>}
        </>
      )}
    </div>
  );
}
