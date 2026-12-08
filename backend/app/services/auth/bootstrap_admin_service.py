from app.core.passwords import hash_password
from app.models.user import User
from app.models.user_role import UserRole
from app.repositories.user_repository import RepositoryEmailConflictError, UserRepository


class BootstrapAdminService:
    def __init__(self, users: UserRepository):
        self.users = users

    def ensure_admin(self, *, email: str, password: str) -> User:
        normalized_email = email.strip().lower()
        existing = self.users.get_by_email(normalized_email)
        if existing:
            return existing

        try:
            return self.users.create(
                email=normalized_email,
                full_name="Printy Administrator",
                phone=None,
                password_hash=hash_password(password),
                role=UserRole.ADMINISTRATOR,
            )
        except RepositoryEmailConflictError:
            # Another app process may have created the bootstrap account concurrently.
            existing = self.users.get_by_email(normalized_email)
            if existing:
                return existing
            raise
