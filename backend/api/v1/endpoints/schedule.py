"""
스케줄 관리 API 엔드포인트
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import date, datetime

from app.core.database import get_db
from app.models.user import User
from app.models.schedule import Schedule
from app.schemas.schedule import ScheduleCreate, ScheduleResponse, ScheduleUpdate
from app.api.v1.endpoints.auth import get_current_active_user

router = APIRouter()


@router.post("/", response_model=ScheduleResponse)
async def create_schedule(
    schedule_data: ScheduleCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """일정 생성"""
    db_schedule = Schedule(
        user_id=current_user.user_id,
        title=schedule_data.title,
        description=schedule_data.description,
        schedule_date=schedule_data.schedule_date,
        start_time=schedule_data.start_time,
        end_time=schedule_data.end_time,
        is_important=schedule_data.is_important,
        is_public=schedule_data.is_public
    )
    
    db.add(db_schedule)
    db.commit()
    db.refresh(db_schedule)
    
    return ScheduleResponse(
        schedule_id=db_schedule.schedule_id,
        title=db_schedule.title,
        description=db_schedule.description,
        schedule_date=db_schedule.schedule_date,
        start_time=db_schedule.start_time,
        end_time=db_schedule.end_time,
        is_important=db_schedule.is_important,
        is_public=db_schedule.is_public,
        created_at=db_schedule.created_at
    )


@router.get("/", response_model=List[ScheduleResponse])
async def get_schedules(
    schedule_date: Optional[date] = None,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """일정 목록 조회"""
    query = db.query(Schedule).filter(Schedule.user_id == current_user.user_id)
    
    if schedule_date:
        query = query.filter(Schedule.schedule_date == schedule_date)
    
    schedules = query.order_by(Schedule.schedule_date.asc(), Schedule.start_time.asc()).all()
    
    return [
        ScheduleResponse(
            schedule_id=schedule.schedule_id,
            title=schedule.title,
            description=schedule.description,
            schedule_date=schedule.schedule_date,
            start_time=schedule.start_time,
            end_time=schedule.end_time,
            is_important=schedule.is_important,
            is_public=schedule.is_public,
            created_at=schedule.created_at
        )
        for schedule in schedules
    ]


@router.get("/today", response_model=List[ScheduleResponse])
async def get_today_schedules(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """오늘 일정 조회"""
    today = date.today()
    schedules = db.query(Schedule).filter(
        Schedule.user_id == current_user.user_id,
        Schedule.schedule_date == today
    ).order_by(Schedule.start_time.asc()).all()
    
    return [
        ScheduleResponse(
            schedule_id=schedule.schedule_id,
            title=schedule.title,
            description=schedule.description,
            schedule_date=schedule.schedule_date,
            start_time=schedule.start_time,
            end_time=schedule.end_time,
            is_important=schedule.is_important,
            is_public=schedule.is_public,
            created_at=schedule.created_at
        )
        for schedule in schedules
    ]


@router.get("/important", response_model=List[ScheduleResponse])
async def get_important_schedules(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """중요 일정 조회"""
    schedules = db.query(Schedule).filter(
        Schedule.user_id == current_user.user_id,
        Schedule.is_important == True
    ).order_by(Schedule.schedule_date.asc()).all()
    
    return [
        ScheduleResponse(
            schedule_id=schedule.schedule_id,
            title=schedule.title,
            description=schedule.description,
            schedule_date=schedule.schedule_date,
            start_time=schedule.start_time,
            end_time=schedule.end_time,
            is_important=schedule.is_important,
            is_public=schedule.is_public,
            created_at=schedule.created_at
        )
        for schedule in schedules
    ]


@router.put("/{schedule_id}", response_model=ScheduleResponse)
async def update_schedule(
    schedule_id: int,
    schedule_data: ScheduleUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """일정 수정"""
    schedule = db.query(Schedule).filter(
        Schedule.schedule_id == schedule_id,
        Schedule.user_id == current_user.user_id
    ).first()
    
    if not schedule:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="일정을 찾을 수 없습니다."
        )
    
    if schedule_data.title:
        schedule.title = schedule_data.title
    if schedule_data.description is not None:
        schedule.description = schedule_data.description
    if schedule_data.schedule_date:
        schedule.schedule_date = schedule_data.schedule_date
    if schedule_data.start_time is not None:
        schedule.start_time = schedule_data.start_time
    if schedule_data.end_time is not None:
        schedule.end_time = schedule_data.end_time
    if schedule_data.is_important is not None:
        schedule.is_important = schedule_data.is_important
    if schedule_data.is_public is not None:
        schedule.is_public = schedule_data.is_public
    
    db.commit()
    db.refresh(schedule)
    
    return ScheduleResponse(
        schedule_id=schedule.schedule_id,
        title=schedule.title,
        description=schedule.description,
        schedule_date=schedule.schedule_date,
        start_time=schedule.start_time,
        end_time=schedule.end_time,
        is_important=schedule.is_important,
        is_public=schedule.is_public,
        created_at=schedule.created_at
    )


@router.delete("/{schedule_id}")
async def delete_schedule(
    schedule_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """일정 삭제"""
    schedule = db.query(Schedule).filter(
        Schedule.schedule_id == schedule_id,
        Schedule.user_id == current_user.user_id
    ).first()
    
    if not schedule:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="일정을 찾을 수 없습니다."
        )
    
    db.delete(schedule)
    db.commit()
    
    return {"message": "일정이 삭제되었습니다."}
