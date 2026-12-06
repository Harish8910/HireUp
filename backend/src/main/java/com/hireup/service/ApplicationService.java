package com.hireup.service;

import com.hireup.dto.*;
import com.hireup.model.Application;
import com.hireup.model.Enums.HiringStatus;
import com.hireup.model.Enums.MatchCategory;
import com.hireup.model.Job;
import com.hireup.model.Profile;
import com.hireup.model.ReviewHistory;
import com.hireup.repository.ApplicationRepository;
import com.hireup.repository.JobRepository;
import com.hireup.repository.ReviewHistoryRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final ReviewHistoryRepository reviewHistoryRepository;
    private final FileValidationService fileValidationService;
    private final StorageService storageService;
    private final AiEvaluationClient aiEvaluationClient;

    public ApplicationService(
        ApplicationRepository applicationRepository,
        JobRepository jobRepository,
        ReviewHistoryRepository reviewHistoryRepository,
        FileValidationService fileValidationService,
        StorageService storageService,
        AiEvaluationClient aiEvaluationClient
    ) {
        this.applicationRepository = applicationRepository;
        this.jobRepository = jobRepository;
        this.reviewHistoryRepository = reviewHistoryRepository;
        this.fileValidationService = fileValidationService;
        this.storageService = storageService;
        this.aiEvaluationClient = aiEvaluationClient;
    }

    @Transactional
    public CandidateApplicationResponse submitApplication(
        String publicToken,
        ApplicationDetailsRequest details,
        MultipartFile resumeFile,
        Profile candidate
    ) {
        Job job = jobRepository.findByPublicTokenAndActiveTrue(publicToken)
            .orElseThrow(() -> new IllegalArgumentException("Job posting not found or closed."));

        if (applicationRepository.existsByJobIdAndCandidateId(job.getId(), candidate.getId())) {
            throw new IllegalArgumentException("You have already submitted an application for this job.");
        }

        for (JobExtraFieldDto extra : job.getExtraFields()) {
            if (extra.isRequired()) {
                String val = details.getExtraFieldResponses().get(extra.getId());
                if (val == null || val.isBlank()) {
                    throw new IllegalArgumentException("Missing required field: " + extra.getLabel());
                }
            }
        }

        fileValidationService.validateResumeFile(resumeFile);

        String storagePath = storageService.storeResume(job.getId(), candidate.getId(), resumeFile);
        AiEvaluationResponse aiResult = aiEvaluationClient.evaluateApplication(job, details, resumeFile);

        Application app = new Application();
        app.setJob(job);
        app.setCandidate(candidate);
        app.setFullName(details.getFullName().trim());
        app.setEmail(details.getEmail().trim());
        app.setPhoneNumber(details.getPhoneNumber().trim());
        app.setHighestEducation(details.getHighestEducation().trim());
        app.setFieldOfStudy(details.getFieldOfStudy().trim());
        app.setInstitution(details.getInstitution().trim());
        app.setGraduationYear(details.getGraduationYear().trim());
        app.setYearsOfExperience(details.getYearsOfExperience());
        app.setCurrentJobRole(details.getCurrentRole() != null ? details.getCurrentRole().trim() : "");
        app.setLinkedinOrPortfolio(details.getLinkedinOrPortfolio() != null ? details.getLinkedinOrPortfolio().trim() : "");
        app.setSkillsSummary(details.getSkillsSummary().trim());
        app.setCoverNote(details.getCoverNote() != null ? details.getCoverNote().trim() : "");
        app.setExtraFieldResponses(details.getExtraFieldResponses());
        app.setResumeFileName(resumeFile.getOriginalFilename());
        app.setResumeFileSizeKb((int) Math.max(1, resumeFile.getSize() / 1024));
        app.setResumeStoragePath(storagePath);

        MatchCategory matchCategory = aiResult.getMatchCategory() != null
            ? aiResult.getMatchCategory()
            : MatchCategory.NEEDS_REVIEW;
        app.setMatchCategory(matchCategory);
        app.setHiringStatus(
            matchCategory == MatchCategory.SHORTLISTED ? HiringStatus.SHORTLISTED : HiringStatus.NEW
        );
        app.setOverallScore(aiResult.getScoreBreakdown().getOverallScore());
        app.setScoreBreakdown(aiResult.getScoreBreakdown());
        app.setMatchedSkills(aiResult.getMatchedSkills());
        app.setMissingSkills(aiResult.getMissingSkills());
        app.setParsedResume(aiResult.getParsedResume());
        app.setExpiresAt(OffsetDateTime.now().plusDays(job.getRetentionDays()));

        Application saved = applicationRepository.save(app);
        return CandidateApplicationResponse.forCandidateView(saved);
    }

    @Transactional(readOnly = true)
    public List<CandidateApplicationResponse> listApplicationsForJob(UUID jobId, UUID recruiterId) {
        Job job = jobRepository.findById(jobId)
            .orElseThrow(() -> new IllegalArgumentException("Job not found."));
        if (!job.getRecruiter().getId().equals(recruiterId)) {
            throw new AccessDeniedException("You do not have permission to view applications for this job.");
        }

        return applicationRepository.findAllByJobIdOrderByOverallScoreDesc(jobId).stream()
            .map(app -> CandidateApplicationResponse.from(
                app,
                reviewHistoryRepository.findAllByApplicationIdOrderByCreatedAtDesc(app.getId()).stream()
                    .map(ReviewHistoryDto::from)
                    .toList()
            ))
            .toList();
    }

    @Transactional(readOnly = true)
    public List<CandidateApplicationResponse> listMyApplications(UUID candidateId) {
        return applicationRepository.findAllByCandidateIdOrderByAppliedAtDesc(candidateId).stream()
            .map(CandidateApplicationResponse::forCandidateView)
            .toList();
    }

    @Transactional
    public CandidateApplicationResponse updateReview(
        UUID applicationId,
        UpdateReviewRequest request,
        Profile recruiter
    ) {
        Application app = applicationRepository.findById(applicationId)
            .orElseThrow(() -> new IllegalArgumentException("Application not found."));
        if (!app.getJob().getRecruiter().getId().equals(recruiter.getId())) {
            throw new AccessDeniedException("You do not own the job for this application.");
        }

        HiringStatus previous = app.getHiringStatus();
        app.setHiringStatus(request.getHiringStatus());
        app.setRecruiterNotes(request.getRecruiterNotes() != null ? request.getRecruiterNotes() : "");
        Application saved = applicationRepository.save(app);

        ReviewHistory entry = new ReviewHistory();
        entry.setApplication(saved);
        entry.setReviewerId(recruiter.getId());
        entry.setReviewerName(recruiter.getFullName());
        entry.setAction(
            previous != request.getHiringStatus()
                ? "Updated status to " + request.getHiringStatus().name().replace('_', ' ')
                : "Updated recruiter notes"
        );
        entry.setNote(saved.getRecruiterNotes());
        entry.setPreviousStatus(previous);
        entry.setNewStatus(request.getHiringStatus());
        reviewHistoryRepository.save(entry);

        List<ReviewHistoryDto> history = reviewHistoryRepository
            .findAllByApplicationIdOrderByCreatedAtDesc(saved.getId()).stream()
            .map(ReviewHistoryDto::from)
            .toList();

        return CandidateApplicationResponse.from(saved, history);
    }

    @Transactional
    public void deleteApplication(UUID applicationId, UUID recruiterId) {
        Application app = applicationRepository.findById(applicationId)
            .orElseThrow(() -> new IllegalArgumentException("Application not found."));
        if (!app.getJob().getRecruiter().getId().equals(recruiterId)) {
            throw new AccessDeniedException("You do not have permission to delete this application.");
        }
        storageService.deleteResume(app.getResumeStoragePath());
        applicationRepository.delete(app);
    }

    @Transactional(readOnly = true)
    public ResumeDownload downloadResume(UUID applicationId, UUID recruiterId) {
        Application app = applicationRepository.findById(applicationId)
            .orElseThrow(() -> new IllegalArgumentException("Application not found."));
        if (!app.getJob().getRecruiter().getId().equals(recruiterId)) {
            throw new AccessDeniedException("You do not have permission to download this resume.");
        }
        byte[] bytes = storageService.loadResume(app.getResumeStoragePath());
        return new ResumeDownload(app.getResumeFileName(), bytes);
    }

    public record ResumeDownload(String fileName, byte[] content) {
    }
}
