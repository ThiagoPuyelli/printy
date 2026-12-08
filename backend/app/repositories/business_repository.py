from uuid import UUID

from sqlalchemy import delete, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.branch import Branch
from app.models.branch_assignment import BranchAssignment
from app.models.business import Business
from app.models.business_membership import BusinessMembership
from app.models.business_role import BusinessRole
from app.models.user import User


class RepositoryBusinessConflictError(Exception):
    pass


class BusinessRepository:
    """Centraliza las consultas y escrituras de negocios, sucursales y miembros."""

    def __init__(self, session: Session):
        self.session = session

    def create_business(self, *, owner_id: UUID, values: dict[str, object]) -> Business:
        business = Business(created_by_user_id=owner_id, **values)
        self.session.add(business)
        try:
            self.session.flush()
            self.session.add(
                BusinessMembership(
                    business_id=business.id,
                    user_id=owner_id,
                    role=BusinessRole.OWNER,
                )
            )
            self.session.commit()
        except IntegrityError as error:
            self.session.rollback()
            raise RepositoryBusinessConflictError from error
        self.session.refresh(business)
        return business

    def get_business(self, business_id: UUID) -> Business | None:
        return self.session.get(Business, business_id)

    def list_active_businesses(self) -> list[Business]:
        statement = select(Business).where(Business.is_active.is_(True)).order_by(Business.name)
        return list(self.session.scalars(statement).all())

    def list_active_branches_for_businesses(self, business_ids: list[UUID]) -> list[Branch]:
        if not business_ids:
            return []
        statement = (
            select(Branch)
            .where(Branch.business_id.in_(business_ids), Branch.is_active.is_(True))
            .order_by(Branch.name)
        )
        return list(self.session.scalars(statement).all())

    def list_businesses_for_user(
        self, user_id: UUID
    ) -> list[tuple[Business, BusinessMembership]]:
        statement = (
            select(Business, BusinessMembership)
            .join(BusinessMembership, BusinessMembership.business_id == Business.id)
            .where(BusinessMembership.user_id == user_id, Business.is_active.is_(True))
            .order_by(Business.created_at.desc())
        )
        return list(self.session.execute(statement).all())

    def get_membership(self, business_id: UUID, user_id: UUID) -> BusinessMembership | None:
        statement = select(BusinessMembership).where(
            BusinessMembership.business_id == business_id,
            BusinessMembership.user_id == user_id,
        )
        return self.session.scalar(statement)

    def update_business(self, business: Business, changes: dict[str, object]) -> Business:
        for field, value in changes.items():
            setattr(business, field, value)
        self.session.add(business)
        self.session.commit()
        self.session.refresh(business)
        return business

    def create_branch(self, *, business_id: UUID, values: dict[str, object]) -> Branch:
        branch = Branch(business_id=business_id, **values)
        self.session.add(branch)
        self.session.commit()
        self.session.refresh(branch)
        return branch

    def get_branch(self, branch_id: UUID) -> Branch | None:
        return self.session.get(Branch, branch_id)

    def list_branches(
        self, business_id: UUID, *, branch_ids: list[UUID] | None = None
    ) -> list[Branch]:
        statement = select(Branch).where(
            Branch.business_id == business_id,
            Branch.is_active.is_(True),
        ).order_by(Branch.name)
        if branch_ids is not None:
            if not branch_ids:
                return []
            statement = statement.where(Branch.id.in_(branch_ids))
        return list(self.session.scalars(statement).all())

    def update_branch(self, branch: Branch, changes: dict[str, object]) -> Branch:
        for field, value in changes.items():
            setattr(branch, field, value)
        self.session.add(branch)
        self.session.commit()
        self.session.refresh(branch)
        return branch

    def create_manager(
        self,
        *,
        business_id: UUID,
        user_id: UUID,
        branch_ids: list[UUID],
    ) -> BusinessMembership:
        membership = BusinessMembership(
            business_id=business_id,
            user_id=user_id,
            role=BusinessRole.MANAGER,
        )
        self.session.add(membership)
        try:
            self.session.flush()
            self._replace_branch_assignments(membership.id, branch_ids)
            self.session.commit()
        except IntegrityError as error:
            self.session.rollback()
            raise RepositoryBusinessConflictError from error
        self.session.refresh(membership)
        return membership

    def get_branch_ids_for_membership(self, membership_id: UUID) -> list[UUID]:
        statement = select(BranchAssignment.branch_id).where(
            BranchAssignment.membership_id == membership_id
        )
        return list(self.session.scalars(statement).all())

    def list_managers(
        self, business_id: UUID
    ) -> list[tuple[BusinessMembership, User, list[UUID]]]:
        statement = (
            select(BusinessMembership, User, BranchAssignment.branch_id)
            .join(User, User.id == BusinessMembership.user_id)
            .outerjoin(
                BranchAssignment,
                BranchAssignment.membership_id == BusinessMembership.id,
            )
            .where(
                BusinessMembership.business_id == business_id,
                BusinessMembership.role == BusinessRole.MANAGER,
            )
            .order_by(User.full_name)
        )
        grouped: dict[UUID, tuple[BusinessMembership, User, list[UUID]]] = {}
        for membership, user, branch_id in self.session.execute(statement):
            grouped.setdefault(membership.id, (membership, user, []))
            if branch_id is not None:
                grouped[membership.id][2].append(branch_id)
        return list(grouped.values())

    def replace_manager_branches(
        self, membership: BusinessMembership, branch_ids: list[UUID]
    ) -> BusinessMembership:
        self._replace_branch_assignments(membership.id, branch_ids)
        self.session.commit()
        self.session.refresh(membership)
        return membership

    def delete_manager(self, membership: BusinessMembership) -> None:
        self.session.delete(membership)
        self.session.commit()

    def _replace_branch_assignments(self, membership_id: UUID, branch_ids: list[UUID]) -> None:
        self.session.execute(
            delete(BranchAssignment).where(BranchAssignment.membership_id == membership_id)
        )
        self.session.add_all(
            BranchAssignment(membership_id=membership_id, branch_id=branch_id)
            for branch_id in branch_ids
        )
