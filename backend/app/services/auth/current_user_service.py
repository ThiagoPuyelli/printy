from uuid import UUID

from app.core.errors import InvalidTokenError
from app.core.tokens import InvalidAccessTokenError, decode_access_token
from app.models.user import User
from app.repositories.user_repository import UserRepository


class CurrentUserService:
    def __init__(self, users: UserRepository):
        self.users = users

    def resolve(self, token: str) -> User:
        try:
            claims = decode_access_token(token)
            subject = claims.get("sub")
            token_version = claims.get("ver")
            if claims.get("type") != "access" or not isinstance(subject, str):
                raise InvalidTokenError("La sesión no es válida o expiró.")
            user_id = UUID(subject)
        except (InvalidAccessTokenError, ValueError) as error:
            raise InvalidTokenError("La sesión no es válida o expiró.") from error

        user = self.users.get_by_id(user_id)
        if (
            user is None
            or not user.is_active
            or not isinstance(token_version, int)
            or user.token_version != token_version
        ):
            raise InvalidTokenError("La sesión no es válida o expiró.")
        return user
