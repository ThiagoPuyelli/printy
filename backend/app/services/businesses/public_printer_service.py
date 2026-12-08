from uuid import UUID

from app.models.branch import Branch
from app.models.business import Business
from app.repositories.business_repository import BusinessRepository


class PublicPrinterService:
    """Read-only directory of active print shops and their active branches."""

    def __init__(self, businesses: BusinessRepository):
        self.businesses = businesses

    def list_printers(self) -> list[tuple[Business, list[Branch]]]:
        printers = self.businesses.list_active_businesses()
        branches_by_business: dict[UUID, list[Branch]] = {printer.id: [] for printer in printers}
        for branch in self.businesses.list_active_branches_for_businesses(
            [printer.id for printer in printers]
        ):
            branches_by_business[branch.business_id].append(branch)
        return [(printer, branches_by_business[printer.id]) for printer in printers]
