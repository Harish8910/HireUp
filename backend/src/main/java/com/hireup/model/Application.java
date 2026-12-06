package com.hireup.model;

import com.hireup.dto.ParsedResumeDto;
import com.hireup.dto.ScoreBreakdownDto;
import com.hireup.model.Enums.HiringStatus;
import com.hireup.model.Enums.MatchCategory;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.*;

@Entity
@Table(name = "applications", schema = "public")
public class Application {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "job_id", nullable = false)
    private Job job;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "candidate_id", nullable = false)
    private Profile candidate;

    @Column(name = "full_name", nullable = false)
    private String fullName;

    @Column(nullable = false)
    private String email;

    @Column(name = "phone_number", nullable = false)
    private String phoneNumber;

    @Column(name = "highest_education", nullable = false)
    private String highestEducation;

    @Column(name = "field_of_study", nullable = false)
    private String fieldOfStudy;

    @Column(nullable = false)
    private String institution;

    @Column(name = "graduation_year", nullable = false)
    private String graduationYear;

    @Column(name = "years_of_experience", nullable = false, precision = 4, scale = 1)
    private BigDecimal yearsOfExperience = BigDecimal.ZERO;

    @Column(name = "current_job_role")
    private String currentJobRole;

    @Column(name = "linkedin_or_portfolio")
    private String linkedinOrPortfolio;

    @Column(name = "skills_summary", nullable = false, columnDefinition = "TEXT")
    private String skillsSummary;

    @Column(name = "cover_note", columnDefinition = "TEXT")
    private String coverNote;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "extra_field_responses", nullable = false, columnDefinition = "jsonb")
    private Map<String, String> extraFieldResponses = new HashMap<>();

    @Column(name = "resume_file_name", nullable = false)
    private String resumeFileName;

    @Column(name = "resume_file_size_kb", nullable = false)
    private int resumeFileSizeKb;

    @Column(name = "resume_storage_path", nullable = false)
    private String resumeStoragePath;

    @Enumerated(EnumType.STRING)
    @Column(name = "match_category", nullable = false)
    private MatchCategory matchCategory;

    @Enumerated(EnumType.STRING)
    @Column(name = "hiring_status", nullable = false)
    private HiringStatus hiringStatus = HiringStatus.NEW;

    @Column(name = "overall_score", nullable = false)
    private int overallScore;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "score_breakdown", nullable = false, columnDefinition = "jsonb")
    private ScoreBreakdownDto scoreBreakdown;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "matched_skills", nullable = false, columnDefinition = "jsonb")
    private List<String> matchedSkills = new ArrayList<>();

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "missing_skills", nullable = false, columnDefinition = "jsonb")
    private List<String> missingSkills = new ArrayList<>();

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "parsed_resume", nullable = false, columnDefinition = "jsonb")
    private ParsedResumeDto parsedResume;

    @Column(name = "recruiter_notes", columnDefinition = "TEXT")
    private String recruiterNotes = "";

    @Column(name = "applied_at", nullable = false, updatable = false)
    private OffsetDateTime appliedAt = OffsetDateTime.now();

    @Column(name = "expires_at", nullable = false)
    private OffsetDateTime expiresAt;

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public Job getJob() {
        return job;
    }

    public void setJob(Job job) {
        this.job = job;
    }

    public Profile getCandidate() {
        return candidate;
    }

    public void setCandidate(Profile candidate) {
        this.candidate = candidate;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public String getHighestEducation() {
        return highestEducation;
    }

    public void setHighestEducation(String highestEducation) {
        this.highestEducation = highestEducation;
    }

    public String getFieldOfStudy() {
        return fieldOfStudy;
    }

    public void setFieldOfStudy(String fieldOfStudy) {
        this.fieldOfStudy = fieldOfStudy;
    }

    public String getInstitution() {
        return institution;
    }

    public void setInstitution(String institution) {
        this.institution = institution;
    }

    public String getGraduationYear() {
        return graduationYear;
    }

    public void setGraduationYear(String graduationYear) {
        this.graduationYear = graduationYear;
    }

    public BigDecimal getYearsOfExperience() {
        return yearsOfExperience;
    }

    public void setYearsOfExperience(BigDecimal yearsOfExperience) {
        this.yearsOfExperience = yearsOfExperience;
    }

    public String getCurrentJobRole() {
        return currentJobRole;
    }

    public void setCurrentJobRole(String currentJobRole) {
        this.currentJobRole = currentJobRole;
    }

    public String getLinkedinOrPortfolio() {
        return linkedinOrPortfolio;
    }

    public void setLinkedinOrPortfolio(String linkedinOrPortfolio) {
        this.linkedinOrPortfolio = linkedinOrPortfolio;
    }

    public String getSkillsSummary() {
        return skillsSummary;
    }

    public void setSkillsSummary(String skillsSummary) {
        this.skillsSummary = skillsSummary;
    }

    public String getCoverNote() {
        return coverNote;
    }

    public void setCoverNote(String coverNote) {
        this.coverNote = coverNote;
    }

    public Map<String, String> getExtraFieldResponses() {
        return extraFieldResponses;
    }

    public void setExtraFieldResponses(Map<String, String> extraFieldResponses) {
        this.extraFieldResponses = extraFieldResponses;
    }

    public String getResumeFileName() {
        return resumeFileName;
    }

    public void setResumeFileName(String resumeFileName) {
        this.resumeFileName = resumeFileName;
    }

    public int getResumeFileSizeKb() {
        return resumeFileSizeKb;
    }

    public void setResumeFileSizeKb(int resumeFileSizeKb) {
        this.resumeFileSizeKb = resumeFileSizeKb;
    }

    public String getResumeStoragePath() {
        return resumeStoragePath;
    }

    public void setResumeStoragePath(String resumeStoragePath) {
        this.resumeStoragePath = resumeStoragePath;
    }

    public MatchCategory getMatchCategory() {
        return matchCategory;
    }

    public void setMatchCategory(MatchCategory matchCategory) {
        this.matchCategory = matchCategory;
    }

    public HiringStatus getHiringStatus() {
        return hiringStatus;
    }

    public void setHiringStatus(HiringStatus hiringStatus) {
        this.hiringStatus = hiringStatus;
    }

    public int getOverallScore() {
        return overallScore;
    }

    public void setOverallScore(int overallScore) {
        this.overallScore = overallScore;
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

    public String getRecruiterNotes() {
        return recruiterNotes;
    }

    public void setRecruiterNotes(String recruiterNotes) {
        this.recruiterNotes = recruiterNotes;
    }

    public OffsetDateTime getAppliedAt() {
        return appliedAt;
    }

    public void setAppliedAt(OffsetDateTime appliedAt) {
        this.appliedAt = appliedAt;
    }

    public OffsetDateTime getExpiresAt() {
        return expiresAt;
    }

    public void setExpiresAt(OffsetDateTime expiresAt) {
        this.expiresAt = expiresAt;
    }
}
