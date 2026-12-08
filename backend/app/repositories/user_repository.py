from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.user import User
from app.models.user_role import UserRole


class RepositoryEmailConflictError(Exception):
    pass


class UserRepository:
    """Único punto de acceso a consultas y persistencia de usuarios."""

    def __init__(self, session: Session):
        self.session = session

    def get_by_id(self, user_id: UUID) -> User | None:
        return self.session.get(User, user_id)

    def get_by_email(self, email: str) -> User | None:
        statement = select(User).where(User.email == email)
        return self.session.scalar(statement)

    def create(
        self,
        *,
        email: str,
        full_name: str,
        phone: str | None,
        password_hash: str,
        role: UserRole,
    ) -> User:
        user = User(
            email=email,
            full_name=full_name,
            phone=phone,
            password_hash=password_hash,
            role=role,
        )
        self.session.add(user)
        try:
            self.session.commit()
        except IntegrityError as error:
            self.session.rollback()
            if self.get_by_email(email):
                raise RepositoryEmailConflictError from error
            raise
        self.session.refresh(user)
        return user

    def list_users(
        self,
        *,
        skip: int,
        limit: int,
        role: UserRole | None = None,
        is_active: bool | None = None,
    ) -> tuple[list[User], int]:
        conditions = []
        if role is not None:
            conditions.append(User.role == role)
        if is_active is not None:
            conditions.append(User.is_active.is_(is_active))

        count_statement = select(func.count()).select_from(User)
        list_statement = select(User).order_by(User.created_at.desc())
        if conditions:
            count_statement = count_statement.where(*conditions)
            list_statement = list_statement.where(*conditions)

        total = self.session.scalar(count_statement) or 0
        users = self.session.scalars(list_statement.offset(skip).limit(limit)).all()
        return list(users), total

    def count_active_administrators(self, *, excluding_user_id: UUID | None = None) -> int:
        statement = select(func.count()).select_from(User).where(
            User.role == UserRole.ADMINISTRATOR,
            User.is_active.is_(True),
        )
        if excluding_user_id is not None:
            statement = statement.where(User.id != excluding_user_id)
        return self.session.scalar(statement) or 0

    def update(self, user: User, changes: dict[str, object]) -> User:
        for field, value in changes.items():
            setattr(user, field, value)
        self.session.add(user)
        self.session.commit()
        self.session.refresh(user)
        return user

    def deactivate(self, user: User) -> User:
        return self.update(
            user,
            {"is_active": False, "token_version": user.token_version + 1},
        )
