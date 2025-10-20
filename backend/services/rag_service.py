"""
RAG 서비스 - Advanced RAG with BGE-M3, BGE-Reranker, Elasticsearch
"""

import httpx
import json
from typing import List, Dict, Any, Optional
from elasticsearch import AsyncElasticsearch
from app.core.config import settings
from app.core.exceptions import AIProcessingError
from app.services.ai_service import AIService


class RAGService:
    """RAG 서비스 클래스"""
    
    def __init__(self):
        self.es_client = AsyncElasticsearch([settings.ELASTICSEARCH_URL])
        self.index_prefix = settings.ELASTICSEARCH_INDEX_PREFIX
        self.ai_service = AIService()
        self.chunk_size = settings.CHUNK_SIZE
        self.chunk_overlap = settings.CHUNK_OVERLAP
        self.top_k = settings.TOP_K_RESULTS
    
    async def create_index(self, system_id: int):
        """Elasticsearch 인덱스 생성"""
        index_name = f"{self.index_prefix}_system_{system_id}"
        
        mapping = {
            "mappings": {
                "properties": {
                    "content": {
                        "type": "text",
                        "analyzer": "korean"
                    },
                    "title": {
                        "type": "text",
                        "analyzer": "korean"
                    },
                    "file_name": {
                        "type": "keyword"
                    },
                    "file_type": {
                        "type": "keyword"
                    },
                    "system_id": {
                        "type": "integer"
                    },
                    "chunk_id": {
                        "type": "keyword"
                    },
                    "embedding": {
                        "type": "dense_vector",
                        "dims": 1024  # BGE-M3 임베딩 차원
                    },
                    "metadata": {
                        "type": "object"
                    },
                    "created_at": {
                        "type": "date"
                    }
                }
            },
            "settings": {
                "number_of_shards": 1,
                "number_of_replicas": 0,
                "analysis": {
                    "analyzer": {
                        "korean": {
                            "type": "custom",
                            "tokenizer": "nori_tokenizer",
                            "filter": ["nori_part_of_speech", "nori_readingform"]
                        }
                    }
                }
            }
        }
        
        try:
            if not await self.es_client.indices.exists(index=index_name):
                await self.es_client.indices.create(index=index_name, body=mapping)
                return True
            return False
        except Exception as e:
            raise AIProcessingError(f"인덱스 생성 실패: {str(e)}")
    
    async def index_document(
        self,
        content: str,
        title: str,
        file_name: str,
        file_type: str,
        system_id: int,
        metadata: Optional[Dict[str, Any]] = None
    ):
        """문서 인덱싱"""
        try:
            # 문서 청킹
            chunks = self._chunk_text(content)
            
            # 각 청크에 대해 임베딩 생성 및 인덱싱
            for i, chunk in enumerate(chunks):
                # BGE-M3 임베딩 생성
                embedding = await self.ai_service.generate_embedding(chunk)
                
                # 문서 메타데이터
                doc_metadata = {
                    "content": chunk,
                    "title": title,
                    "file_name": file_name,
                    "file_type": file_type,
                    "system_id": system_id,
                    "chunk_id": f"{file_name}_{i}",
                    "embedding": embedding,
                    "metadata": metadata or {},
                    "created_at": "now"
                }
                
                # Elasticsearch에 인덱싱
                index_name = f"{self.index_prefix}_system_{system_id}"
                await self.es_client.index(
                    index=index_name,
                    body=doc_metadata,
                    id=f"{file_name}_{i}"
                )
            
            return True
            
        except Exception as e:
            raise AIProcessingError(f"문서 인덱싱 실패: {str(e)}")
    
    async def search_documents(
        self,
        query: str,
        system_id: int,
        top_k: Optional[int] = None
    ) -> List[Dict[str, Any]]:
        """문서 검색"""
        try:
            # 쿼리 임베딩 생성
            query_embedding = await self.ai_service.generate_embedding(query)
            
            # 검색 쿼리 구성
            search_query = {
                "size": top_k or self.top_k,
                "query": {
                    "bool": {
                        "should": [
                            {
                                "script_score": {
                                    "query": {"match_all": {}},
                                    "script": {
                                        "source": "cosineSimilarity(params.query_vector, 'embedding') + 1.0",
                                        "params": {"query_vector": query_embedding}
                                    }
                                }
                            },
                            {
                                "multi_match": {
                                    "query": query,
                                    "fields": ["content^2", "title^1.5"],
                                    "type": "best_fields",
                                    "fuzziness": "AUTO"
                                }
                            }
                        ]
                    }
                },
                "_source": ["content", "title", "file_name", "file_type", "metadata"]
            }
            
            # Elasticsearch 검색 실행
            index_name = f"{self.index_prefix}_system_{system_id}"
            response = await self.es_client.search(
                index=index_name,
                body=search_query
            )
            
            # 결과 처리
            results = []
            for hit in response["hits"]["hits"]:
                results.append({
                    "content": hit["_source"]["content"],
                    "title": hit["_source"]["title"],
                    "file_name": hit["_source"]["file_name"],
                    "file_type": hit["_source"]["file_type"],
                    "score": hit["_score"],
                    "metadata": hit["_source"].get("metadata", {})
                })
            
            return results
            
        except Exception as e:
            raise AIProcessingError(f"문서 검색 실패: {str(e)}")
    
    async def rerank_results(
        self,
        query: str,
        results: List[Dict[str, Any]]
    ) -> List[Dict[str, Any]]:
        """BGE-Reranker를 사용한 결과 재순위화"""
        if not results:
            return results
        
        try:
            # 재순위화를 위한 프롬프트 구성
            rerank_prompt = f"""다음 쿼리에 대해 주어진 문서들을 관련도 순으로 재정렬해주세요.

쿼리: {query}

문서들:
"""
            
            for i, result in enumerate(results):
                rerank_prompt += f"{i+1}. {result['content'][:200]}...\n"
            
            rerank_prompt += """
위 문서들을 쿼리와의 관련도 순으로 재정렬해주세요. 순서만 숫자로 답변해주세요.
예: 3,1,2,4,5"""
            
            # AI를 통한 재순위화
            response = await self.ai_service.generate_response(rerank_prompt)
            
            # 순서 파싱
            try:
                order_str = response["content"].strip()
                order = [int(x.strip()) - 1 for x in order_str.split(",")]
                
                # 결과 재정렬
                reranked_results = []
                for idx in order:
                    if 0 <= idx < len(results):
                        reranked_results.append(results[idx])
                
                return reranked_results
                
            except (ValueError, IndexError):
                # 파싱 실패 시 원본 결과 반환
                return results
                
        except Exception as e:
            # 재순위화 실패 시 원본 결과 반환
            return results
    
    def _chunk_text(self, text: str) -> List[str]:
        """텍스트 청킹"""
        chunks = []
        start = 0
        
        while start < len(text):
            end = start + self.chunk_size
            
            # 청크 끝에서 문장 경계 찾기
            if end < len(text):
                # 마지막 문장 부호 찾기
                last_period = text.rfind('.', start, end)
                last_newline = text.rfind('\n', start, end)
                last_space = text.rfind(' ', start, end)
                
                # 가장 가까운 경계점 선택
                boundary = max(last_period, last_newline, last_space)
                if boundary > start:
                    end = boundary + 1
            
            chunk = text[start:end].strip()
            if chunk:
                chunks.append(chunk)
            
            start = end - self.chunk_overlap
            if start >= len(text):
                break
        
        return chunks
    
    async def delete_document(self, file_name: str, system_id: int):
        """문서 삭제"""
        try:
            index_name = f"{self.index_prefix}_system_{system_id}"
            
            # 해당 파일의 모든 청크 삭제
            query = {
                "query": {
                    "term": {
                        "file_name": file_name
                    }
                }
            }
            
            await self.es_client.delete_by_query(
                index=index_name,
                body=query
            )
            
            return True
            
        except Exception as e:
            raise AIProcessingError(f"문서 삭제 실패: {str(e)}")
    
    async def get_document_stats(self, system_id: int) -> Dict[str, Any]:
        """문서 통계 조회"""
        try:
            index_name = f"{self.index_prefix}_system_{system_id}"
            
            # 인덱스 존재 확인
            if not await self.es_client.indices.exists(index=index_name):
                return {"total_documents": 0, "total_chunks": 0}
            
            # 문서 수 조회
            count_response = await self.es_client.count(index=index_name)
            total_chunks = count_response["count"]
            
            # 고유 파일 수 조회
            agg_query = {
                "size": 0,
                "aggs": {
                    "unique_files": {
                        "cardinality": {
                            "field": "file_name"
                        }
                    }
                }
            }
            
            agg_response = await self.es_client.search(
                index=index_name,
                body=agg_query
            )
            
            total_documents = agg_response["aggregations"]["unique_files"]["value"]
            
            return {
                "total_documents": total_documents,
                "total_chunks": total_chunks
            }
            
        except Exception as e:
            raise AIProcessingError(f"문서 통계 조회 실패: {str(e)}")
    
    async def close(self):
        """Elasticsearch 클라이언트 종료"""
        await self.es_client.close()
