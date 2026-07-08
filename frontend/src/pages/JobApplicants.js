import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api";

const STATUSES = ["applied", "reviewed", "shortlisted", "rejected", "hired"];

export default function JobApplicants() {
  const { id } = useParams();
  const [applicants, setApplicants] = useState([]);
  const [job, setJob] = useState(null);

  const load = () => {
    api.get(`/jobs/${id}/applications`).then((res) => setApplicants(res.data));
    api.get(`/jobs/${id}`).then((res) => setJob(res.data));
  };
  useEffect(() => { load(); }, [id]);

  const updateStatus = async (appId, status) => {
    await api.put(`/applications/${appId}/status`, { status });
    load();
  };

  return (
    <div className="container section fade-in-up">
      <h1 className="page-title">Applicants for {job?.title}</h1>

      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>Name</th><th>Email</th><th>Applied</th><th>Resume</th><th>Status</th></tr></thead>
          <tbody>
            {applicants.map((a) => (
              <tr key={a.id}>
                <td>{a.seeker_name}</td>
                <td>{a.seeker_email}</td>
                <td>{new Date(a.applied_at).toLocaleDateString()}</td>
                <td>
                  {a.resume_url ? (
                    <a href={`${process.env.REACT_APP_API_URL?.replace("/api", "") || "http://localhost:5000"}${a.resume_url}`} target="_blank" rel="noreferrer">
                      View
                    </a>
                  ) : "—"}
                </td>
                <td>
                  <select value={a.status} onChange={(e) => updateStatus(a.id, e.target.value)}>
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {applicants.length === 0 && <p className="empty-state">No applicants yet.</p>}
      </div>
    </div>
  );
}
