"""
보고서/회의록 생성 API 엔드포인트
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.models.user import User
from app.models.report import Report
from app.schemas.report import ReportCreate, ReportResponse, ReportUpdate
from app.api.v1.endpoints.auth import get_current_active_user
from app.services.ai_service import AIService

router = APIRouter()


@router.post("/", response_model=ReportResponse)
async def create_report(
    report_data: ReportCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """보고서/회의록 생성"""
    try:
        ai_service = AIService()
        report_result = await ai_service.generate_report(
            content=report_data.content,
            report_type=report_data.report_type
        )
        
        db_report = Report(
            user_id=current_user.user_id,
            system_id=report_data.system_id,
            title=report_data.title,
            content=report_result["report"],
            report_type=report_data.report_type,
            status="draft"
        )
        
        db.add(db_report)
        db.commit()
        db.refresh(db_report)
        
        return ReportResponse(
            report_id=db_report.report_id,
            title=db_report.title,
            content=db_report.content,
            report_type=db_report.report_type,
            status=db_report.status,
            created_at=db_report.created_at
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"보고서 생성 실패: {str(e)}"
        )


@router.get("/", response_model=List[ReportResponse])
async def get_reports(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """사용자의 보고서 목록 조회"""
    reports = db.query(Report).filter(
        Report.user_id == current_user.user_id
    ).order_by(Report.created_at.desc()).all()
    
    return [
        ReportResponse(
            report_id=report.report_id,
            title=report.title,
            content=report.content,
            report_type=report.report_type,
            status=report.status,
            created_at=report.created_at
        )
        for report in reports
    ]


@router.put("/{report_id}", response_model=ReportResponse)
async def update_report(
    report_id: int,
    report_data: ReportUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """보고서 수정"""
    report = db.query(Report).filter(
        Report.report_id == report_id,
        Report.user_id == current_user.user_id
    ).first()
    
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="보고서를 찾을 수 없습니다."
        )
    
    if report_data.title:
        report.title = report_data.title
    if report_data.content:
        report.content = report_data.content
    if report_data.status:
        report.status = report_data.status
    
    db.commit()
    db.refresh(report)
    
    return ReportResponse(
        report_id=report.report_id,
        title=report.title,
        content=report.content,
        report_type=report.report_type,
        status=report.status,
        created_at=report.created_at
    )
