from datetime import datetime
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash

db = SQLAlchemy()


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(150), nullable=False)
    email = db.Column(db.String(150), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.Enum("job_seeker", "company", "admin", name="role_enum"),
                      default="job_seeker", nullable=False)
    phone = db.Column(db.String(20))
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    company_profile = db.relationship("CompanyProfile", uselist=False, backref="user", cascade="all,delete")
    seeker_profile = db.relationship("SeekerProfile", uselist=False, backref="user", cascade="all,delete")

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            "id": self.id, "name": self.name, "email": self.email,
            "role": self.role, "phone": self.phone,
            "is_active": self.is_active,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class CompanyProfile(db.Model):
    __tablename__ = "company_profiles"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), unique=True, nullable=False)
    company_name = db.Column(db.String(200), nullable=False)
    website = db.Column(db.String(255))
    industry = db.Column(db.String(150))
    description = db.Column(db.Text)
    logo_url = db.Column(db.String(255))
    location = db.Column(db.String(150))

    def to_dict(self):
        return {c.name: getattr(self, c.name) for c in self.__table__.columns}


class SeekerProfile(db.Model):
    __tablename__ = "seeker_profiles"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), unique=True, nullable=False)
    headline = db.Column(db.String(200))
    skills = db.Column(db.String(500))
    experience_years = db.Column(db.Integer, default=0)
    location = db.Column(db.String(150))
    resume_url = db.Column(db.String(255))
    resume_filename = db.Column(db.String(255))

    def to_dict(self):
        return {c.name: getattr(self, c.name) for c in self.__table__.columns}


class Job(db.Model):
    __tablename__ = "jobs"
    id = db.Column(db.Integer, primary_key=True)
    company_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=False)
    requirements = db.Column(db.Text)
    location = db.Column(db.String(150))
    job_type = db.Column(db.Enum("Full-time", "Part-time", "Contract", "Internship", "Remote", name="jobtype_enum"),
                          default="Full-time")
    category = db.Column(db.String(120))
    salary_min = db.Column(db.Integer)
    salary_max = db.Column(db.Integer)
    experience_level = db.Column(db.Enum("Entry", "Mid", "Senior", "Lead", name="explevel_enum"), default="Entry")
    status = db.Column(db.Enum("open", "closed", name="jobstatus_enum"), default="open")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    company = db.relationship("User", backref="jobs")
    applications = db.relationship("Application", backref="job", cascade="all,delete")

    def to_dict(self, include_company=True):
        data = {c.name: getattr(self, c.name) for c in self.__table__.columns}
        data["created_at"] = self.created_at.isoformat() if self.created_at else None
        if include_company and self.company:
            data["company_name"] = (
                self.company.company_profile.company_name
                if self.company.company_profile else self.company.name
            )
        data["applicants_count"] = len(self.applications)
        return data


class Application(db.Model):
    __tablename__ = "applications"
    id = db.Column(db.Integer, primary_key=True)
    job_id = db.Column(db.Integer, db.ForeignKey("jobs.id"), nullable=False)
    seeker_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    resume_url = db.Column(db.String(255))
    cover_letter = db.Column(db.Text)
    status = db.Column(
        db.Enum("applied", "reviewed", "shortlisted", "rejected", "hired", name="appstatus_enum"),
        default="applied")
    applied_at = db.Column(db.DateTime, default=datetime.utcnow)

    seeker = db.relationship("User", backref="applications")

    def to_dict(self):
        return {
            "id": self.id, "job_id": self.job_id, "seeker_id": self.seeker_id,
            "seeker_name": self.seeker.name if self.seeker else None,
            "seeker_email": self.seeker.email if self.seeker else None,
            "job_title": self.job.title if self.job else None,
            "resume_url": self.resume_url, "cover_letter": self.cover_letter,
            "status": self.status,
            "applied_at": self.applied_at.isoformat() if self.applied_at else None,
        }


class SavedJob(db.Model):
    __tablename__ = "saved_jobs"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    job_id = db.Column(db.Integer, db.ForeignKey("jobs.id"), nullable=False)
    saved_at = db.Column(db.DateTime, default=datetime.utcnow)
