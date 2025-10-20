"""
LangGraph 기반 AI 서비스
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

logger = logging.getLogger(__name__)

# 상태 정의
class GraphState(TypedDict):
    messages: Annotated[List[BaseMessage], add_messages]
    documents: List[Dict[str, Any]]
    context: str
    final_answer: str
    error: Optional[str]

class LangGraphService:
    def __init__(self, vectorstore_path: str = None):
        self.vectorstore_path = vectorstore_path
        self.embeddings = SentenceTransformerEmbeddings(
            model_name="sentence-transformers/all-MiniLM-L6-v2"
        )
        self.vectorstore = None
        self.graph = None
        self._setup_vectorstore()
        self._setup_graph()
    
    def _setup_vectorstore(self):
        """벡터스토어 초기화"""
        try:
            if self.vectorstore_path:
                self.vectorstore = Chroma(
                    persist_directory=self.vectorstore_path,
                    embedding_function=self.embeddings
                )
                logger.info("벡터스토어 로드 완료")
            else:
                logger.warning("벡터스토어 경로가 설정되지 않음")
        except Exception as e:
            logger.error(f"벡터스토어 초기화 실패: {e}")
    
    def _setup_graph(self):
        """LangGraph 설정"""
        # 툴 정의
        @tool
        def search_documents(query: str) -> str:
            """문서 검색 툴"""
            if not self.vectorstore:
                return "벡터스토어가 초기화되지 않았습니다."
            
            try:
                docs = self.vectorstore.similarity_search(query, k=5)
                if docs:
                    return "\n\n".join([doc.page_content for doc in docs])
                else:
                    return "관련 문서를 찾을 수 없습니다."
            except Exception as e:
                logger.error(f"문서 검색 오류: {e}")
                return f"문서 검색 중 오류가 발생했습니다: {e}"
        
        @tool
        def get_context_info() -> str:
            """컨텍스트 정보 조회"""
            return "현재 시스템은 법률 문서 분석 및 질의응답을 지원합니다."
        
        # 툴 노드 생성
        tools = [search_documents, get_context_info]
        tool_node = ToolNode(tools)
        
        # 그래프 노드 정의
        def retrieve_node(state: GraphState) -> GraphState:
            """문서 검색 노드"""
            try:
                last_message = state["messages"][-1]
                if isinstance(last_message, HumanMessage):
                    query = last_message.content
                    
                    # 문서 검색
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
        
        def generate_node(state: GraphState) -> GraphState:
            """응답 생성 노드"""
            try:
                context = state.get("context", "")
                last_message = state["messages"][-1]
                
                if isinstance(last_message, HumanMessage):
                    user_query = last_message.content
                    
                    # 간단한 응답 생성 (실제로는 LLM 호출)
                    if context:
                        response = f"검색된 문서를 바탕으로 답변드리겠습니다:\n\n{context[:500]}..."
                    else:
                        response = "죄송합니다. 관련 문서를 찾을 수 없습니다."
                    
                    state["final_answer"] = response
                    state["messages"].append(AIMessage(content=response))
                
                return state
            except Exception as e:
                logger.error(f"응답 생성 노드 오류: {e}")
                state["error"] = str(e)
                return state
        
        def error_handler_node(state: GraphState) -> GraphState:
            """에러 처리 노드"""
            error_msg = state.get("error", "알 수 없는 오류가 발생했습니다.")
            state["final_answer"] = f"오류가 발생했습니다: {error_msg}"
            state["messages"].append(AIMessage(content=state["final_answer"]))
            return state
        
        # 그래프 구성
        workflow = StateGraph(GraphState)
        
        # 노드 추가
        workflow.add_node("retrieve", retrieve_node)
        workflow.add_node("generate", generate_node)
        workflow.add_node("tools", tool_node)
        workflow.add_node("error_handler", error_handler_node)
        
        # 엣지 정의
        workflow.set_entry_point("retrieve")
        workflow.add_edge("retrieve", "generate")
        workflow.add_edge("generate", END)
        workflow.add_edge("error_handler", END)
        
        # 조건부 라우팅 (에러 발생 시)
        def should_continue(state: GraphState) -> str:
            if state.get("error"):
                return "error_handler"
            return "generate"
        
        workflow.add_conditional_edges("retrieve", should_continue)
        
        # 그래프 컴파일
        self.graph = workflow.compile()
        logger.info("LangGraph 설정 완료")
    
    async def process_query(self, query: str) -> Dict[str, Any]:
        """쿼리 처리"""
        try:
            initial_state = {
                "messages": [HumanMessage(content=query)],
                "documents": [],
                "context": "",
                "final_answer": "",
                "error": None
            }
            
            # 그래프 실행
            result = await self.graph.ainvoke(initial_state)
            
            return {
                "answer": result.get("final_answer", ""),
                "context": result.get("context", ""),
                "documents": result.get("documents", []),
                "error": result.get("error")
            }
        except Exception as e:
            logger.error(f"쿼리 처리 오류: {e}")
            return {
                "answer": f"처리 중 오류가 발생했습니다: {e}",
                "context": "",
                "documents": [],
                "error": str(e)
            }
    
    def add_documents(self, documents: List[str], metadatas: List[Dict] = None):
        """문서 추가"""
        if not self.vectorstore:
            logger.error("벡터스토어가 초기화되지 않음")
            return False
        
        try:
            if metadatas is None:
                metadatas = [{}] * len(documents)
            
            self.vectorstore.add_texts(documents, metadatas)
            logger.info(f"{len(documents)}개 문서 추가 완료")
            return True
        except Exception as e:
            logger.error(f"문서 추가 오류: {e}")
            return False

# 전역 인스턴스
langgraph_service = None

def get_langgraph_service() -> LangGraphService:
    """LangGraph 서비스 인스턴스 반환"""
    global langgraph_service
    if langgraph_service is None:
        langgraph_service = LangGraphService()
    return langgraph_service
