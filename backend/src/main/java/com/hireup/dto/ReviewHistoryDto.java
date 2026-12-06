package com.hireup.dto;

import com.hireup.model.Enums.HiringStatus;
import com.hireup.model.ReviewHistory;

import java.time.OffsetDateTime;
import java.util.UUID;

public class ReviewHistoryDto {
    private UUID id;
    private String reviewerName;
    private String action;
    private String note;
    private HiringStatus previousStatus;
    private HiringStatus newStatus;
    private OffsetDateTime createdAt;

    public static ReviewHistoryDto from(ReviewHistory entity) {
        ReviewHistoryDto dto = new ReviewHistoryDto();
        dto.id = entity.getId();
        dto.reviewerName = entity.getReviewerName();
        dto.action = entity.getAction();
        dto.note = entity.getNote();
        dto.previousStatus = entity.getPreviousStatus();
        dto.newStatus = entity.getNewStatus();
        dto.createdAt = entity.getCreatedAt();
        return dto;
    }

    public UUID getId() {
        return id;
    }

    public String getReviewerName() {
        return reviewerName;
    }

    public String getAction() {
        return action;
    }

    public String getNote() {
        return note;
    }

    public HiringStatus getPreviousStatus() {
        return previousStatus;
    }

    public HiringStatus getNewStatus() {
        return newStatus;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }
}
