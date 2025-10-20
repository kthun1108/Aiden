"""
Scourt Dev AI Agent - 데이터베이스 설정
"""

from sqlalchemy import create_engine, MetaData
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
import redis.asyncio as redis
from app.core.config import settings

# PostgreSQL 엔진 생성
engine = create_engine(
    settings.DATABASE_URL,
    poolclass=StaticPool,
    pool_pre_ping=True,
    echo=settings.DEBUG
)

# 세션 팩토리 생성
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base 클래스 생성
Base = declarative_base()

# 메타데이터
metadata = MetaData()


def get_db():
    """데이터베이스 세션 의존성"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Redis 클라이언트
redis_client = redis.from_url(settings.REDIS_URL, decode_responses=True)


async def get_redis():
    """Redis 클라이언트 의존성"""
    return redis_client
