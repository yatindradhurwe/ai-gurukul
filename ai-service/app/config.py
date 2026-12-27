from functools import lru_cache
from zoneinfo import ZoneInfo

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    environment: str = "development"  # development | test | staging | production
    database_url: str = "postgresql+psycopg://ai_app:ai_app@localhost:5432/ai"
    core_url: str = "http://localhost:8001"
    # Empty = the tutor answers "not connected yet". The service starts all the same.
    anthropic_api_key: str = ""
    ai_model: str = "claude-opus-5-6"
    answers_per_day: int = 20  # for one person
    history_messages: int = 20  # how much of a conversation the tutor reads again
    service_token: str = "dev-service-token"
    jwt_issuer: str = "https://core.aigurukul.in"
    jwt_audience: str = "kwark"
    # A signed-out person or a switched-off module keeps working for at most this long.
    context_cache_seconds: int = 10
    trusted_proxy_count: int = 0

    @property
    def is_dev(self) -> bool:
        return self.environment in ("development", "test")

    def check(self) -> None:
        if not self.is_dev and (self.service_token == "dev-service-token" or len(self.service_token) < 32):
            raise RuntimeError("SERVICE_TOKEN must be a random value of 32 characters or more")


@lru_cache
def get_settings() -> Settings:
    return Settings()


INDIA = ZoneInfo("Asia/Kolkata")
