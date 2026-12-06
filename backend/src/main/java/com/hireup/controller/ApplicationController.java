package com.hireup.controller;

import com.hireup.dto.ApplicationDetailsRequest;
import com.hireup.dto.CandidateApplicationResponse;
import com.hireup.dto.UpdateReviewRequest;
import com.hireup.model.Profile;
import com.hireup.service.ApplicationService;
import com.hireup.service.CurrentUserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api")
public class ApplicationController {

    private final ApplicationService applicationService;
    private final CurrentUserService currentUserService;

    public ApplicationController(
        ApplicationService applicationService,
        CurrentUserService currentUserService
    ) {
        this.applicationService = applicationService;
        this.currentUserService = currentUserService;
    }

    @PostMapping(value = "/applications/apply/{token}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public CandidateApplicationResponse applyToJob(
        @PathVariable String token,
        @RequestPart("resume") MultipartFile resume,
        @Valid @RequestPart("details") ApplicationDetailsRequest details,
        Authentication authentication
    ) {
        Profile candidate = currentUserService.requireCurrentProfile(authentication);
        return applicationService.submitApplication(token, details, resume, candidate);
    }

    @GetMapping("/recruiter/jobs/{jobId}/applications")
    public List<CandidateApplicationResponse> listApplicationsForJob(
        @PathVariable UUID jobId,
        Authentication authentication
    ) {
        Profile recruiter = currentUserService.requireCurrentProfile(authentication);
        return applicationService.listApplicationsForJob(jobId, recruiter.getId());
    }

    @PatchMapping("/recruiter/applications/{applicationId}/review")
    public CandidateApplicationResponse updateReview(
        @PathVariable UUID applicationId,
        @Valid @RequestBody UpdateReviewRequest request,
        Authentication authentication
    ) {
        Profile recruiter = currentUserService.requireCurrentProfile(authentication);
        return applicationService.updateReview(applicationId, request, recruiter);
    }

    @DeleteMapping("/recruiter/applications/{applicationId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteApplication(
        @PathVariable UUID applicationId,
        Authentication authentication
    ) {
        Profile recruiter = currentUserService.requireCurrentProfile(authentication);
        applicationService.deleteApplication(applicationId, recruiter.getId());
    }

    @GetMapping("/recruiter/applications/{applicationId}/resume")
    public ResponseEntity<byte[]> downloadResume(
        @PathVariable UUID applicationId,
        Authentication authentication
    ) {
        Profile recruiter = currentUserService.requireCurrentProfile(authentication);
        ApplicationService.ResumeDownload download =
            applicationService.downloadResume(applicationId, recruiter.getId());

        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + download.fileName() + "\"")
            .contentType(MediaType.APPLICATION_OCTET_STREAM)
            .body(download.content());
    }

    @GetMapping("/candidate/applications")
    public List<CandidateApplicationResponse> listMyApplications(Authentication authentication) {
        Profile candidate = currentUserService.requireCurrentProfile(authentication);
        return applicationService.listMyApplications(candidate.getId());
    }
}
