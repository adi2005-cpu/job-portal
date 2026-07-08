-- ============================================================
-- Job Portal Database Schema (MySQL 8+)
-- ============================================================
CREATE DATABASE IF NOT EXISTS job_portal CHARACTER SET utf8mb4;
USE job_portal;

-- ---------- USERS ----------
CREATE TABLE users (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(150)  NOT NULL,
    email           VARCHAR(150)  NOT NULL UNIQUE,
    password_hash   VARCHAR(255)  NOT NULL,
    role            ENUM('job_seeker','company','admin') NOT NULL DEFAULT 'job_seeker',
    phone           VARCHAR(20),
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ---------- COMPANY PROFILES ----------
CREATE TABLE company_profiles (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    user_id         INT NOT NULL UNIQUE,
    company_name    VARCHAR(200) NOT NULL,
    website         VARCHAR(255),
    industry        VARCHAR(150),
    description     TEXT,
    logo_url        VARCHAR(255),
    location        VARCHAR(150),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ---------- JOB SEEKER PROFILES ----------
CREATE TABLE seeker_profiles (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    user_id         INT NOT NULL UNIQUE,
    headline        VARCHAR(200),
    skills          VARCHAR(500),
    experience_years INT DEFAULT 0,
    location        VARCHAR(150),
    resume_url      VARCHAR(255),
    resume_filename VARCHAR(255),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ---------- JOBS ----------
CREATE TABLE jobs (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    company_id      INT NOT NULL,
    title           VARCHAR(200) NOT NULL,
    description     TEXT NOT NULL,
    requirements    TEXT,
    location        VARCHAR(150),
    job_type        ENUM('Full-time','Part-time','Contract','Internship','Remote') DEFAULT 'Full-time',
    category        VARCHAR(120),
    salary_min      INT,
    salary_max      INT,
    experience_level ENUM('Entry','Mid','Senior','Lead') DEFAULT 'Entry',
    status          ENUM('open','closed') DEFAULT 'open',
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES users(id) ON DELETE CASCADE,
    FULLTEXT KEY ft_search (title, description, category, location)
);

-- ---------- APPLICATIONS ----------
CREATE TABLE applications (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    job_id          INT NOT NULL,
    seeker_id       INT NOT NULL,
    resume_url      VARCHAR(255),
    cover_letter    TEXT,
    status          ENUM('applied','reviewed','shortlisted','rejected','hired') DEFAULT 'applied',
    applied_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
    FOREIGN KEY (seeker_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY uniq_application (job_id, seeker_id)
);

-- ---------- SAVED JOBS (bonus feature) ----------
CREATE TABLE saved_jobs (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    user_id     INT NOT NULL,
    job_id      INT NOT NULL,
    saved_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
    UNIQUE KEY uniq_saved (user_id, job_id)
);

-- Seed an admin account (password: Admin@123 -> replace hash by running create_admin.py)
-- INSERT INTO users (name, email, password_hash, role) VALUES
-- ('Super Admin', 'admin@jobportal.com', '<bcrypt-hash>', 'admin');
