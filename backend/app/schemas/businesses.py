from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field, model_validator

from app.models.business_role import BusinessRole
from app.schemas.users import UserResponse


class BusinessCreateRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(min_length=2, max_length=160)
    description: str | None = Field(default=None, max_length=1000)
    email: EmailStr | None = None
    phone: str | None = Field(default=None, max_length=32)


class BusinessUpdateRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str | None = Field(default=None, min_length=2, max_length=160)
    description: str | None = Field(default=None, max_length=1000)
    email: EmailStr | None = None
    phone: str | None = Field(default=None, max_length=32)

    @model_validator(mode="after")
    def require_change(self) -> "BusinessUpdateRequest":
        if not self.model_fields_set:
            raise ValueError("Indicá al menos un dato para actualizar.")
        if "name" in self.model_fields_set and self.name is None:
            raise ValueError("El nombre del negocio no puede ser nulo.")
        return self


class BranchCreateRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(min_length=2, max_length=160)
    address: str = Field(min_length=3, max_length=240)
    city: str = Field(min_length=2, max_length=120)
    province: str | None = Field(default=None, max_length=120)
    phone: str | None = Field(default=None, max_length=32)


class BranchUpdateRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str | None = Field(default=None, min_length=2, max_length=160)
    address: str | None = Field(default=None, min_length=3, max_length=240)
    city: str | None = Field(default=None, min_length=2, max_length=120)
    province: str | None = Field(default=None, max_length=120)
    phone: str | None = Field(default=None, max_length=32)

    @model_validator(mode="after")
    def require_change(self) -> "BranchUpdateRequest":
        if not self.model_fields_set:
            raise ValueError("Indicá al menos un dato para actualizar.")
        for field in ("name", "address", "city"):
            if field in self.model_fields_set and getattr(self, field) is None:
                raise ValueError(f"{field} no puede ser nulo.")
        return self


class ManagerCreateRequest(BaseModel):
    email: EmailStr
    branch_ids: list[UUID] = Field(min_length=1)


class ManagerBranchesUpdateRequest(BaseModel):
    branch_ids: list[UUID] = Field(min_length=1)


class BusinessResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    description: str | None
    email: EmailStr | None
    phone: str | None
    created_by_user_id: UUID
    is_active: bool
    created_at: datetime
    updated_at: datetime


class MyBusinessResponse(BaseModel):
    business: BusinessResponse
    relationship: BusinessRole


class BranchResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    business_id: UUID
    name: str
    address: str
    city: str
    province: str | None
    phone: str | None
    is_active: bool
    created_at: datetime
    updated_at: datetime


class PublicPrinterResponse(BaseModel):
    id: UUID
    name: str
    description: str | None
    email: EmailStr | None
    phone: str | None
    branches: list[BranchResponse]


class ManagerResponse(BaseModel):
    user: UserResponse
    branch_ids: list[UUID]


class ManagerListResponse(BaseModel):
    items: list[ManagerResponse]
