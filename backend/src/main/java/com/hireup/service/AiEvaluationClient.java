package com.hireup.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hireup.config.AppProperties;
import com.hireup.dto.*;
import com.hireup.model.Enums.MatchCategory;
import com.hireup.model.Job;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.*;

@Service
public class AiEvaluationClient {

    private final RestClient restClient;
    private final AppProperties properties;
    private final ObjectMapper objectMapper;

    public AiEvaluationClient(RestClient restClient, AppProperties properties, ObjectMapper objectMapper) {
        this.restClient = restClient;
        this.properties = properties;
        this.objectMapper = objectMapper;
    }

    public AiEvaluationResponse evaluateApplication(
        Job job,
        ApplicationDetailsRequest details,
        MultipartFile resumeFile
    ) {
        try {
            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("resume", toFileResource(resumeFile));

            Map<String, Object> payload = new HashMap<>();
            payload.put("jobTitle", job.getTitle());
            payload.put("jobDescription", job.getDescription());
            payload.put("requiredSkills", job.getRequiredSkills());
            payload.put("preferredSkills", job.getPreferredSkills());
            payload.put("minExperienceYears", job.getMinExperienceYears());
            payload.put("educationCriteria", job.getEducationCriteria());
            payload.put("scoringWeights", job.getScoringWeights());
            payload.put("candidateSkillsSummary", details.getSkillsSummary());
            payload.put("candidateYearsExperience", details.getYearsOfExperience());
            payload.put("candidateEducation", details.getHighestEducation() + " in " + details.getFieldOfStudy());
            payload.put("candidateCoverNote", details.getCoverNote());

            body.add("payload", objectMapper.writeValueAsString(payload));

            AiEvaluationResponse response = restClient.post()
                .uri(properties.getAiService().getUrl().replaceAll("/$", "") + "/api/v1/evaluate")
                .header("X-API-Key", properties.getAiService().getApiKey())
                .contentType(MediaType.MULTIPART_FORM_DATA)
                .body(body)
                .retrieve()
                .body(AiEvaluationResponse.class);

            if (response != null) {
                return response;
            }
        } catch (Exception ex) {
            if (!properties.getAiService().isFallbackEnabled()) {
                throw new IllegalStateException("AI evaluation service is unavailable: " + ex.getMessage(), ex);
            }
        }

        return runFallbackEvaluation(
            job.getRequiredSkills(),
            job.getDescription(),
            job.getMinExperienceYears().doubleValue(),
            job.getEducationCriteria(),
            job.getScoringWeights(),
            details.getSkillsSummary() + " " + details.getCoverNote() + " " + extractReadableAscii(resumeFile),
            details.getYearsOfExperience().doubleValue(),
            details.getHighestEducation() + " in " + details.getFieldOfStudy() + " - " + details.getInstitution()
        );
    }

    public AtsCheckResponse evaluateCandidateAtsCheck(
        MultipartFile resumeFile,
        String jobDescriptionText,
        MultipartFile jobDescriptionFile,
        String declaredSkills,
        Double yearsOfExperience
    ) {
        try {
            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("resume", toFileResource(resumeFile));
            body.add("jobDescriptionText", jobDescriptionText != null ? jobDescriptionText : "");
            if (jobDescriptionFile != null && !jobDescriptionFile.isEmpty()) {
                body.add("jobDescriptionFile", toFileResource(jobDescriptionFile));
            }
            if (declaredSkills != null && !declaredSkills.isBlank()) {
                body.add("declaredSkills", declaredSkills);
            }
            if (yearsOfExperience != null) {
                body.add("yearsOfExperience", String.valueOf(yearsOfExperience));
            }

            AtsCheckResponse response = restClient.post()
                .uri(properties.getAiService().getUrl().replaceAll("/$", "") + "/api/v1/ats-check")
                .header("X-API-Key", properties.getAiService().getApiKey())
                .contentType(MediaType.MULTIPART_FORM_DATA)
                .body(body)
                .retrieve()
                .body(AtsCheckResponse.class);

            if (response != null) {
                return response;
            }
        } catch (Exception ex) {
            if (!properties.getAiService().isFallbackEnabled()) {
                throw new IllegalStateException("AI ATS check service is unavailable: " + ex.getMessage(), ex);
            }
        }

        String fullJd = (jobDescriptionText == null ? "" : jobDescriptionText) + " "
            + (jobDescriptionFile != null ? extractReadableAscii(jobDescriptionFile) : "");
        List<String> targetSkills = extractKnownSkills(fullJd);

        double effectiveYears = yearsOfExperience != null ? yearsOfExperience : 0.0;
        AiEvaluationResponse eval = runFallbackEvaluation(
            targetSkills,
            fullJd,
            0.0,
            "Relevant degree or practical experience",
            new ScoringWeightsDto(),
            (declaredSkills == null ? "" : declaredSkills) + " " + extractReadableAscii(resumeFile),
            effectiveYears,
            extractReadableAscii(resumeFile)
        );

        AtsCheckResponse ats = new AtsCheckResponse();
        ats.setEstimatedScore(eval.getScoreBreakdown().getOverallScore());
        ats.setMatchCategory(eval.getMatchCategory());
        ats.setScoreBreakdown(eval.getScoreBreakdown());
        ats.setMatchedSkills(eval.getMatchedSkills());
        ats.setMissingSkills(eval.getMissingSkills());
        ats.setParsedResume(eval.getParsedResume());
        ats.setSuggestions(List.of(
            "Clarify concrete project deliverables and metrics demonstrating skills you genuinely possess.",
            "Ensure standard section headings (Skills, Experience, Education, Projects) are used in your PDF or DOCX."
        ));
        ats.setResponsibleDisclaimer(
            "Candidates should only include skills they genuinely possess. This is an estimate, not a universal score used by every employer or ATS."
        );
        return ats;
    }

    private ByteArrayResource toFileResource(MultipartFile file) throws IOException {
        byte[] bytes = file.getBytes();
        String filename = file.getOriginalFilename() != null ? file.getOriginalFilename() : "document";
        return new ByteArrayResource(bytes) {
            @Override
            public String getFilename() {
                return filename;
            }
        };
    }

    private AiEvaluationResponse runFallbackEvaluation(
        List<String> requiredSkills,
        String jobDescription,
        double minExp,
        String educationCriteria,
        ScoringWeightsDto weights,
        String candidateText,
        double candidateExp,
        String educationText
    ) {
        String lowerCandidate = candidateText.toLowerCase(Locale.ROOT);
        List<String> matched = new ArrayList<>();
        List<String> missing = new ArrayList<>();

        for (String skill : requiredSkills) {
            if (lowerCandidate.contains(skill.toLowerCase(Locale.ROOT))) {
                matched.add(skill);
            } else {
                missing.add(skill);
            }
        }

        int skillScore = requiredSkills.isEmpty()
            ? 70
            : (int) Math.round((matched.size() * 100.0) / requiredSkills.size());

        int semanticScore = computeTokenOverlapPercent(candidateText, jobDescription);
        int expScore = minExp <= 0 ? 85 : (int) Math.min(100, Math.max(25, Math.round((candidateExp / minExp) * 80.0)));
        int qualScore = educationText.isBlank() ? 60 : (educationCriteria.isBlank() ? 75 : 85);

        int totalW = Math.max(1, weights.total());
        int overall = (int) Math.round(
            (skillScore * weights.getRequiredSkillMatch()
                + semanticScore * weights.getSemanticSimilarity()
                + expScore * weights.getRelevantExperience()
                + qualScore * weights.getQualifications()) / (double) totalW
        );

        ScoreBreakdownDto breakdown = new ScoreBreakdownDto();
        breakdown.setOverallScore(overall);
        breakdown.setRequiredSkillScore(skillScore);
        breakdown.setSemanticSimilarityScore(semanticScore);
        breakdown.setRelevantExperienceScore(expScore);
        breakdown.setQualificationsScore(qualScore);
        breakdown.setWeightsApplied(weights);
        breakdown.setExplanationSummary(
            "Fallback evaluation matched " + matched.size() + " of " + requiredSkills.size()
                + " required skills. Connect the Python FastAPI service for full PyMuPDF/DOCX + spaCy + Sentence Transformer scoring."
        );
        breakdown.setParserNotice(
            "Skills not listed in Matched Skills were not detected in extracted text and do not prove a candidate lacks them."
        );

        ParsedResumeDto parsed = new ParsedResumeDto();
        parsed.setExtractedSkills(extractKnownSkills(candidateText));
        if (!educationText.isBlank()) {
            parsed.setEducation(List.of(educationText));
        }
        parsed.setEstimatedYearsExperience(candidateExp);
        parsed.setParserConfidence("MEDIUM");
        parsed.setExtractionWarnings(List.of(
            "Evaluated using Spring Boot fallback scorer because Python FastAPI AI service is not connected yet."
        ));

        AiEvaluationResponse response = new AiEvaluationResponse();
        response.setMatchCategory(
            overall >= 75 ? MatchCategory.SHORTLISTED : overall >= 50 ? MatchCategory.NEEDS_REVIEW : MatchCategory.LOW_MATCH
        );
        response.setScoreBreakdown(breakdown);
        response.setMatchedSkills(matched);
        response.setMissingSkills(missing);
        response.setParsedResume(parsed);
        return response;
    }

    private List<String> extractKnownSkills(String text) {
        List<String> catalog = List.of(
            "Java", "Spring Boot", "React", "TypeScript", "JavaScript", "Python", "FastAPI",
            "PostgreSQL", "Docker", "Tailwind CSS", "AWS", "REST API", "JWT", "spaCy", "scikit-learn", "SQL", "Git"
        );
        String lower = text.toLowerCase(Locale.ROOT);
        List<String> found = new ArrayList<>();
        for (String s : catalog) {
            if (lower.contains(s.toLowerCase(Locale.ROOT))) {
                found.add(s);
            }
        }
        return found;
    }

    private int computeTokenOverlapPercent(String a, String b) {
        Set<String> tokensA = tokenize(a);
        Set<String> tokensB = tokenize(b);
        if (tokensA.isEmpty() || tokensB.isEmpty()) return 35;
        long intersection = tokensA.stream().filter(tokensB::contains).count();
        long union = tokensA.size() + tokensB.size() - intersection;
        double ratio = union == 0 ? 0 : (double) intersection / union;
        return (int) Math.min(95, Math.max(25, Math.round(ratio * 240)));
    }

    private Set<String> tokenize(String text) {
        if (text == null) return Set.of();
        String[] parts = text.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9+.# ]", " ").split("\\s+");
        Set<String> set = new HashSet<>();
        for (String part : parts) {
            if (part.length() > 2) set.add(part);
        }
        return set;
    }

    private String extractReadableAscii(MultipartFile file) {
        try {
            byte[] bytes = file.getBytes();
            int len = Math.min(bytes.length, 150000);
            String raw = new String(bytes, 0, len, StandardCharsets.UTF_8);
            return raw.replaceAll("[^\\x20-\\x7E\\n]", " ").replaceAll("\\s+", " ").trim();
        } catch (Exception ex) {
            return "";
        }
    }
}
