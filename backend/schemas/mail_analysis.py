"""
메일 분석 관련 스키마
"""

from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class MailAnalysisCreate(BaseModel):
    """메일 분석 생성 스키마"""
    content: str
    file_name: Optional[str] = None


class MailAnalysisResponse(BaseModel):
    """메일 분석 응답 스키마"""
    analysis_id: int
    original_content: str
    analysis_result: Optional[str]
    reply_draft: Optional[str]
    file_name: Optional[str]
    created_at: datetime
    
    class Config:
        from_attributes = True
