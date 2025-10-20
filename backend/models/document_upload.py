"""
문서 업로드 모델
"""

from sqlalchemy import Column, Integer, String, Text, BigInteger, DateTime, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base


class DocumentUpload(Base):
    """문서 업로드 테이블"""
    __tablename__ = "document_uploads"
    
    upload_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    system_id = Column(Integer, ForeignKey("systems.system_id", ondelete="SET NULL"))
    file_name = Column(String(255), nullable=False)
    file_path = Column(Text, nullable=False)
    file_type = Column(String(50), nullable=False)
    file_size = Column(BigInteger)
    upload_status = Column(String(20), default="uploaded", nullable=False)  # uploaded, processing, completed, failed
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # 관계 설정
    user = relationship("User", back_populates="document_uploads")
    system = relationship("System", back_populates="document_uploads")
    
    def __repr__(self):
        return f"<DocumentUpload(upload_id={self.upload_id}, file_name='{self.file_name}', upload_status='{self.upload_status}')>"
