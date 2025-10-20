"""
시스템 관련 스키마
"""

from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class SystemCreate(BaseModel):
    """시스템 생성 스키마"""
    system_name: str
    system_type: str
    description: Optional[str] = None


class SystemUpdate(BaseModel):
    """시스템 수정 스키마"""
    system_name: Optional[str] = None
    system_type: Optional[str] = None
    description: Optional[str] = None


class SystemResponse(BaseModel):
    """시스템 응답 스키마"""
    system_id: int
    system_name: str
    system_type: str
    description: Optional[str]
    created_at: datetime
    
    class Config:
        from_attributes = True
