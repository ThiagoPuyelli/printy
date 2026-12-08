from uuid import UUID

from app.core.errors import (
    BranchNotFoundError,
    BusinessConflictError,
    BusinessNotFoundError,
    BusinessValidationError,
    PermissionDeniedError,
    UserNotFoundError,
)
from app.models.branch import Branch
from app.models.business import Business
from app.models.business_membership import BusinessMembership
from app.models.business_role import BusinessRole
from app.models.user import User
from app.repositories.business_repository import (
    BusinessRepository,
    RepositoryBusinessConflictError,
)
from app.repositories.user_repository import UserRepository


class BusinessService:
    def __init__(self, businesses: BusinessRepository, users: UserRepository):
        self.businesses = businesses
        self.users = users

    def create_business(self, *, owner: User, values: dict[str, object]) -> Business:
        try:
            return self.businesses.create_business(owner_id=owner.id, values=values)
        except RepositoryBusinessConflictError as error:
            raise BusinessConflictError(
                "No se pudo crear el negocio por un conflicto de datos."
            ) from error

    def list_my_businesses(self, user: User) -> list[tuple[Business, BusinessRole]]:
        return [
            (business, membership.role)
            for business, membership in self.businesses.list_businesses_for_user(user.id)
        ]

    def get_business(self, business_id: UUID, actor: User) -> Business:
        business, _membership = self._require_membership(business_id, actor)
        return business

    def update_business(
        self, *, business_id: UUID, actor: User, changes: dict[str, object]
    ) -> Business:
        business, membership = self._require_membership(business_id, actor)
        self._require_owner(membership)
        nullable_fields = {"email", "phone", "description"}
        changes = {
            key: value
            for key, value in changes.items()
            if value is not None or key in nullable_fields
        }
        return self.businesses.update_business(business, changes)

    def create_branch(self, *, business_id: UUID, actor: User, values: dict[str, object]) -> Branch:
        _business, membership = self._require_membership(business_id, actor)
        self._require_owner(membership)
        return self.businesses.create_branch(business_id=business_id, values=values)

    def list_branches(self, *, business_id: UUID, actor: User) -> list[Branch]:
        _business, membership = self._require_membership(business_id, actor)
        if membership.role is BusinessRole.OWNER:
            return self.businesses.list_branches(business_id)
        branch_ids = self.businesses.get_branch_ids_for_membership(membership.id)
        return self.businesses.list_branches(business_id, branch_ids=branch_ids)

    def update_branch(
        self,
        *,
        business_id: UUID,
        branch_id: UUID,
        actor: User,
        changes: dict[str, object],
        deactivate: bool = False,
    ) -> Branch:
        _business, membership = self._require_membership(business_id, actor)
        self._require_owner(membership)
        branch = self.businesses.get_branch(branch_id)
        if branch is None or branch.business_id != business_id:
            raise BranchNotFoundError("No se encontró la sucursal solicitada.")
        if deactivate:
            changes = {"is_active": False}
        nullable_fields = {"province", "phone"}
        changes = {
            key: value
            for key, value in changes.items()
            if value is not None or key in nullable_fields
        }
        return self.businesses.update_branch(branch, changes)

    def add_manager(
        self,
        *,
        business_id: UUID,
        actor: User,
        email: str,
        branch_ids: list[UUID],
    ) -> tuple[BusinessMembership, User]:
        _business, owner_membership = self._require_membership(business_id, actor)
        self._require_owner(owner_membership)
        manager = self.users.get_by_email(email.strip().lower())
        if manager is None or not manager.is_active:
            raise UserNotFoundError("No existe un usuario activo con ese correo electrónico.")
        if manager.id == actor.id:
            raise BusinessValidationError("El dueño ya tiene acceso completo al negocio.")
        self._validate_branch_ids(business_id, branch_ids)
        try:
            membership = self.businesses.create_manager(
                business_id=business_id,
                user_id=manager.id,
                branch_ids=branch_ids,
            )
        except RepositoryBusinessConflictError as error:
            raise BusinessConflictError("Ese usuario ya tiene un vínculo con el negocio.") from error
        return membership, manager

    def list_managers(self, *, business_id: UUID, actor: User) -> list[tuple[User, list[UUID]]]:
        _business, membership = self._require_membership(business_id, actor)
        self._require_owner(membership)
        return [
            (user, branch_ids)
            for _manager_membership, user, branch_ids in self.businesses.list_managers(business_id)
        ]

    def update_manager_branches(
        self, *, business_id: UUID, user_id: UUID, actor: User, branch_ids: list[UUID]
    ) -> tuple[BusinessMembership, User]:
        _business, owner_membership = self._require_membership(business_id, actor)
        self._require_owner(owner_membership)
        membership = self.businesses.get_membership(business_id, user_id)
        if membership is None or membership.role is not BusinessRole.MANAGER:
            raise UserNotFoundError("No se encontró el encargado solicitado.")
        self._validate_branch_ids(business_id, branch_ids)
        self.businesses.replace_manager_branches(membership, branch_ids)
        user = self.users.get_by_id(user_id)
        if user is None:
            raise UserNotFoundError("No se encontró el usuario solicitado.")
        return membership, user

    def remove_manager(self, *, business_id: UUID, user_id: UUID, actor: User) -> None:
        _business, owner_membership = self._require_membership(business_id, actor)
        self._require_owner(owner_membership)
        membership = self.businesses.get_membership(business_id, user_id)
        if membership is None or membership.role is not BusinessRole.MANAGER:
            raise UserNotFoundError("No se encontró el encargado solicitado.")
        self.businesses.delete_manager(membership)

    def _require_membership(
        self, business_id: UUID, actor: User
    ) -> tuple[Business, BusinessMembership]:
        business = self.businesses.get_business(business_id)
        membership = self.businesses.get_membership(business_id, actor.id)
        if business is None or not business.is_active or membership is None:
            raise BusinessNotFoundError("No se encontró el negocio o no tenés acceso.")
        return business, membership

    @staticmethod
    def _require_owner(membership: BusinessMembership) -> None:
        if membership.role is not BusinessRole.OWNER:
            raise PermissionDeniedError("Solo el dueño del negocio puede realizar esta operación.")

    def _validate_branch_ids(self, business_id: UUID, branch_ids: list[UUID]) -> None:
        if len(set(branch_ids)) != len(branch_ids):
            raise BusinessValidationError("No repitas sucursales en la asignación.")
        existing = self.businesses.list_branches(business_id, branch_ids=branch_ids)
        if len(existing) != len(branch_ids):
            raise BranchNotFoundError("Todas las sucursales deben pertenecer al negocio y estar activas.")
