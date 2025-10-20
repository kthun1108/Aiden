"""
보고서/회의록 모델
"""

from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base


class Report(Base):
    """보고서/회의록 테이블"""
    __tablename__ = "reports"
    
    report_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    system_id = Column(Integer, ForeignKey("systems.system_id", ondelete="SET NULL"))
    title = Column(String(200), nullable=False)
    content = Column(Text, nullable=False)
    report_type = Column(String(50), default="report", nullable=False)  # report, meeting_minutes
    status = Column(String(20), default="draft", nullable=False)  # draft, final
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # 관계 설정
    user = relationship("User", back_populates="reports")
    system = relationship("System", back_populates="reports")
    
    def __repr__(self):
        return f"<Report(report_id={self.report_id}, title='{self.title}', report_type='{self.report_type}')>"
