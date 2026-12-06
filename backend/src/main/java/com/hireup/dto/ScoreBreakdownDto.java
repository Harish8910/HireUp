package com.hireup.dto;

public class ScoreBreakdownDto {
    private int overallScore;
    private int requiredSkillScore;
    private int semanticSimilarityScore;
    private int relevantExperienceScore;
    private int qualificationsScore;
    private ScoringWeightsDto weightsApplied;
    private String explanationSummary;
    private String parserNotice;

    public int getOverallScore() {
        return overallScore;
    }

    public void setOverallScore(int overallScore) {
        this.overallScore = overallScore;
    }

    public int getRequiredSkillScore() {
        return requiredSkillScore;
    }

    public void setRequiredSkillScore(int requiredSkillScore) {
        this.requiredSkillScore = requiredSkillScore;
    }

    public int getSemanticSimilarityScore() {
        return semanticSimilarityScore;
    }

    public void setSemanticSimilarityScore(int semanticSimilarityScore) {
        this.semanticSimilarityScore = semanticSimilarityScore;
    }

    public int getRelevantExperienceScore() {
        return relevantExperienceScore;
    }

    public void setRelevantExperienceScore(int relevantExperienceScore) {
        this.relevantExperienceScore = relevantExperienceScore;
    }

    public int getQualificationsScore() {
        return qualificationsScore;
    }

    public void setQualificationsScore(int qualificationsScore) {
        this.qualificationsScore = qualificationsScore;
    }

    public ScoringWeightsDto getWeightsApplied() {
        return weightsApplied;
    }

    public void setWeightsApplied(ScoringWeightsDto weightsApplied) {
        this.weightsApplied = weightsApplied;
    }

    public String getExplanationSummary() {
        return explanationSummary;
    }

    public void setExplanationSummary(String explanationSummary) {
        this.explanationSummary = explanationSummary;
    }

    public String getParserNotice() {
        return parserNotice;
    }

    public void setParserNotice(String parserNotice) {
        this.parserNotice = parserNotice;
    }
}
