package com.hireup.service;

import com.hireup.dto.AtsCheckResponse;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class CandidateAtsService {

    private final FileValidationService fileValidationService;
    private final AiEvaluationClient aiEvaluationClient;

    public CandidateAtsService(
        FileValidationService fileValidationService,
        AiEvaluationClient aiEvaluationClient
    ) {
        this.fileValidationService = fileValidationService;
        this.aiEvaluationClient = aiEvaluationClient;
    }

    public AtsCheckResponse checkAts(
        MultipartFile resumeFile,
        String jobDescriptionText,
        MultipartFile jobDescriptionFile,
        String declaredSkills,
        double yearsOfExperience
    ) {
        fileValidationService.validateResumeFile(resumeFile);
        if ((jobDescriptionText == null || jobDescriptionText.isBlank())
            && (jobDescriptionFile == null || jobDescriptionFile.isEmpty())) {
            throw new IllegalArgumentException("Please provide job description text or a job description file.");
        }
        return aiEvaluationClient.evaluateCandidateAtsCheck(
            resumeFile,
            jobDescriptionText,
            jobDescriptionFile,
            declaredSkills,
            yearsOfExperience
        );
    }
}
