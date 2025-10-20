"""
일정 모델
"""

from sqlalchemy import Column, Integer, String, Boolean, Text, Date, Time, DateTime, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base


class Schedule(Base):
    """일정 테이블"""
    __tablename__ = "schedules"
    
    schedule_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    title = Column(String(200), nullable=False)
    description = Column(Text)
    schedule_date = Column(Date, nullable=False)
    start_time = Column(Time)
    end_time = Column(Time)
    is_important = Column(Boolean, default=False)
    is_public = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # 관계 설정
    user = relationship("User", back_populates="schedules")
    
    def __repr__(self):
        return f"<Schedule(schedule_id={self.schedule_id}, title='{self.title}', schedule_date={self.schedule_date})>"
