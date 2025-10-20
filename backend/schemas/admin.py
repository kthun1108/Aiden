"""
관리자 관련 스키마
"""

from pydantic import BaseModel
from typing import List


class SystemStatsResponse(BaseModel):
    """시스템 통계 응답 스키마"""
    system_id: int
    system_name: str
    total_documents: int
    total_chunks: int


class AdminStatsResponse(BaseModel):
    """관리자 통계 응답 스키마"""
    total_users: int
    active_users: int
    admin_users: int
    system_stats: List[SystemStatsResponse]
