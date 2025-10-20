"""
메일 분석 API 엔드포인트
"""

from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from typing import List
import aiofiles
import os

from app.core.database import get_db
from app.core.config import settings
from app.models.user import User
from app.models.mail_analysis import MailAnalysis
from app.schemas.mail_analysis import MailAnalysisCreate, MailAnalysisResponse
from app.api.v1.endpoints.auth import get_current_active_user
from app.services.ai_service import AIService

router = APIRouter()


@router.post("/analyze", response_model=MailAnalysisResponse)
async def analyze_mail(
    mail_data: MailAnalysisCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """메일 분석 및 회신 초안 생성"""
    try:
        ai_service = AIService()
        analysis_result = await ai_service.analyze_mail(mail_data.content)
        
        db_analysis = MailAnalysis(
            user_id=current_user.user_id,
            original_content=mail_data.content,
            analysis_result=analysis_result["analysis"],
            reply_draft=analysis_result.get("reply_draft", ""),
            file_name=mail_data.file_name
        )
        
        db.add(db_analysis)
        db.commit()
        db.refresh(db_analysis)
        
        return MailAnalysisResponse(
            analysis_id=db_analysis.analysis_id,
            original_content=db_analysis.original_content,
            analysis_result=db_analysis.analysis_result,
            reply_draft=db_analysis.reply_draft,
            file_name=db_analysis.file_name,
            created_at=db_analysis.created_at
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"메일 분석 실패: {str(e)}"
        )


@router.post("/upload", response_model=MailAnalysisResponse)
async def upload_mail_file(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """메일 파일 업로드 및 분석"""
    if not file.filename.endswith('.eml'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="EML 파일만 업로드 가능합니다."
        )
    
    try:
        # 파일 저장
        file_path = os.path.join(settings.UPLOAD_DIR, "mail", file.filename)
        os.makedirs(os.path.dirname(file_path), exist_ok=True)
        
        async with aiofiles.open(file_path, 'wb') as f:
            content = await file.read()
            await f.write(content)
        
        # 파일 내용 읽기
        async with aiofiles.open(file_path, 'r', encoding='utf-8') as f:
            mail_content = await f.read()
        
        # AI 분석
        ai_service = AIService()
        analysis_result = await ai_service.analyze_mail(mail_content)
        
        # DB 저장
        db_analysis = MailAnalysis(
            user_id=current_user.user_id,
            original_content=mail_content,
            analysis_result=analysis_result["analysis"],
            reply_draft=analysis_result.get("reply_draft", ""),
            file_name=file.filename
        )
        
        db.add(db_analysis)
        db.commit()
        db.refresh(db_analysis)
        
        return MailAnalysisResponse(
            analysis_id=db_analysis.analysis_id,
            original_content=db_analysis.original_content,
            analysis_result=db_analysis.analysis_result,
            reply_draft=db_analysis.reply_draft,
            file_name=db_analysis.file_name,
            created_at=db_analysis.created_at
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"메일 파일 분석 실패: {str(e)}"
        )


@router.get("/", response_model=List[MailAnalysisResponse])
async def get_mail_analyses(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """사용자의 메일 분석 목록 조회"""
    analyses = db.query(MailAnalysis).filter(
        MailAnalysis.user_id == current_user.user_id
    ).order_by(MailAnalysis.created_at.desc()).all()
    
    return [
        MailAnalysisResponse(
            analysis_id=analysis.analysis_id,
            original_content=analysis.original_content,
            analysis_result=analysis.analysis_result,
            reply_draft=analysis.reply_draft,
            file_name=analysis.file_name,
            created_at=analysis.created_at
        )
        for analysis in analyses
    ]


@router.get("/{analysis_id}", response_model=MailAnalysisResponse)
async def get_mail_analysis(
    analysis_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """메일 분석 상세 조회"""
    analysis = db.query(MailAnalysis).filter(
        MailAnalysis.analysis_id == analysis_id,
        MailAnalysis.user_id == current_user.user_id
    ).first()
    
    if not analysis:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="메일 분석을 찾을 수 없습니다."
        )
    
    return MailAnalysisResponse(
        analysis_id=analysis.analysis_id,
        original_content=analysis.original_content,
        analysis_result=analysis.analysis_result,
        reply_draft=analysis.reply_draft,
        file_name=analysis.file_name,
        created_at=analysis.created_at
    )
