import os
from dotenv import load_dotenv  # Add this import
from datetime import timedelta

load_dotenv()  # Add this line to force Python to read the .env file

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
class Config:
    # ---- MySQL connection ----
    DB_USER = os.environ.get("DB_USER", "root")
    DB_PASSWORD = os.environ.get("DB_PASSWORD", "password")
    DB_HOST = os.environ.get("DB_HOST", "localhost")
    DB_PORT = os.environ.get("DB_PORT", "3306")
    DB_NAME = os.environ.get("DB_NAME", "job_portal")

    SQLALCHEMY_DATABASE_URI = (
        f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # ---- Auth ----
    JWT_SECRET_KEY = os.environ.get("JWT_SECRET_KEY", "change-this-super-secret-key")
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=12)

    # ---- File uploads ----
    UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads", "resumes")
    ALLOWED_EXTENSIONS = {"pdf", "doc", "docx"}
    MAX_CONTENT_LENGTH = 5 * 1024 * 1024  # 5MB

    # ---- CORS ----
    CORS_ORIGINS = os.environ.get("CORS_ORIGINS", "http://localhost:3000").split(",")