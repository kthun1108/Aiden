"""
관리자 기능 API 엔드포인트
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Dict, Any
import httpx

from app.core.database import get_db, redis_client
from app.core.config import settings
from app.models.user import User
from app.models.system import System
from app.schemas.admin import AdminStatsResponse, SystemStatsResponse
from app.api.v1.endpoints.auth import get_current_active_user
from app.services.rag_service import RAGService

router = APIRouter()


async def get_admin_user(current_user: User = Depends(get_current_active_user)):
    """관리자 권한 확인"""
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="관리자 권한이 필요합니다."
        )
    return current_user


@router.get("/stats", response_model=AdminStatsResponse)
async def get_admin_stats(
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """관리자 통계 조회"""
    try:
        # 사용자 통계
        total_users = db.query(User).count()
        active_users = db.query(User).filter(User.is_active == True).count()
        admin_users = db.query(User).filter(User.role == "admin").count()
        
        # 시스템 통계
        systems = db.query(System).all()
        system_stats = []
        
        rag_service = RAGService()
        for system in systems:
            try:
                doc_stats = await rag_service.get_document_stats(system.system_id)
                system_stats.append(SystemStatsResponse(
                    system_id=system.system_id,
                    system_name=system.system_name,
                    total_documents=doc_stats["total_documents"],
                    total_chunks=doc_stats["total_chunks"]
                ))
            except:
                system_stats.append(SystemStatsResponse(
                    system_id=system.system_id,
                    system_name=system.system_name,
                    total_documents=0,
                    total_chunks=0
                ))
        
        return AdminStatsResponse(
            total_users=total_users,
            active_users=active_users,
            admin_users=admin_users,
            system_stats=system_stats
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"통계 조회 실패: {str(e)}"
        )


@router.get("/server-status")
async def get_server_status(admin_user: User = Depends(get_admin_user)):
    """서버 상태 조회"""
    status_info = {
        "database": "unknown",
        "redis": "unknown",
        "ollama": "unknown",
        "elasticsearch": "unknown"
    }
    
    # 데이터베이스 상태 (간단한 체크)
    try:
        from app.core.database import engine
        with engine.connect() as conn:
            conn.execute("SELECT 1")
        status_info["database"] = "healthy"
    except:
        status_info["database"] = "unhealthy"
    
    # Redis 상태
    try:
        await redis_client.ping()
        status_info["redis"] = "healthy"
    except:
        status_info["redis"] = "unhealthy"
    
    # Ollama 상태
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{settings.OLLAMA_URL}/api/tags",
                timeout=5.0
            )
            if response.status_code == 200:
                status_info["ollama"] = "healthy"
            else:
                status_info["ollama"] = "unhealthy"
    except:
        status_info["ollama"] = "unhealthy"
    
    # Elasticsearch 상태
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{settings.ELASTICSEARCH_URL}/_cluster/health",
                timeout=5.0
            )
            if response.status_code == 200:
                status_info["elasticsearch"] = "healthy"
            else:
                status_info["elasticsearch"] = "unhealthy"
    except:
        status_info["elasticsearch"] = "unhealthy"
    
    return status_info


@router.post("/clear-cache")
async def clear_cache(admin_user: User = Depends(get_admin_user)):
    """캐시 초기화"""
    try:
        # Redis 캐시 초기화
        await redis_client.flushdb()
        
        return {"message": "캐시가 초기화되었습니다."}
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"캐시 초기화 실패: {str(e)}"
        )


@router.post("/reindex-documents/{system_id}")
async def reindex_documents(
    system_id: int,
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """문서 재인덱싱"""
    try:
        # 시스템 존재 확인
        system = db.query(System).filter(System.system_id == system_id).first()
        if not system:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="시스템을 찾을 수 없습니다."
            )
        
        # RAG 서비스로 재인덱싱 (실제 구현은 추후)
        rag_service = RAGService()
        await rag_service.create_index(system_id)
        
        return {"message": f"시스템 {system_id}의 문서 재인덱싱이 완료되었습니다."}
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"문서 재인덱싱 실패: {str(e)}"
        )


@router.get("/users", response_model=List[Dict[str, Any]])
async def get_all_users(
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """모든 사용자 목록 조회"""
    users = db.query(User).all()
    
    return [
        {
            "user_id": user.user_id,
            "username": user.username,
            "email": user.email,
            "role": user.role,
            "is_active": user.is_active,
            "created_at": user.created_at
        }
        for user in users
    ]


@router.put("/users/{user_id}/toggle-active")
async def toggle_user_active(
    user_id: int,
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """사용자 활성화/비활성화 토글"""
    user = db.query(User).filter(User.user_id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="사용자를 찾을 수 없습니다."
        )
    
    # 자기 자신은 비활성화할 수 없음
    if user_id == admin_user.user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="자기 자신은 비활성화할 수 없습니다."
        )
    
    user.is_active = not user.is_active
    db.commit()
    
    return {
        "message": f"사용자 {user.username}이 {'활성화' if user.is_active else '비활성화'}되었습니다.",
        "is_active": user.is_active
    }
