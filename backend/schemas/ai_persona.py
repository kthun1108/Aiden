"""
AI 페르소나 관련 스키마
"""

from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime


class ChatRequest(BaseModel):
    """채팅 요청 스키마"""
    session_id: int
    message: str
    message_type: Optional[str] = "text"
    metadata: Optional[Dict[str, Any]] = None


class ChatResponse(BaseModel):
    """채팅 응답 스키마"""
    message: str
    message_type: str = "text"
    metadata: Optional[Dict[str, Any]] = None


class ChatSessionCreate(BaseModel):
    """채팅 세션 생성 스키마"""
    session_name: str
    chat_mode: str = "general"  # general, agentic
    system_id: Optional[int] = None


class ChatSessionResponse(BaseModel):
    """채팅 세션 응답 스키마"""
    session_id: int
    session_name: str
    chat_mode: str
    system_id: Optional[int]
    created_at: datetime
    
    class Config:
        from_attributes = True


class ChatMessageResponse(BaseModel):
    """채팅 메시지 응답 스키마"""
    message_id: int
    role: str
    content: str
    message_type: str
    metadata: Optional[Dict[str, Any]]
    created_at: datetime
    
    class Config:
        from_attributes = True


class SystemInfo(BaseModel):
    """시스템 정보 스키마"""
    system_id: int
    system_name: str
    system_type: str
    description: Optional[str]


class SystemListResponse(BaseModel):
    """시스템 목록 응답 스키마"""
    systems: List[SystemInfo]
