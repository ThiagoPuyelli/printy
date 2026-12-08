from fastapi import APIRouter

from app.routes.v1.auth.router import router as auth_router
from app.routes.v1.businesses.router import router as businesses_router
from app.routes.v1.printers.router import router as printers_router
from app.routes.v1.users.router import router as users_router

router = APIRouter()
router.include_router(auth_router)
router.include_router(users_router)
router.include_router(businesses_router)
router.include_router(printers_router)
