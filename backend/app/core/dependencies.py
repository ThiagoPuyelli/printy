from typing import Annotated

from fastapi import Depends
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.errors import PermissionDeniedError
from app.models.user import User
from app.models.user_role import UserRole
from app.repositories.user_repository import UserRepository
from app.services.auth.current_user_service import CurrentUserService

oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.api_v1_prefix}/auth/token")


def get_current_user(
    token: Annotated[str, Depends(oauth2_scheme)],
    session: Annotated[Session, Depends(get_db)],
) -> User:
    return CurrentUserService(UserRepository(session)).resolve(token)


def require_administrator(current_user: Annotated[User, Depends(get_current_user)]) -> User:
    if current_user.role is not UserRole.ADMINISTRATOR:
        raise PermissionDeniedError("Se requiere el rol administrador.")
    return current_user


CurrentUser = Annotated[User, Depends(get_current_user)]
AdministratorUser = Annotated[User, Depends(require_administrator)]
