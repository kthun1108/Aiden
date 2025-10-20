"""
코드 분석 API 엔드포인트
"""

from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from typing import List
import aiofiles
import os

from app.core.database import get_db
from app.core.config import settings
from app.models.user import User
from app.models.code_analysis import CodeAnalysis
from app.schemas.code_analysis import CodeAnalysisResponse
from app.api.v1.endpoints.auth import get_current_active_user
from app.services.ai_service import AIService

router = APIRouter()


@router.post("/analyze", response_model=CodeAnalysisResponse)
async def analyze_code(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """코드 파일 분석"""
    # 파일 타입 확인
    file_extension = file.filename.split('.')[-1].lower()
    if file_extension not in ['py', 'js', 'ts', 'java', 'cpp', 'c', 'go', 'rs']:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="지원하지 않는 코드 파일 형식입니다."
        )
    
    try:
        # 파일 저장
        file_path = os.path.join(settings.UPLOAD_DIR, "code", file.filename)
        os.makedirs(os.path.dirname(file_path), exist_ok=True)
        
        async with aiofiles.open(file_path, 'wb') as f:
            content = await file.read()
            await f.write(content)
        
        # 파일 내용 읽기
        async with aiofiles.open(file_path, 'r', encoding='utf-8') as f:
            code_content = await f.read()
        
        # AI 코드 분석
        ai_service = AIService()
        analysis_result = await ai_service.analyze_code(
            code=code_content,
            language=file_extension
        )
        
        # DB 저장
        db_analysis = CodeAnalysis(
            user_id=current_user.user_id,
            file_name=file.filename,
            file_path=file_path,
            analysis_result={"analysis": analysis_result["analysis"]},
            code_structure={"language": file_extension},
            dependencies={}
        )
        
        db.add(db_analysis)
        db.commit()
        db.refresh(db_analysis)
        
        return CodeAnalysisResponse(
            analysis_id=db_analysis.analysis_id,
            file_name=db_analysis.file_name,
            analysis_result=db_analysis.analysis_result,
            code_structure=db_analysis.code_structure,
            created_at=db_analysis.created_at
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"코드 분석 실패: {str(e)}"
        )


@router.get("/", response_model=List[CodeAnalysisResponse])
async def get_code_analyses(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """사용자의 코드 분석 목록 조회"""
    analyses = db.query(CodeAnalysis).filter(
        CodeAnalysis.user_id == current_user.user_id
    ).order_by(CodeAnalysis.created_at.desc()).all()
    
    return [
        CodeAnalysisResponse(
            analysis_id=analysis.analysis_id,
            file_name=analysis.file_name,
            analysis_result=analysis.analysis_result,
            code_structure=analysis.code_structure,
            created_at=analysis.created_at
        )
        for analysis in analyses
    ]


@router.get("/{analysis_id}", response_model=CodeAnalysisResponse)
async def get_code_analysis(
    analysis_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """코드 분석 상세 조회"""
    analysis = db.query(CodeAnalysis).filter(
        CodeAnalysis.analysis_id == analysis_id,
        CodeAnalysis.user_id == current_user.user_id
    ).first()
    
    if not analysis:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="코드 분석을 찾을 수 없습니다."
        )
    
    return CodeAnalysisResponse(
        analysis_id=analysis.analysis_id,
        file_name=analysis.file_name,
        analysis_result=analysis.analysis_result,
        code_structure=analysis.code_structure,
        created_at=analysis.created_at
    )
