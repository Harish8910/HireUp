package com.hireup.service;

import com.hireup.config.AppProperties;
import org.springframework.context.annotation.Primary;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.UUID;

@Service
@Primary
public class SupabaseStorageService implements StorageService {

    private final AppProperties properties;
    private final RestClient restClient;
    private final LocalPrivateStorageService localFallback;

    public SupabaseStorageService(
        AppProperties properties,
        RestClient restClient,
        LocalPrivateStorageService localFallback
    ) {
        this.properties = properties;
        this.restClient = restClient;
        this.localFallback = localFallback;
    }

    private boolean useSupabaseStorage() {
        AppProperties.Storage s = properties.getStorage();
        return "supabase".equalsIgnoreCase(s.getProvider())
            && s.getSupabaseUrl() != null && !s.getSupabaseUrl().isBlank()
            && s.getSupabaseSecretKey() != null && !s.getSupabaseSecretKey().isBlank();
    }

    @Override
    public String storeResume(UUID jobId, UUID candidateId, MultipartFile file) {
        if (!useSupabaseStorage()) {
            return localFallback.store(jobId, candidateId, file);
        }

        String ext = file.getOriginalFilename() != null && file.getOriginalFilename().toLowerCase().endsWith(".docx")
            ? ".docx"
            : ".pdf";
        String objectPath = jobId + "/" + candidateId + "_" + UUID.randomUUID() + ext;
        AppProperties.Storage s = properties.getStorage();
        String endpoint = s.getSupabaseUrl().replaceAll("/$", "")
            + "/storage/v1/object/" + s.getSupabaseBucket() + "/" + objectPath;

        try {
            String contentType = file.getContentType() != null
                ? file.getContentType()
                : MediaType.APPLICATION_OCTET_STREAM_VALUE;

            restClient.post()
                .uri(endpoint)
                .header("apikey", s.getSupabaseSecretKey())
                .header("Authorization", "Bearer " + s.getSupabaseSecretKey())
                .header("Content-Type", contentType)
                .body(file.getBytes())
                .retrieve()
                .toBodilessEntity();

            return "supabase:" + objectPath;
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to upload resume bytes.", ex);
        }
    }

    @Override
    public byte[] loadResume(String storagePath) {
        if (storagePath == null || !storagePath.startsWith("supabase:")) {
            return localFallback.load(storagePath);
        }
        String objectPath = storagePath.substring("supabase:".length());
        AppProperties.Storage s = properties.getStorage();
        String endpoint = s.getSupabaseUrl().replaceAll("/$", "")
            + "/storage/v1/object/authenticated/" + s.getSupabaseBucket() + "/" + objectPath;

        return restClient.get()
            .uri(endpoint)
            .header("apikey", s.getSupabaseSecretKey())
            .header("Authorization", "Bearer " + s.getSupabaseSecretKey())
            .retrieve()
            .body(byte[].class);
    }

    @Override
    public void deleteResume(String storagePath) {
        if (storagePath == null || !storagePath.startsWith("supabase:")) {
            localFallback.delete(storagePath);
            return;
        }
        String objectPath = storagePath.substring("supabase:".length());
        AppProperties.Storage s = properties.getStorage();
        String endpoint = s.getSupabaseUrl().replaceAll("/$", "")
            + "/storage/v1/object/" + s.getSupabaseBucket() + "/" + objectPath;

        restClient.delete()
            .uri(endpoint)
            .header("apikey", s.getSupabaseSecretKey())
            .header("Authorization", "Bearer " + s.getSupabaseSecretKey())
            .retrieve()
            .toBodilessEntity();
    }
}
