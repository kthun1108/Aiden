"""
메일 분석 모델
"""

from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base


class MailAnalysis(Base):
    """메일 분석 테이블"""
    __tablename__ = "mail_analysis"
    
    analysis_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    original_content = Column(Text, nullable=False)
    analysis_result = Column(Text)
    reply_draft = Column(Text)
    file_name = Column(String(255))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # 관계 설정
    user = relationship("User", back_populates="mail_analyses")
    
    def __repr__(self):
        return f"<MailAnalysis(analysis_id={self.analysis_id}, user_id={self.user_id}, file_name='{self.file_name}')>"
