package com.hireup.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class CreateJobRequest {

    @NotBlank
    private String title;

    @NotBlank
    private String department;

    @NotBlank
    private String location;

    private String employmentType = "Full-Time";

    @NotBlank
    private String description;

    @NotEmpty
    private List<String> requiredSkills = new ArrayList<>();

    private List<String> preferredSkills = new ArrayList<>();

    @NotNull
    @Min(0)
    private BigDecimal minExperienceYears = BigDecimal.ZERO;

    @NotBlank
    private String educationCriteria;

    @Valid
    @NotNull
    private ScoringWeightsDto scoringWeights = new ScoringWeightsDto();

    private List<JobExtraFieldDto> extraFields = new ArrayList<>();

    @Min(15)
    private int retentionDays = 90;

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public String getEmploymentType() {
        return employmentType;
    }

    public void setEmploymentType(String employmentType) {
        this.employmentType = employmentType;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public List<String> getRequiredSkills() {
        return requiredSkills;
    }

    public void setRequiredSkills(List<String> requiredSkills) {
        this.requiredSkills = requiredSkills;
    }

    public List<String> getPreferredSkills() {
        return preferredSkills;
    }

    public void setPreferredSkills(List<String> preferredSkills) {
        this.preferredSkills = preferredSkills;
    }

    public BigDecimal getMinExperienceYears() {
        return minExperienceYears;
    }

    public void setMinExperienceYears(BigDecimal minExperienceYears) {
        this.minExperienceYears = minExperienceYears;
    }

    public String getEducationCriteria() {
        return educationCriteria;
    }

    public void setEducationCriteria(String educationCriteria) {
        this.educationCriteria = educationCriteria;
    }

    public ScoringWeightsDto getScoringWeights() {
        return scoringWeights;
    }

    public void setScoringWeights(ScoringWeightsDto scoringWeights) {
        this.scoringWeights = scoringWeights;
    }

    public List<JobExtraFieldDto> getExtraFields() {
        return extraFields;
    }

    public void setExtraFields(List<JobExtraFieldDto> extraFields) {
        this.extraFields = extraFields;
    }

    public int getRetentionDays() {
        return retentionDays;
    }

    public void setRetentionDays(int retentionDays) {
        this.retentionDays = retentionDays;
    }
}
