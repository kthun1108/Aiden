"""
RAG 문서 검색 API 엔드포인트
"""

from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from typing import List
import aiofiles
import os

from app.core.database import get_db
from app.core.config import settings
from app.models.user import User
from app.models.document_upload import DocumentUpload
from app.schemas.rag_search import DocumentUploadResponse, SearchRequest, SearchResponse
from app.api.v1.endpoints.auth import get_current_active_user
from app.services.rag_service import RAGService

router = APIRouter()


@router.post("/upload", response_model=DocumentUploadResponse)
async def upload_document(
    system_id: int,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """문서 업로드 및 RAG 인덱싱"""
    # 파일 타입 확인
    file_extension = file.filename.split('.')[-1].lower()
    if file_extension not in settings.ALLOWED_FILE_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"지원하지 않는 파일 형식입니다. 지원 형식: {', '.join(settings.ALLOWED_FILE_TYPES)}"
        )
    
    try:
        # 파일 저장
        file_path = os.path.join(settings.UPLOAD_DIR, "documents", file.filename)
        os.makedirs(os.path.dirname(file_path), exist_ok=True)
        
        async with aiofiles.open(file_path, 'wb') as f:
            content = await file.read()
            await f.write(content)
        
        # RAG 서비스로 문서 인덱싱
        rag_service = RAGService()
        
        # 인덱스 생성
        await rag_service.create_index(system_id)
        
        # 파일 내용 읽기 (간단한 텍스트 파일만 지원)
        if file_extension in ['txt', 'md']:
            async with aiofiles.open(file_path, 'r', encoding='utf-8') as f:
                file_content = await f.read()
        else:
            # PDF, DOCX 등은 추후 확장
            file_content = f"파일: {file.filename} (내용 추출 기능은 추후 구현 예정)"
        
        # 문서 인덱싱
        await rag_service.index_document(
            content=file_content,
            title=file.filename,
            file_name=file.filename,
            file_type=file_extension,
            system_id=system_id
        )
        
        # DB에 업로드 기록 저장
        db_upload = DocumentUpload(
            user_id=current_user.user_id,
            system_id=system_id,
            file_name=file.filename,
            file_path=file_path,
            file_type=file_extension,
            file_size=len(content),
            upload_status="completed"
        )
        
        db.add(db_upload)
        db.commit()
        db.refresh(db_upload)
        
        return DocumentUploadResponse(
            upload_id=db_upload.upload_id,
            file_name=db_upload.file_name,
            file_type=db_upload.file_type,
            file_size=db_upload.file_size,
            upload_status=db_upload.upload_status,
            created_at=db_upload.created_at
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"문서 업로드 실패: {str(e)}"
        )


@router.post("/search", response_model=SearchResponse)
async def search_documents(
    search_request: SearchRequest,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """문서 검색"""
    try:
        rag_service = RAGService()
        
        # 문서 검색
        results = await rag_service.search_documents(
            query=search_request.query,
            system_id=search_request.system_id,
            top_k=search_request.top_k
        )
        
        # 재순위화 (BGE-Reranker)
        if results:
            results = await rag_service.rerank_results(
                query=search_request.query,
                results=results
            )
        
        return SearchResponse(
            query=search_request.query,
            results=results,
            total_results=len(results)
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"문서 검색 실패: {str(e)}"
        )


@router.get("/uploads", response_model=List[DocumentUploadResponse])
async def get_document_uploads(
    system_id: int = None,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """업로드된 문서 목록 조회"""
    query = db.query(DocumentUpload).filter(
        DocumentUpload.user_id == current_user.user_id
    )
    
    if system_id:
        query = query.filter(DocumentUpload.system_id == system_id)
    
    uploads = query.order_by(DocumentUpload.created_at.desc()).all()
    
    return [
        DocumentUploadResponse(
            upload_id=upload.upload_id,
            file_name=upload.file_name,
            file_type=upload.file_type,
            file_size=upload.file_size,
            upload_status=upload.upload_status,
            created_at=upload.created_at
        )
        for upload in uploads
    ]


@router.delete("/uploads/{upload_id}")
async def delete_document(
    upload_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """문서 삭제"""
    upload = db.query(DocumentUpload).filter(
        DocumentUpload.upload_id == upload_id,
        DocumentUpload.user_id == current_user.user_id
    ).first()
    
    if not upload:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="문서를 찾을 수 없습니다."
        )
    
    try:
        # RAG에서 문서 삭제
        rag_service = RAGService()
        await rag_service.delete_document(
            file_name=upload.file_name,
            system_id=upload.system_id
        )
        
        # 파일 삭제
        if os.path.exists(upload.file_path):
            os.remove(upload.file_path)
        
        # DB에서 삭제
        db.delete(upload)
        db.commit()
        
        return {"message": "문서가 삭제되었습니다."}
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"문서 삭제 실패: {str(e)}"
        )
