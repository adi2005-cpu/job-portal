import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api";

const empty = {
  title: "", description: "", requirements: "", location: "",
  job_type: "Full-time", category: "", salary_min: "", salary_max: "", experience_level: "Entry",
};

export default function PostJob() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");
  const isEdit = Boolean(id);

  useEffect(() => {
    if (isEdit) {
      api.get(`/jobs/${id}`).then((res) => setForm({ ...empty, ...res.data }));
    }
  }, [id, isEdit]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const payload = { ...form, salary_min: Number(form.salary_min) || null, salary_max: Number(form.salary_max) || null };
      if (isEdit) await api.put(`/jobs/${id}`, payload);
      else await api.post("/jobs", payload);
      navigate("/company");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to save job");
    }
  };

  return (
    <div className="container section fade-in-up narrow">
      <h1 className="page-title">{isEdit ? "Edit Job" : "Post a New Job"}</h1>
      {error && <div className="alert-error">{error}</div>}

      <form className="form-card" onSubmit={submit}>
        <label>Job Title</label>
        <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />

        <label>Description</label>
        <textarea required rows={5} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />

        <label>Requirements</label>
        <textarea rows={4} value={form.requirements || ""} onChange={(e) => setForm({ ...form, requirements: e.target.value })} />

        <div className="form-row">
          <div>
            <label>Location</label>
            <input value={form.location || ""} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </div>
          <div>
            <label>Category</label>
            <input value={form.category || ""} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          </div>
        </div>

        <div className="form-row">
          <div>
            <label>Job Type</label>
            <select value={form.job_type} onChange={(e) => setForm({ ...form, job_type: e.target.value })}>
              {["Full-time", "Part-time", "Contract", "Internship", "Remote"].map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label>Experience Level</label>
            <select value={form.experience_level} onChange={(e) => setForm({ ...form, experience_level: e.target.value })}>
              {["Entry", "Mid", "Senior", "Lead"].map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
        </div>

        <div className="form-row">
          <div>
            <label>Min Salary</label>
            <input type="number" value={form.salary_min || ""} onChange={(e) => setForm({ ...form, salary_min: e.target.value })} />
          </div>
          <div>
            <label>Max Salary</label>
            <input type="number" value={form.salary_max || ""} onChange={(e) => setForm({ ...form, salary_max: e.target.value })} />
          </div>
        </div>

        <button className="btn btn-primary btn-block" type="submit">{isEdit ? "Save Changes" : "Post Job"}</button>
      </form>
    </div>
  );
}
