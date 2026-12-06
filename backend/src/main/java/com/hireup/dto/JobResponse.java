package com.hireup.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.hireup.model.Job;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public class JobResponse {
    private UUID id;
    private String publicToken;
    private String title;
    private String department;
    private String location;
    private String employmentType;
    private String description;
    private List<String> requiredSkills;
    private List<String> preferredSkills;
    private BigDecimal minExperienceYears;
    private String educationCriteria;
    private ScoringWeightsDto scoringWeights;
    private List<JobExtraFieldDto> extraFields;
    private int retentionDays;
    @JsonProperty("isActive")
    private boolean active;
    private OffsetDateTime createdAt;
    private String recruiterName;
    private String companyName;
    private long applicantCount;

    public static JobResponse from(Job job, long applicantCount) {
        JobResponse dto = new JobResponse();
        dto.id = job.getId();
        dto.publicToken = job.getPublicToken();
        dto.title = job.getTitle();
        dto.department = job.getDepartment();
        dto.location = job.getLocation();
        dto.employmentType = job.getEmploymentType();
        dto.description = job.getDescription();
        dto.requiredSkills = job.getRequiredSkills();
        dto.preferredSkills = job.getPreferredSkills();
        dto.minExperienceYears = job.getMinExperienceYears();
        dto.educationCriteria = job.getEducationCriteria();
        dto.scoringWeights = job.getScoringWeights();
        dto.extraFields = job.getExtraFields();
        dto.retentionDays = job.getRetentionDays();
        dto.active = job.isActive();
        dto.createdAt = job.getCreatedAt();
        dto.recruiterName = job.getRecruiter().getFullName();
        dto.companyName = job.getRecruiter().getCompanyName() != null
            ? job.getRecruiter().getCompanyName()
            : "HireUp Partner";
        dto.applicantCount = applicantCount;
        return dto;
    }

    public UUID getId() {
        return id;
    }

    public String getPublicToken() {
        return publicToken;
    }

    public String getTitle() {
        return title;
    }

    public String getDepartment() {
        return department;
    }

    public String getLocation() {
        return location;
    }

    public String getEmploymentType() {
        return employmentType;
    }

    public String getDescription() {
        return description;
    }

    public List<String> getRequiredSkills() {
        return requiredSkills;
    }

    public List<String> getPreferredSkills() {
        return preferredSkills;
    }

    public BigDecimal getMinExperienceYears() {
        return minExperienceYears;
    }

    public String getEducationCriteria() {
        return educationCriteria;
    }

    public ScoringWeightsDto getScoringWeights() {
        return scoringWeights;
    }

    public List<JobExtraFieldDto> getExtraFields() {
        return extraFields;
    }

    public int getRetentionDays() {
        return retentionDays;
    }

    public boolean isActive() {
        return active;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public String getRecruiterName() {
        return recruiterName;
    }

    public String getCompanyName() {
        return companyName;
    }

    public long getApplicantCount() {
        return applicantCount;
    }
}
