"""
고급 RAG (LangGraph 기반) API 라우트
"""
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from app.services.advanced_rag_service import get_advanced_rag_service, AdvancedRAGService
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/advanced-rag", tags=["advanced-rag"])

# 요청/응답 모델
class AdvancedQueryRequest(BaseModel):
    query: str
    search_type: Optional[str] = "auto"  # "auto", "semantic", "hybrid"
    max_documents: Optional[int] = 5

class AdvancedQueryResponse(BaseModel):
    answer: str
    context: str
    documents: List[Dict[str, Any]]
    search_type: str
    error: Optional[str] = None

class DocumentUploadRequest(BaseModel):
    documents: List[str]
    metadatas: Optional[List[Dict[str, Any]]] = None
    chunk_size: Optional[int] = 1000
    chunk_overlap: Optional[int] = 200

class DocumentUploadResponse(BaseModel):
    success: bool
    message: str
    count: int
    chunk_count: int

class SearchRequest(BaseModel):
    query: str
    search_type: str = "semantic"  # "semantic", "hybrid"
    k: int = 5

class SearchResponse(BaseModel):
    documents: List[Dict[str, Any]]
    search_type: str
    count: int

@router.post("/query", response_model=AdvancedQueryResponse)
async def process_advanced_query(
    request: AdvancedQueryRequest,
    service: AdvancedRAGService = Depends(get_advanced_rag_service)
):
    """고급 RAG 쿼리 처리"""
    try:
        logger.info(f"고급 RAG 쿼리 처리 요청: {request.query}")
        
        result = await service.process_advanced_query(request.query)
        
        return AdvancedQueryResponse(
            answer=result["answer"],
            context=result["context"],
            documents=result["documents"],
            search_type=result["search_type"],
            error=result["error"]
        )
    except Exception as e:
        logger.error(f"고급 RAG 쿼리 처리 오류: {e}")
        raise HTTPException(status_code=500, detail=f"쿼리 처리 중 오류가 발생했습니다: {e}")

@router.post("/documents/upload", response_model=DocumentUploadResponse)
async def upload_documents(
    request: DocumentUploadRequest,
    service: AdvancedRAGService = Depends(get_advanced_rag_service)
):
    """문서 업로드 및 벡터화"""
    try:
        logger.info(f"문서 업로드 요청: {len(request.documents)}개")
        
        # 문서 청킹 (간단한 구현)
        chunked_documents = []
        chunked_metadatas = []
        
        for i, doc in enumerate(request.documents):
            # 간단한 청킹 로직
            chunk_size = request.chunk_size or 1000
            chunk_overlap = request.chunk_overlap or 200
            
            start = 0
            chunk_index = 0
            while start < len(doc):
                end = min(start + chunk_size, len(doc))
                chunk = doc[start:end]
                
                chunked_documents.append(chunk)
                
                # 메타데이터 생성
                metadata = {
                    "source": f"document_{i}",
                    "chunk_index": chunk_index,
                    "start_pos": start,
                    "end_pos": end
                }
                if request.metadatas and i < len(request.metadatas):
                    metadata.update(request.metadatas[i])
                
                chunked_metadatas.append(metadata)
                
                start = end - chunk_overlap
                chunk_index += 1
        
        # 벡터스토어에 추가
        success = service.add_documents(chunked_documents, chunked_metadatas)
        
        if success:
            return DocumentUploadResponse(
                success=True,
                message="문서가 성공적으로 업로드되고 벡터화되었습니다.",
                count=len(request.documents),
                chunk_count=len(chunked_documents)
            )
        else:
            raise HTTPException(status_code=500, detail="문서 업로드에 실패했습니다.")
            
    except Exception as e:
        logger.error(f"문서 업로드 오류: {e}")
        raise HTTPException(status_code=500, detail=f"문서 업로드 중 오류가 발생했습니다: {e}")

@router.post("/search", response_model=SearchResponse)
async def search_documents(
    request: SearchRequest,
    service: AdvancedRAGService = Depends(get_advanced_rag_service)
):
    """문서 검색"""
    try:
        logger.info(f"문서 검색 요청: {request.query}")
        
        if not service.vectorstore:
            raise HTTPException(status_code=500, detail="벡터스토어가 초기화되지 않았습니다.")
        
        # 검색 실행
        if request.search_type == "hybrid":
            # 하이브리드 검색
            docs = service.vectorstore.similarity_search(request.query, k=request.k*2)
            # 중복 제거
            unique_docs = []
            seen_content = set()
            for doc in docs:
                if doc.page_content not in seen_content:
                    unique_docs.append(doc)
                    seen_content.add(doc.page_content)
                    if len(unique_docs) >= request.k:
                        break
            docs = unique_docs
        else:
            # 의미적 검색
            docs = service.vectorstore.similarity_search(request.query, k=request.k)
        
        documents = [
            {
                "content": doc.page_content,
                "metadata": doc.metadata
            }
            for doc in docs
        ]
        
        return SearchResponse(
            documents=documents,
            search_type=request.search_type,
            count=len(documents)
        )
        
    except Exception as e:
        logger.error(f"문서 검색 오류: {e}")
        raise HTTPException(status_code=500, detail=f"문서 검색 중 오류가 발생했습니다: {e}")

@router.get("/health")
async def health_check(service: AdvancedRAGService = Depends(get_advanced_rag_service)):
    """고급 RAG 서비스 상태 확인"""
    try:
        # 간단한 테스트 쿼리
        result = await service.process_advanced_query("테스트")
        
        return {
            "status": "healthy",
            "message": "고급 RAG 서비스가 정상적으로 작동 중입니다.",
            "vectorstore_available": service.vectorstore is not None,
            "graph_compiled": service.graph is not None
        }
    except Exception as e:
        logger.error(f"헬스 체크 오류: {e}")
        return {
            "status": "unhealthy",
            "message": f"서비스 오류: {e}",
            "vectorstore_available": False,
            "graph_compiled": False
        }

@router.get("/stats")
async def get_service_stats(service: AdvancedRAGService = Depends(get_advanced_rag_service)):
    """서비스 통계 조회"""
    try:
        stats = {
            "vectorstore_available": service.vectorstore is not None,
            "graph_compiled": service.graph is not None,
            "vectorstore_path": service.vectorstore_path
        }
        
        if service.vectorstore:
            try:
                # 벡터스토어 통계 (ChromaDB의 경우)
                collection = service.vectorstore._collection
                if hasattr(collection, 'count'):
                    stats["document_count"] = collection.count()
                else:
                    stats["document_count"] = "unknown"
            except Exception as e:
                stats["document_count"] = f"error: {e}"
        
        return stats
        
    except Exception as e:
        logger.error(f"통계 조회 오류: {e}")
        raise HTTPException(status_code=500, detail=f"통계 조회 중 오류가 발생했습니다: {e}")
