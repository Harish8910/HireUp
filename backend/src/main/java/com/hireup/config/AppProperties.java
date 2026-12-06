package com.hireup.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.List;

@ConfigurationProperties(prefix = "hireup")
public class AppProperties {

    private List<String> corsAllowedOrigins = List.of("http://localhost:5173");
    private String supabaseJwtSecret = "";
    private AiService aiService = new AiService();
    private Storage storage = new Storage();

    public String getSupabaseJwtSecret() {
        return supabaseJwtSecret;
    }

    public void setSupabaseJwtSecret(String supabaseJwtSecret) {
        this.supabaseJwtSecret = supabaseJwtSecret;
    }

    public List<String> getCorsAllowedOrigins() {
        return corsAllowedOrigins;
    }

    public void setCorsAllowedOrigins(List<String> corsAllowedOrigins) {
        this.corsAllowedOrigins = corsAllowedOrigins;
    }

    public AiService getAiService() {
        return aiService;
    }

    public void setAiService(AiService aiService) {
        this.aiService = aiService;
    }

    public Storage getStorage() {
        return storage;
    }

    public void setStorage(Storage storage) {
        this.storage = storage;
    }

    public static class AiService {
        private String url = "http://localhost:8000";
        private String apiKey = "change-me-internal-key";
        private boolean fallbackEnabled = true;

        public String getUrl() {
            return url;
        }

        public void setUrl(String url) {
            this.url = url;
        }

        public String getApiKey() {
            return apiKey;
        }

        public void setApiKey(String apiKey) {
            this.apiKey = apiKey;
        }

        public boolean isFallbackEnabled() {
            return fallbackEnabled;
        }

        public void setFallbackEnabled(boolean fallbackEnabled) {
            this.fallbackEnabled = fallbackEnabled;
        }
    }

    public static class Storage {
        private String provider = "local";
        private String localPath = "./private-resumes";
        private String supabaseUrl = "";
        private String supabaseSecretKey = "";
        private String supabaseBucket = "resumes";

        public String getProvider() {
            return provider;
        }

        public void setProvider(String provider) {
            this.provider = provider;
        }

        public String getLocalPath() {
            return localPath;
        }

        public void setLocalPath(String localPath) {
            this.localPath = localPath;
        }

        public String getSupabaseUrl() {
            return supabaseUrl;
        }

        public void setSupabaseUrl(String supabaseUrl) {
            this.supabaseUrl = supabaseUrl;
        }

        public String getSupabaseSecretKey() {
            return supabaseSecretKey;
        }

        public void setSupabaseSecretKey(String supabaseSecretKey) {
            this.supabaseSecretKey = supabaseSecretKey;
        }

        public String getSupabaseBucket() {
            return supabaseBucket;
        }

        public void setSupabaseBucket(String supabaseBucket) {
            this.supabaseBucket = supabaseBucket;
        }
    }
}
