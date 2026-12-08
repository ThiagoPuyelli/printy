from typing import Annotated

from fastapi import APIRouter, Depends, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import CurrentUser
from app.repositories.user_repository import UserRepository
from app.schemas.users import (
    AccessTokenResponse,
    PasswordChangeRequest,
    UserRegisterRequest,
    UserResponse,
)
from app.services.auth.login_service import LoginService
from app.services.auth.registration_service import RegistrationService
from app.services.users.profile_service import ProfileService

router = APIRouter(prefix="/auth", tags=["Autenticación"])


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Registrar una cuenta de usuario",
)
def register_user(
    payload: UserRegisterRequest,
    session: Annotated[Session, Depends(get_db)],
) -> UserResponse:
    user = RegistrationService(UserRepository(session)).register(
        email=str(payload.email),
        full_name=payload.full_name,
        password=payload.password.get_secret_value(),
        phone=payload.phone,
    )
    return UserResponse.model_validate(user)


@router.post(
    "/token",
    response_model=AccessTokenResponse,
    summary="Iniciar sesión y obtener un JWT",
)
def issue_token(
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()],
    session: Annotated[Session, Depends(get_db)],
) -> AccessTokenResponse:
    token, user = LoginService(UserRepository(session)).authenticate(
        email=form_data.username,
        password=form_data.password,
    )
    return AccessTokenResponse(access_token=token, user=UserResponse.model_validate(user))


@router.post(
    "/change-password",
    response_model=UserResponse,
    summary="Cambiar la contraseña de la sesión actual",
)
def change_password(
    payload: PasswordChangeRequest,
    session: Annotated[Session, Depends(get_db)],
    current_user: CurrentUser,
) -> UserResponse:
    user = ProfileService(UserRepository(session)).change_password(
        current_user,
        current_password=payload.current_password.get_secret_value(),
        new_password=payload.new_password.get_secret_value(),
    )
    return UserResponse.model_validate(user)


