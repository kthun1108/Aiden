"""
RAG 검색 관련 스키마
"""

from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime


class DocumentUploadResponse(BaseModel):
    """문서 업로드 응답 스키마"""
    upload_id: int
    file_name: str
    file_type: str
    file_size: Optional[int]
    upload_status: str
    created_at: datetime
    
    class Config:
        from_attributes = True


class SearchRequest(BaseModel):
    """검색 요청 스키마"""
    query: str
    system_id: int
    top_k: Optional[int] = 5


class SearchResult(BaseModel):
    """검색 결과 스키마"""
    content: str
    title: str
    file_name: str
    file_type: str
    score: float
    metadata: Optional[Dict[str, Any]] = None


class SearchResponse(BaseModel):
    """검색 응답 스키마"""
    query: str
    results: List[SearchResult]
    total_results: int
