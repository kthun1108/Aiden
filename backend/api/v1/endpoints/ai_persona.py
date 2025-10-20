"""
AI 페르소나 관련 API 엔드포인트
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
import httpx
import json

from app.core.database import get_db
from app.core.config import settings
from app.models.user import User
from app.models.chat_session import ChatSession, ChatMessage
from app.models.system import System
from app.schemas.ai_persona import (
    ChatRequest, ChatResponse, ChatSessionCreate, ChatSessionResponse,
    ChatMessageResponse, SystemListResponse
)
from app.api.v1.endpoints.auth import get_current_active_user
from app.services.ai_service import AIService
from app.services.rag_service import RAGService

router = APIRouter()


@router.get("/systems", response_model=SystemListResponse)
async def get_systems(db: Session = Depends(get_db)):
    """시스템 목록 조회"""
    systems = db.query(System).all()
    return SystemListResponse(
        systems=[
            {
                "system_id": system.system_id,
                "system_name": system.system_name,
                "system_type": system.system_type,
                "description": system.description
            }
            for system in systems
        ]
    )


@router.post("/sessions", response_model=ChatSessionResponse)
async def create_chat_session(
    session_data: ChatSessionCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """채팅 세션 생성"""
    db_session = ChatSession(
        user_id=current_user.user_id,
        session_name=session_data.session_name,
        chat_mode=session_data.chat_mode,
        system_id=session_data.system_id
    )
    
    db.add(db_session)
    db.commit()
    db.refresh(db_session)
    
    return ChatSessionResponse(
        session_id=db_session.session_id,
        session_name=db_session.session_name,
        chat_mode=db_session.chat_mode,
        system_id=db_session.system_id,
        created_at=db_session.created_at
    )


@router.get("/sessions", response_model=List[ChatSessionResponse])
async def get_chat_sessions(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """사용자의 채팅 세션 목록 조회"""
    sessions = db.query(ChatSession).filter(
        ChatSession.user_id == current_user.user_id
    ).order_by(ChatSession.updated_at.desc()).all()
    
    return [
        ChatSessionResponse(
            session_id=session.session_id,
            session_name=session.session_name,
            chat_mode=session.chat_mode,
            system_id=session.system_id,
            created_at=session.created_at
        )
        for session in sessions
    ]


@router.get("/sessions/{session_id}/messages", response_model=List[ChatMessageResponse])
async def get_chat_messages(
    session_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """채팅 세션의 메시지 목록 조회"""
    # 세션 소유권 확인
    session = db.query(ChatSession).filter(
        ChatSession.session_id == session_id,
        ChatSession.user_id == current_user.user_id
    ).first()
    
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="채팅 세션을 찾을 수 없습니다."
        )
    
    messages = db.query(ChatMessage).filter(
        ChatMessage.session_id == session_id
    ).order_by(ChatMessage.created_at.asc()).all()
    
    return [
        ChatMessageResponse(
            message_id=message.message_id,
            role=message.role,
            content=message.content,
            message_type=message.message_type,
            metadata=message.metadata,
            created_at=message.created_at
        )
        for message in messages
    ]


@router.post("/chat", response_model=ChatResponse)
async def chat_with_ai(
    chat_request: ChatRequest,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """AI와 채팅"""
    # 세션 확인
    session = db.query(ChatSession).filter(
        ChatSession.session_id == chat_request.session_id,
        ChatSession.user_id == current_user.user_id
    ).first()
    
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="채팅 세션을 찾을 수 없습니다."
        )
    
    # 사용자 메시지 저장
    user_message = ChatMessage(
        session_id=chat_request.session_id,
        role="user",
        content=chat_request.message,
        message_type=chat_request.message_type or "text",
        metadata=chat_request.metadata
    )
    db.add(user_message)
    db.commit()
    
    try:
        # AI 서비스 초기화
        ai_service = AIService()
        rag_service = RAGService()
        
        # RAG 검색 (시스템이 지정된 경우)
        context = ""
        if session.system_id:
            search_results = await rag_service.search_documents(
                query=chat_request.message,
                system_id=session.system_id,
                top_k=3
            )
            if search_results:
                context = "\n".join([result["content"] for result in search_results])
        
        # AI 응답 생성
        ai_response = await ai_service.generate_response(
            message=chat_request.message,
            context=context,
            chat_mode=session.chat_mode,
            system_id=session.system_id
        )
        
        # AI 메시지 저장
        ai_message = ChatMessage(
            session_id=chat_request.session_id,
            role="assistant",
            content=ai_response["content"],
            message_type="text",
            metadata={
                "model": ai_response.get("model"),
                "context_sources": search_results if session.system_id else None
            }
        )
        db.add(ai_message)
        db.commit()
        
        # 세션 업데이트 시간 갱신
        session.updated_at = db.func.now()
        db.commit()
        
        return ChatResponse(
            message=ai_response["content"],
            message_type="text",
            metadata={
                "model": ai_response.get("model"),
                "context_sources": search_results if session.system_id else None
            }
        )
        
    except Exception as e:
        # 오류 메시지 저장
        error_message = ChatMessage(
            session_id=chat_request.session_id,
            role="assistant",
            content=f"죄송합니다. 오류가 발생했습니다: {str(e)}",
            message_type="text",
            metadata={"error": True}
        )
        db.add(error_message)
        db.commit()
        
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"AI 응답 생성 중 오류가 발생했습니다: {str(e)}"
        )


@router.delete("/sessions/{session_id}")
async def delete_chat_session(
    session_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """채팅 세션 삭제"""
    session = db.query(ChatSession).filter(
        ChatSession.session_id == session_id,
        ChatSession.user_id == current_user.user_id
    ).first()
    
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="채팅 세션을 찾을 수 없습니다."
        )
    
    db.delete(session)
    db.commit()
    
    return {"message": "채팅 세션이 삭제되었습니다."}
