from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import CurrentUser
from app.repositories.business_repository import BusinessRepository
from app.repositories.user_repository import UserRepository
from app.schemas.businesses import (
    BranchCreateRequest,
    BranchResponse,
    BranchUpdateRequest,
    BusinessCreateRequest,
    BusinessResponse,
    BusinessUpdateRequest,
    ManagerBranchesUpdateRequest,
    ManagerCreateRequest,
    ManagerListResponse,
    ManagerResponse,
    MyBusinessResponse,
)
from app.schemas.users import UserResponse
from app.services.businesses.business_service import BusinessService

router = APIRouter(prefix="/businesses", tags=["Negocios"])


def _service(session: Session) -> BusinessService:
    return BusinessService(BusinessRepository(session), UserRepository(session))


@router.post("", response_model=BusinessResponse, status_code=status.HTTP_201_CREATED)
def create_business(
    payload: BusinessCreateRequest,
    session: Annotated[Session, Depends(get_db)],
    current_user: CurrentUser,
) -> BusinessResponse:
    business = _service(session).create_business(
        owner=current_user,
        values=payload.model_dump(exclude_unset=True),
    )
    return BusinessResponse.model_validate(business)


@router.get("", response_model=list[MyBusinessResponse])
def list_my_businesses(
    session: Annotated[Session, Depends(get_db)], current_user: CurrentUser
) -> list[MyBusinessResponse]:
    return [
        MyBusinessResponse(
            business=BusinessResponse.model_validate(business),
            relationship=role,
        )
        for business, role in _service(session).list_my_businesses(current_user)
    ]


@router.get("/{business_id}", response_model=BusinessResponse)
def get_business(
    business_id: UUID,
    session: Annotated[Session, Depends(get_db)],
    current_user: CurrentUser,
) -> BusinessResponse:
    business = _service(session).get_business(business_id, current_user)
    return BusinessResponse.model_validate(business)


@router.patch("/{business_id}", response_model=BusinessResponse)
def update_business(
    business_id: UUID,
    payload: BusinessUpdateRequest,
    session: Annotated[Session, Depends(get_db)],
    current_user: CurrentUser,
) -> BusinessResponse:
    business = _service(session).update_business(
        business_id=business_id,
        actor=current_user,
        changes=payload.model_dump(exclude_unset=True),
    )
    return BusinessResponse.model_validate(business)


@router.post(
    "/{business_id}/branches",
    response_model=BranchResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_branch(
    business_id: UUID,
    payload: BranchCreateRequest,
    session: Annotated[Session, Depends(get_db)],
    current_user: CurrentUser,
) -> BranchResponse:
    branch = _service(session).create_branch(
        business_id=business_id,
        actor=current_user,
        values=payload.model_dump(exclude_unset=True),
    )
    return BranchResponse.model_validate(branch)


@router.get("/{business_id}/branches", response_model=list[BranchResponse])
def list_branches(
    business_id: UUID,
    session: Annotated[Session, Depends(get_db)],
    current_user: CurrentUser,
) -> list[BranchResponse]:
    branches = _service(session).list_branches(business_id=business_id, actor=current_user)
    return [BranchResponse.model_validate(branch) for branch in branches]


@router.patch("/{business_id}/branches/{branch_id}", response_model=BranchResponse)
def update_branch(
    business_id: UUID,
    branch_id: UUID,
    payload: BranchUpdateRequest,
    session: Annotated[Session, Depends(get_db)],
    current_user: CurrentUser,
) -> BranchResponse:
    branch = _service(session).update_branch(
        business_id=business_id,
        branch_id=branch_id,
        actor=current_user,
        changes=payload.model_dump(exclude_unset=True),
    )
    return BranchResponse.model_validate(branch)


@router.delete(
    "/{business_id}/branches/{branch_id}", status_code=status.HTTP_204_NO_CONTENT
)
def deactivate_branch(
    business_id: UUID,
    branch_id: UUID,
    session: Annotated[Session, Depends(get_db)],
    current_user: CurrentUser,
) -> Response:
    _service(session).update_branch(
        business_id=business_id,
        branch_id=branch_id,
        actor=current_user,
        changes={},
        deactivate=True,
    )
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post(
    "/{business_id}/managers",
    response_model=ManagerResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_manager(
    business_id: UUID,
    payload: ManagerCreateRequest,
    session: Annotated[Session, Depends(get_db)],
    current_user: CurrentUser,
) -> ManagerResponse:
    _membership, user = _service(session).add_manager(
        business_id=business_id,
        actor=current_user,
        email=str(payload.email),
        branch_ids=payload.branch_ids,
    )
    return ManagerResponse(user=UserResponse.model_validate(user), branch_ids=payload.branch_ids)


@router.get("/{business_id}/managers", response_model=ManagerListResponse)
def list_managers(
    business_id: UUID,
    session: Annotated[Session, Depends(get_db)],
    current_user: CurrentUser,
) -> ManagerListResponse:
    managers = _service(session).list_managers(business_id=business_id, actor=current_user)
    return ManagerListResponse(
        items=[
            ManagerResponse(user=UserResponse.model_validate(user), branch_ids=branch_ids)
            for user, branch_ids in managers
        ]
    )


@router.put("/{business_id}/managers/{user_id}", response_model=ManagerResponse)
def update_manager_branches(
    business_id: UUID,
    user_id: UUID,
    payload: ManagerBranchesUpdateRequest,
    session: Annotated[Session, Depends(get_db)],
    current_user: CurrentUser,
) -> ManagerResponse:
    _membership, user = _service(session).update_manager_branches(
        business_id=business_id,
        user_id=user_id,
        actor=current_user,
        branch_ids=payload.branch_ids,
    )
    return ManagerResponse(user=UserResponse.model_validate(user), branch_ids=payload.branch_ids)


@router.delete(
    "/{business_id}/managers/{user_id}", status_code=status.HTTP_204_NO_CONTENT
)
def remove_manager(
    business_id: UUID,
    user_id: UUID,
    session: Annotated[Session, Depends(get_db)],
    current_user: CurrentUser,
) -> Response:
    _service(session).remove_manager(
        business_id=business_id,
        user_id=user_id,
        actor=current_user,
    )
    return Response(status_code=status.HTTP_204_NO_CONTENT)
