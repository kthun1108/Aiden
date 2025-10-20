"""
코드 분석 모델
"""

from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base


class CodeAnalysis(Base):
    """코드 분석 테이블"""
    __tablename__ = "code_analysis"
    
    analysis_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    file_name = Column(String(255), nullable=False)
    file_path = Column(Text)
    analysis_result = Column(JSON)
    code_structure = Column(JSON)
    dependencies = Column(JSON)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # 관계 설정
    user = relationship("User", back_populates="code_analyses")
    
    def __repr__(self):
        return f"<CodeAnalysis(analysis_id={self.analysis_id}, file_name='{self.file_name}', user_id={self.user_id})>"
