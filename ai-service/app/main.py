import json
from contextlib import asynccontextmanager
from typing import Optional

from fastapi import Depends, FastAPI, File, Form, Header, HTTPException, UploadFile

from .config import settings
from .parser import extract_text_from_document, load_spacy_nlp, parse_resume_text
from .schemas import AiEvaluationResponse, AtsCheckResponse, EvaluatePayload, ScoringWeights
from .scorer import (
    RESPONSIBLE_DISCLAIMER,
    SemanticScorer,
    evaluate_match,
    extract_jd_education_criteria,
    extract_jd_experience_requirement,
)

app_state = {}


@asynccontextmanager
async def lifespan(_app: FastAPI):
    app_state["nlp"] = load_spacy_nlp(settings.spacy_model)
    app_state["scorer"] = SemanticScorer(
        model_name=settings.sentence_transformer_model,
        enable_transformer=settings.enable_sentence_transformers,
    )
    yield
    app_state.clear()


app = FastAPI(
    title="HireUp AI Resume Screening Service",
    version="0.1.0",
    lifespan=lifespan,
)


def verify_api_key(x_api_key: Optional[str] = Header(default=None)):
    if settings.ai_service_api_key and x_api_key != settings.ai_service_api_key:
        raise HTTPException(status_code=401, detail="Invalid or missing AI service API key.")


async def read_validated_file(upload: UploadFile) -> tuple[bytes, str]:
    content = await upload.read()
    max_bytes = settings.max_file_size_mb * 1024 * 1024
    if not content:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    if len(content) > max_bytes:
        raise HTTPException(
            status_code=413,
            detail=f"File exceeds maximum allowed size of {settings.max_file_size_mb} MB.",
        )
    return content, (upload.filename or "resume.pdf")


@app.get("/health")
def health():
    return {
        "status": "ok",
        "sentenceTransformersLoaded": app_state.get("scorer") is not None
        and app_state["scorer"].transformer is not None,
    }


@app.post("/api/v1/evaluate", response_model=AiEvaluationResponse, dependencies=[Depends(verify_api_key)])
async def evaluate_application(
    resume: UploadFile = File(...),
    payload: str = Form(...),
):
    try:
        parsed_payload = EvaluatePayload(**json.loads(payload))
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Invalid evaluation payload: {exc}") from exc

    file_bytes, filename = await read_validated_file(resume)
    try:
        raw_text, warnings = extract_text_from_document(file_bytes, filename)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    combined_resume_text = "\n".join(
        part
        for part in [
            raw_text,
            parsed_payload.candidateSkillsSummary,
            parsed_payload.candidateEducation,
            parsed_payload.candidateCoverNote,
        ]
        if part
    )

    sanitized_text, parsed_resume = parse_resume_text(
        raw_text=combined_resume_text,
        warnings=warnings,
        nlp=app_state["nlp"],
        extra_skill_hints=parsed_payload.requiredSkills + parsed_payload.preferredSkills,
        reported_years=parsed_payload.candidateYearsExperience,
    )

    match_category, breakdown, matched, missing, suggestions = evaluate_match(
        scorer=app_state["scorer"],
        resume_text=sanitized_text,
        parsed=parsed_resume,
        job_description=f"{parsed_payload.jobTitle}\n{parsed_payload.jobDescription}",
        required_skills=parsed_payload.requiredSkills,
        min_experience_years=parsed_payload.minExperienceYears,
        education_criteria=parsed_payload.educationCriteria,
        weights=parsed_payload.scoringWeights,
        candidate_education_hint=parsed_payload.candidateEducation,
    )

    return AiEvaluationResponse(
        matchCategory=match_category,
        scoreBreakdown=breakdown,
        matchedSkills=matched,
        missingSkills=missing,
        parsedResume=parsed_resume,
        suggestions=suggestions,
        responsibleDisclaimer=RESPONSIBLE_DISCLAIMER,
    )


@app.post("/api/v1/ats-check", response_model=AtsCheckResponse, dependencies=[Depends(verify_api_key)])
async def candidate_ats_check(
    resume: UploadFile = File(...),
    jobDescriptionText: str = Form(default=""),
    jobDescriptionFile: Optional[UploadFile] = File(default=None),
    declaredSkills: str = Form(default=""),
    yearsOfExperience: Optional[float] = Form(default=None),
):
    file_bytes, filename = await read_validated_file(resume)
    try:
        raw_resume_text, warnings = extract_text_from_document(file_bytes, filename)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    jd_file_text = ""
    if jobDescriptionFile is not None and jobDescriptionFile.filename:
        jd_bytes, jd_name = await read_validated_file(jobDescriptionFile)
        try:
            jd_file_text, _ = extract_text_from_document(jd_bytes, jd_name)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=f"Job description file error: {exc}") from exc

    full_jd = f"{jobDescriptionText}\n{jd_file_text}".strip()
    if not full_jd:
        raise HTTPException(status_code=400, detail="Job description text or file is required.")

    combined_text = f"{raw_resume_text}\n{declaredSkills}".strip() if declaredSkills.strip() else raw_resume_text
    sanitized_text, parsed_resume = parse_resume_text(
        raw_text=combined_text,
        warnings=warnings,
        nlp=app_state["nlp"],
        reported_years=yearsOfExperience,
    )

    inferred_min_exp = extract_jd_experience_requirement(full_jd)
    inferred_edu = extract_jd_education_criteria(full_jd)

    match_category, breakdown, matched, missing, suggestions = evaluate_match(
        scorer=app_state["scorer"],
        resume_text=sanitized_text,
        parsed=parsed_resume,
        job_description=full_jd,
        required_skills=[],
        min_experience_years=inferred_min_exp,
        education_criteria=inferred_edu,
        weights=ScoringWeights(),
    )

    return AtsCheckResponse(
        estimatedScore=breakdown.overallScore,
        matchCategory=match_category,
        scoreBreakdown=breakdown,
        matchedSkills=matched,
        missingSkills=missing,
        parsedResume=parsed_resume,
        suggestions=suggestions,
        responsibleDisclaimer=RESPONSIBLE_DISCLAIMER,
    )
