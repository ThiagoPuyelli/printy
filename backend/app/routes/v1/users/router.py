from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import AdministratorUser, CurrentUser
from app.models.user_role import UserRole
from app.repositories.user_repository import UserRepository
from app.schemas.users import (
    AdministratorUserUpdateRequest,
    UserListResponse,
    UserProfileUpdateRequest,
    UserResponse,
)
from app.services.users.administrator_user_service import AdministratorUserService
from app.services.users.profile_service import ProfileService

router = APIRouter(prefix="/users", tags=["Usuarios"])


@router.get("/me", response_model=UserResponse, summary="Obtener el perfil actual")
def get_my_profile(current_user: CurrentUser) -> UserResponse:
    return UserResponse.model_validate(current_user)


@router.patch("/me", response_model=UserResponse, summary="Actualizar el perfil actual")
def update_my_profile(
    payload: UserProfileUpdateRequest,
    session: Annotated[Session, Depends(get_db)],
    current_user: CurrentUser,
) -> UserResponse:
    user = ProfileService(UserRepository(session)).update_profile(
        current_user,
        payload.model_dump(exclude_unset=True),
    )
    return UserResponse.model_validate(user)


@router.get("", response_model=UserListResponse, summary="Listar usuarios (administrador)")
def list_users(
    _administrator: AdministratorUser,
    session: Annotated[Session, Depends(get_db)],
    role: UserRole | None = None,
    is_active: bool | None = None,
    skip: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1, le=100)] = 25,
) -> UserListResponse:
    users, total = AdministratorUserService(UserRepository(session)).list_users(
        skip=skip,
        limit=limit,
        role=role,
        is_active=is_active,
    )
    return UserListResponse(
        items=[UserResponse.model_validate(user) for user in users],
        total=total,
        skip=skip,
        limit=limit,
    )


@router.get("/{user_id}", response_model=UserResponse, summary="Consultar un usuario (administrador)")
def get_user(
    user_id: UUID,
    _administrator: AdministratorUser,
    session: Annotated[Session, Depends(get_db)],
) -> UserResponse:
    user = AdministratorUserService(UserRepository(session)).get_user(user_id)
    return UserResponse.model_validate(user)


@router.patch("/{user_id}", response_model=UserResponse, summary="Actualizar rol o estado (administrador)")
def update_user(
    user_id: UUID,
    payload: AdministratorUserUpdateRequest,
    administrator: AdministratorUser,
    session: Annotated[Session, Depends(get_db)],
) -> UserResponse:
    user = AdministratorUserService(UserRepository(session)).update_user(
        user_id=user_id,
        actor=administrator,
        changes=payload.model_dump(exclude_unset=True),
    )
    return UserResponse.model_validate(user)


@router.delete(
    "/{user_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Desactivar usuario (administrador)",
)
def deactivate_user(
    user_id: UUID,
    administrator: AdministratorUser,
    session: Annotated[Session, Depends(get_db)],
) -> Response:
    AdministratorUserService(UserRepository(session)).deactivate_user(
        user_id=user_id,
        actor=administrator,
    )
    return Response(status_code=status.HTTP_204_NO_CONTENT)
