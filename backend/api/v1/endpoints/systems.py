"""
시스템 관리 API 엔드포인트
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.models.system import System
from app.models.user import User
from app.schemas.system import SystemCreate, SystemResponse, SystemUpdate
from app.api.v1.endpoints.auth import get_current_active_user

router = APIRouter()


@router.get("/", response_model=List[SystemResponse])
async def get_systems(db: Session = Depends(get_db)):
    """시스템 목록 조회"""
    systems = db.query(System).all()
    return [
        SystemResponse(
            system_id=system.system_id,
            system_name=system.system_name,
            system_type=system.system_type,
            description=system.description,
            created_at=system.created_at
        )
        for system in systems
    ]


@router.get("/{system_id}", response_model=SystemResponse)
async def get_system(system_id: int, db: Session = Depends(get_db)):
    """시스템 상세 조회"""
    system = db.query(System).filter(System.system_id == system_id).first()
    if not system:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="시스템을 찾을 수 없습니다."
        )
    
    return SystemResponse(
        system_id=system.system_id,
        system_name=system.system_name,
        system_type=system.system_type,
        description=system.description,
        created_at=system.created_at
    )


@router.post("/", response_model=SystemResponse)
async def create_system(
    system_data: SystemCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """시스템 생성 (관리자만)"""
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="관리자 권한이 필요합니다."
        )
    
    # 중복 시스템명 확인
    existing_system = db.query(System).filter(
        System.system_name == system_data.system_name
    ).first()
    
    if existing_system:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="이미 존재하는 시스템명입니다."
        )
    
    db_system = System(
        system_name=system_data.system_name,
        system_type=system_data.system_type,
        description=system_data.description
    )
    
    db.add(db_system)
    db.commit()
    db.refresh(db_system)
    
    return SystemResponse(
        system_id=db_system.system_id,
        system_name=db_system.system_name,
        system_type=db_system.system_type,
        description=db_system.description,
        created_at=db_system.created_at
    )


@router.put("/{system_id}", response_model=SystemResponse)
async def update_system(
    system_id: int,
    system_data: SystemUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """시스템 수정 (관리자만)"""
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="관리자 권한이 필요합니다."
        )
    
    system = db.query(System).filter(System.system_id == system_id).first()
    if not system:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="시스템을 찾을 수 없습니다."
        )
    
    # 시스템명 중복 확인 (자기 자신 제외)
    if system_data.system_name and system_data.system_name != system.system_name:
        existing_system = db.query(System).filter(
            System.system_name == system_data.system_name,
            System.system_id != system_id
        ).first()
        
        if existing_system:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="이미 존재하는 시스템명입니다."
            )
    
    # 시스템 정보 업데이트
    if system_data.system_name:
        system.system_name = system_data.system_name
    if system_data.system_type:
        system.system_type = system_data.system_type
    if system_data.description is not None:
        system.description = system_data.description
    
    db.commit()
    db.refresh(system)
    
    return SystemResponse(
        system_id=system.system_id,
        system_name=system.system_name,
        system_type=system.system_type,
        description=system.description,
        created_at=system.created_at
    )


@router.delete("/{system_id}")
async def delete_system(
    system_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """시스템 삭제 (관리자만)"""
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="관리자 권한이 필요합니다."
        )
    
    system = db.query(System).filter(System.system_id == system_id).first()
    if not system:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="시스템을 찾을 수 없습니다."
        )
    
    db.delete(system)
    db.commit()
    
    return {"message": "시스템이 삭제되었습니다."}
