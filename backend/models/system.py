"""
시스템 모델
"""

from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base


class System(Base):
    """시스템 테이블"""
    __tablename__ = "systems"
    
    system_id = Column(Integer, primary_key=True, index=True)
    system_name = Column(String(100), unique=True, index=True, nullable=False)
    system_type = Column(String(50), nullable=False)
    description = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # 관계 설정
    table_definitions = relationship("TableDefinition", back_populates="system")
    reports = relationship("Report", back_populates="system")
    sql_generations = relationship("SQLGeneration", back_populates="system")
    document_uploads = relationship("DocumentUpload", back_populates="system")
    chat_sessions = relationship("ChatSession", back_populates="system")
    
    def __repr__(self):
        return f"<System(system_id={self.system_id}, system_name='{self.system_name}', system_type='{self.system_type}')>"
