"""
코드 분석 관련 스키마
"""

from pydantic import BaseModel
from typing import Optional, Dict, Any
from datetime import datetime


class CodeAnalysisResponse(BaseModel):
    """코드 분석 응답 스키마"""
    analysis_id: int
    file_name: str
    analysis_result: Optional[Dict[str, Any]]
    code_structure: Optional[Dict[str, Any]]
    created_at: datetime
    
    class Config:
        from_attributes = True
