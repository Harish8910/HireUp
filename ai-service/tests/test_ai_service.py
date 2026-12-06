import io
import json

import docx
import fitz
from fastapi.testclient import TestClient

from app.config import settings
from app.main import app


def make_pdf_bytes(text: str) -> bytes:
    doc = fitz.open()
    page = doc.new_page()
    page.insert_text((72, 72), text)
    return doc.tobytes()


def make_docx_bytes(lines: list[str]) -> bytes:
    document = docx.Document()
    for line in lines:
        document.add_paragraph(line)
    buf = io.BytesIO()
    document.save(buf)
    return buf.getvalue()


def test_health_endpoint():
    settings.enable_sentence_transformers = False
    with TestClient(app) as client:
        res = client.get("/health")
        assert res.status_code == 200
        assert res.json()["status"] == "ok"


def test_evaluate_pdf_application_weights_and_sensitive_filtering():
    settings.enable_sentence_transformers = False
    resume_text = (
        "Skills\nJava, Spring Boot, React, TypeScript, PostgreSQL, REST API\n"
        "Experience\nSoftware Engineer (3 years experience) building microservices.\n"
        "Education\nB.Tech in Computer Science\n"
        "Marital Status: Married\n"
    )
    pdf_bytes = make_pdf_bytes(resume_text)
    payload = {
        "jobTitle": "Full-Stack Engineer",
        "jobDescription": "Looking for Java, Spring Boot, React, TypeScript, PostgreSQL and REST API skills.",
        "requiredSkills": ["Java", "Spring Boot", "React", "TypeScript", "PostgreSQL", "REST API"],
        "preferredSkills": ["Docker"],
        "minExperienceYears": 2,
        "educationCriteria": "Bachelor in CS",
        "scoringWeights": {
            "requiredSkillMatch": 40,
            "semanticSimilarity": 30,
            "relevantExperience": 20,
            "qualifications": 10,
        },
        "candidateSkillsSummary": "Java, Spring Boot, React",
        "candidateYearsExperience": 3,
        "candidateEducation": "B.Tech in Computer Science",
        "candidateCoverNote": "Built REST APIs in Spring Boot.",
    }

    with TestClient(app) as client:
        res = client.post(
            "/api/v1/evaluate",
            headers={"X-API-Key": settings.ai_service_api_key},
            files={"resume": ("resume.pdf", pdf_bytes, "application/pdf")},
            data={"payload": json.dumps(payload)},
        )
        assert res.status_code == 200
        body = res.json()
        assert body["matchCategory"] == "SHORTLISTED"
        assert body["scoreBreakdown"]["requiredSkillScore"] == 100
        assert set(body["matchedSkills"]) == set(payload["requiredSkills"])


def test_ats_check_docx_resume():
    settings.enable_sentence_transformers = False
    docx_bytes = make_docx_bytes([
        "Skills",
        "Python, FastAPI, PostgreSQL, Docker",
        "Experience",
        "Backend Developer (2 years)",
        "Education",
        "B.Sc Computer Science",
    ])

    with TestClient(app) as client:
        res = client.post(
            "/api/v1/ats-check",
            headers={"X-API-Key": settings.ai_service_api_key},
            files={
                "resume": (
                    "cv.docx",
                    docx_bytes,
                    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                )
            },
            data={
                "jobDescriptionText": "Seeking Python, FastAPI, PostgreSQL, and spaCy developer.",
                "yearsOfExperience": "2",
            },
        )
        assert res.status_code == 200
        body = res.json()
        assert body["estimatedScore"] >= 50
        assert "Python" in body["matchedSkills"]
        assert "spaCy" in body["missingSkills"]
