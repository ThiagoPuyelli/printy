from fastapi import Request
from fastapi.responses import JSONResponse


class AppError(Exception):
    status_code = 400
    headers: dict[str, str] | None = None

    def __init__(self, detail: str):
        self.detail = detail
        super().__init__(detail)


class EmailAlreadyRegisteredError(AppError):
    status_code = 409


class InvalidCredentialsError(AppError):
    status_code = 401
    headers = {"WWW-Authenticate": "Bearer"}


class InvalidTokenError(AppError):
    status_code = 401
    headers = {"WWW-Authenticate": "Bearer"}


class PermissionDeniedError(AppError):
    status_code = 403


class UserNotFoundError(AppError):
    status_code = 404


class InvalidUserUpdateError(AppError):
    status_code = 422


class UserStateConflictError(AppError):
    status_code = 409


class BusinessNotFoundError(AppError):
    status_code = 404


class BranchNotFoundError(AppError):
    status_code = 404


class BusinessConflictError(AppError):
    status_code = 409


class BusinessValidationError(AppError):
    status_code = 422


async def app_error_handler(_request: Request, error: AppError) -> JSONResponse:
    headers = error.headers or {}
    return JSONResponse(
        status_code=error.status_code,
        content={"detail": error.detail},
        headers=headers,
    )
