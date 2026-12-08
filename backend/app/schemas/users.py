from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field, SecretStr, model_validator

from app.models.user_role import UserRole


class UserRegisterRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    email: EmailStr
    full_name: str = Field(min_length=2, max_length=120)
    password: SecretStr = Field(min_length=8, max_length=128)
    phone: str | None = Field(default=None, max_length=32)


class UserProfileUpdateRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    full_name: str | None = Field(default=None, min_length=2, max_length=120)
    phone: str | None = Field(default=None, max_length=32)

    @model_validator(mode="after")
    def require_at_least_one_change(self) -> "UserProfileUpdateRequest":
        if not self.model_fields_set:
            raise ValueError("Indicá al menos un dato para actualizar.")
        if "full_name" in self.model_fields_set and self.full_name is None:
            raise ValueError("El nombre no puede ser nulo.")
        return self


class AdministratorUserUpdateRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    full_name: str | None = Field(default=None, min_length=2, max_length=120)
    phone: str | None = Field(default=None, max_length=32)
    role: UserRole | None = None
    is_active: bool | None = None

    @model_validator(mode="after")
    def require_at_least_one_change(self) -> "AdministratorUserUpdateRequest":
        if not self.model_fields_set:
            raise ValueError("Indicá al menos un dato para actualizar.")
        if "full_name" in self.model_fields_set and self.full_name is None:
            raise ValueError("El nombre no puede ser nulo.")
        return self


class PasswordChangeRequest(BaseModel):
    current_password: SecretStr
    new_password: SecretStr = Field(min_length=8, max_length=128)


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    email: EmailStr
    full_name: str
    phone: str | None
    role: UserRole
    is_active: bool
    created_at: datetime
    updated_at: datetime


class UserListResponse(BaseModel):
    items: list[UserResponse]
    total: int
    skip: int
    limit: int


class AccessTokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
