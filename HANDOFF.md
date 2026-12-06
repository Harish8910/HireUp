# HireUp — Project Handoff & Next Steps

**Workspace Root:** `D:\project\HireUp`
**Supabase Project:** `HireUp` (`https://uhvtihxjqxmeftzmbfcq.supabase.co`)

---

## 1. Current State (What Is Already Built)

- **`database/01_schema.sql`**
  - Tables: `public.profiles` (auto-synced from `auth.users` via `on_auth_user_created` trigger), `public.jobs`, `public.applications`, `public.review_history`.
- **`frontend/` (React + TypeScript + Tailwind CSS v4 + Vite)**
  - Supabase Auth integrated (`src/services/supabaseClient.ts`, `src/context/AuthContext.tsx`, `src/services/apiClient.ts`, `src/services/platformService.ts`).
  - Demo/mock mode removed from UI (`Navbar.tsx`, `AuthPage.tsx`, `LandingPage.tsx`, `CandidateApplicationsPage.tsx`, `RecruiterDashboardPage.tsx`).
  - Portals:
    - Candidate Free ATS Check (`/candidate/ats-check` — no login required, 3-step bar, radial SVG gauge, parsed resume summary, print/save report).
    - Public Job Link & Gated Apply (`/apply/:token` — sticky JD publicly readable; applying requires Candidate login and collects Name, Email, Phone, Education, Experience, Skills, custom recruiter extra fields, Cover Note, and PDF/DOCX resume).
    - Candidate Applications (`/candidate/applications` — protected for `CANDIDATE`).
    - Recruiter Portal (`/recruiter/login`, `/recruiter/dashboard` — mandatory login, Create Job modal with weight presets & custom field type builder, unique `/apply/:token` link generator, KPI strip, Shortlisted / Needs Review / Low Match grouping, filters, resume download, notes, status updates, review history, inline delete confirmation).
- **`backend/` (Java 21 target bytecode via JDK 25 + Spring Boot 3.4.5 + Maven Wrapper)**
  - `SecurityConfig.java`: Verifies Supabase JWTs via JWKS (`ES256`/`RS256`) + optional `HS256` (`SUPABASE_JWT_SECRET`) and maps `user_metadata.role` / `profiles.role` to `ROLE_RECRUITER` / `ROLE_CANDIDATE`.
  - `application.yml`: Includes `spring.config.import: optional:file:.env[.properties]`.
  - Controllers & Services: `RecruiterJobController`, `PublicJobController`, `ApplicationController`, `CandidateController`, `FileValidationService` (PDF/DOCX magic-byte & 5 MB checks), `SupabaseStorageService` + `LocalPrivateStorageService`, `AiEvaluationClient` (calls FastAPI with fallback option).
- **`ai-service/` (Python 3.12 + FastAPI)**
  - `app/parser.py`: PyMuPDF (`fitz`) + `python-docx` + spaCy + section parsing + sensitive demographic attribute scrubbing + low-text scanned PDF warnings.
  - `app/scorer.py`: Configurable weighted scoring (`40/30/20/10` default) combining required skills, `scikit-learn` TF-IDF cosine similarity, Sentence Transformers (`all-MiniLM-L6-v2` with fallback), experience, and qualifications.
  - `app/main.py`: `GET /health`, `POST /api/v1/evaluate`, `POST /api/v1/ats-check` secured by `X-API-Key`.
  - `tests/test_ai_service.py`: Pytest suite for PDF/DOCX parsing & scoring.

---

## 2. Pending Actions to Run & Verify Next

1. **Supabase Dashboard (Manual Check)**
   - Confirm `database/01_schema.sql` has been executed in **SQL Editor**.
   - Confirm private Storage bucket `resumes` exists (**Public bucket OFF**).
2. **Frontend (`D:\project\HireUp\frontend`)**
   - Verify `.env` has:
     - `VITE_API_BASE_URL=http://localhost:8080/api`
     - `VITE_SUPABASE_URL=https://uhvtihxjqxmeftzmbfcq.supabase.co`
     - `VITE_SUPABASE_ANON_KEY=<publishable_or_anon_key>`
   - Delete leftover unused `src/services/demoStore.ts`.
   - Run `npm install` (needed to install `@supabase/supabase-js`) and `npm run build`.
3. **AI Service (`D:\project\HireUp\ai-service`)**
   - Create `.venv`, install `requirements.txt`, download `en_core_web_sm`, run `pytest -v`, and start `uvicorn app.main:app --reload --port 8000`.
4. **Backend (`D:\project\HireUp\backend`)**
   - Create `backend/.env` with real Supabase Session Pooler `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`, and optional `SUPABASE_SECRET_KEY` (if `STORAGE_PROVIDER=supabase`).
   - Run `.\mvnw.cmd spring-boot:run`, resolve any startup/build errors, and verify `http://localhost:8080/actuator/health`.
5. **Final Stage**
   - End-to-end verification across React ↔ Supabase Auth ↔ Spring Boot ↔ FastAPI, plus JUnit tests, Postman collection, and `docker-compose.yml` alignment.
