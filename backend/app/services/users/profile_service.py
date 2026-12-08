from app.core.errors import InvalidCredentialsError
from app.core.passwords import hash_password, verify_password
from app.models.user import User
from app.repositories.user_repository import UserRepository


class ProfileService:
    def __init__(self, users: UserRepository):
        self.users = users

    def update_profile(self, user: User, changes: dict[str, object]) -> User:
        return self.users.update(user, changes)

    def change_password(self, user: User, *, current_password: str, new_password: str) -> User:
        if not verify_password(current_password, user.password_hash):
            raise InvalidCredentialsError("La contraseña actual es incorrecta.")
        if current_password == new_password:
            raise InvalidCredentialsError("La nueva contraseña debe ser distinta a la actual.")

        return self.users.update(
            user,
            {
                "password_hash": hash_password(new_password),
                "token_version": user.token_version + 1,
            },
        )
