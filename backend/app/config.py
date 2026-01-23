"""
Application configuration and settings.
Uses environment variables with sensible defaults.
"""
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import field_validator
from functools import lru_cache


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""
    
    # API Configuration
    app_name: str = "Aura-ZKP"
    app_version: str = "1.0.0"
    debug: bool = True
    
    # Server Configuration
    host: str = "0.0.0.0"
    port: int = 8000
    
    # CORS Configuration
    cors_origins: list[str] = ["http://localhost:3000"]
    
    @field_validator("cors_origins", mode="before")
    @classmethod
    def assemble_cors_origins(cls, v: str | list[str]) -> list[str]:
        if isinstance(v, str):
            # Remove any outer quotes if present
            v = v.strip().strip('"').strip("'")
            
            if v.startswith("["):
                import json
                try:
                    # Replace escaped quotes if they exist (e.g. \" -> ")
                    v_processed = v.replace('\\"', '"')
                    return json.loads(v_processed)
                except json.JSONDecodeError:
                    # Fallback: remove brackets and split
                    v = v[1:-1]
                    return [i.strip().strip('"').strip("'") for i in v.split(",") if i.strip()]
            else:
                return [i.strip() for i in v.split(",") if i.strip()]
        return v or ["http://localhost:3000"]

    # Database
    database_url: str = "postgresql://aura:aura_password@db:5432/aura_zkp"
    
    # ZK Configuration
    merkle_tree_depth: int = 20
    
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )


@lru_cache()
def get_settings() -> Settings:
    """Cached settings instance."""
    return Settings()
