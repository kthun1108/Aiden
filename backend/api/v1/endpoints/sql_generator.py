"""
SQL 생성 API 엔드포인트
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.models.user import User
from app.models.sql_generation import SQLGeneration
from app.schemas.sql_generator import SQLGenerationCreate, SQLGenerationResponse
from app.api.v1.endpoints.auth import get_current_active_user
from app.services.ai_service import AIService

router = APIRouter()


@router.post("/generate", response_model=SQLGenerationResponse)
async def generate_sql(
    sql_data: SQLGenerationCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """자연어를 SQL로 변환"""
    try:
        ai_service = AIService()
        
        # 시스템 스키마 정보 조회 (간단한 예시)
        schema_info = ""
        if sql_data.system_id:
            schema_info = f"시스템 ID: {sql_data.system_id}의 스키마 정보"
        
        sql_result = await ai_service.generate_sql(
            natural_language=sql_data.natural_language_query,
            schema_info=schema_info
        )
        
        db_generation = SQLGeneration(
            user_id=current_user.user_id,
            system_id=sql_data.system_id,
            natural_language_query=sql_data.natural_language_query,
            generated_sql=sql_result["sql"],
            is_validated=False
        )
        
        db.add(db_generation)
        db.commit()
        db.refresh(db_generation)
        
        return SQLGenerationResponse(
            generation_id=db_generation.generation_id,
            natural_language_query=db_generation.natural_language_query,
            generated_sql=db_generation.generated_sql,
            is_validated=db_generation.is_validated,
            created_at=db_generation.created_at
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"SQL 생성 실패: {str(e)}"
        )


@router.get("/", response_model=List[SQLGenerationResponse])
async def get_sql_generations(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """사용자의 SQL 생성 목록 조회"""
    generations = db.query(SQLGeneration).filter(
        SQLGeneration.user_id == current_user.user_id
    ).order_by(SQLGeneration.created_at.desc()).all()
    
    return [
        SQLGenerationResponse(
            generation_id=generation.generation_id,
            natural_language_query=generation.natural_language_query,
            generated_sql=generation.generated_sql,
            is_validated=generation.is_validated,
            created_at=generation.created_at
        )
        for generation in generations
    ]


@router.get("/{generation_id}", response_model=SQLGenerationResponse)
async def get_sql_generation(
    generation_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """SQL 생성 상세 조회"""
    generation = db.query(SQLGeneration).filter(
        SQLGeneration.generation_id == generation_id,
        SQLGeneration.user_id == current_user.user_id
    ).first()
    
    if not generation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="SQL 생성을 찾을 수 없습니다."
        )
    
    return SQLGenerationResponse(
        generation_id=generation.generation_id,
        natural_language_query=generation.natural_language_query,
        generated_sql=generation.generated_sql,
        is_validated=generation.is_validated,
        created_at=generation.created_at
    )
