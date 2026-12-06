package com.hireup.repository;

import com.hireup.model.ReviewHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ReviewHistoryRepository extends JpaRepository<ReviewHistory, UUID> {
    List<ReviewHistory> findAllByApplicationIdOrderByCreatedAtDesc(UUID applicationId);
}
