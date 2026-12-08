from functools import lru_cache
from typing import Literal

from pydantic import EmailStr, Field, SecretStr, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    app_name: str = "Printy API"
    api_v1_prefix: str = "/api/v1"
    database_url: str = "sqlite:///./printy.db"
    auto_create_tables: bool = False

    jwt_secret_key: SecretStr
    jwt_algorithm: Literal["HS256"] = "HS256"
    jwt_access_token_expire_minutes: int = Field(default=30, gt=0, le=1440)

    cors_origins: list[str] = ["http://localhost:5173"]

    bootstrap_admin_email: EmailStr | None = None
    bootstrap_admin_password: SecretStr | None = None

    @field_validator("jwt_secret_key")
    @classmethod
    def validate_jwt_secret(cls, value: SecretStr) -> SecretStr:
        secret = value.get_secret_value()
        if len(secret) < 32 or secret.startswith("replace-with-a-random-secret"):
            raise ValueError("JWT_SECRET_KEY debe ser un secreto aleatorio de al menos 32 caracteres.")
        return value

    @model_validator(mode="after")
    def validate_bootstrap_admin(self) -> "Settings":
        has_email = self.bootstrap_admin_email is not None
        has_password = self.bootstrap_admin_password is not None
        if has_email != has_password:
            raise ValueError("BOOTSTRAP_ADMIN_EMAIL y BOOTSTRAP_ADMIN_PASSWORD deben definirse juntos.")
        if self.bootstrap_admin_password and len(self.bootstrap_admin_password.get_secret_value()) < 12:
            raise ValueError("BOOTSTRAP_ADMIN_PASSWORD debe tener al menos 12 caracteres.")
        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
