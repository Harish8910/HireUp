package com.hireup.model;

import com.hireup.dto.JobExtraFieldDto;
import com.hireup.dto.ScoringWeightsDto;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "jobs", schema = "public")
public class Job {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "recruiter_id", nullable = false)
    private Profile recruiter;

    @Column(name = "public_token", nullable = false, unique = true)
    private String publicToken;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String department;

    @Column(nullable = false)
    private String location;

    @Column(name = "employment_type", nullable = false)
    private String employmentType = "Full-Time";

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "required_skills", nullable = false, columnDefinition = "jsonb")
    private List<String> requiredSkills = new ArrayList<>();

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "preferred_skills", nullable = false, columnDefinition = "jsonb")
    private List<String> preferredSkills = new ArrayList<>();

    @Column(name = "min_experience_years", nullable = false, precision = 4, scale = 1)
    private BigDecimal minExperienceYears = BigDecimal.ZERO;

    @Column(name = "education_criteria", nullable = false, columnDefinition = "TEXT")
    private String educationCriteria;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "scoring_weights", nullable = false, columnDefinition = "jsonb")
    private ScoringWeightsDto scoringWeights = new ScoringWeightsDto();

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "extra_fields", nullable = false, columnDefinition = "jsonb")
    private List<JobExtraFieldDto> extraFields = new ArrayList<>();

    @Column(name = "retention_days", nullable = false)
    private int retentionDays = 90;

    @Column(name = "is_active", nullable = false)
    private boolean active = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt = OffsetDateTime.now();

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public Profile getRecruiter() {
        return recruiter;
    }

    public void setRecruiter(Profile recruiter) {
        this.recruiter = recruiter;
    }

    public String getPublicToken() {
        return publicToken;
    }

    public void setPublicToken(String publicToken) {
        this.publicToken = publicToken;
    }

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

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
