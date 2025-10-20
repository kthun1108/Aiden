# 🏛️ Scourt Dev AI Agent

폐쇄망 환경을 위한 AI Agent 시스템 - Ollama + LangGraph + Advanced RAG + 멀티모달 AI

## 📋 개요

Scourt Dev AI Agent는 대한민국 대법원의 개발자를 위한 AI 어시스턴트 시스템입니다. 폐쇄망 환경에서 완전히 동작하며, Ollama 기반의 LLM과 LangGraph를 활용한 Advanced RAG 기술로 다양한 업무를 지원합니다.

## ✨ 주요 기능

### 🤖 AI 페르소나

- 멀티모달 AI (텍스트, 이미지, 음성)
- 화상 대화 느낌의 가상 인물
- 일반 대화 vs Agentic AI 모드
- 시스템별 특화 AI

### 📧 메일 분석

- .eml 파일 다중 업로드
- 메일 내용 분석 및 회신 초안 생성
- 초안 저장 및 불러오기

### 📝 보고서/회의록 작성

- AI 기반 보고서/회의록 초안 생성
- 시스템별/사용자별 관리
- 초안 저장 및 수정

### 🔍 LangGraph 기반 Advanced RAG

- **LangGraph 워크플로우**: 상태 기반 그래프로 복잡한 RAG 파이프라인 구성
- **고급 검색 전략**: 의미적 검색, 하이브리드 검색, 컨텍스트 정제
- **문서 처리 파이프라인**: PDF, DOCX, Excel 자동 텍스트 추출 및 벡터화
- **ChromaDB 벡터스토어**: 고성능 벡터 검색 및 지속성 저장
- **시스템별 문서 분리 관리**: 다중 테넌트 지원

### 💻 코드 분석

- 코드 구조 및 설계 분석
- 의존성 관계 확인
- 사용자 수정 가능한 분석 결과

### 🗄️ SQL 생성

- 자연어 → SQL 변환
- 시스템별 DB 스키마 지원
- PK/FK 자동 판단 및 수정

### 📅 스케줄 관리

- 개인/전체 일정 관리
- 중요 일정 등록
- 대시보드 위젯

### ⚙️ 관리/설정

- 시스템 추가/삭제
- 사용자 관리
- 서버 상태 모니터링

## 🏗️ 시스템 아키텍처

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Frontend │    │   FastAPI Backend │    │   Ollama LLM    │
│   (TypeScript)   │◄──►│   (Python)       │◄──►│   (LLaMA3)      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                                ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   PostgreSQL    │    │  Elasticsearch  │    │     Redis       │
│   (Database)    │◄──►│   (RAG Search)  │◄──►│   (Cache)       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🚀 빠른 시작

### 1. 저장소 클론

```bash
git clone <repository-url>
cd ScourtDevAI
```

### 2. 전체 시스템 시작 (권장)

```bash
./init.sh
```

### 3. 개별 서비스 시작

```bash
# 백엔드만 시작
./start_backend.sh

# 프론트엔드만 시작 (백엔드 실행 후)
./start_frontend.sh
```

### 4. 서비스 중지

```bash
# 프론트엔드 중지
./stop_frontend.sh

# 백엔드 중지
./stop_backend.sh

# Docker 서비스 중지
./docker_down.sh
```

### 5. Docker 관리

```bash
# Docker 서비스 시작
./docker_up.sh

# Docker 서비스 중지
./docker_down.sh

# Docker 서비스 재시작
./docker_restart.sh

# Docker 로그 확인
./docker_logs.sh

# Docker 상태 확인
./docker_status.sh
```

### 6. 서비스 접속

- **프론트엔드**: http://localhost:3000
- **API 문서**: http://localhost:8000/api/docs
- **관리자 계정**: admin / admin123

## 🐳 Docker 구성

### 서비스 목록

- **FastAPI**: 백엔드 API 서버 (포트 8000)
- **React**: 프론트엔드 (포트 3000)
- **PostgreSQL**: 데이터베이스 (포트 5432)
- **Elasticsearch**: RAG 검색 엔진 (포트 9200)
- **Ollama**: LLM 서버 (포트 11434)
- **Redis**: 캐시 서버 (포트 6379)

### Docker Compose 명령어

```bash
# 서비스 시작
docker-compose up -d

# 서비스 중지
docker-compose down

# 로그 확인
docker-compose logs -f

# 특정 서비스 재시작
docker-compose restart fastapi
```

## 📁 프로젝트 구조

```
ScourtDevAI/
├── backend/               # FastAPI 백엔드
│   ├── api/              # API 라우터
│   ├── core/             # 핵심 설정
│   ├── models/           # 데이터베이스 모델
│   ├── schemas/          # Pydantic 스키마
│   ├── services/         # 비즈니스 로직
│   └── main.py          # 메인 애플리케이션
├── frontend/             # React 프론트엔드
├── docker/              # Docker 설정
├── uploads/             # 업로드 파일
├── vectorstores/        # 벡터 저장소
├── models/              # AI 모델
├── docker-compose.yml   # Docker Compose 설정
├── requirements.txt     # Python 의존성
├── init.sh             # 전체 시스템 초기화
├── start_backend.sh    # 백엔드 시작
├── start_frontend.sh   # 프론트엔드 시작
├── stop_backend.sh     # 백엔드 중지
├── stop_frontend.sh    # 프론트엔드 중지
├── docker_up.sh        # Docker 서비스 시작
├── docker_down.sh      # Docker 서비스 중지
├── docker_restart.sh   # Docker 서비스 재시작
├── docker_logs.sh      # Docker 로그 확인
└── docker_status.sh    # Docker 상태 확인
```

## 🔧 환경 설정

### 환경 변수

```bash
# 데이터베이스
DATABASE_URL=postgresql://admin:admin@localhost:5432/scourt

# Ollama
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=llama3

# Elasticsearch
ELASTICSEARCH_URL=http://localhost:9200

# JWT
SECRET_KEY=your-secret-key
```

### 지원 파일 형식

- **문서**: PDF, DOCX, TXT, XLSX
- **코드**: Python, JavaScript, TypeScript, Java, C++, C, Go, Rust
- **메일**: EML

## 📊 시스템 요구사항

### 최소 요구사항

- **CPU**: 4코어 이상
- **RAM**: 8GB 이상
- **저장공간**: 20GB 이상
- **Docker**: 20.10 이상
- **Docker Compose**: 2.0 이상

### 권장 요구사항

- **CPU**: 8코어 이상
- **RAM**: 16GB 이상
- **저장공간**: 50GB 이상
- **GPU**: CUDA 지원 (선택사항)

## 🚀 LangGraph API 사용법

### 기본 LangGraph 쿼리

```bash
# 기본 쿼리 처리
curl -X POST "http://localhost:8000/api/langgraph/query" \
  -H "Content-Type: application/json" \
  -d '{"query": "법률 문서에서 계약 관련 조항을 찾아주세요"}'
```

### 고급 RAG 쿼리

```bash
# 고급 RAG 쿼리 (자동 검색 전략)
curl -X POST "http://localhost:8000/api/advanced-rag/query" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "판례에서 계약 해지 관련 내용을 찾아주세요",
    "search_type": "auto",
    "max_documents": 5
  }'

# 하이브리드 검색
curl -X POST "http://localhost:8000/api/advanced-rag/query" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "법률 조항",
    "search_type": "hybrid"
  }'
```

### 문서 업로드 및 처리

```bash
# 단일 문서 업로드
curl -X POST "http://localhost:8000/api/document-processing/upload" \
  -F "file=@document.pdf" \
  -F 'metadata={"source": "legal_docs", "category": "contracts"}'

# 기존 파일 처리
curl -X POST "http://localhost:8000/api/document-processing/process" \
  -H "Content-Type: application/json" \
  -d '{
    "file_path": "/path/to/document.pdf",
    "metadata": {"source": "legal_docs"}
  }'

# 배치 처리
curl -X POST "http://localhost:8000/api/document-processing/batch-process" \
  -H "Content-Type: application/json" \
  -d '{
    "file_paths": ["/path/to/doc1.pdf", "/path/to/doc2.docx"],
    "metadata": {"source": "batch_upload"}
  }'
```

### 서비스 상태 확인

```bash
# LangGraph 서비스 상태
curl "http://localhost:8000/api/langgraph/health"

# 고급 RAG 서비스 상태
curl "http://localhost:8000/api/advanced-rag/health"

# 문서 처리 서비스 상태
curl "http://localhost:8000/api/document-processing/health"
```

### LangGraph 워크플로우

1. **쿼리 분석**: 사용자 질문을 분석하여 최적의 검색 전략 결정
2. **문서 검색**: 의미적/하이브리드 검색으로 관련 문서 추출
3. **컨텍스트 정제**: 검색된 문서를 쿼리에 맞게 정제 및 요약
4. **응답 생성**: 정제된 컨텍스트를 바탕으로 최종 답변 생성

## 🔐 보안

### 폐쇄망 환경

- 외부 API 호출 없음
- 모든 AI 모델 로컬 실행
- 데이터 외부 전송 없음

### 인증 및 권한

- JWT 기반 인증
- 사용자/관리자 권한 분리
- 시스템별 접근 제어

## 📚 API 문서

### 주요 엔드포인트

- `POST /api/v1/auth/login` - 로그인
- `GET /api/v1/ai/systems` - 시스템 목록
- `POST /api/v1/ai/chat` - AI 채팅
- `POST /api/v1/mail/analyze` - 메일 분석
- `POST /api/v1/rag/search` - 문서 검색
- `POST /api/v1/sql/generate` - SQL 생성

자세한 API 문서는 http://localhost:8000/api/docs 에서 확인할 수 있습니다.

## 🛠️ 개발 가이드

### 백엔드 개발

```bash
# 가상환경 생성
python -m venv venv
source venv/bin/activate  # Linux/Mac
# venv\Scripts\activate  # Windows

# 의존성 설치
pip install -r requirements.txt

# 개발 서버 실행
uvicorn app.main:app --reload
```

### 프론트엔드 개발

```bash
cd frontend
npm install
npm run dev
```

## 🐛 문제 해결

### 일반적인 문제

1. **포트 충돌**: docker-compose.yml에서 포트 변경
2. **메모리 부족**: Docker 메모리 할당량 증가
3. **모델 다운로드 실패**: 네트워크 연결 확인

### 로그 확인

```bash
# 전체 로그
docker-compose logs

# 특정 서비스 로그
docker-compose logs fastapi
docker-compose logs ollama
```

## 📞 지원

### 기술 지원

- 이슈 트래커: GitHub Issues
- 문서: 프로젝트 Wiki
- 이메일: support@scourt.go.kr

### 버전 정보

- **현재 버전**: 1.0.0
- **최종 업데이트**: 2025.01
- **호환성**: Python 3.11+, Node.js 18+

## 📄 라이선스

이 프로젝트는 대한민국 대법원의 내부 사용을 위한 것입니다.

---

**🏛️ Scourt Dev AI Agent** - 폐쇄망 환경의 AI 혁신
