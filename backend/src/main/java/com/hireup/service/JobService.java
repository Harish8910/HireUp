package com.hireup.service;

import com.hireup.dto.CreateJobRequest;
import com.hireup.dto.JobResponse;
import com.hireup.model.Job;
import com.hireup.model.Profile;
import com.hireup.repository.ApplicationRepository;
import com.hireup.repository.JobRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class JobService {

    private static final String TOKEN_CHARS = "abcdefghijklmnopqrstuvwxyz0123456789";
    private final SecureRandom random = new SecureRandom();

    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;

    public JobService(JobRepository jobRepository, ApplicationRepository applicationRepository) {
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
    }

    @Transactional(readOnly = true)
    public List<JobResponse> listRecruiterJobs(UUID recruiterId) {
        return jobRepository.findAllByRecruiterIdOrderByCreatedAtDesc(recruiterId).stream()
            .map(job -> JobResponse.from(job, applicationRepository.countByJobId(job.getId())))
            .toList();
    }

    @Transactional
    public JobResponse createJob(CreateJobRequest request, Profile recruiter) {
        if (request.getScoringWeights().total() != 100) {
            throw new IllegalArgumentException(
                "Scoring weights must sum to 100% (got " + request.getScoringWeights().total() + "%)."
            );
        }

        Job job = new Job();
        job.setRecruiter(recruiter);
        job.setPublicToken(generatePublicToken(request.getTitle()));
        job.setTitle(request.getTitle().trim());
        job.setDepartment(request.getDepartment().trim());
        job.setLocation(request.getLocation().trim());
        job.setEmploymentType(request.getEmploymentType());
        job.setDescription(request.getDescription().trim());
        job.setRequiredSkills(request.getRequiredSkills());
        job.setPreferredSkills(request.getPreferredSkills());
        job.setMinExperienceYears(request.getMinExperienceYears());
        job.setEducationCriteria(request.getEducationCriteria().trim());
        job.setScoringWeights(request.getScoringWeights());
        job.setExtraFields(request.getExtraFields());
        job.setRetentionDays(request.getRetentionDays());
        job.setActive(true);

        Job saved = jobRepository.save(job);
        return JobResponse.from(saved, 0);
    }

    @Transactional(readOnly = true)
    public JobResponse getPublicJob(String token) {
        Job job = jobRepository.findByPublicTokenAndActiveTrue(token)
            .orElseThrow(() -> new IllegalArgumentException("Job posting not found or no longer active."));
        return JobResponse.from(job, applicationRepository.countByJobId(job.getId()));
    }

    private String generatePublicToken(String title) {
        String slug = title.toLowerCase(Locale.ROOT)
            .replaceAll("[^a-z0-9]+", "-")
            .replaceAll("(^-|-$)", "");
        if (slug.length() > 30) {
            slug = slug.substring(0, 30);
        }
        StringBuilder suffix = new StringBuilder(6);
        for (int i = 0; i < 6; i++) {
            suffix.append(TOKEN_CHARS.charAt(random.nextInt(TOKEN_CHARS.length())));
        }
        return (slug.isEmpty() ? "role" : slug) + "-" + suffix;
    }
}
