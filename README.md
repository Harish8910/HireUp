# HireUp — AI-Powered Resume Screening and ATS Evaluation Platform

An AI-assisted recruitment and resume evaluation platform with two dedicated portals:

- **Recruiter Portal**: Create jobs, generate unique shareable application links, inspect parsed resumes, review explainable weighted compatibility scores (`Shortlisted`, `Needs Review`, `Low Match`), filter applicants, record notes, and manage hiring statuses.
- **Candidate Portal**: Upload a resume (`PDF` or `DOCX`) and compare it against a job description to receive an estimated ATS score, matched/missing skills, and responsible improvement suggestions.

> **Responsible AI Note**: Automated scores and categories are decision-support recommendations only. Recruiters make all final hiring decisions, parser omissions are never treated as proof that a candidate lacks a skill, and sensitive/demographic attributes are never used in scoring.

---

## Architecture & Repository Structure

```text
HireUp/
├── frontend/           # React + TypeScript + Tailwind CSS + React Router
├── backend/            # Java + Spring Boot + Spring Security (JWT) + JPA
├── ai-service/         # Python + FastAPI + PyMuPDF + python-docx + spaCy + ML
├── database/           # PostgreSQL schema migrations & initialization scripts
├── docker-compose.yml  # Multi-service orchestration (PostgreSQL, AI, Backend, Frontend)
├── .gitignore
└── README.md
```

---

## Technology Stack

- **Frontend**: React, TypeScript, Tailwind CSS, React Router, Axios
- **Backend**: Java, Spring Boot, Spring Security (JWT + BCrypt), Spring Data JPA / Hibernate, Maven
- **AI Service**: Python, FastAPI, PyMuPDF, `python-docx`, spaCy, scikit-learn (TF-IDF & cosine similarity), Sentence Transformers
- **Database & Storage**: PostgreSQL, Private file storage (local private store / AWS S3)
- **DevOps & Testing**: Docker, Docker Compose, Postman, JUnit, Pytest

---

## Sample Scoring Weights (Configurable)

- **Required-Skill Match**: `40%`
- **Semantic Similarity**: `30%`
- **Relevant Experience**: `20%`
- **Qualifications / Education**: `10%`

---

## Development Roadmap

1. **Base Workspace & Infrastructure** *(Current)*
2. **Database Schema & Spring Boot Authentication (JWT + RBAC)**
3. **Recruiter Job Management & Shareable Application Links**
4. **Secure Resume Upload & Private Storage**
5. **Python FastAPI Resume Parsing & NLP Extraction**
6. **Explainable Matching, Scoring Engine & Candidate ATS Check**
7. **React Portals (Recruiter Dashboard & Candidate Portal)**
8. **Automated Tests, Postman Collection & Docker Packaging**
