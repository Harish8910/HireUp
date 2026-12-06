package com.hireup.dto;

import java.util.ArrayList;
import java.util.List;

public class ParsedResumeDto {
    private List<String> extractedSkills = new ArrayList<>();
    private List<String> education = new ArrayList<>();
    private List<String> experience = new ArrayList<>();
    private List<String> projects = new ArrayList<>();
    private List<String> certifications = new ArrayList<>();
    private double estimatedYearsExperience;
    private String parserConfidence = "MEDIUM";
    private List<String> extractionWarnings = new ArrayList<>();

    public List<String> getExtractedSkills() {
        return extractedSkills;
    }

    public void setExtractedSkills(List<String> extractedSkills) {
        this.extractedSkills = extractedSkills;
    }

    public List<String> getEducation() {
        return education;
    }

    public void setEducation(List<String> education) {
        this.education = education;
    }

    public List<String> getExperience() {
        return experience;
    }

    public void setExperience(List<String> experience) {
        this.experience = experience;
    }

    public List<String> getProjects() {
        return projects;
    }

    public void setProjects(List<String> projects) {
        this.projects = projects;
    }

    public List<String> getCertifications() {
        return certifications;
    }

    public void setCertifications(List<String> certifications) {
        this.certifications = certifications;
    }

    public double getEstimatedYearsExperience() {
        return estimatedYearsExperience;
    }

    public void setEstimatedYearsExperience(double estimatedYearsExperience) {
        this.estimatedYearsExperience = estimatedYearsExperience;
    }

    public String getParserConfidence() {
        return parserConfidence;
    }

    public void setParserConfidence(String parserConfidence) {
        this.parserConfidence = parserConfidence;
    }

    public List<String> getExtractionWarnings() {
        return extractionWarnings;
    }

    public void setExtractionWarnings(List<String> extractionWarnings) {
        this.extractionWarnings = extractionWarnings;
    }
}
