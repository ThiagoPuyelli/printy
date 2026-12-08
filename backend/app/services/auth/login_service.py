from app.core.errors import InvalidCredentialsError
from app.core.passwords import verify_password
from app.core.tokens import create_access_token
from app.models.user import User
from app.repositories.user_repository import UserRepository


class LoginService:
    def __init__(self, users: UserRepository):
        self.users = users

    def authenticate(self, *, email: str, password: str) -> tuple[str, User]:
        user = self.users.get_by_email(email.strip().lower())
        if not user or not verify_password(password, user.password_hash) or not user.is_active:
            raise InvalidCredentialsError("Correo electrónico o contraseña incorrectos.")

        token = create_access_token(
            user_id=user.id,
            role=user.role,
            token_version=user.token_version,
        )
        return token, user
