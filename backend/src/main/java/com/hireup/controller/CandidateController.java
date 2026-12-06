package com.hireup.controller;

import com.hireup.dto.AtsCheckResponse;
import com.hireup.service.CandidateAtsService;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/candidate")
public class CandidateController {

    private final CandidateAtsService candidateAtsService;

    public CandidateController(CandidateAtsService candidateAtsService) {
        this.candidateAtsService = candidateAtsService;
    }

    @PostMapping(value = "/ats-check", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public AtsCheckResponse checkAts(
        @RequestPart("resume") MultipartFile resume,
        @RequestParam(value = "jobDescriptionText", required = false, defaultValue = "") String jobDescriptionText,
        @RequestPart(value = "jobDescriptionFile", required = false) MultipartFile jobDescriptionFile,
        @RequestParam(value = "declaredSkills", required = false, defaultValue = "") String declaredSkills,
        @RequestParam(value = "yearsOfExperience", required = false, defaultValue = "2") double yearsOfExperience
    ) {
        return candidateAtsService.checkAts(
            resume,
            jobDescriptionText,
            jobDescriptionFile,
            declaredSkills,
            yearsOfExperience
        );
    }
}
