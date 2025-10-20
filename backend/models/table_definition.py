"""
테이블 정의서 및 컬럼 정의서 모델
"""

from sqlalchemy import Column, Integer, String, Boolean, Text, DateTime, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base


class TableDefinition(Base):
    """테이블 정의서"""
    __tablename__ = "table_definitions"
    
    table_id = Column(Integer, primary_key=True, index=True)
    system_id = Column(Integer, ForeignKey("systems.system_id", ondelete="CASCADE"), nullable=False)
    table_name_en = Column(String(100), nullable=False)
    table_name_kr = Column(String(100))
    table_owner = Column(String(50))
    table_type = Column(String(50))
    related_entity = Column(String(100))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # 관계 설정
    system = relationship("System", back_populates="table_definitions")
    column_definitions = relationship("ColumnDefinition", back_populates="table", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<TableDefinition(table_id={self.table_id}, table_name_en='{self.table_name_en}', system_id={self.system_id})>"


class ColumnDefinition(Base):
    """컬럼 정의서"""
    __tablename__ = "column_definitions"
    
    column_id = Column(Integer, primary_key=True, index=True)
    table_id = Column(Integer, ForeignKey("table_definitions.table_id", ondelete="CASCADE"), nullable=False)
    column_name_en = Column(String(100), nullable=False)
    column_name_kr = Column(String(100))
    data_type = Column(String(50), nullable=False)
    data_length = Column(Integer)
    not_null = Column(Boolean, default=False)
    description = Column(Text)
    is_encrypted = Column(Boolean, default=False)
    is_pk = Column(Boolean, default=False)
    is_fk = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # 관계 설정
    table = relationship("TableDefinition", back_populates="column_definitions")
    
    def __repr__(self):
        return f"<ColumnDefinition(column_id={self.column_id}, column_name_en='{self.column_name_en}', table_id={self.table_id})>"
