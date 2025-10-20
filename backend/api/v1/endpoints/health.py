"""
헬스 체크 API 엔드포인트
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
import httpx
from typing import Dict, Any

from app.core.database import get_db, redis_client
from app.core.config import settings

router = APIRouter()


@router.get("/")
async def health_check():
    """기본 헬스 체크"""
    return {
        "status": "healthy",
        "service": "Scourt Dev AI Agent",
        "version": "1.0.0"
    }


@router.get("/detailed")
async def detailed_health_check(db: Session = Depends(get_db)):
    """상세 헬스 체크"""
    health_status = {
        "status": "healthy",
        "service": "Scourt Dev AI Agent",
        "version": "1.0.0",
        "components": {}
    }
    
    # 데이터베이스 연결 확인
    try:
        db.execute("SELECT 1")
        health_status["components"]["database"] = {"status": "healthy"}
    except Exception as e:
        health_status["components"]["database"] = {
            "status": "unhealthy",
            "error": str(e)
        }
        health_status["status"] = "degraded"
    
    # Redis 연결 확인
    try:
        await redis_client.ping()
        health_status["components"]["redis"] = {"status": "healthy"}
    except Exception as e:
        health_status["components"]["redis"] = {
            "status": "unhealthy",
            "error": str(e)
        }
        health_status["status"] = "degraded"
    
    # Ollama 연결 확인
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{settings.OLLAMA_URL}/api/tags",
                timeout=5.0
            )
            if response.status_code == 200:
                health_status["components"]["ollama"] = {"status": "healthy"}
            else:
                health_status["components"]["ollama"] = {
                    "status": "unhealthy",
                    "error": f"HTTP {response.status_code}"
                }
                health_status["status"] = "degraded"
    except Exception as e:
        health_status["components"]["ollama"] = {
            "status": "unhealthy",
            "error": str(e)
        }
        health_status["status"] = "degraded"
    
    # Elasticsearch 연결 확인
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{settings.ELASTICSEARCH_URL}/_cluster/health",
                timeout=5.0
            )
            if response.status_code == 200:
                health_status["components"]["elasticsearch"] = {"status": "healthy"}
            else:
                health_status["components"]["elasticsearch"] = {
                    "status": "unhealthy",
                    "error": f"HTTP {response.status_code}"
                }
                health_status["status"] = "degraded"
    except Exception as e:
        health_status["components"]["elasticsearch"] = {
            "status": "unhealthy",
            "error": str(e)
        }
        health_status["status"] = "degraded"
    
    return health_status
