"""
보고서 관련 스키마
"""

from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class ReportCreate(BaseModel):
    """보고서 생성 스키마"""
    title: str
    content: str
    report_type: str = "report"  # report, meeting_minutes
    system_id: Optional[int] = None


class ReportUpdate(BaseModel):
    """보고서 수정 스키마"""
    title: Optional[str] = None
    content: Optional[str] = None
    status: Optional[str] = None  # draft, final


class ReportResponse(BaseModel):
    """보고서 응답 스키마"""
    report_id: int
    title: str
    content: str
    report_type: str
    status: str
    created_at: datetime
    
    class Config:
        from_attributes = True
