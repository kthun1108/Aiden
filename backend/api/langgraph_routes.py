"""
LangGraph 기반 API 라우트
"""
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from app.services.langgraph_service import get_langgraph_service, LangGraphService
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/langgraph", tags=["langgraph"])

# 요청/응답 모델
class QueryRequest(BaseModel):
    query: str
    context: Optional[Dict[str, Any]] = None

class QueryResponse(BaseModel):
    answer: str
    context: str
    documents: List[Dict[str, Any]]
    error: Optional[str] = None

class DocumentRequest(BaseModel):
    documents: List[str]
    metadatas: Optional[List[Dict[str, Any]]] = None

class DocumentResponse(BaseModel):
    success: bool
    message: str
    count: int

@router.post("/query", response_model=QueryResponse)
async def process_query(
    request: QueryRequest,
    service: LangGraphService = Depends(get_langgraph_service)
):
    """LangGraph를 사용한 쿼리 처리"""
    try:
        logger.info(f"쿼리 처리 요청: {request.query}")
        
        result = await service.process_query(request.query)
        
        return QueryResponse(
            answer=result["answer"],
            context=result["context"],
            documents=result["documents"],
            error=result["error"]
        )
    except Exception as e:
        logger.error(f"쿼리 처리 오류: {e}")
        raise HTTPException(status_code=500, detail=f"쿼리 처리 중 오류가 발생했습니다: {e}")

@router.post("/documents", response_model=DocumentResponse)
async def add_documents(
    request: DocumentRequest,
    service: LangGraphService = Depends(get_langgraph_service)
):
    """문서 추가"""
    try:
        logger.info(f"문서 추가 요청: {len(request.documents)}개")
        
        success = service.add_documents(
            request.documents, 
            request.metadatas
        )
        
        if success:
            return DocumentResponse(
                success=True,
                message="문서가 성공적으로 추가되었습니다.",
                count=len(request.documents)
            )
        else:
            raise HTTPException(status_code=500, detail="문서 추가에 실패했습니다.")
            
    except Exception as e:
        logger.error(f"문서 추가 오류: {e}")
        raise HTTPException(status_code=500, detail=f"문서 추가 중 오류가 발생했습니다: {e}")

@router.get("/health")
async def health_check(service: LangGraphService = Depends(get_langgraph_service)):
    """서비스 상태 확인"""
    try:
        # 간단한 테스트 쿼리
        result = await service.process_query("테스트")
        
        return {
            "status": "healthy",
            "message": "LangGraph 서비스가 정상적으로 작동 중입니다.",
            "vectorstore_available": service.vectorstore is not None
        }
    except Exception as e:
        logger.error(f"헬스 체크 오류: {e}")
        return {
            "status": "unhealthy",
            "message": f"서비스 오류: {e}",
            "vectorstore_available": False
        }

@router.get("/graph/info")
async def get_graph_info(service: LangGraphService = Depends(get_langgraph_service)):
    """그래프 정보 조회"""
    try:
        if service.graph:
            return {
                "nodes": list(service.graph.nodes.keys()) if hasattr(service.graph, 'nodes') else [],
                "edges": "그래프 구조 정보",
                "status": "compiled"
            }
        else:
            return {
                "nodes": [],
                "edges": [],
                "status": "not_compiled"
            }
    except Exception as e:
        logger.error(f"그래프 정보 조회 오류: {e}")
        raise HTTPException(status_code=500, detail=f"그래프 정보 조회 중 오류가 발생했습니다: {e}")
