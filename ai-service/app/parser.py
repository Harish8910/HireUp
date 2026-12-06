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
    "skills": re.compile(
        r"^(?:technical\s+|core\s+|key\s+)?(?:skills|competencies|technologies|tech\s+stack)$",
        re.IGNORECASE,
    ),
    "education": re.compile(
        r"^(?:education(?:al)?(?:\s+background|\s+qualifications)?|academic\s+(?:background|qualifications)|qualifications)$",
        re.IGNORECASE,
    ),
    "experience": re.compile(
        r"^(?:(?:work|professional|relevant|industry|internship)\s+)*experience$|^employment(?:\s+history)?$|^(?:work|career)\s+history$|^internships?$",
        re.IGNORECASE,
    ),
    "projects": re.compile(
        r"^(?:(?:key|selected|personal|academic)\s+)?projects$",
        re.IGNORECASE,
    ),
    "certifications": re.compile(
        r"^(?:certifications?|licenses?(?:\s*&\s*certifications?)?|courses(?:\s*&\s*certifications?)?|awards)$",
        re.IGNORECASE,
    ),
}

DEGREE_PATTERN = re.compile(
    r"(?:\b(?:b\.?tech|b\.?e\.?|b\.?sc|b\.?c\.?a|b\.?eng|b\.?com|bachelor(?:'s)?|undergraduate|m\.?tech|m\.?e\.?|m\.?sc|m\.?c\.?a|mba|m\.?eng|master(?:'s)?|post\s*graduate|pgdm|ph\.?d|doctorate|d\.?phil|diploma|associate(?:'s)?|polytechnic)\b|\b[bm]\.?s\.?(?=\s+(?:in|of)\b|\s*,|\s*\())",
    re.IGNORECASE,
)

EDUCATION_CONTEXT_PATTERN = re.compile(
    r"\b(?:university|college|institute|school|cgpa|gpa|percentage|grade|graduated|graduation|bachelor|master|doctorate|diploma|b\.?tech|m\.?tech|b\.?sc|m\.?sc|b\.?e\.?|mba|bca|mca|ph\.?d)\b",
    re.IGNORECASE,
)

YEARS_EXPLICIT_PATTERN = re.compile(
    r"(?:(\d+(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?)\s+(?:of\s+)?(?:[a-z0-9&/+\-]+\s+){0,3}?(?:experience|exp)\b|(?:experience|exp)\s*[:\-–]\s*(\d+(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?))",
    re.IGNORECASE,
)
MONTHS_EXPLICIT_PATTERN = re.compile(
    r"(\d+(?:\.\d+)?)\s*\+?\s*(?:months?|mos?)\s+(?:of\s+)?(?:[a-z0-9&/+\-]+\s+){0,3}?(?:experience|exp|internship)\b",
    re.IGNORECASE,
)

MONTH_MAP = {
    "jan": 1, "january": 1,
    "feb": 2, "february": 2,
    "mar": 3, "march": 3,
    "apr": 4, "april": 4,
    "may": 5,
    "jun": 6, "june": 6,
    "jul": 7, "july": 7,
    "aug": 8, "august": 8,
    "sep": 9, "sept": 9, "september": 9,
    "oct": 10, "october": 10,
    "nov": 11, "november": 11,
    "dec": 12, "december": 12,
}

MONTH_TOKEN = r"(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)"
DATE_RANGE_PATTERN = re.compile(
    rf"(?:(?P<sm>{MONTH_TOKEN})\s*,?\s*)?(?P<sy>(?:19|20)\d{{2}})\s*[-–—to]+\s*(?:(?P<present>present|current|now|till\s*date)|(?:(?P<em>{MONTH_TOKEN})\s*,?\s*)?(?P<ey>(?:19|20)\d{{2}}))",
    re.IGNORECASE,
)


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


def _merge_month_intervals(intervals: List[Tuple[int, int]]) -> int:
    if not intervals:
        return 0
    sorted_iv = sorted(intervals)
    merged = [sorted_iv[0]]
    for start, end in sorted_iv[1:]:
        prev_start, prev_end = merged[-1]
        if start <= prev_end:
            merged[-1] = (prev_start, max(prev_end, end))
        else:
            merged.append((start, end))
    return sum(max(1, end - start + 1) for start, end in merged)


def estimate_years_experience(
    text: str,
    experience_lines: List[str],
    education_lines: List[str] | None = None,
) -> float:
    edu_set = {line.strip() for line in (education_lines or []) if line.strip()}
    non_edu_lines = [
        line for line in text.splitlines()
        if line.strip() and line.strip() not in edu_set and not DEGREE_PATTERN.search(line)
    ]
    non_edu_text = "\n".join(non_edu_lines)

    explicit_matches: List[float] = []
    for m in YEARS_EXPLICIT_PATTERN.finditer(non_edu_text):
        raw_val = m.group(1) or m.group(2)
        if raw_val:
            explicit_matches.append(float(raw_val))

    explicit_months = [float(m.group(1)) / 12.0 for m in MONTHS_EXPLICIT_PATTERN.finditer(non_edu_text)]
    if experience_lines:
        exp_text = "\n".join(
            line for line in experience_lines if not DEGREE_PATTERN.search(line)
        )
        for m in re.finditer(r"(\d+(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?)\b", exp_text, re.IGNORECASE):
            explicit_matches.append(float(m.group(1)))
        for m in re.finditer(r"(\d+(?:\.\d+)?)\s*\+?\s*(?:months?|mos?)\b", exp_text, re.IGNORECASE):
            explicit_months.append(float(m.group(1)) / 12.0)

    explicit_years = max(explicit_matches + explicit_months) if (explicit_matches or explicit_months) else 0.0

    now = datetime.now()
    current_ym = now.year * 12 + now.month
    if experience_lines:
        span_lines = experience_lines
    else:
        span_lines = [
            line for line in non_edu_lines
            if not EDUCATION_CONTEXT_PATTERN.search(line)
        ]

    intervals: List[Tuple[int, int]] = []
    for line in span_lines:
        if EDUCATION_CONTEXT_PATTERN.search(line) and not re.search(r"\b(intern|engineer|developer|analyst|manager|designer|consultant|architect|lead|associate)\b", line, re.IGNORECASE):
            continue
        for match in DATE_RANGE_PATTERN.finditer(line):
            sy = int(match.group("sy"))
            sm_raw = match.group("sm")
            sm = MONTH_MAP.get(sm_raw.lower(), 1) if sm_raw else 1
            start_ym = sy * 12 + sm

            if match.group("present"):
                end_ym = current_ym
            else:
                ey = int(match.group("ey"))
                em_raw = match.group("em")
                em = MONTH_MAP.get(em_raw.lower(), 12 if not sm_raw else sm) if em_raw else (12 if not sm_raw else sm)
                end_ym = ey * 12 + em

            if 1970 * 12 <= start_ym <= end_ym <= (now.year + 1) * 12:
                # For year-only ranges like 2022 - 2024, treat as ~24 months; single year 2023 - 2023 -> ~6 months
                if not sm_raw and not match.group("em") and not match.group("present"):
                    if sy == int(match.group("ey")):
                        end_ym = start_ym + 5
                    else:
                        end_ym = start_ym + (int(match.group("ey")) - sy) * 12 - 1
                intervals.append((start_ym, end_ym))

    range_years = _merge_month_intervals(intervals) / 12.0
    combined = max(explicit_years, range_years)
    return round(min(40.0, combined), 1)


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
        if len(cleaned_heading) <= 55:
            for key, pattern in SECTION_PATTERNS.items():
                if pattern.match(cleaned_heading):
                    matched_heading = key
                    break

        if matched_heading:
            current_section = matched_heading
            continue

        if current_section:
            sections[current_section].append(line)
        elif (DEGREE_PATTERN.search(line) or EDUCATION_CONTEXT_PATTERN.search(line)) and len(line) < 180:
            sections["education"].append(line)

        if current_section != "education" and DEGREE_PATTERN.search(line) and len(line) < 180 and line not in sections["education"]:
            sections["education"].append(line)

    # Light spaCy pass to enrich organization/degree context without using personal identity attributes
    _doc = nlp(sanitized_text[:12000])

    extracted_skills = extract_skills(sanitized_text, extra_skill_hints)
    estimated_years = estimate_years_experience(
        sanitized_text,
        sections["experience"],
        sections["education"],
    )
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
