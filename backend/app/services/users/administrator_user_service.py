from uuid import UUID

from app.core.errors import InvalidUserUpdateError, UserNotFoundError, UserStateConflictError
from app.models.user import User
from app.models.user_role import UserRole
from app.repositories.user_repository import UserRepository


class AdministratorUserService:
    def __init__(self, users: UserRepository):
        self.users = users

    def list_users(
        self,
        *,
        skip: int,
        limit: int,
        role: UserRole | None,
        is_active: bool | None,
    ) -> tuple[list[User], int]:
        return self.users.list_users(skip=skip, limit=limit, role=role, is_active=is_active)

    def get_user(self, user_id: UUID) -> User:
        user = self.users.get_by_id(user_id)
        if user is None:
            raise UserNotFoundError("No se encontró el usuario solicitado.")
        return user

    def update_user(
        self,
        *,
        user_id: UUID,
        actor: User,
        changes: dict[str, object],
    ) -> User:
        normalized_changes = {
            field: value
            for field, value in changes.items()
            if value is not None or field == "phone"
        }
        if not normalized_changes:
            raise InvalidUserUpdateError("Indicá al menos un dato para actualizar.")
        user = self.get_user(user_id)

        requested_role = normalized_changes.get("role", user.role)
        requested_active = normalized_changes.get("is_active", user.is_active)
        removes_admin_access = user.role is UserRole.ADMINISTRATOR and user.is_active and (
            requested_role is not UserRole.ADMINISTRATOR or requested_active is False
        )

        if actor.id == user.id and removes_admin_access:
            raise UserStateConflictError("No podés quitarte a vos mismo el acceso de administrador.")
        if removes_admin_access and self.users.count_active_administrators(
            excluding_user_id=user.id
        ) == 0:
            raise UserStateConflictError("El sistema debe conservar al menos un administrador activo.")

        if "is_active" in normalized_changes and normalized_changes["is_active"] != user.is_active:
            normalized_changes["token_version"] = user.token_version + 1

        return self.users.update(user, normalized_changes)

    def deactivate_user(self, *, user_id: UUID, actor: User) -> None:
        user = self.get_user(user_id)
        if actor.id == user.id:
            raise UserStateConflictError("No podés desactivar tu propia cuenta de administrador.")
        if (
            user.is_active
            and user.role is UserRole.ADMINISTRATOR
            and self.users.count_active_administrators(excluding_user_id=user.id) == 0
        ):
            raise UserStateConflictError("El sistema debe conservar al menos un administrador activo.")
        self.users.deactivate(user)
