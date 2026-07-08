import os
import uuid
from functools import wraps

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from flask_jwt_extended import (
    JWTManager, create_access_token, jwt_required, get_jwt_identity, get_jwt
)
from werkzeug.utils import secure_filename
from sqlalchemy import or_

from config import Config
from models import db, User, CompanyProfile, SeekerProfile, Job, Application, SavedJob

app = Flask(__name__)
app.config.from_object(Config)

db.init_app(app)
jwt = JWTManager(app)
CORS(app, origins=app.config["CORS_ORIGINS"], supports_credentials=True)

os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)


# --------------------------------------------------------------------------
# Helpers
# --------------------------------------------------------------------------
def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in app.config["ALLOWED_EXTENSIONS"]


def role_required(*roles):
    def decorator(fn):
        @wraps(fn)
        @jwt_required()
        def wrapper(*args, **kwargs):
            claims = get_jwt()
            if claims.get("role") not in roles:
                return jsonify({"error": "Forbidden: insufficient permissions"}), 403
            return fn(*args, **kwargs)
        return wrapper
    return decorator


def current_user():
    return User.query.get(int(get_jwt_identity()))


# --------------------------------------------------------------------------
# AUTH
# --------------------------------------------------------------------------
@app.post("/api/auth/register")
def register():
    data = request.get_json(force=True)
    name = data.get("name", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    role = data.get("role", "job_seeker")

    if not name or not email or not password:
        return jsonify({"error": "name, email and password are required"}), 400
    if role not in ("job_seeker", "company"):
        return jsonify({"error": "invalid role"}), 400
    if User.query.filter_by(email=email).first():
        return jsonify({"error": "Email already registered"}), 409

    user = User(name=name, email=email, role=role, phone=data.get("phone"))
    user.set_password(password)
    db.session.add(user)
    db.session.flush()

    if role == "company":
        db.session.add(CompanyProfile(user_id=user.id, company_name=data.get("company_name", name)))
    else:
        db.session.add(SeekerProfile(user_id=user.id))

    db.session.commit()

    token = create_access_token(identity=str(user.id), additional_claims={"role": user.role})
    return jsonify({"token": token, "user": user.to_dict()}), 201


@app.post("/api/auth/login")
def login():
    data = request.get_json(force=True)
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify({"error": "Invalid email or password"}), 401
    if not user.is_active:
        return jsonify({"error": "Account has been disabled"}), 403

    token = create_access_token(identity=str(user.id), additional_claims={"role": user.role})
    return jsonify({"token": token, "user": user.to_dict()})


@app.get("/api/auth/me")
@jwt_required()
def me():
    user = current_user()
    data = user.to_dict()
    if user.role == "company" and user.company_profile:
        data["profile"] = user.company_profile.to_dict()
    if user.role == "job_seeker" and user.seeker_profile:
        data["profile"] = user.seeker_profile.to_dict()
    return jsonify(data)


# --------------------------------------------------------------------------
# PROFILES
# --------------------------------------------------------------------------
@app.put("/api/profile/seeker")
@role_required("job_seeker")
def update_seeker_profile():
    user = current_user()
    profile = user.seeker_profile or SeekerProfile(user_id=user.id)
    data = request.get_json(force=True)
    for field in ("headline", "skills", "experience_years", "location"):
        if field in data:
            setattr(profile, field, data[field])
    db.session.add(profile)
    db.session.commit()
    return jsonify(profile.to_dict())


@app.put("/api/profile/company")
@role_required("company")
def update_company_profile():
    user = current_user()
    profile = user.company_profile or CompanyProfile(user_id=user.id)
    data = request.get_json(force=True)
    for field in ("company_name", "website", "industry", "description", "location"):
        if field in data:
            setattr(profile, field, data[field])
    db.session.add(profile)
    db.session.commit()
    return jsonify(profile.to_dict())


@app.post("/api/profile/resume")
@role_required("job_seeker")
def upload_resume():
    if "resume" not in request.files:
        return jsonify({"error": "No file uploaded"}), 400
    file = request.files["resume"]
    if file.filename == "" or not allowed_file(file.filename):
        return jsonify({"error": "Invalid file type (pdf, doc, docx only)"}), 400

    user = current_user()
    filename = secure_filename(f"{user.id}_{uuid.uuid4().hex}_{file.filename}")
    filepath = os.path.join(app.config["UPLOAD_FOLDER"], filename)
    file.save(filepath)

    profile = user.seeker_profile or SeekerProfile(user_id=user.id)
    profile.resume_url = f"/api/uploads/resumes/{filename}"
    profile.resume_filename = file.filename
    db.session.add(profile)
    db.session.commit()
    return jsonify(profile.to_dict())


@app.get("/api/uploads/resumes/<path:filename>")
@jwt_required()
def get_resume(filename):
    return send_from_directory(app.config["UPLOAD_FOLDER"], filename)


# --------------------------------------------------------------------------
# JOBS (CRUD + Search)
# --------------------------------------------------------------------------
@app.get("/api/jobs")
def list_jobs():
    q = request.args.get("q", "").strip()
    location = request.args.get("location", "").strip()
    job_type = request.args.get("job_type", "").strip()
    category = request.args.get("category", "").strip()
    page = int(request.args.get("page", 1))
    per_page = int(request.args.get("per_page", 10))

    query = Job.query.filter_by(status="open")
    if q:
        like = f"%{q}%"
        query = query.filter(or_(Job.title.ilike(like), Job.description.ilike(like), Job.category.ilike(like)))
    if location:
        query = query.filter(Job.location.ilike(f"%{location}%"))
    if job_type:
        query = query.filter(Job.job_type == job_type)
    if category:
        query = query.filter(Job.category.ilike(f"%{category}%"))

    query = query.order_by(Job.created_at.desc())
    total = query.count()
    jobs = query.offset((page - 1) * per_page).limit(per_page).all()

    return jsonify({
        "jobs": [j.to_dict() for j in jobs],
        "total": total, "page": page, "per_page": per_page,
        "pages": (total + per_page - 1) // per_page,
    })


@app.get("/api/jobs/<int:job_id>")
def get_job(job_id):
    job = Job.query.get_or_404(job_id)
    return jsonify(job.to_dict())


@app.post("/api/jobs")
@role_required("company")
def create_job():
    user = current_user()
    data = request.get_json(force=True)
    required = ["title", "description"]
    if not all(data.get(f) for f in required):
        return jsonify({"error": "title and description are required"}), 400

    job = Job(
        company_id=user.id,
        title=data["title"],
        description=data["description"],
        requirements=data.get("requirements"),
        location=data.get("location"),
        job_type=data.get("job_type", "Full-time"),
        category=data.get("category"),
        salary_min=data.get("salary_min"),
        salary_max=data.get("salary_max"),
        experience_level=data.get("experience_level", "Entry"),
    )
    db.session.add(job)
    db.session.commit()
    return jsonify(job.to_dict()), 201


@app.put("/api/jobs/<int:job_id>")
@role_required("company", "admin")
def update_job(job_id):
    job = Job.query.get_or_404(job_id)
    user = current_user()
    if user.role != "admin" and job.company_id != user.id:
        return jsonify({"error": "Forbidden"}), 403

    data = request.get_json(force=True)
    for field in ("title", "description", "requirements", "location", "job_type",
                  "category", "salary_min", "salary_max", "experience_level", "status"):
        if field in data:
            setattr(job, field, data[field])
    db.session.commit()
    return jsonify(job.to_dict())


@app.delete("/api/jobs/<int:job_id>")
@role_required("company", "admin")
def delete_job(job_id):
    job = Job.query.get_or_404(job_id)
    user = current_user()
    if user.role != "admin" and job.company_id != user.id:
        return jsonify({"error": "Forbidden"}), 403
    db.session.delete(job)
    db.session.commit()
    return jsonify({"message": "Job deleted"})


@app.get("/api/company/jobs")
@role_required("company")
def company_jobs():
    user = current_user()
    jobs = Job.query.filter_by(company_id=user.id).order_by(Job.created_at.desc()).all()
    return jsonify([j.to_dict(include_company=False) for j in jobs])


# --------------------------------------------------------------------------
# APPLICATIONS
# --------------------------------------------------------------------------
@app.post("/api/jobs/<int:job_id>/apply")
@role_required("job_seeker")
def apply_to_job(job_id):
    user = current_user()
    job = Job.query.get_or_404(job_id)
    if job.status != "open":
        return jsonify({"error": "This job is no longer accepting applications"}), 400
    if Application.query.filter_by(job_id=job_id, seeker_id=user.id).first():
        return jsonify({"error": "You already applied to this job"}), 409

    resume_url = user.seeker_profile.resume_url if user.seeker_profile else None
    data = request.get_json(silent=True) or {}
    application = Application(
        job_id=job_id, seeker_id=user.id,
        resume_url=data.get("resume_url", resume_url),
        cover_letter=data.get("cover_letter"),
    )
    db.session.add(application)
    db.session.commit()
    return jsonify(application.to_dict()), 201


@app.get("/api/my-applications")
@role_required("job_seeker")
def my_applications():
    user = current_user()
    apps = Application.query.filter_by(seeker_id=user.id).order_by(Application.applied_at.desc()).all()
    return jsonify([a.to_dict() for a in apps])


@app.get("/api/jobs/<int:job_id>/applications")
@role_required("company", "admin")
def job_applications(job_id):
    job = Job.query.get_or_404(job_id)
    user = current_user()
    if user.role != "admin" and job.company_id != user.id:
        return jsonify({"error": "Forbidden"}), 403
    apps = Application.query.filter_by(job_id=job_id).order_by(Application.applied_at.desc()).all()
    return jsonify([a.to_dict() for a in apps])


@app.put("/api/applications/<int:app_id>/status")
@role_required("company", "admin")
def update_application_status(app_id):
    application = Application.query.get_or_404(app_id)
    user = current_user()
    if user.role != "admin" and application.job.company_id != user.id:
        return jsonify({"error": "Forbidden"}), 403

    status = (request.get_json(force=True) or {}).get("status")
    valid = ("applied", "reviewed", "shortlisted", "rejected", "hired")
    if status not in valid:
        return jsonify({"error": f"status must be one of {valid}"}), 400
    application.status = status
    db.session.commit()
    return jsonify(application.to_dict())


# --------------------------------------------------------------------------
# SAVED JOBS
# --------------------------------------------------------------------------
@app.post("/api/jobs/<int:job_id>/save")
@role_required("job_seeker")
def save_job(job_id):
    user = current_user()
    if not SavedJob.query.filter_by(user_id=user.id, job_id=job_id).first():
        db.session.add(SavedJob(user_id=user.id, job_id=job_id))
        db.session.commit()
    return jsonify({"message": "Job saved"})


@app.get("/api/saved-jobs")
@role_required("job_seeker")
def saved_jobs():
    user = current_user()
    saved = SavedJob.query.filter_by(user_id=user.id).all()
    jobs = [Job.query.get(s.job_id).to_dict() for s in saved if Job.query.get(s.job_id)]
    return jsonify(jobs)


# --------------------------------------------------------------------------
# ADMIN
# --------------------------------------------------------------------------
@app.get("/api/admin/users")
@role_required("admin")
def admin_list_users():
    role = request.args.get("role")
    query = User.query
    if role:
        query = query.filter_by(role=role)
    return jsonify([u.to_dict() for u in query.order_by(User.created_at.desc()).all()])


@app.put("/api/admin/users/<int:user_id>/toggle-active")
@role_required("admin")
def admin_toggle_user(user_id):
    user = User.query.get_or_404(user_id)
    user.is_active = not user.is_active
    db.session.commit()
    return jsonify(user.to_dict())


@app.delete("/api/admin/users/<int:user_id>")
@role_required("admin")
def admin_delete_user(user_id):
    user = User.query.get_or_404(user_id)
    db.session.delete(user)
    db.session.commit()
    return jsonify({"message": "User deleted"})


@app.get("/api/admin/jobs")
@role_required("admin")
def admin_list_jobs():
    jobs = Job.query.order_by(Job.created_at.desc()).all()
    return jsonify([j.to_dict() for j in jobs])


@app.get("/api/admin/stats")
@role_required("admin")
def admin_stats():
    return jsonify({
        "total_users": User.query.count(),
        "total_seekers": User.query.filter_by(role="job_seeker").count(),
        "total_companies": User.query.filter_by(role="company").count(),
        "total_jobs": Job.query.count(),
        "open_jobs": Job.query.filter_by(status="open").count(),
        "total_applications": Application.query.count(),
    })


# --------------------------------------------------------------------------
@app.errorhandler(404)
def not_found(e):
    return jsonify({"error": "Not found"}), 404


@app.errorhandler(500)
def server_error(e):
    return jsonify({"error": "Internal server error"}), 500


if __name__ == "__main__":
    with app.app_context():
        db.create_all()
    app.run(debug=True, port=5000)
