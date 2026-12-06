package com.hireup.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

public class ScoringWeightsDto {

    @Min(0)
    @Max(100)
    private int requiredSkillMatch = 40;

    @Min(0)
    @Max(100)
    private int semanticSimilarity = 30;

    @Min(0)
    @Max(100)
    private int relevantExperience = 20;

    @Min(0)
    @Max(100)
    private int qualifications = 10;

    public int total() {
        return requiredSkillMatch + semanticSimilarity + relevantExperience + qualifications;
    }

    public int getRequiredSkillMatch() {
        return requiredSkillMatch;
    }

    public void setRequiredSkillMatch(int requiredSkillMatch) {
        this.requiredSkillMatch = requiredSkillMatch;
    }

    public int getSemanticSimilarity() {
        return semanticSimilarity;
    }

    public void setSemanticSimilarity(int semanticSimilarity) {
        this.semanticSimilarity = semanticSimilarity;
    }

    public int getRelevantExperience() {
        return relevantExperience;
    }

    public void setRelevantExperience(int relevantExperience) {
        this.relevantExperience = relevantExperience;
    }

    public int getQualifications() {
        return qualifications;
    }

    public void setQualifications(int qualifications) {
        this.qualifications = qualifications;
    }
}
