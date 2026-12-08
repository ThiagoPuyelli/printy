from datetime import UTC, datetime, timedelta
from uuid import UUID

import jwt

from app.core.config import settings
from app.models.user_role import UserRole


class InvalidAccessTokenError(Exception):
    pass


def create_access_token(*, user_id: UUID, role: UserRole, token_version: int) -> str:
    now = datetime.now(UTC)
    expires_at = now + timedelta(minutes=settings.jwt_access_token_expire_minutes)
    claims = {
        "sub": str(user_id),
        "role": role.value,
        "ver": token_version,
        "iat": now,
        "exp": expires_at,
        "type": "access",
    }
    return jwt.encode(
        claims,
        settings.jwt_secret_key.get_secret_value(),
        algorithm=settings.jwt_algorithm,
    )


def decode_access_token(token: str) -> dict[str, object]:
    try:
        return jwt.decode(
            token,
            settings.jwt_secret_key.get_secret_value(),
            algorithms=[settings.jwt_algorithm],
            options={"require": ["exp", "sub", "type", "ver"]},
        )
    except jwt.InvalidTokenError as error:
        raise InvalidAccessTokenError from error
