from app.core.errors import EmailAlreadyRegisteredError
from app.core.passwords import hash_password
from app.models.user import User
from app.models.user_role import UserRole
from app.repositories.user_repository import RepositoryEmailConflictError, UserRepository


class RegistrationService:
    def __init__(self, users: UserRepository):
        self.users = users

    def register(
        self,
        *,
        email: str,
        full_name: str,
        password: str,
        phone: str | None,
    ) -> User:
        normalized_email = email.strip().lower()
        if self.users.get_by_email(normalized_email):
            raise EmailAlreadyRegisteredError("Ya existe una cuenta con ese correo electrónico.")

        try:
            return self.users.create(
                email=normalized_email,
                full_name=full_name.strip(),
                phone=phone,
                password_hash=hash_password(password),
                role=UserRole.CUSTOMER,
            )
        except RepositoryEmailConflictError as error:
            raise EmailAlreadyRegisteredError(
                "Ya existe una cuenta con ese correo electrónico."
            ) from error
