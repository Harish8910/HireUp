package com.hireup.controller;

import com.hireup.dto.CreateJobRequest;
import com.hireup.dto.JobResponse;
import com.hireup.model.Profile;
import com.hireup.service.CurrentUserService;
import com.hireup.service.JobService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/recruiter/jobs")
public class RecruiterJobController {

    private final JobService jobService;
    private final CurrentUserService currentUserService;

    public RecruiterJobController(JobService jobService, CurrentUserService currentUserService) {
        this.jobService = jobService;
        this.currentUserService = currentUserService;
    }

    @GetMapping
    public List<JobResponse> listMyJobs(Authentication authentication) {
        Profile recruiter = currentUserService.requireCurrentProfile(authentication);
        return jobService.listRecruiterJobs(recruiter.getId());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public JobResponse createJob(
        @Valid @RequestBody CreateJobRequest request,
        Authentication authentication
    ) {
        Profile recruiter = currentUserService.requireCurrentProfile(authentication);
        return jobService.createJob(request, recruiter);
    }
}
