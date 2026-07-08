import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import JobCard from "../components/JobCard";

export default function Home() {
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/jobs?per_page=6").then((res) => setJobs(res.data.jobs)).catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (location) params.set("location", location);
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-bg-shapes">
          <span className="shape shape1" />
          <span className="shape shape2" />
          <span className="shape shape3" />
        </div>
        <div className="hero-content fade-in-up">
          <h1>Find the job that <span className="gradient-text">moves you</span> forward</h1>
          <p>Thousands of curated jobs from top companies. Apply in a few clicks.</p>

          <form className="search-bar" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Job title, keywords..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <input
              type="text"
              placeholder="Location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">Search Jobs</button>
          </form>

          <div className="hero-stats">
            <div><strong>10k+</strong><span>Active Jobs</span></div>
            <div><strong>3k+</strong><span>Companies</span></div>
            <div><strong>50k+</strong><span>Job Seekers</span></div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <h2>Latest Opportunities</h2>
          <p>Fresh roles posted by verified companies</p>
        </div>
        <div className="job-grid">
          {jobs.map((job, i) => (
            <JobCard key={job.id} job={job} index={i} />
          ))}
          {jobs.length === 0 && <p className="empty-state">No jobs available yet. Check back soon!</p>}
        </div>
      </section>

      <section className="cta-band fade-in-up">
        <div>
          <h2>Hiring? Post a job in minutes.</h2>
          <p>Reach thousands of qualified candidates today.</p>
        </div>
        <button className="btn btn-light" onClick={() => navigate("/register")}>
          Get Started
        </button>
      </section>
    </div>
  );
}
