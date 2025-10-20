"""
문서 처리 (LangGraph 기반) API 라우트
"""
from fastapi import APIRouter, HTTPException, Depends, UploadFile, File, Form
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from app.services.document_processing_service import get_document_processing_service, DocumentProcessingService
import logging
import os
import shutil
from pathlib import Path

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/document-processing", tags=["document-processing"])

# 요청/응답 모델
class DocumentProcessResponse(BaseModel):
    success: bool
    chunks_count: int
    message: str
    error: Optional[str] = None

class BatchProcessRequest(BaseModel):
    file_paths: List[str]
    metadata: Optional[Dict[str, Any]] = None

class BatchProcessResponse(BaseModel):
    results: List[DocumentProcessResponse]
    total_files: int
    successful_files: int
    failed_files: int

@router.post("/upload", response_model=DocumentProcessResponse)
async def upload_and_process_document(
    file: UploadFile = File(...),
    metadata: Optional[str] = Form(None),
    service: DocumentProcessingService = Depends(get_document_processing_service)
):
    """문서 업로드 및 처리"""
    try:
        # 업로드 디렉토리 생성
        upload_dir = Path("uploads/documents")
        upload_dir.mkdir(parents=True, exist_ok=True)
        
        # 파일 저장
        file_path = upload_dir / file.filename
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        logger.info(f"파일 업로드 완료: {file_path}")
        
        # 메타데이터 파싱
        doc_metadata = {
            "filename": file.filename,
            "content_type": file.content_type,
            "size": file.size
        }
        
        if metadata:
            try:
                import json
                doc_metadata.update(json.loads(metadata))
            except:
                pass
        
        # 문서 처리
        result = await service.process_document(str(file_path), doc_metadata)
        
        return DocumentProcessResponse(
            success=result["success"],
            chunks_count=result["chunks_count"],
            message=result["message"],
            error=result["error"]
        )
        
    except Exception as e:
        logger.error(f"문서 업로드 및 처리 오류: {e}")
        raise HTTPException(status_code=500, detail=f"문서 처리 중 오류가 발생했습니다: {e}")

@router.post("/process", response_model=DocumentProcessResponse)
async def process_existing_document(
    file_path: str,
    metadata: Optional[Dict[str, Any]] = None,
    service: DocumentProcessingService = Depends(get_document_processing_service)
):
    """기존 파일 처리"""
    try:
        if not os.path.exists(file_path):
            raise HTTPException(status_code=404, detail="파일을 찾을 수 없습니다.")
        
        logger.info(f"기존 파일 처리 요청: {file_path}")
        
        result = await service.process_document(file_path, metadata)
        
        return DocumentProcessResponse(
            success=result["success"],
            chunks_count=result["chunks_count"],
            message=result["message"],
            error=result["error"]
        )
        
    except Exception as e:
        logger.error(f"기존 파일 처리 오류: {e}")
        raise HTTPException(status_code=500, detail=f"파일 처리 중 오류가 발생했습니다: {e}")

@router.post("/batch-process", response_model=BatchProcessResponse)
async def batch_process_documents(
    request: BatchProcessRequest,
    service: DocumentProcessingService = Depends(get_document_processing_service)
):
    """배치 문서 처리"""
    try:
        logger.info(f"배치 처리 요청: {len(request.file_paths)}개 파일")
        
        results = []
        successful_files = 0
        failed_files = 0
        
        for file_path in request.file_paths:
            try:
                if not os.path.exists(file_path):
                    result = DocumentProcessResponse(
                        success=False,
                        chunks_count=0,
                        message=f"파일을 찾을 수 없습니다: {file_path}",
                        error="File not found"
                    )
                    failed_files += 1
                else:
                    # 개별 파일 메타데이터 생성
                    file_metadata = request.metadata.copy() if request.metadata else {}
                    file_metadata["filename"] = Path(file_path).name
                    
                    process_result = await service.process_document(file_path, file_metadata)
                    result = DocumentProcessResponse(
                        success=process_result["success"],
                        chunks_count=process_result["chunks_count"],
                        message=process_result["message"],
                        error=process_result["error"]
                    )
                    
                    if process_result["success"]:
                        successful_files += 1
                    else:
                        failed_files += 1
                
                results.append(result)
                
            except Exception as e:
                logger.error(f"파일 처리 오류 {file_path}: {e}")
                result = DocumentProcessResponse(
                    success=False,
                    chunks_count=0,
                    message=f"처리 중 오류 발생: {e}",
                    error=str(e)
                )
                results.append(result)
                failed_files += 1
        
        return BatchProcessResponse(
            results=results,
            total_files=len(request.file_paths),
            successful_files=successful_files,
            failed_files=failed_files
        )
        
    except Exception as e:
        logger.error(f"배치 처리 오류: {e}")
        raise HTTPException(status_code=500, detail=f"배치 처리 중 오류가 발생했습니다: {e}")

@router.get("/supported-formats")
async def get_supported_formats():
    """지원하는 파일 형식 조회"""
    return {
        "supported_formats": [
            {
                "extension": ".pdf",
                "type": "PDF",
                "description": "PDF 문서"
            },
            {
                "extension": ".docx",
                "type": "Word",
                "description": "Microsoft Word 문서"
            },
            {
                "extension": ".xlsx",
                "type": "Excel",
                "description": "Microsoft Excel 스프레드시트"
            },
            {
                "extension": ".xls",
                "type": "Excel",
                "description": "Microsoft Excel 스프레드시트 (구형)"
            }
        ]
    }

@router.get("/health")
async def health_check(service: DocumentProcessingService = Depends(get_document_processing_service)):
    """문서 처리 서비스 상태 확인"""
    try:
        return {
            "status": "healthy",
            "message": "문서 처리 서비스가 정상적으로 작동 중입니다.",
            "vectorstore_available": service.vectorstore is not None,
            "graph_compiled": service.graph is not None,
            "supported_formats": ["pdf", "docx", "xlsx", "xls"]
        }
    except Exception as e:
        logger.error(f"헬스 체크 오류: {e}")
        return {
            "status": "unhealthy",
            "message": f"서비스 오류: {e}",
            "vectorstore_available": False,
            "graph_compiled": False,
            "supported_formats": []
        }

@router.get("/stats")
async def get_service_stats(service: DocumentProcessingService = Depends(get_document_processing_service)):
    """서비스 통계 조회"""
    try:
        stats = {
            "vectorstore_available": service.vectorstore is not None,
            "graph_compiled": service.graph is not None,
            "vectorstore_path": service.vectorstore_path
        }
        
        if service.vectorstore:
            try:
                # 벡터스토어 통계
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
