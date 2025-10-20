"""
스케줄 관련 스키마
"""

from pydantic import BaseModel
from typing import Optional
from datetime import date, time, datetime


class ScheduleCreate(BaseModel):
    """스케줄 생성 스키마"""
    title: str
    description: Optional[str] = None
    schedule_date: date
    start_time: Optional[time] = None
    end_time: Optional[time] = None
    is_important: bool = False
    is_public: bool = False


class ScheduleUpdate(BaseModel):
    """스케줄 수정 스키마"""
    title: Optional[str] = None
    description: Optional[str] = None
    schedule_date: Optional[date] = None
    start_time: Optional[time] = None
    end_time: Optional[time] = None
    is_important: Optional[bool] = None
    is_public: Optional[bool] = None


class ScheduleResponse(BaseModel):
    """스케줄 응답 스키마"""
    schedule_id: int
    title: str
    description: Optional[str]
    schedule_date: date
    start_time: Optional[time]
    end_time: Optional[time]
    is_important: bool
    is_public: bool
    created_at: datetime
    
    class Config:
        from_attributes = True
