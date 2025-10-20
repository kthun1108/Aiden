"""
Scourt Dev AI Agent - FastAPI 메인 애플리케이션
폐쇄망 환경에서 Ollama + Advanced RAG 기반 AI Agent 시스템
"""

from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse
from contextlib import asynccontextmanager
import uvicorn
import os
from pathlib import Path

from app.core.config import settings
from app.core.database import engine, Base
from app.core.redis_client import redis_client
from app.api.v1.api import api_router
from app.core.exceptions import setup_exception_handlers


@asynccontextmanager
async def lifespan(app: FastAPI):
    """애플리케이션 시작/종료 시 실행되는 함수"""
    # 시작 시
    print("🚀 Scourt Dev AI Agent 시작 중...")
    
    # 데이터베이스 테이블 생성
    Base.metadata.create_all(bind=engine)
    
    # Redis 연결 확인
    try:
        await redis_client.ping()
        print("✅ Redis 연결 성공")
    except Exception as e:
        print(f"❌ Redis 연결 실패: {e}")
    
    # 업로드 디렉토리 생성
    upload_dirs = ["uploads", "uploads/documents", "uploads/code", "uploads/mail", "vectorstores"]
    for dir_name in upload_dirs:
        Path(dir_name).mkdir(parents=True, exist_ok=True)
    
    print("✅ Scourt Dev AI Agent 시작 완료")
    
    yield
    
    # 종료 시
    print("🛑 Scourt Dev AI Agent 종료 중...")


# FastAPI 앱 생성
app = FastAPI(
    title="Scourt Dev AI Agent",
    description="폐쇄망 환경용 AI Agent 시스템 - Ollama + Advanced RAG",
    version="1.0.0",
    docs_url="/api/docs" if settings.ENVIRONMENT == "development" else None,
    redoc_url="/api/redoc" if settings.ENVIRONMENT == "development" else None,
    lifespan=lifespan
)

# CORS 미들웨어 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_HOSTS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 신뢰할 수 있는 호스트 미들웨어
app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=settings.ALLOWED_HOSTS
)

# 예외 핸들러 설정
setup_exception_handlers(app)

# API 라우터 등록
app.include_router(api_router, prefix="/api/v1")

# LangGraph 라우터 등록
from app.api.langgraph_routes import router as langgraph_router
app.include_router(langgraph_router)

# 고급 RAG 라우터 등록
from app.api.advanced_rag_routes import router as advanced_rag_router
app.include_router(advanced_rag_router)

# 문서 처리 라우터 등록
from app.api.document_processing_routes import router as document_processing_router
app.include_router(document_processing_router)

# 정적 파일 서빙
app.mount("/static", StaticFiles(directory="app/static"), name="static")
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")


@app.get("/", response_class=HTMLResponse)
async def root():
    """루트 경로 - 프론트엔드로 리다이렉트"""
    return """
    <!DOCTYPE html>
    <html>
    <head>
        <title>Scourt Dev AI Agent</title>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
            body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                margin: 0;
                padding: 40px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                min-height: 100vh;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .container {
                text-align: center;
                max-width: 600px;
            }
            h1 {
                font-size: 3rem;
                margin-bottom: 1rem;
                text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
            }
            p {
                font-size: 1.2rem;
                margin-bottom: 2rem;
                opacity: 0.9;
            }
            .btn {
                display: inline-block;
                padding: 15px 30px;
                background: rgba(255,255,255,0.2);
                color: white;
                text-decoration: none;
                border-radius: 8px;
                font-size: 1.1rem;
                border: 2px solid rgba(255,255,255,0.3);
                transition: all 0.3s ease;
                margin: 0 10px;
            }
            .btn:hover {
                background: rgba(255,255,255,0.3);
                transform: translateY(-2px);
            }
            .status {
                margin-top: 2rem;
                padding: 20px;
                background: rgba(255,255,255,0.1);
                border-radius: 8px;
                border-left: 4px solid #4CAF50;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>🏛️ Scourt Dev AI Agent</h1>
            <p>폐쇄망 환경용 AI Agent 시스템</p>
            <p>Ollama + Advanced RAG + 멀티모달 AI</p>
            
            <a href="/frontend" class="btn">🚀 프론트엔드 접속</a>
            <a href="/api/docs" class="btn">📚 API 문서</a>
            
            <div class="status">
                <h3>✅ 시스템 상태</h3>
                <p>FastAPI 서버가 정상적으로 실행 중입니다.</p>
                <p>환경: 폐쇄망 (Ollama + Elasticsearch + PostgreSQL)</p>
            </div>
        </div>
    </body>
    </html>
    """


@app.get("/health")
async def health_check():
    """헬스 체크 엔드포인트"""
    return {
        "status": "healthy",
        "service": "Scourt Dev AI Agent",
        "version": "1.0.0",
        "environment": settings.ENVIRONMENT
    }


if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.ENVIRONMENT == "development"
    )
