package com.hireup.repository;

import com.hireup.model.Application;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ApplicationRepository extends JpaRepository<Application, UUID> {
    List<Application> findAllByJobIdOrderByOverallScoreDesc(UUID jobId);
    List<Application> findAllByCandidateIdOrderByAppliedAtDesc(UUID candidateId);
    boolean existsByJobIdAndCandidateId(UUID jobId, UUID candidateId);
    long countByJobId(UUID jobId);
}
