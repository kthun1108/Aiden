"""
LangGraph 기반 문서 처리 서비스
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
import PyPDF2
import docx
import openpyxl
from io import BytesIO

logger = logging.getLogger(__name__)

# 문서 처리 상태 정의
class DocumentProcessingState(TypedDict):
    messages: Annotated[List[BaseMessage], add_messages]
    file_path: str
    file_type: str
    raw_content: str
    processed_content: str
    chunks: List[str]
    metadata: Dict[str, Any]
    vectorstore_result: bool
    error: Optional[str]

class DocumentProcessingService:
    def __init__(self, vectorstore_path: str = "vectorstores/chroma_db"):
        self.vectorstore_path = vectorstore_path
        self.embeddings = SentenceTransformerEmbeddings(
            model_name="sentence-transformers/all-MiniLM-L6-v2"
        )
        self.vectorstore = None
        self.graph = None
        self._setup_vectorstore()
        self._setup_document_processing_graph()
    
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
    
    def _setup_document_processing_graph(self):
        """문서 처리 그래프 설정"""
        
        # 툴 정의
        @tool
        def extract_text_from_pdf(file_path: str) -> str:
            """PDF에서 텍스트 추출"""
            try:
                with open(file_path, 'rb') as file:
                    pdf_reader = PyPDF2.PdfReader(file)
                    text = ""
                    for page in pdf_reader.pages:
                        text += page.extract_text() + "\n"
                return text
            except Exception as e:
                logger.error(f"PDF 텍스트 추출 오류: {e}")
                return f"PDF 텍스트 추출 실패: {e}"
        
        @tool
        def extract_text_from_docx(file_path: str) -> str:
            """DOCX에서 텍스트 추출"""
            try:
                doc = docx.Document(file_path)
                text = ""
                for paragraph in doc.paragraphs:
                    text += paragraph.text + "\n"
                return text
            except Exception as e:
                logger.error(f"DOCX 텍스트 추출 오류: {e}")
                return f"DOCX 텍스트 추출 실패: {e}"
        
        @tool
        def extract_text_from_excel(file_path: str) -> str:
            """Excel에서 텍스트 추출"""
            try:
                workbook = openpyxl.load_workbook(file_path)
                text = ""
                for sheet_name in workbook.sheetnames:
                    sheet = workbook[sheet_name]
                    text += f"=== {sheet_name} ===\n"
                    for row in sheet.iter_rows(values_only=True):
                        row_text = " | ".join([str(cell) if cell is not None else "" for cell in row])
                        if row_text.strip():
                            text += row_text + "\n"
                return text
            except Exception as e:
                logger.error(f"Excel 텍스트 추출 오류: {e}")
                return f"Excel 텍스트 추출 실패: {e}"
        
        @tool
        def chunk_text(text: str, chunk_size: int = 1000, chunk_overlap: int = 200) -> List[str]:
            """텍스트 청킹"""
            try:
                chunks = []
                start = 0
                while start < len(text):
                    end = min(start + chunk_size, len(text))
                    chunk = text[start:end]
                    chunks.append(chunk)
                    start = end - chunk_overlap
                return chunks
            except Exception as e:
                logger.error(f"텍스트 청킹 오류: {e}")
                return [text]
        
        @tool
        def add_to_vectorstore(chunks: List[str], metadata: Dict[str, Any]) -> bool:
            """벡터스토어에 청크 추가"""
            try:
                if not self.vectorstore:
                    return False
                
                metadatas = [metadata.copy() for _ in chunks]
                for i, meta in enumerate(metadatas):
                    meta["chunk_index"] = i
                
                self.vectorstore.add_texts(chunks, metadatas)
                return True
            except Exception as e:
                logger.error(f"벡터스토어 추가 오류: {e}")
                return False
        
        # 툴 노드 생성
        tools = [extract_text_from_pdf, extract_text_from_docx, extract_text_from_excel, chunk_text, add_to_vectorstore]
        tool_node = ToolNode(tools)
        
        # 그래프 노드 정의
        def file_type_detection_node(state: DocumentProcessingState) -> DocumentProcessingState:
            """파일 타입 감지"""
            try:
                file_path = state["file_path"]
                file_extension = Path(file_path).suffix.lower()
                
                if file_extension == '.pdf':
                    state["file_type"] = "pdf"
                elif file_extension == '.docx':
                    state["file_type"] = "docx"
                elif file_extension in ['.xlsx', '.xls']:
                    state["file_type"] = "excel"
                else:
                    state["file_type"] = "unknown"
                
                logger.info(f"파일 타입 감지: {state['file_type']}")
                return state
            except Exception as e:
                logger.error(f"파일 타입 감지 오류: {e}")
                state["error"] = str(e)
                return state
        
        def text_extraction_node(state: DocumentProcessingState) -> DocumentProcessingState:
            """텍스트 추출"""
            try:
                file_path = state["file_path"]
                file_type = state["file_type"]
                
                if file_type == "pdf":
                    state["raw_content"] = extract_text_from_pdf.invoke({"file_path": file_path})
                elif file_type == "docx":
                    state["raw_content"] = extract_text_from_docx.invoke({"file_path": file_path})
                elif file_type == "excel":
                    state["raw_content"] = extract_text_from_excel.invoke({"file_path": file_path})
                else:
                    state["raw_content"] = "지원하지 않는 파일 형식입니다."
                
                logger.info(f"텍스트 추출 완료: {len(state['raw_content'])}자")
                return state
            except Exception as e:
                logger.error(f"텍스트 추출 오류: {e}")
                state["error"] = str(e)
                return state
        
        def text_processing_node(state: DocumentProcessingState) -> DocumentProcessingState:
            """텍스트 전처리"""
            try:
                raw_content = state["raw_content"]
                
                # 간단한 전처리
                processed_content = raw_content.strip()
                processed_content = "\n".join([line.strip() for line in processed_content.split("\n") if line.strip()])
                
                state["processed_content"] = processed_content
                logger.info(f"텍스트 전처리 완료: {len(processed_content)}자")
                return state
            except Exception as e:
                logger.error(f"텍스트 전처리 오류: {e}")
                state["error"] = str(e)
                return state
        
        def chunking_node(state: DocumentProcessingState) -> DocumentProcessingState:
            """텍스트 청킹"""
            try:
                processed_content = state["processed_content"]
                
                chunks = chunk_text.invoke({
                    "text": processed_content,
                    "chunk_size": 1000,
                    "chunk_overlap": 200
                })
                
                state["chunks"] = chunks
                logger.info(f"텍스트 청킹 완료: {len(chunks)}개 청크")
                return state
            except Exception as e:
                logger.error(f"텍스트 청킹 오류: {e}")
                state["error"] = str(e)
                return state
        
        def vectorization_node(state: DocumentProcessingState) -> DocumentProcessingState:
            """벡터화 및 저장"""
            try:
                chunks = state["chunks"]
                metadata = state["metadata"]
                
                success = add_to_vectorstore.invoke({
                    "chunks": chunks,
                    "metadata": metadata
                })
                
                state["vectorstore_result"] = success
                logger.info(f"벡터화 완료: {success}")
                return state
            except Exception as e:
                logger.error(f"벡터화 오류: {e}")
                state["error"] = str(e)
                return state
        
        def completion_node(state: DocumentProcessingState) -> DocumentProcessingState:
            """완료 처리"""
            try:
                file_path = state["file_path"]
                chunks_count = len(state["chunks"])
                success = state["vectorstore_result"]
                
                if success:
                    message = f"문서 '{file_path}' 처리가 완료되었습니다. {chunks_count}개 청크가 벡터스토어에 저장되었습니다."
                else:
                    message = f"문서 '{file_path}' 처리 중 오류가 발생했습니다."
                
                state["messages"].append(AIMessage(content=message))
                return state
            except Exception as e:
                logger.error(f"완료 처리 오류: {e}")
                state["error"] = str(e)
                return state
        
        def error_handler_node(state: DocumentProcessingState) -> DocumentProcessingState:
            """에러 처리"""
            error_msg = state.get("error", "알 수 없는 오류가 발생했습니다.")
            message = f"문서 처리 중 오류가 발생했습니다: {error_msg}"
            state["messages"].append(AIMessage(content=message))
            return state
        
        # 그래프 구성
        workflow = StateGraph(DocumentProcessingState)
        
        # 노드 추가
        workflow.add_node("file_type_detection", file_type_detection_node)
        workflow.add_node("text_extraction", text_extraction_node)
        workflow.add_node("text_processing", text_processing_node)
        workflow.add_node("chunking", chunking_node)
        workflow.add_node("vectorization", vectorization_node)
        workflow.add_node("completion", completion_node)
        workflow.add_node("tools", tool_node)
        workflow.add_node("error_handler", error_handler_node)
        
        # 엣지 정의
        workflow.set_entry_point("file_type_detection")
        workflow.add_edge("file_type_detection", "text_extraction")
        workflow.add_edge("text_extraction", "text_processing")
        workflow.add_edge("text_processing", "chunking")
        workflow.add_edge("chunking", "vectorization")
        workflow.add_edge("vectorization", "completion")
        workflow.add_edge("completion", END)
        workflow.add_edge("error_handler", END)
        
        # 조건부 라우팅
        def should_continue(state: DocumentProcessingState) -> str:
            if state.get("error"):
                return "error_handler"
            return "text_extraction"
        
        workflow.add_conditional_edges("file_type_detection", should_continue)
        
        # 그래프 컴파일
        self.graph = workflow.compile()
        logger.info("문서 처리 LangGraph 설정 완료")
    
    async def process_document(self, file_path: str, metadata: Dict[str, Any] = None) -> Dict[str, Any]:
        """문서 처리"""
        try:
            if metadata is None:
                metadata = {"source": file_path}
            
            initial_state = {
                "messages": [HumanMessage(content=f"문서 처리 요청: {file_path}")],
                "file_path": file_path,
                "file_type": "",
                "raw_content": "",
                "processed_content": "",
                "chunks": [],
                "metadata": metadata,
                "vectorstore_result": False,
                "error": None
            }
            
            # 그래프 실행
            result = await self.graph.ainvoke(initial_state)
            
            return {
                "success": result["vectorstore_result"],
                "chunks_count": len(result["chunks"]),
                "message": result["messages"][-1].content if result["messages"] else "처리 완료",
                "error": result.get("error")
            }
        except Exception as e:
            logger.error(f"문서 처리 오류: {e}")
            return {
                "success": False,
                "chunks_count": 0,
                "message": f"처리 중 오류가 발생했습니다: {e}",
                "error": str(e)
            }

# 전역 인스턴스
document_processing_service = None

def get_document_processing_service() -> DocumentProcessingService:
    """문서 처리 서비스 인스턴스 반환"""
    global document_processing_service
    if document_processing_service is None:
        document_processing_service = DocumentProcessingService()
    return document_processing_service
