from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    environment: str = "development"  # development | test | staging | production
    database_url: str = "postgresql+psycopg://core_app:core_app@localhost:5432/core"
    service_token: str = "dev-service-token"
    jwt_private_key: str = ""
    jwt_issuer: str = "https://core.aigurukul.in"
    jwt_audience: str = "kwark"
    access_token_minutes: int = 15
    refresh_token_days: int = 30
    refresh_grace_seconds: int = 30
    otp_minutes: int = 5
    otp_max_tries: int = 5
    otp_per_destination_10min: int = 3
    otp_per_ip_10min: int = 30
    login_failures_15min: int = 8
    allowed_origins: str = "http://localhost:3000"
    message_backend: str = "log"  # log | webhook
    message_webhook_url: str = ""
    school_service_url: str = "http://localhost:8002"
    web_url: str = "http://localhost:3000"
    # How many reverse proxies in front of this service append to X-Forwarded-For.
    trusted_proxy_count: int = 0

    @property
    def is_dev(self) -> bool:
        return self.environment in ("development", "test")

    def check(self) -> None:
        """Refuse to start with development secrets anywhere but on a developer's machine."""
        if self.is_dev:
            return
        problems = []
        if self.service_token == "dev-service-token" or len(self.service_token) < 32:
            problems.append("SERVICE_TOKEN must be a random value of 32 characters or more")
        if not self.jwt_private_key:
            problems.append("JWT_PRIVATE_KEY is required")
        if self.message_backend == "log":
            problems.append("MESSAGE_BACKEND=log would write sign-in codes to the logs")
        if problems:
            raise RuntimeError("Unsafe configuration: " + "; ".join(problems))


@lru_cache
def get_settings() -> Settings:
    return Settings()


KEY_FILE = Path(__file__).resolve().parent.parent / "keys" / "dev-private.pem"
