"""
SQL 생성 관련 스키마
"""

from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class SQLGenerationCreate(BaseModel):
    """SQL 생성 요청 스키마"""
    natural_language_query: str
    system_id: Optional[int] = None


class SQLGenerationResponse(BaseModel):
    """SQL 생성 응답 스키마"""
    generation_id: int
    natural_language_query: str
    generated_sql: str
    is_validated: bool
    created_at: datetime
    
    class Config:
        from_attributes = True
