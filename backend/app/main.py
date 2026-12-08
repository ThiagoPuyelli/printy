from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import SessionLocal, engine
from app.core.errors import AppError, app_error_handler
from app.models import Base
from app.repositories.user_repository import UserRepository
from app.routes.v1.router import router as api_v1_router
from app.services.auth.bootstrap_admin_service import BootstrapAdminService


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    if settings.auto_create_tables:
        Base.metadata.create_all(bind=engine)
    if settings.bootstrap_admin_email and settings.bootstrap_admin_password:
        bootstrap_password = settings.bootstrap_admin_password.get_secret_value()
        if bootstrap_password:
            with SessionLocal() as session:
                BootstrapAdminService(UserRepository(session)).ensure_admin(
                    email=str(settings.bootstrap_admin_email),
                    password=bootstrap_password,
                )
    yield


app = FastAPI(
    title=settings.app_name,
    version="1.0.0",
    description="API modular de usuarios y autenticación de Printy.",
    lifespan=lifespan,
)

app.add_exception_handler(AppError, app_error_handler)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)
app.include_router(api_v1_router, prefix=settings.api_v1_prefix)
