from typing import List, Literal, Optional
from pydantic import BaseModel, Field


class ScoringWeights(BaseModel):
    requiredSkillMatch: int = 40
    semanticSimilarity: int = 30
    relevantExperience: int = 20
    qualifications: int = 10

    def total(self) -> int:
        return (
            self.requiredSkillMatch
            + self.semanticSimilarity
            + self.relevantExperience
            + self.qualifications
        )


class EvaluatePayload(BaseModel):
    jobTitle: str
    jobDescription: str
    requiredSkills: List[str] = Field(default_factory=list)
    preferredSkills: List[str] = Field(default_factory=list)
    minExperienceYears: float = 0.0
    educationCriteria: str = ""
    scoringWeights: ScoringWeights = Field(default_factory=ScoringWeights)
    candidateSkillsSummary: str = ""
    candidateYearsExperience: Optional[float] = None
    candidateEducation: str = ""
    candidateCoverNote: str = ""


class ScoreBreakdown(BaseModel):
    overallScore: int
    requiredSkillScore: int
    semanticSimilarityScore: int
    relevantExperienceScore: int
    qualificationsScore: int
    weightsApplied: ScoringWeights
    explanationSummary: str
    parserNotice: str


class ParsedResume(BaseModel):
    extractedSkills: List[str] = Field(default_factory=list)
    education: List[str] = Field(default_factory=list)
    experience: List[str] = Field(default_factory=list)
    projects: List[str] = Field(default_factory=list)
    certifications: List[str] = Field(default_factory=list)
    estimatedYearsExperience: float = 0.0
    parserConfidence: Literal["HIGH", "MEDIUM", "LOW"] = "MEDIUM"
    extractionWarnings: List[str] = Field(default_factory=list)


class AiEvaluationResponse(BaseModel):
    matchCategory: Literal["SHORTLISTED", "NEEDS_REVIEW", "LOW_MATCH"]
    scoreBreakdown: ScoreBreakdown
    matchedSkills: List[str]
    missingSkills: List[str]
    parsedResume: ParsedResume
    suggestions: List[str] = Field(default_factory=list)
    responsibleDisclaimer: str = ""


class AtsCheckResponse(BaseModel):
    estimatedScore: int
    matchCategory: Literal["SHORTLISTED", "NEEDS_REVIEW", "LOW_MATCH"]
    scoreBreakdown: ScoreBreakdown
    matchedSkills: List[str]
    missingSkills: List[str]
    parsedResume: ParsedResume
    suggestions: List[str]
    responsibleDisclaimer: str
