package com.hireup.dto;

import com.hireup.model.Enums.HiringStatus;
import jakarta.validation.constraints.NotNull;

public class UpdateReviewRequest {

    @NotNull
    private HiringStatus hiringStatus;

    private String recruiterNotes = "";

    public HiringStatus getHiringStatus() {
        return hiringStatus;
    }

    public void setHiringStatus(HiringStatus hiringStatus) {
        this.hiringStatus = hiringStatus;
    }

    public String getRecruiterNotes() {
        return recruiterNotes;
    }

    public void setRecruiterNotes(String recruiterNotes) {
        this.recruiterNotes = recruiterNotes;
    }
}
