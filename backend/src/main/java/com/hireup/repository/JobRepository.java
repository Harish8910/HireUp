package com.hireup.repository;

import com.hireup.model.Job;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface JobRepository extends JpaRepository<Job, UUID> {
    List<Job> findAllByRecruiterIdOrderByCreatedAtDesc(UUID recruiterId);
    Optional<Job> findByPublicTokenAndActiveTrue(String publicToken);
}
