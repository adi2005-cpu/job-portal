import React, { useEffect, useState } from "react";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function ProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState({});
  const [msg, setMsg] = useState("");
  const [file, setFile] = useState(null);

  useEffect(() => {
    api.get("/auth/me").then((res) => setProfile(res.data.profile || {}));
  }, []);

  const save = async (e) => {
    e.preventDefault();
    const endpoint = user.role === "company" ? "/profile/company" : "/profile/seeker";
    await api.put(endpoint, profile);
    setMsg("Profile updated successfully.");
  };

  const uploadResume = async (e) => {
    e.preventDefault();
    if (!file) return;
    const fd = new FormData();
    fd.append("resume", file);
    await api.post("/profile/resume", fd, { headers: { "Content-Type": "multipart/form-data" } });
    setMsg("Resume uploaded successfully.");
  };

  return (
    <div className="container section fade-in-up narrow">
      <h1 className="page-title">My Profile</h1>
      {msg && <div className="alert-success">{msg}</div>}

      <form className="form-card" onSubmit={save}>
        {user?.role === "company" ? (
          <>
            <label>Company Name</label>
            <input value={profile.company_name || ""} onChange={(e) => setProfile({ ...profile, company_name: e.target.value })} />
            <label>Website</label>
            <input value={profile.website || ""} onChange={(e) => setProfile({ ...profile, website: e.target.value })} />
            <label>Industry</label>
            <input value={profile.industry || ""} onChange={(e) => setProfile({ ...profile, industry: e.target.value })} />
            <label>Location</label>
            <input value={profile.location || ""} onChange={(e) => setProfile({ ...profile, location: e.target.value })} />
            <label>About</label>
            <textarea rows={4} value={profile.description || ""} onChange={(e) => setProfile({ ...profile, description: e.target.value })} />
          </>
        ) : (
          <>
            <label>Headline</label>
            <input value={profile.headline || ""} onChange={(e) => setProfile({ ...profile, headline: e.target.value })} />
            <label>Skills (comma separated)</label>
            <input value={profile.skills || ""} onChange={(e) => setProfile({ ...profile, skills: e.target.value })} />
            <label>Years of Experience</label>
            <input type="number" value={profile.experience_years || ""} onChange={(e) => setProfile({ ...profile, experience_years: e.target.value })} />
            <label>Location</label>
            <input value={profile.location || ""} onChange={(e) => setProfile({ ...profile, location: e.target.value })} />
          </>
        )}
        <button className="btn btn-primary btn-block" type="submit">Save Profile</button>
      </form>

      {user?.role === "job_seeker" && (
        <form className="form-card" onSubmit={uploadResume} style={{ marginTop: 24 }}>
          <label>Resume (PDF/DOC)</label>
          <input type="file" accept=".pdf,.doc,.docx" onChange={(e) => setFile(e.target.files[0])} />
          {profile.resume_filename && <p className="hint">Current: {profile.resume_filename}</p>}
          <button className="btn btn-outline btn-block" type="submit">Upload Resume</button>
        </form>
      )}
    </div>
  );
}
