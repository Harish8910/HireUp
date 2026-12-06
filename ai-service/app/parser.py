import io
import re
from datetime import datetime
from typing import List, Tuple

import docx
import fitz  # PyMuPDF
import spacy

from .schemas import ParsedResume

SKILL_CATALOG = [
    "Java", "Spring Boot", "Spring Security", "Hibernate", "JPA", "Maven", "Gradle",
    "React", "TypeScript", "JavaScript", "Next.js", "Tailwind CSS", "HTML", "CSS",
    "Python", "FastAPI", "Django", "Flask", "PyMuPDF", "python-docx", "spaCy",
    "scikit-learn", "Sentence Transformers", "NLP", "Machine Learning", "Deep Learning",
    "PyTorch", "TensorFlow", "Pandas", "NumPy", "PostgreSQL", "MySQL", "MongoDB",
    "Redis", "SQL", "Supabase", "AWS", "S3", "Docker", "Kubernetes", "CI/CD",
    "Git", "GitHub", "REST API", "GraphQL", "Microservices", "JWT", "OAuth2",
    "Node.js", "Express", "C++", "C#", ".NET", "Go", "Linux", "Agile", "Scrum",
    "JUnit", "Pytest", "Postman", "Data Structures", "Algorithms",
]

SENSITIVE_LINE_PATTERN = re.compile(
    r"\b(date of birth|dob|gender|sex\s*:|marital status|married|single|religion|caste|race|ethnicity|nationality)\b",
    re.IGNORECASE,
)

SECTION_PATTERNS = {
    "skills": re.compile(r"^(technical\s+)?skills|core\s+competencies|technologies|tech\s+stack$", re.IGNORECASE),
    "education": re.compile(r"^education|academic\s+background|qualifications$", re.IGNORECASE),
    "experience": re.compile(r"^(work\s+|professional\s+)?experience|employment(\s+history)?|career\s+history$", re.IGNORECASE),
    "projects": re.compile(r"^(key\s+|selected\s+|personal\s+)?projects$", re.IGNORECASE),
    "certifications": re.compile(r"^certifications?|licenses?(\s*&\s*certifications?)?|awards$", re.IGNORECASE),
}

DEGREE_PATTERN = re.compile(
    r"\b(b\.?tech|b\.?e\.?|b\.?sc|b\.?c\.?a|bachelor(?:'s)?|m\.?tech|m\.?e\.?|m\.?sc|m\.?c\.?a|mba|master(?:'s)?|ph\.?d|doctorate|diploma)\b",
    re.IGNORECASE,
)

YEARS_EXPLICIT_PATTERN = re.compile(r"(\d+(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?)\s+(?:of\s+)?(?:experience|exp)?", re.IGNORECASE)
DATE_RANGE_PATTERN = re.compile(r"(20\d{2}|19\d{2})\s*[-–—to]+\s*(present|current|now|20\d{2})", re.IGNORECASE)


def load_spacy_nlp(model_name: str):
    try:
        return spacy.load(model_name)
    except Exception:
        return spacy.blank("en")


def extract_text_from_document(file_bytes: bytes, filename: str) -> Tuple[str, List[str]]:
    lower = (filename or "").lower()
    warnings: List[str] = []

    if lower.endswith(".pdf"):
        try:
            doc = fitz.open(stream=file_bytes, filetype="pdf")
            pages = [page.get_text("text") for page in doc]
            text = "\n".join(pages).strip()
            if len(text) < 80:
                warnings.append(
                    "Very little selectable text was extracted from this PDF (it may be scanned or image-based). Manual review is recommended."
                )
            return text, warnings
        except Exception as exc:
            raise ValueError(f"Failed to parse PDF document: {exc}") from exc

    if lower.endswith(".docx"):
        try:
            document = docx.Document(io.BytesIO(file_bytes))
            parts: List[str] = [p.text.strip() for p in document.paragraphs if p.text.strip()]
            for table in document.tables:
                for row in table.rows:
                    row_text = " | ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
                    if row_text:
                        parts.append(row_text)
            text = "\n".join(parts).strip()
            if len(text) < 60:
                warnings.append("Very little text was found in this DOCX file. Manual review is recommended.")
            return text, warnings
        except Exception as exc:
            raise ValueError(f"Failed to parse DOCX document: {exc}") from exc

    if lower.endswith(".txt"):
        return file_bytes.decode("utf-8", errors="ignore").strip(), warnings

    raise ValueError("Unsupported file format. Only PDF and DOCX are supported.")


def strip_sensitive_attributes(text: str) -> str:
    """Remove lines containing protected demographic attributes before NLP scoring."""
    safe_lines = [
        line for line in text.splitlines() if not SENSITIVE_LINE_PATTERN.search(line)
    ]
    return "\n".join(safe_lines)


def extract_skills(text: str, extra_candidates: List[str] | None = None) -> List[str]:
    catalog = list(dict.fromkeys(SKILL_CATALOG + (extra_candidates or [])))
    found: List[str] = []
    lower_text = text.lower()
    for skill in catalog:
        escaped = re.escape(skill.lower())
        if re.search(rf"(?<![a-z0-9]){escaped}(?![a-z0-9])", lower_text):
            found.append(skill)
    return found


def estimate_years_experience(text: str, experience_lines: List[str]) -> float:
    explicit_matches = [float(m.group(1)) for m in YEARS_EXPLICIT_PATTERN.finditer(text)]
    if explicit_matches:
        return round(min(40.0, max(explicit_matches)), 1)

    current_year = datetime.now().year
    span_source = "\n".join(experience_lines) if experience_lines else text
    total_years = 0.0
    for match in DATE_RANGE_PATTERN.finditer(span_source):
        start_year = int(match.group(1))
        end_raw = match.group(2).lower()
        end_year = current_year if end_raw in {"present", "current", "now"} else int(end_raw)
        if 1970 <= start_year <= end_year <= current_year + 1:
            total_years += max(0.5, float(end_year - start_year))

    return round(min(40.0, total_years), 1)


def parse_resume_text(
    raw_text: str,
    warnings: List[str],
    nlp,
    extra_skill_hints: List[str] | None = None,
    reported_years: float | None = None,
) -> Tuple[str, ParsedResume]:
    sanitized_text = strip_sensitive_attributes(raw_text)
    sections = {"skills": [], "education": [], "experience": [], "projects": [], "certifications": []}
    current_section = None

    for raw_line in sanitized_text.splitlines():
        line = raw_line.strip()
        if not line:
            continue

        cleaned_heading = re.sub(r"[:\-–|]+$", "", line).strip()
        matched_heading = None
        if len(cleaned_heading) <= 45:
            for key, pattern in SECTION_PATTERNS.items():
                if pattern.match(cleaned_heading):
                    matched_heading = key
                    break

        if matched_heading:
            current_section = matched_heading
            continue

        if current_section:
            sections[current_section].append(line)
        elif DEGREE_PATTERN.search(line) and len(line) < 160:
            sections["education"].append(line)

    # Light spaCy pass to enrich organization/degree context without using personal identity attributes
    _doc = nlp(sanitized_text[:12000])

    extracted_skills = extract_skills(sanitized_text, extra_skill_hints)
    estimated_years = estimate_years_experience(sanitized_text, sections["experience"])
    if reported_years is not None and reported_years > estimated_years:
        estimated_years = round(float(reported_years), 1)

    if warnings or len(sanitized_text) < 120:
        confidence = "LOW"
    elif len(extracted_skills) >= 3 and (sections["experience"] or sections["education"]):
        confidence = "HIGH"
    else:
        confidence = "MEDIUM"

    parsed = ParsedResume(
        extractedSkills=extracted_skills,
        education=sections["education"][:6],
        experience=sections["experience"][:8],
        projects=sections["projects"][:6],
        certifications=sections["certifications"][:6],
        estimatedYearsExperience=estimated_years,
        parserConfidence=confidence,
        extractionWarnings=warnings,
    )
    return sanitized_text, parsed
