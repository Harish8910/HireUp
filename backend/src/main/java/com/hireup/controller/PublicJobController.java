package com.hireup.controller;

import com.hireup.dto.JobResponse;
import com.hireup.service.JobService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/jobs/public")
public class PublicJobController {

    private final JobService jobService;

    public PublicJobController(JobService jobService) {
        this.jobService = jobService;
    }

    @GetMapping("/{token}")
    public JobResponse getPublicJob(@PathVariable String token) {
        return jobService.getPublicJob(token);
    }
}
