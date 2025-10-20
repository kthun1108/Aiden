"""
Scourt Dev AI Agent - API v1 라우터
"""

from fastapi import APIRouter
from app.api.v1.endpoints import (
    auth,
    users,
    systems,
    ai_persona,
    mail_analysis,
    report_generation,
    rag_search,
    code_analysis,
    sql_generator,
    schedule,
    admin,
    health
)

api_router = APIRouter()

# 인증 관련
api_router.include_router(auth.router, prefix="/auth", tags=["인증"])

# 사용자 관리
api_router.include_router(users.router, prefix="/users", tags=["사용자"])

# 시스템 관리
api_router.include_router(systems.router, prefix="/systems", tags=["시스템"])

# AI 페르소나
api_router.include_router(ai_persona.router, prefix="/ai", tags=["AI 페르소나"])

# 메일 분석
api_router.include_router(mail_analysis.router, prefix="/mail", tags=["메일 분석"])

# 보고서/회의록 생성
api_router.include_router(report_generation.router, prefix="/reports", tags=["보고서/회의록"])

# RAG 문서 검색
api_router.include_router(rag_search.router, prefix="/rag", tags=["RAG 검색"])

# 코드 분석
api_router.include_router(code_analysis.router, prefix="/code", tags=["코드 분석"])

# SQL 생성
api_router.include_router(sql_generator.router, prefix="/sql", tags=["SQL 생성"])

# 스케줄 관리
api_router.include_router(schedule.router, prefix="/schedule", tags=["스케줄"])

# 관리자 기능
api_router.include_router(admin.router, prefix="/admin", tags=["관리자"])

# 헬스 체크
api_router.include_router(health.router, prefix="/health", tags=["헬스 체크"])
