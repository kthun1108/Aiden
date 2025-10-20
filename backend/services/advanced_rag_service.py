"""
LangGraph 기반 고급 RAG 서비스
"""
from typing import Dict, Any, List, Optional, TypedDict, Annotated
from langgraph.graph import StateGraph, END
from langgraph.graph.message import add_messages
from langgraph.prebuilt import ToolNode
from langchain_core.messages import BaseMessage, HumanMessage, AIMessage, SystemMessage
from langchain_core.tools import tool
from langchain_community.vectorstores import Chroma
from langchain_community.embeddings import SentenceTransformerEmbeddings
import logging
import asyncio
from pathlib import Path

logger = logging.getLogger(__name__)

# 고급 RAG 상태 정의
class AdvancedRAGState(TypedDict):
    messages: Annotated[List[BaseMessage], add_messages]
    query: str
    documents: List[Dict[str, Any]]
    context: str
    refined_context: str
    final_answer: str
    error: Optional[str]
    search_type: str  # "semantic", "hybrid", "rerank"

class AdvancedRAGService:
    def __init__(self, vectorstore_path: str = "vectorstores/chroma_db"):
        self.vectorstore_path = vectorstore_path
        self.embeddings = SentenceTransformerEmbeddings(
            model_name="sentence-transformers/all-MiniLM-L6-v2"
        )
        self.vectorstore = None
        self.graph = None
        self._setup_vectorstore()
        self._setup_advanced_graph()
    
    def _setup_vectorstore(self):
        """벡터스토어 초기화"""
        try:
            Path(self.vectorstore_path).mkdir(parents=True, exist_ok=True)
            self.vectorstore = Chroma(
                persist_directory=self.vectorstore_path,
                embedding_function=self.embeddings
            )
            logger.info(f"벡터스토어 초기화 완료: {self.vectorstore_path}")
        except Exception as e:
            logger.error(f"벡터스토어 초기화 실패: {e}")
    
    def _setup_advanced_graph(self):
        """고급 RAG 그래프 설정"""
        
        # 툴 정의
        @tool
        def semantic_search(query: str, k: int = 5) -> str:
            """의미적 유사도 검색"""
            if not self.vectorstore:
                return "벡터스토어가 초기화되지 않았습니다."
            
            try:
                docs = self.vectorstore.similarity_search(query, k=k)
                if docs:
                    return "\n\n".join([doc.page_content for doc in docs])
                else:
                    return "관련 문서를 찾을 수 없습니다."
            except Exception as e:
                logger.error(f"의미적 검색 오류: {e}")
                return f"검색 중 오류가 발생했습니다: {e}"
        
        @tool
        def hybrid_search(query: str, k: int = 5) -> str:
            """하이브리드 검색 (의미적 + 키워드)"""
            if not self.vectorstore:
                return "벡터스토어가 초기화되지 않았습니다."
            
            try:
                # 의미적 검색
                semantic_docs = self.vectorstore.similarity_search(query, k=k)
                
                # 키워드 검색 (간단한 구현)
                keyword_docs = self.vectorstore.similarity_search_with_score(query, k=k*2)
                
                # 결과 결합 및 중복 제거
                all_docs = semantic_docs + [doc for doc, score in keyword_docs if score < 0.8]
                unique_docs = []
                seen_content = set()
                
                for doc in all_docs:
                    if doc.page_content not in seen_content:
                        unique_docs.append(doc)
                        seen_content.add(doc.page_content)
                        if len(unique_docs) >= k:
                            break
                
                if unique_docs:
                    return "\n\n".join([doc.page_content for doc in unique_docs])
                else:
                    return "관련 문서를 찾을 수 없습니다."
            except Exception as e:
                logger.error(f"하이브리드 검색 오류: {e}")
                return f"검색 중 오류가 발생했습니다: {e}"
        
        @tool
        def context_refinement(context: str, query: str) -> str:
            """컨텍스트 정제 및 요약"""
            try:
                # 간단한 컨텍스트 정제 로직
                sentences = context.split('. ')
                relevant_sentences = []
                
                query_words = set(query.lower().split())
                
                for sentence in sentences:
                    sentence_words = set(sentence.lower().split())
                    # 쿼리와 겹치는 단어가 있는 문장만 선택
                    if query_words.intersection(sentence_words):
                        relevant_sentences.append(sentence)
                
                if relevant_sentences:
                    return '. '.join(relevant_sentences[:3])  # 상위 3개 문장만
                else:
                    return context[:500]  # 처음 500자만
            except Exception as e:
                logger.error(f"컨텍스트 정제 오류: {e}")
                return context[:500]
        
        # 툴 노드 생성
        tools = [semantic_search, hybrid_search, context_refinement]
        tool_node = ToolNode(tools)
        
        # 그래프 노드 정의
        def query_analysis_node(state: AdvancedRAGState) -> AdvancedRAGState:
            """쿼리 분석 및 검색 전략 결정"""
            try:
                query = state["query"]
                
                # 간단한 검색 전략 결정 로직
                if len(query.split()) <= 3:
                    state["search_type"] = "semantic"
                elif any(keyword in query.lower() for keyword in ["법률", "조항", "규정", "판례"]):
                    state["search_type"] = "hybrid"
                else:
                    state["search_type"] = "semantic"
                
                logger.info(f"검색 전략 결정: {state['search_type']}")
                return state
            except Exception as e:
                logger.error(f"쿼리 분석 오류: {e}")
                state["error"] = str(e)
                return state
        
        def retrieval_node(state: AdvancedRAGState) -> AdvancedRAGState:
            """문서 검색 노드"""
            try:
                query = state["query"]
                search_type = state.get("search_type", "semantic")
                
                if search_type == "hybrid":
                    # 하이브리드 검색
                    if self.vectorstore:
                        docs = self.vectorstore.similarity_search(query, k=8)
                        state["documents"] = [
                            {"content": doc.page_content, "metadata": doc.metadata}
                            for doc in docs
                        ]
                        state["context"] = "\n\n".join([doc.page_content for doc in docs])
                    else:
                        state["documents"] = []
                        state["context"] = "벡터스토어가 사용 불가능합니다."
                else:
                    # 의미적 검색
                    if self.vectorstore:
                        docs = self.vectorstore.similarity_search(query, k=5)
                        state["documents"] = [
                            {"content": doc.page_content, "metadata": doc.metadata}
                            for doc in docs
                        ]
                        state["context"] = "\n\n".join([doc.page_content for doc in docs])
                    else:
                        state["documents"] = []
                        state["context"] = "벡터스토어가 사용 불가능합니다."
                
                return state
            except Exception as e:
                logger.error(f"문서 검색 노드 오류: {e}")
                state["error"] = str(e)
                return state
        
        def context_refinement_node(state: AdvancedRAGState) -> AdvancedRAGState:
            """컨텍스트 정제 노드"""
            try:
                context = state.get("context", "")
                query = state["query"]
                
                if context:
                    # 컨텍스트 정제
                    refined = context_refinement.invoke({"context": context, "query": query})
                    state["refined_context"] = refined
                else:
                    state["refined_context"] = ""
                
                return state
            except Exception as e:
                logger.error(f"컨텍스트 정제 노드 오류: {e}")
                state["error"] = str(e)
                return state
        
        def generation_node(state: AdvancedRAGState) -> AdvancedRAGState:
            """응답 생성 노드"""
            try:
                context = state.get("refined_context", state.get("context", ""))
                query = state["query"]
                
                if context:
                    # 실제로는 LLM을 호출해야 하지만, 여기서는 간단한 응답 생성
                    response = f"""검색된 문서를 바탕으로 답변드리겠습니다:

**질문**: {query}

**참고 문서**:
{context[:800]}...

**답변**: 위 문서들을 참고하여 답변드리면, 관련 내용을 찾을 수 있었습니다. 더 자세한 정보가 필요하시면 추가 질문을 해주세요."""
                else:
                    response = f"죄송합니다. '{query}'에 대한 관련 문서를 찾을 수 없습니다. 다른 키워드로 검색해보시거나 문서를 추가해주세요."
                
                state["final_answer"] = response
                state["messages"].append(AIMessage(content=response))
                
                return state
            except Exception as e:
                logger.error(f"응답 생성 노드 오류: {e}")
                state["error"] = str(e)
                return state
        
        def error_handler_node(state: AdvancedRAGState) -> AdvancedRAGState:
            """에러 처리 노드"""
            error_msg = state.get("error", "알 수 없는 오류가 발생했습니다.")
            state["final_answer"] = f"오류가 발생했습니다: {error_msg}"
            state["messages"].append(AIMessage(content=state["final_answer"]))
            return state
        
        # 그래프 구성
        workflow = StateGraph(AdvancedRAGState)
        
        # 노드 추가
        workflow.add_node("query_analysis", query_analysis_node)
        workflow.add_node("retrieval", retrieval_node)
        workflow.add_node("context_refinement", context_refinement_node)
        workflow.add_node("generation", generation_node)
        workflow.add_node("tools", tool_node)
        workflow.add_node("error_handler", error_handler_node)
        
        # 엣지 정의
        workflow.set_entry_point("query_analysis")
        workflow.add_edge("query_analysis", "retrieval")
        workflow.add_edge("retrieval", "context_refinement")
        workflow.add_edge("context_refinement", "generation")
        workflow.add_edge("generation", END)
        workflow.add_edge("error_handler", END)
        
        # 조건부 라우팅
        def should_continue(state: AdvancedRAGState) -> str:
            if state.get("error"):
                return "error_handler"
            return "retrieval"
        
        workflow.add_conditional_edges("query_analysis", should_continue)
        
        # 그래프 컴파일
        self.graph = workflow.compile()
        logger.info("고급 RAG LangGraph 설정 완료")
    
    async def process_advanced_query(self, query: str) -> Dict[str, Any]:
        """고급 쿼리 처리"""
        try:
            initial_state = {
                "messages": [HumanMessage(content=query)],
                "query": query,
                "documents": [],
                "context": "",
                "refined_context": "",
                "final_answer": "",
                "error": None,
                "search_type": "semantic"
            }
            
            # 그래프 실행
            result = await self.graph.ainvoke(initial_state)
            
            return {
                "answer": result.get("final_answer", ""),
                "context": result.get("refined_context", result.get("context", "")),
                "documents": result.get("documents", []),
                "search_type": result.get("search_type", "semantic"),
                "error": result.get("error")
            }
        except Exception as e:
            logger.error(f"고급 쿼리 처리 오류: {e}")
            return {
                "answer": f"처리 중 오류가 발생했습니다: {e}",
                "context": "",
                "documents": [],
                "search_type": "semantic",
                "error": str(e)
            }
    
    def add_documents(self, documents: List[str], metadatas: List[Dict] = None):
        """문서 추가"""
        if not self.vectorstore:
            logger.error("벡터스토어가 초기화되지 않음")
            return False
        
        try:
            if metadatas is None:
                metadatas = [{"source": f"document_{i}"} for i in range(len(documents))]
            
            self.vectorstore.add_texts(documents, metadatas)
            logger.info(f"{len(documents)}개 문서 추가 완료")
            return True
        except Exception as e:
            logger.error(f"문서 추가 오류: {e}")
            return False

# 전역 인스턴스
advanced_rag_service = None

def get_advanced_rag_service() -> AdvancedRAGService:
    """고급 RAG 서비스 인스턴스 반환"""
    global advanced_rag_service
    if advanced_rag_service is None:
        advanced_rag_service = AdvancedRAGService()
    return advanced_rag_service
