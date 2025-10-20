"""
Scourt Dev AI Agent - 예외 처리
"""

from fastapi import HTTPException, Request
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException
import logging

logger = logging.getLogger(__name__)


class ScourtAIException(Exception):
    """기본 예외 클래스"""
    def __init__(self, message: str, error_code: str = None):
        self.message = message
        self.error_code = error_code
        super().__init__(self.message)


class AuthenticationError(ScourtAIException):
    """인증 오류"""
    pass


class AuthorizationError(ScourtAIException):
    """권한 오류"""
    pass


class ValidationError(ScourtAIException):
    """검증 오류"""
    pass


class FileProcessingError(ScourtAIException):
    """파일 처리 오류"""
    pass


class AIProcessingError(ScourtAIException):
    """AI 처리 오류"""
    pass


class DatabaseError(ScourtAIException):
    """데이터베이스 오류"""
    pass


async def scourt_ai_exception_handler(request: Request, exc: ScourtAIException):
    """ScourtAI 예외 핸들러"""
    logger.error(f"ScourtAI Exception: {exc.message}")
    return JSONResponse(
        status_code=400,
        content={
            "error": "ScourtAI Error",
            "message": exc.message,
            "error_code": exc.error_code
        }
    )


async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """검증 예외 핸들러"""
    logger.error(f"Validation Error: {exc.errors()}")
    return JSONResponse(
        status_code=422,
        content={
            "error": "Validation Error",
            "message": "입력 데이터가 올바르지 않습니다.",
            "details": exc.errors()
        }
    )


async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    """HTTP 예외 핸들러"""
    logger.error(f"HTTP Exception: {exc.detail}")
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": "HTTP Error",
            "message": exc.detail,
            "status_code": exc.status_code
        }
    )


async def general_exception_handler(request: Request, exc: Exception):
    """일반 예외 핸들러"""
    logger.error(f"Unexpected Error: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal Server Error",
            "message": "서버 내부 오류가 발생했습니다.",
            "detail": str(exc) if request.app.debug else "서버 오류"
        }
    )


def setup_exception_handlers(app):
    """예외 핸들러 설정"""
    app.add_exception_handler(ScourtAIException, scourt_ai_exception_handler)
    app.add_exception_handler(RequestValidationError, validation_exception_handler)
    app.add_exception_handler(StarletteHTTPException, http_exception_handler)
    app.add_exception_handler(Exception, general_exception_handler)
