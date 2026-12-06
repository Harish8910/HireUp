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
    min_experience_years: float,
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

    if min_experience_years <= 0:
        experience_score = 90 if parsed.estimatedYearsExperience >= 0 else 75
    else:
        ratio = parsed.estimatedYearsExperience / min_experience_years
        experience_score = int(round(max(25.0, min(100.0, ratio * 82.0))))

    edu_combined = " ".join(parsed.education) + " " + candidate_education_hint + " " + resume_text[:2500]
    has_degree = bool(DEGREE_PATTERN.search(edu_combined))
    if has_degree:
        qualifications_score = 90 if education_criteria.strip() else 85
    else:
        qualifications_score = 55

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

    explanation = (
        f"Detected {len(matched_skills)} of {len(target_skills)} target skills, "
        f"{semantic_score}% semantic alignment, and {parsed.estimatedYearsExperience} estimated years of experience."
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
