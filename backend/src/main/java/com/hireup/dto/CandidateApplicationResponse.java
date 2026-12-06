package com.hireup.dto;

import com.hireup.model.Application;
import com.hireup.model.Enums.HiringStatus;
import com.hireup.model.Enums.MatchCategory;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public class CandidateApplicationResponse {
    private UUID id;
    private UUID jobId;
    private String jobTitle;
    private UUID candidateId;
    private String fullName;
    private String email;
    private String phoneNumber;
    private String highestEducation;
    private String institution;
    private String graduationYear;
    private String fieldOfStudy;
    private BigDecimal yearsOfExperience;
    private String currentRole;
    private String linkedinOrPortfolio;
    private String skillsSummary;
    private String coverNote;
    private Map<String, String> extraFieldResponses;
    private String resumeFileName;
    private int resumeFileSizeKb;
    private MatchCategory matchCategory;
    private HiringStatus hiringStatus;
    private ScoreBreakdownDto scoreBreakdown;
    private List<String> matchedSkills;
    private List<String> missingSkills;
    private ParsedResumeDto parsedResume;
    private String recruiterNotes;
    private List<ReviewHistoryDto> reviewHistory;
    private OffsetDateTime appliedAt;

    public static CandidateApplicationResponse from(Application app, List<ReviewHistoryDto> history) {
        CandidateApplicationResponse dto = new CandidateApplicationResponse();
        dto.id = app.getId();
        dto.jobId = app.getJob().getId();
        dto.jobTitle = app.getJob().getTitle();
        dto.candidateId = app.getCandidate().getId();
        dto.fullName = app.getFullName();
        dto.email = app.getEmail();
        dto.phoneNumber = app.getPhoneNumber();
        dto.highestEducation = app.getHighestEducation();
        dto.institution = app.getInstitution();
        dto.graduationYear = app.getGraduationYear();
        dto.fieldOfStudy = app.getFieldOfStudy();
        dto.yearsOfExperience = app.getYearsOfExperience();
        dto.currentRole = app.getCurrentJobRole();
        dto.linkedinOrPortfolio = app.getLinkedinOrPortfolio();
        dto.skillsSummary = app.getSkillsSummary();
        dto.coverNote = app.getCoverNote();
        dto.extraFieldResponses = app.getExtraFieldResponses();
        dto.resumeFileName = app.getResumeFileName();
        dto.resumeFileSizeKb = app.getResumeFileSizeKb();
        dto.matchCategory = app.getMatchCategory();
        dto.hiringStatus = app.getHiringStatus();
        dto.scoreBreakdown = app.getScoreBreakdown();
        dto.matchedSkills = app.getMatchedSkills();
        dto.missingSkills = app.getMissingSkills();
        dto.parsedResume = app.getParsedResume();
        dto.recruiterNotes = app.getRecruiterNotes();
        dto.reviewHistory = history;
        dto.appliedAt = app.getAppliedAt();
        return dto;
    }

    public static CandidateApplicationResponse forCandidateView(Application app) {
        CandidateApplicationResponse dto = from(app, List.of());
        dto.recruiterNotes = "";
        return dto;
    }

    public UUID getId() {
        return id;
    }

    public UUID getJobId() {
        return jobId;
    }

    public String getJobTitle() {
        return jobTitle;
    }

    public UUID getCandidateId() {
        return candidateId;
    }

    public String getFullName() {
        return fullName;
    }

    public String getEmail() {
        return email;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public String getHighestEducation() {
        return highestEducation;
    }

    public String getInstitution() {
        return institution;
    }

    public String getGraduationYear() {
        return graduationYear;
    }

    public String getFieldOfStudy() {
        return fieldOfStudy;
    }

    public BigDecimal getYearsOfExperience() {
        return yearsOfExperience;
    }

    public String getCurrentRole() {
        return currentRole;
    }

    public String getLinkedinOrPortfolio() {
        return linkedinOrPortfolio;
    }

    public String getSkillsSummary() {
        return skillsSummary;
    }

    public String getCoverNote() {
        return coverNote;
    }

    public Map<String, String> getExtraFieldResponses() {
        return extraFieldResponses;
    }

    public String getResumeFileName() {
        return resumeFileName;
    }

    public int getResumeFileSizeKb() {
        return resumeFileSizeKb;
    }

    public MatchCategory getMatchCategory() {
        return matchCategory;
    }

    public HiringStatus getHiringStatus() {
        return hiringStatus;
    }

    public ScoreBreakdownDto getScoreBreakdown() {
        return scoreBreakdown;
    }

    public List<String> getMatchedSkills() {
        return matchedSkills;
    }

    public List<String> getMissingSkills() {
        return missingSkills;
    }

    public ParsedResumeDto getParsedResume() {
        return parsedResume;
    }

    public String getRecruiterNotes() {
        return recruiterNotes;
    }

    public List<ReviewHistoryDto> getReviewHistory() {
        return reviewHistory;
    }

    public OffsetDateTime getAppliedAt() {
        return appliedAt;
    }
}
