package com.hireup.service;

import com.hireup.config.AppProperties;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Service
public class LocalPrivateStorageService {

    private final Path rootDir;

    public LocalPrivateStorageService(AppProperties properties) {
        this.rootDir = Paths.get(properties.getStorage().getLocalPath()).toAbsolutePath().normalize();
    }

    public String store(UUID jobId, UUID candidateId, MultipartFile file) {
        try {
            Files.createDirectories(rootDir);
            String ext = file.getOriginalFilename() != null && file.getOriginalFilename().toLowerCase().endsWith(".docx")
                ? ".docx"
                : ".pdf";
            String key = jobId + "_" + candidateId + "_" + UUID.randomUUID() + ext;
            Path target = rootDir.resolve(key).normalize();
            if (!target.startsWith(rootDir)) {
                throw new IllegalArgumentException("Invalid storage path.");
            }
            Files.write(target, file.getBytes());
            return key;
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to store resume securely.", ex);
        }
    }

    public byte[] load(String key) {
        try {
            Path target = rootDir.resolve(key).normalize();
            if (!target.startsWith(rootDir) || !Files.exists(target)) {
                throw new IllegalArgumentException("Resume file not found.");
            }
            return Files.readAllBytes(target);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to read stored resume.", ex);
        }
    }

    public void delete(String key) {
        try {
            Path target = rootDir.resolve(key).normalize();
            if (target.startsWith(rootDir)) {
                Files.deleteIfExists(target);
            }
        } catch (IOException ignored) {
        }
    }
}
