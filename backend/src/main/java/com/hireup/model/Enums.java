package com.hireup.model;

public class Enums {
    public enum UserRole {
        RECRUITER,
        CANDIDATE
    }

    public enum MatchCategory {
        SHORTLISTED,
        NEEDS_REVIEW,
        LOW_MATCH
    }

    public enum HiringStatus {
        NEW,
        IN_REVIEW,
        SHORTLISTED,
        INTERVIEW,
        OFFER,
        REJECTED,
        ARCHIVED
    }
}
