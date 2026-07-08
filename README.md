# JobNest — Full-Stack Job Portal

A professional job portal web application with role-based access (Job Seeker / Company / Admin), JWT authentication, full CRUD job management, resume uploads, and a modern animated React UI.

**Stack:** React (Router v6, Axios) · Python Flask (REST API) · MySQL (SQLAlchemy) · JWT Auth

---

## Features

- 🔐 JWT authentication with 3 roles: `job_seeker`, `company`, `admin`
- 👤 Job seeker: browse/search/filter jobs, apply with cover letter, upload resume, save jobs, track application status
- 🏢 Company: post/edit/delete jobs, view & manage applicants, update application status
- 🛠️ Admin: manage all users (enable/disable/delete), view all jobs & platform stats
- 🎨 Modern, animated, responsive UI (gradient hero, fade-in cards, hover transitions)
- 📁 Resume upload (PDF/DOC/DOCX) with secure file serving
- 🔎 Full-text job search + filters (location, job type)

---

## Project Structure

```
job-portal/
├── backend/            # Flask REST API
│   ├── app.py           # All routes
│   ├── models.py        # SQLAlchemy models
│   ├── config.py        # Config (DB, JWT, uploads)
│   ├── schema.sql        # MySQL schema
│   ├── create_admin.py   # CLI script to create first admin
│   └── requirements.txt
└── frontend/            # React app
    └── src/
        ├── api.js            # Axios instance + interceptors
        ├── context/AuthContext.js
        ├── components/       # Navbar, Footer, JobCard
        ├── pages/            # Home, Login, Register, dashboards, etc.
        └── styles/index.css  # Theme + animations
```

---

## Setup

### 1. Database (MySQL)

```bash
mysql -u root -p < backend/schema.sql
```

### 2. Backend (Flask)

```bash
cd backend
python -m venv venv
source venv/bin/activate     # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env         # then edit with your MySQL credentials
python create_admin.py       # create the first admin account
python app.py                 # runs on http://localhost:5000
```

### 3. Frontend (React)

```bash
cd frontend
npm install
cp .env.example .env
npm start                     # runs on http://localhost:3000
```

---

## API Overview

| Method | Endpoint                              | Auth        | Description               |
|--------|----------------------------------------|-------------|---------------------------|
| POST   | /api/auth/register                     | —           | Register (seeker/company) |
| POST   | /api/auth/login                        | —           | Login, returns JWT         |
| GET    | /api/auth/me                           | ✅          | Current user + profile     |
| GET    | /api/jobs                              | —           | Search/filter jobs (paginated) |
| POST   | /api/jobs                              | company     | Create job                 |
| PUT    | /api/jobs/:id                          | company/admin | Update job                |
| DELETE | /api/jobs/:id                          | company/admin | Delete job                |
| POST   | /api/jobs/:id/apply                    | job_seeker  | Apply to job                |
| GET    | /api/my-applications                   | job_seeker  | My applications             |
| GET    | /api/jobs/:id/applications             | company/admin | List applicants           |
| PUT    | /api/applications/:id/status           | company/admin | Update application status |
| POST   | /api/profile/resume                    | job_seeker  | Upload resume (multipart)   |
| GET    | /api/admin/stats                       | admin       | Platform stats               |
| GET    | /api/admin/users                       | admin       | List all users               |

Full route list is in `backend/app.py`.

---

## Notes

- Password hashing via Werkzeug (bcrypt-based).
- Resumes are stored in `backend/uploads/resumes` and served through an authenticated endpoint.
- Update `JWT_SECRET_KEY` and DB credentials before deploying to production.
- For production, serve the React build (`npm run build`) via Nginx and run Flask with Gunicorn.
