from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    environment: str = "development"  # development | test | staging | production
    core_url: str = "http://localhost:8001"
    school_url: str = "http://localhost:8002"
    learning_url: str = "http://localhost:8003"
    ai_url: str = "http://localhost:8004"
    notifications_url: str = "http://localhost:8005"
    marketplace_url: str = "http://localhost:8006"
    jwt_issuer: str = "https://core.aigurukul.in"
    jwt_audience: str = "kwark"
    # Calls in one minute. A whole school often shares one internet address, so signed-in people are counted one by one.
    per_session_minute: int = 300
    per_address_minute: int = 600
    max_body_mb: int = 25
    timeout_seconds: int = 60
    trusted_proxy_count: int = 0

    @property
    def services(self) -> dict[str, str]:
        """First part of the path -> address."""
        return {n: getattr(self, f"{n}_url").rstrip("/") for n in ("core", "school", "learning", "ai", "notifications", "marketplace")}


@lru_cache
def get_settings() -> Settings:
    return Settings()
