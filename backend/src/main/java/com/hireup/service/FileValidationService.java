package com.hireup.service;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Locale;

@Service
public class FileValidationService {

    private static final long MAX_BYTES = 5L * 1024 * 1024;

    public void validateResumeFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Resume file is required and cannot be empty.");
        }
        if (file.getSize() > MAX_BYTES) {
            throw new IllegalArgumentException("Resume file size exceeds the 5 MB limit.");
        }

        String originalName = file.getOriginalFilename();
        if (originalName == null) {
            throw new IllegalArgumentException("Resume filename is missing.");
        }
        String lower = originalName.toLowerCase(Locale.ROOT);
        boolean isPdf = lower.endsWith(".pdf");
        boolean isDocx = lower.endsWith(".docx");

        if (!isPdf && !isDocx) {
            throw new IllegalArgumentException("Only PDF (.pdf) and DOCX (.docx) resumes are allowed.");
        }

        try {
            byte[] header = file.getBytes();
            if (isPdf && !hasPdfSignature(header)) {
                throw new IllegalArgumentException("Uploaded file does not match a valid PDF signature.");
            }
            if (isDocx && !hasZipSignature(header)) {
                throw new IllegalArgumentException("Uploaded file does not match a valid DOCX signature.");
            }
        } catch (IOException ex) {
            throw new IllegalArgumentException("Unable to inspect uploaded resume file.");
        }
    }

    private boolean hasPdfSignature(byte[] bytes) {
        return bytes.length >= 4
            && bytes[0] == '%'
            && bytes[1] == 'P'
            && bytes[2] == 'D'
            && bytes[3] == 'F';
    }

    private boolean hasZipSignature(byte[] bytes) {
        return bytes.length >= 4
            && bytes[0] == 'P'
            && bytes[1] == 'K'
            && (bytes[2] == 0x03 || bytes[2] == 0x05 || bytes[2] == 0x07);
    }
}
