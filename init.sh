#!/bin/bash

# Scourt Dev AI Agent 초기화 스크립트

echo "🚀 Scourt Dev AI Agent 초기화 시작..."

# 환경 설정 파일 복사
if [ ! -f .env ]; then
    echo "📝 환경 설정 파일 생성 중..."
    cp env.example .env
    echo "✅ .env 파일이 생성되었습니다. 필요에 따라 수정하세요."
fi

# 필요한 디렉토리 생성
echo "📁 필요한 디렉토리 생성 중..."
mkdir -p uploads/documents
mkdir -p uploads/code
mkdir -p uploads/mail
mkdir -p vectorstores
mkdir -p models
mkdir -p logs

# 권한 설정
chmod 755 uploads
chmod 755 vectorstores
chmod 755 models
chmod 755 logs

echo "✅ 디렉토리 생성 완료"

# Docker Compose로 서비스 시작
echo "🐳 Docker 서비스 시작 중..."
docker-compose up -d

echo "⏳ 서비스 시작 대기 중..."
sleep 10

# 서비스 상태 확인
echo "🔍 서비스 상태 확인 중..."

# PostgreSQL 연결 확인
echo "📊 PostgreSQL 연결 확인..."
until docker-compose exec postgres pg_isready -U admin -d scourt; do
    echo "PostgreSQL 시작 대기 중..."
    sleep 2
done
echo "✅ PostgreSQL 연결 성공"

# Elasticsearch 연결 확인
echo "🔍 Elasticsearch 연결 확인..."
until curl -s http://localhost:9200/_cluster/health > /dev/null; do
    echo "Elasticsearch 시작 대기 중..."
    sleep 2
done
echo "✅ Elasticsearch 연결 성공"

# Ollama 연결 확인
echo "🤖 Ollama 연결 확인..."
until curl -s http://localhost:11434/api/tags > /dev/null; do
    echo "Ollama 시작 대기 중..."
    sleep 2
done
echo "✅ Ollama 연결 성공"

# Ollama 모델 다운로드 (선택사항)
echo "📥 Ollama 모델 다운로드 확인..."
if ! curl -s http://localhost:11434/api/tags | grep -q "llama3"; then
    echo "📥 LLaMA3 모델 다운로드 중... (시간이 오래 걸릴 수 있습니다)"
    docker-compose exec ollama ollama pull llama3
    echo "✅ LLaMA3 모델 다운로드 완료"
else
    echo "✅ LLaMA3 모델이 이미 설치되어 있습니다"
fi

# BGE-M3 임베딩 모델 다운로드 (선택사항)
if ! curl -s http://localhost:11434/api/tags | grep -q "bge-m3"; then
    echo "📥 BGE-M3 임베딩 모델 다운로드 중..."
    docker-compose exec ollama ollama pull bge-m3
    echo "✅ BGE-M3 모델 다운로드 완료"
else
    echo "✅ BGE-M3 모델이 이미 설치되어 있습니다"
fi

echo ""
echo "🎉 Scourt Dev AI Agent 초기화 완료!"
echo ""
echo "📋 서비스 접속 정보:"
echo "  - FastAPI 서버: http://localhost:8000"
echo "  - API 문서: http://localhost:8000/api/docs"
echo "  - React 프론트엔드: http://localhost:3000"
echo "  - PostgreSQL: localhost:5432"
echo "  - Elasticsearch: http://localhost:9200"
echo "  - Ollama: http://localhost:11434"
echo ""
echo "🔑 기본 관리자 계정:"
echo "  - 사용자명: admin"
echo "  - 비밀번호: admin123"
echo ""
echo "📚 사용법:"
echo "  1. 웹 브라우저에서 http://localhost:3000 접속"
echo "  2. 관리자 계정으로 로그인"
echo "  3. 시스템 설정 및 사용자 관리"
echo "  4. AI 페르소나와 대화 시작"
echo ""
echo "🛑 서비스 중지: docker-compose down"
echo "📊 로그 확인: docker-compose logs -f"
echo ""
