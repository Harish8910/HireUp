import re
from typing import List, Optional, Tuple

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from .parser import DEGREE_PATTERN, extract_skills
from .schemas import ParsedResume, ScoreBreakdown, ScoringWeights

PARSER_NOTICE = (
    "Automated scores support human review only. Skills not listed in Matched Skills were simply not detected in the extracted text and are not proof that a candidate lacks them."
)

RESPONSIBLE_DISCLAIMER = (
    "Candidates should only include skills and experience they genuinely possess. This is an estimated ATS compatibility report, not a universal score used by every employer or ATS."
)

JD_FRESHER_PATTERN = re.compile(
    r"\b(?:fresher|fresh\s+graduate|entry[\s\-]*level|new\s+grad|no\s+prior\s+experience|0\s*\+?\s*(?:years?|yrs?)|0\s*[-–to]+\s*1\s*(?:years?|yrs?))\b",
    re.IGNORECASE,
)
JD_EXP_RANGE_PATTERN = re.compile(
    r"(\d+(?:\.\d+)?)\s*[-–—to]+\s*(\d+(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?)",
    re.IGNORECASE,
)
JD_EXP_SINGLE_PATTERN = re.compile(
    r"(?:minimum|min\.?|at\s+least)?\s*(\d+(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?)\s+(?:of\s+)?(?:[a-z0-9&/+\-]+\s+){0,4}?(?:experience|exp|background|working|in\b)",
    re.IGNORECASE,
)

DEGREE_LEVEL_PATTERNS = [
    (4, re.compile(r"\b(?:ph\.?d|doctorate|d\.?phil)\b", re.IGNORECASE)),
    (3, re.compile(r"(?:\b(?:m\.?tech|m\.?e\.?|m\.?sc|m\.?c\.?a|mba|m\.?eng|master(?:'s)?|post\s*graduate|pgdm)\b|\bm\.?s\.?(?=\s+(?:in|of)\b|\s*,|\s*\())", re.IGNORECASE)),
    (2, re.compile(r"(?:\b(?:b\.?tech|b\.?e\.?|b\.?sc|b\.?c\.?a|b\.?eng|b\.?com|bachelor(?:'s)?|undergraduate)\b|\bb\.?s\.?(?=\s+(?:in|of)\b|\s*,|\s*\())", re.IGNORECASE)),
    (1, re.compile(r"\b(?:diploma|associate(?:'s)?|polytechnic)\b", re.IGNORECASE)),
]

EDU_FIELDS = {
    "computing": ["computer science", "cs", "software engineering", "information technology", "it", "computing", "computer applications", "computer engineering"],
    "data": ["data science", "machine learning", "artificial intelligence", "statistics", "mathematics", "analytics"],
    "engineering": ["engineering", "electronics", "electrical", "mechanical", "civil", "ece", "eee"],
    "business": ["business", "mba", "management", "finance", "economics", "commerce", "marketing"],
    "design": ["design", "hci", "human computer interaction", "ux", "ui"],
}

CERT_PATTERN = re.compile(
    r"\b(?:aws\s+certified|azure|gcp|google\s+cloud|cka|ckad|pmp|scrum\s+master|csm|oracle\s+certified|cisco|ccna|comptia|certified|certification)\b",
    re.IGNORECASE,
)


def extract_jd_experience_requirement(job_description: str) -> Optional[float]:
    if not job_description or not job_description.strip():
        return None
    if JD_FRESHER_PATTERN.search(job_description):
        return 0.0
    range_matches = JD_EXP_RANGE_PATTERN.findall(job_description)
    if range_matches:
        lows = [float(low) for low, _ in range_matches]
        return round(min(30.0, max(lows)), 1)
    single_matches = [float(m.group(1)) for m in JD_EXP_SINGLE_PATTERN.finditer(job_description)]
    if single_matches:
        return round(min(30.0, max(single_matches)), 1)
    return None


def extract_jd_education_criteria(job_description: str) -> str:
    if not job_description or not job_description.strip():
        return ""
    edu_keywords = re.compile(
        r"\b(?:degree|bachelor|master|ph\.?d|doctorate|diploma|education|qualification|b\.?tech|m\.?tech|b\.?sc|m\.?sc|mba|certification|equivalent)\b",
        re.IGNORECASE,
    )
    matched_lines = [
        line.strip()
        for line in job_description.splitlines()
        if line.strip() and edu_keywords.search(line)
    ]
    return " ".join(matched_lines[:5])


def _detect_degree_level(text: str) -> int:
    if not text:
        return 0
    for level, pattern in DEGREE_LEVEL_PATTERNS:
        if pattern.search(text):
            return level
    return 0


def _detect_fields(text: str) -> set[str]:
    lower = text.lower()
    matched: set[str] = set()
    for group, keywords in EDU_FIELDS.items():
        for kw in keywords:
            if re.search(rf"(?<![a-z0-9]){re.escape(kw)}(?![a-z0-9])", lower):
                matched.add(group)
                break
    return matched


def _score_relevant_experience(
    scorer: "SemanticScorer",
    resume_text: str,
    parsed: ParsedResume,
    job_description: str,
    min_experience_years: Optional[float],
) -> int:
    est_years = max(0.0, float(parsed.estimatedYearsExperience))
    exp_context = "\n".join(parsed.experience + parsed.projects).strip() or resume_text[:3000]
    exp_relevance = scorer.compute_similarity_percent(exp_context, job_description) if exp_context else 30

    if min_experience_years is None:
        # No explicit years required in JD: combine detected experience richness with role relevance
        if est_years >= 3.0:
            duration_score = 92.0
        elif est_years >= 1.5:
            duration_score = 84.0
        elif est_years >= 0.5:
            duration_score = 74.0
        elif parsed.experience or parsed.projects:
            duration_score = 62.0
        else:
            duration_score = 45.0
        blended = 0.65 * duration_score + 0.35 * exp_relevance
        return int(round(max(25.0, min(100.0, blended))))

    if min_experience_years <= 0:
        # Entry-level / Fresher role
        base = 82.0
        if est_years >= 1.0:
            base = 94.0
        elif est_years >= 0.3 or parsed.experience:
            base = 89.0
        elif parsed.projects:
            base = 85.0
        blended = 0.8 * base + 0.2 * max(55.0, exp_relevance)
        return int(round(max(50.0, min(100.0, blended))))

    # Specific minimum years required
    if est_years >= min_experience_years:
        extra_ratio = min(1.0, (est_years - min_experience_years) / max(1.0, min_experience_years))
        years_score = 91.0 + extra_ratio * 9.0
    elif est_years > 0:
        ratio = est_years / min_experience_years
        years_score = 35.0 + ratio * 54.0
    else:
        years_score = 36.0 if (parsed.projects or parsed.experience) else 25.0

    blended = 0.85 * years_score + 0.15 * exp_relevance
    return int(round(max(25.0, min(100.0, blended))))


def _score_qualifications(
    parsed: ParsedResume,
    resume_text: str,
    education_criteria: str,
    job_description: str,
    candidate_education_hint: str = "",
) -> int:
    criteria_text = education_criteria.strip() or extract_jd_education_criteria(job_description)
    edu_sections_text = " ".join(parsed.education)
    candidate_edu_text = " ".join(
        part for part in [edu_sections_text, candidate_education_hint] if part.strip()
    )
    # Fall back to full resume text if no explicit education lines were segmented
    full_candidate_edu = f"{candidate_edu_text} {resume_text}".strip()

    cand_level = _detect_degree_level(candidate_edu_text) or _detect_degree_level(resume_text)
    req_level = _detect_degree_level(criteria_text)
    allows_equivalent = bool(
        re.search(r"\b(?:equivalent|practical\s+experience|or\s+relevant\s+experience|preferred|nice\s+to\s+have)\b", criteria_text, re.IGNORECASE)
    )

    req_fields = _detect_fields(criteria_text)
    cand_fields = _detect_fields(full_candidate_edu)
    field_match = not req_fields or bool(req_fields & cand_fields)

    has_certs = bool(parsed.certifications) or bool(CERT_PATTERN.search(resume_text))
    cert_bonus = 5 if has_certs else 0

    if req_level > 0:
        if cand_level >= req_level:
            base = 86 if field_match else 74
            if cand_level > req_level:
                base += 4
            if field_match and req_fields:
                base += 5
            score = base + cert_bonus
        elif cand_level == req_level - 1:
            base = 66 if field_match else 58
            if allows_equivalent and parsed.estimatedYearsExperience >= 2.0:
                base += 10
            score = base + cert_bonus
        elif cand_level > 0:
            score = (56 if field_match else 48) + cert_bonus
        else:
            if allows_equivalent and parsed.estimatedYearsExperience >= 2.0:
                score = 68 + cert_bonus
            elif allows_equivalent and (parsed.projects or parsed.extractedSkills):
                score = 54 + cert_bonus
            else:
                score = 38 + cert_bonus
    else:
        # No formal degree level explicitly required
        if cand_level >= 3:
            score = 92 + cert_bonus
        elif cand_level == 2:
            score = 88 + cert_bonus
        elif cand_level == 1:
            score = 80 + cert_bonus
        elif has_certs:
            score = 78
        elif parsed.estimatedYearsExperience >= 1.0 or parsed.projects:
            score = 72
        else:
            score = 60

    return int(round(max(25, min(100, score))))


class SemanticScorer:
    def __init__(self, model_name: str, enable_transformer: bool = True):
        self.transformer = None
        if enable_transformer:
            try:
                from sentence_transformers import SentenceTransformer

                self.transformer = SentenceTransformer(model_name)
            except Exception:
                self.transformer = None

    def compute_similarity_percent(self, resume_text: str, job_text: str) -> int:
        if not resume_text.strip() or not job_text.strip():
            return 25

        tfidf_score = self._tfidf_cosine(resume_text, job_text)

        if self.transformer is not None:
            try:
                embeddings = self.transformer.encode(
                    [resume_text[:6000], job_text[:6000]],
                    normalize_embeddings=True,
                )
                dense_cos = float(np.dot(embeddings[0], embeddings[1]))
                dense_norm = max(0.0, min(1.0, (dense_cos + 0.1) / 0.9))
                combined = 0.7 * dense_norm + 0.3 * min(1.0, tfidf_score * 1.8)
                return int(round(max(20.0, min(98.0, combined * 100.0))))
            except Exception:
                pass

        scaled_tfidf = min(95.0, max(20.0, tfidf_score * 220.0))
        return int(round(scaled_tfidf))

    @staticmethod
    def _tfidf_cosine(text_a: str, text_b: str) -> float:
        vectorizer = TfidfVectorizer(stop_words="english", ngram_range=(1, 2), max_features=3000)
        matrix = vectorizer.fit_transform([text_a, text_b])
        sim = cosine_similarity(matrix[0:1], matrix[1:2])[0][0]
        return float(sim)


def evaluate_match(
    scorer: SemanticScorer,
    resume_text: str,
    parsed: ParsedResume,
    job_description: str,
    required_skills: List[str],
    min_experience_years: Optional[float],
    education_criteria: str,
    weights: ScoringWeights,
    candidate_education_hint: str = "",
) -> Tuple[str, ScoreBreakdown, List[str], List[str], List[str]]:
    target_skills = (
        required_skills if required_skills else extract_skills(job_description)
    )
    detected_set = {s.lower() for s in parsed.extractedSkills}
    lower_resume = resume_text.lower()

    matched_skills: List[str] = []
    missing_skills: List[str] = []
    for skill in target_skills:
        if skill.lower() in detected_set or skill.lower() in lower_resume:
            matched_skills.append(skill)
        else:
            missing_skills.append(skill)

    if target_skills:
        skill_score = int(round((len(matched_skills) / len(target_skills)) * 100))
    else:
        skill_score = 70

    semantic_score = scorer.compute_similarity_percent(resume_text, job_description)
    experience_score = _score_relevant_experience(
        scorer=scorer,
        resume_text=resume_text,
        parsed=parsed,
        job_description=job_description,
        min_experience_years=min_experience_years,
    )
    qualifications_score = _score_qualifications(
        parsed=parsed,
        resume_text=resume_text,
        education_criteria=education_criteria,
        job_description=job_description,
        candidate_education_hint=candidate_education_hint,
    )

    total_w = max(1, weights.total())
    overall_score = int(
        round(
            (
                skill_score * weights.requiredSkillMatch
                + semantic_score * weights.semanticSimilarity
                + experience_score * weights.relevantExperience
                + qualifications_score * weights.qualifications
            )
            / total_w
        )
    )

    if overall_score >= 75:
        match_category = "SHORTLISTED"
    elif overall_score >= 50:
        match_category = "NEEDS_REVIEW"
    else:
        match_category = "LOW_MATCH"

    exp_req_note = (
        f"vs {min_experience_years:g} yrs required"
        if min_experience_years is not None and min_experience_years > 0
        else ("for entry-level role" if min_experience_years == 0 else "extracted from resume")
    )
    explanation = (
        f"Detected {len(matched_skills)} of {len(target_skills)} target skills, "
        f"{semantic_score}% semantic alignment, {parsed.estimatedYearsExperience} yrs experience ({exp_req_note}), "
        f"and {qualifications_score}% qualifications match."
    )

    breakdown = ScoreBreakdown(
        overallScore=overall_score,
        requiredSkillScore=skill_score,
        semanticSimilarityScore=semantic_score,
        relevantExperienceScore=experience_score,
        qualificationsScore=qualifications_score,
        weightsApplied=weights,
        explanationSummary=explanation,
        parserNotice=PARSER_NOTICE,
    )

    suggestions = build_candidate_suggestions(parsed, missing_skills, semantic_score)
    return match_category, breakdown, matched_skills, missing_skills, suggestions


def build_candidate_suggestions(
    parsed: ParsedResume,
    missing_skills: List[str],
    semantic_score: int,
) -> List[str]:
    suggestions: List[str] = []
    if missing_skills:
        suggestions.append(
            f"If you genuinely possess hands-on experience with {', '.join(missing_skills[:5])}, clarify those tools inside your project or work bullets."
        )
    if semantic_score < 60:
        suggestions.append(
            "Align your project descriptions with concrete outcomes (architecture, scale, metrics) relevant to the target role."
        )
    if not parsed.projects:
        suggestions.append(
            "Add a dedicated Projects section with links or measurable deliverables so technical experience is easy to review."
        )
    if parsed.parserConfidence == "LOW":
        suggestions.append(
            "Your file produced limited selectable text. Export a text-based PDF or standard DOCX rather than a scanned image."
        )
    if not suggestions:
        suggestions.append(
            "Strong alignment detected. Keep project outcomes and certifications clearly structured for human reviewers."
        )
    return suggestions
