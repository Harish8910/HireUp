from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_env: str = "development"
    ai_service_api_key: str = "change-me-internal-key"
    enable_sentence_transformers: bool = True
    sentence_transformer_model: str = "all-MiniLM-L6-v2"
    spacy_model: str = "en_core_web_sm"
    max_file_size_mb: int = 5

    model_config = {
        "env_file": ".env",
        "extra": "ignore",
    }


settings = Settings()
