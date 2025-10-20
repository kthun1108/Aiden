"""
AI 서비스 - Ollama 연동
"""

import httpx
import json
from typing import Dict, Any, Optional
from app.core.config import settings
from app.core.exceptions import AIProcessingError


class AIService:
    """AI 서비스 클래스"""
    
    def __init__(self):
        self.ollama_url = settings.OLLAMA_URL
        self.model = settings.OLLAMA_MODEL
        self.embedding_model = settings.OLLAMA_EMBEDDING_MODEL
    
    async def generate_response(
        self,
        message: str,
        context: str = "",
        chat_mode: str = "general",
        system_id: Optional[int] = None
    ) -> Dict[str, Any]:
        """AI 응답 생성"""
        try:
            # 프롬프트 구성
            prompt = self._build_prompt(message, context, chat_mode, system_id)
            
            # Ollama API 호출
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    f"{self.ollama_url}/api/generate",
                    json={
                        "model": self.model,
                        "prompt": prompt,
                        "stream": False,
                        "options": {
                            "temperature": settings.TEMPERATURE,
                            "top_p": settings.TOP_P,
                            "max_tokens": settings.MAX_TOKENS
                        }
                    },
                    timeout=60.0
                )
                
                if response.status_code != 200:
                    raise AIProcessingError(f"Ollama API 오류: {response.status_code}")
                
                result = response.json()
                return {
                    "content": result.get("response", ""),
                    "model": self.model,
                    "context_used": bool(context)
                }
                
        except httpx.TimeoutException:
            raise AIProcessingError("AI 응답 생성 시간 초과")
        except Exception as e:
            raise AIProcessingError(f"AI 응답 생성 실패: {str(e)}")
    
    def _build_prompt(
        self,
        message: str,
        context: str = "",
        chat_mode: str = "general",
        system_id: Optional[int] = None
    ) -> str:
        """프롬프트 구성"""
        
        # 기본 시스템 프롬프트
        system_prompt = """당신은 대한민국 대법원의 AI 어시스턴트입니다. 
법률, 사법 업무, 행정 업무에 대해 정확하고 도움이 되는 답변을 제공해주세요.
한국어로 친근하고 전문적으로 답변해주세요."""
        
        # 시스템별 특화 프롬프트
        if system_id:
            system_specific = self._get_system_specific_prompt(system_id)
            if system_specific:
                system_prompt += f"\n\n{system_specific}"
        
        # 모드별 프롬프트
        if chat_mode == "agentic":
            system_prompt += """
            
당신은 Agentic AI 모드로 작동합니다. 사용자의 요청을 분석하고 필요한 작업을 자동으로 수행하거나 제안해주세요.
- 복잡한 업무를 단계별로 분해
- 필요한 정보나 도구를 제안
- 구체적인 실행 계획 제공"""
        
        # 컨텍스트가 있는 경우
        if context:
            system_prompt += f"""
            
다음은 관련 문서에서 찾은 정보입니다:
{context}

이 정보를 참고하여 답변해주세요."""
        
        # 최종 프롬프트 구성
        full_prompt = f"""{system_prompt}

사용자: {message}

AI 어시스턴트:"""
        
        return full_prompt
    
    def _get_system_specific_prompt(self, system_id: int) -> str:
        """시스템별 특화 프롬프트"""
        system_prompts = {
            1: "민사 관련 업무에 특화된 답변을 제공해주세요. 민사소송법, 민법 관련 질문에 정확히 답변해주세요.",
            2: "형사 관련 업무에 특화된 답변을 제공해주세요. 형사소송법, 형법 관련 질문에 정확히 답변해주세요.",
            3: "전자소송포털 관련 업무에 특화된 답변을 제공해주세요. 전자소송 절차와 시스템 사용법을 안내해주세요.",
            4: "본안사무 관련 업무에 특화된 답변을 제공해주세요. 본안 처리 절차와 관련 법령을 안내해주세요.",
            5: "신청사무 관련 업무에 특화된 답변을 제공해주세요. 각종 신청 절차와 요건을 안내해주세요.",
            6: "집행사무 관련 업무에 특화된 답변을 제공해주세요. 집행 절차와 관련 법령을 안내해주세요.",
            7: "기록관리 관련 업무에 특화된 답변을 제공해주세요. 기록 관리 절차와 보존 기간을 안내해주세요."
        }
        return system_prompts.get(system_id, "")
    
    async def generate_embedding(self, text: str) -> list:
        """텍스트 임베딩 생성"""
        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    f"{self.ollama_url}/api/embeddings",
                    json={
                        "model": self.embedding_model,
                        "prompt": text
                    },
                    timeout=30.0
                )
                
                if response.status_code != 200:
                    raise AIProcessingError(f"임베딩 생성 오류: {response.status_code}")
                
                result = response.json()
                return result.get("embedding", [])
                
        except Exception as e:
            raise AIProcessingError(f"임베딩 생성 실패: {str(e)}")
    
    async def analyze_code(self, code: str, language: str = "python") -> Dict[str, Any]:
        """코드 분석"""
        prompt = f"""다음 {language} 코드를 분석해주세요:

```{language}
{code}
```

다음 항목들을 분석해주세요:
1. 코드 구조와 주요 함수/클래스
2. 의존성과 import 관계
3. 잠재적 문제점이나 개선사항
4. 코드의 목적과 기능

분석 결과를 JSON 형태로 제공해주세요."""
        
        try:
            response = await self.generate_response(prompt, chat_mode="agentic")
            return {
                "analysis": response["content"],
                "language": language
            }
        except Exception as e:
            raise AIProcessingError(f"코드 분석 실패: {str(e)}")
    
    async def generate_sql(self, natural_language: str, schema_info: str = "") -> Dict[str, Any]:
        """자연어를 SQL로 변환"""
        prompt = f"""다음 자연어 요청을 SQL 쿼리로 변환해주세요:

요청: {natural_language}

{f"스키마 정보:\n{schema_info}" if schema_info else ""}

다음 형식으로 답변해주세요:
1. 생성된 SQL 쿼리
2. 쿼리 설명
3. 주의사항

SQL은 표준 SQL 문법을 사용해주세요."""
        
        try:
            response = await self.generate_response(prompt, chat_mode="agentic")
            return {
                "sql": response["content"],
                "natural_language": natural_language
            }
        except Exception as e:
            raise AIProcessingError(f"SQL 생성 실패: {str(e)}")
    
    async def analyze_mail(self, mail_content: str) -> Dict[str, Any]:
        """메일 분석 및 회신 초안 생성"""
        prompt = f"""다음 메일 내용을 분석하고 회신 초안을 작성해주세요:

메일 내용:
{mail_content}

다음 항목들을 분석해주세요:
1. 메일의 주요 내용과 목적
2. 요청사항이나 질문
3. 긴급도나 중요도
4. 회신이 필요한 부분

그리고 적절한 회신 초안을 작성해주세요."""
        
        try:
            response = await self.generate_response(prompt, chat_mode="agentic")
            return {
                "analysis": response["content"],
                "original_content": mail_content
            }
        except Exception as e:
            raise AIProcessingError(f"메일 분석 실패: {str(e)}")
    
    async def generate_report(self, content: str, report_type: str = "report") -> Dict[str, Any]:
        """보고서/회의록 생성"""
        prompt = f"""다음 내용을 바탕으로 {report_type}를 작성해주세요:

내용:
{content}

다음 형식으로 작성해주세요:
1. 제목
2. 개요
3. 주요 내용
4. 결론 및 제안사항

공식적이고 전문적인 톤으로 작성해주세요."""
        
        try:
            response = await self.generate_response(prompt, chat_mode="agentic")
            return {
                "report": response["content"],
                "report_type": report_type
            }
        except Exception as e:
            raise AIProcessingError(f"보고서 생성 실패: {str(e)}")
