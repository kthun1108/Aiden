"""
SQL 생성 모델
"""

from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, ForeignKey, JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base


class SQLGeneration(Base):
    """SQL 생성 테이블"""
    __tablename__ = "sql_generations"
    
    generation_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    system_id = Column(Integer, ForeignKey("systems.system_id", ondelete="SET NULL"))
    natural_language_query = Column(Text, nullable=False)
    generated_sql = Column(Text, nullable=False)
    is_validated = Column(Boolean, default=False)
    execution_result = Column(JSON)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # 관계 설정
    user = relationship("User", back_populates="sql_generations")
    system = relationship("System", back_populates="sql_generations")
    
    def __repr__(self):
        return f"<SQLGeneration(generation_id={self.generation_id}, user_id={self.user_id}, system_id={self.system_id})>"
