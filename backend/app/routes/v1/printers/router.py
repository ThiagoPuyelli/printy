from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.repositories.business_repository import BusinessRepository
from app.schemas.businesses import BranchResponse, PublicPrinterResponse
from app.services.businesses.public_printer_service import PublicPrinterService

router = APIRouter(prefix="/printers", tags=["Imprentas"])


@router.get("", response_model=list[PublicPrinterResponse], summary="Listar imprentas activas")
def list_printers(session: Annotated[Session, Depends(get_db)]) -> list[PublicPrinterResponse]:
    printers = PublicPrinterService(BusinessRepository(session)).list_printers()
    return [
        PublicPrinterResponse(
            id=printer.id,
            name=printer.name,
            description=printer.description,
            email=printer.email,
            phone=printer.phone,
            branches=[BranchResponse.model_validate(branch) for branch in branches],
        )
        for printer, branches in printers
    ]
