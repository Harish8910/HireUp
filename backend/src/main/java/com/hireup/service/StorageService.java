package com.hireup.service;

import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

public interface StorageService {
    String storeResume(UUID jobId, UUID candidateId, MultipartFile file);
    byte[] loadResume(String storagePath);
    void deleteResume(String storagePath);
}
