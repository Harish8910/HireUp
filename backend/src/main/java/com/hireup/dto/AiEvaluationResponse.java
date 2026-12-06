package com.hireup.dto;

import com.hireup.model.Enums.MatchCategory;

import java.util.ArrayList;
import java.util.List;

public class AiEvaluationResponse {
    private MatchCategory matchCategory;
    private ScoreBreakdownDto scoreBreakdown;
    private List<String> matchedSkills = new ArrayList<>();
    private List<String> missingSkills = new ArrayList<>();
    private ParsedResumeDto parsedResume;
    private List<String> suggestions = new ArrayList<>();
    private String responsibleDisclaimer;

    public MatchCategory getMatchCategory() {
        return matchCategory;
    }

    public void setMatchCategory(MatchCategory matchCategory) {
        this.matchCategory = matchCategory;
    }

    public ScoreBreakdownDto getScoreBreakdown() {
        return scoreBreakdown;
    }

    public void setScoreBreakdown(ScoreBreakdownDto scoreBreakdown) {
        this.scoreBreakdown = scoreBreakdown;
    }

    public List<String> getMatchedSkills() {
        return matchedSkills;
    }

    public void setMatchedSkills(List<String> matchedSkills) {
        this.matchedSkills = matchedSkills;
    }

    public List<String> getMissingSkills() {
        return missingSkills;
    }

    public void setMissingSkills(List<String> missingSkills) {
        this.missingSkills = missingSkills;
    }

    public ParsedResumeDto getParsedResume() {
        return parsedResume;
    }

    public void setParsedResume(ParsedResumeDto parsedResume) {
        this.parsedResume = parsedResume;
    }

    public List<String> getSuggestions() {
        return suggestions;
    }

    public void setSuggestions(List<String> suggestions) {
        this.suggestions = suggestions;
    }

    public String getResponsibleDisclaimer() {
        return responsibleDisclaimer;
    }

    public void setResponsibleDisclaimer(String responsibleDisclaimer) {
        this.responsibleDisclaimer = responsibleDisclaimer;
    }
}
