#!/bin/bash

# Scourt Dev AI Agent - 백엔드 시작 스크립트

echo "🚀 Scourt Dev AI Agent 백엔드 시작 중..."

# 환경 설정 파일 확인
if [ ! -f .env ]; then
    echo "📝 환경 설정 파일 생성 중..."
    cp env.example .env
    echo "✅ .env 파일이 생성되었습니다."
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

# 백엔드 서비스만 시작 (FastAPI, PostgreSQL, Elasticsearch, Redis, Ollama)
echo "🐳 백엔드 서비스 시작 중..."
docker-compose up -d fastapi postgres elasticsearch redis ollama

echo "⏳ 백엔드 서비스 시작 대기 중..."
sleep 15

# 서비스 상태 확인
echo "🔍 백엔드 서비스 상태 확인 중..."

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

# Redis 연결 확인
echo "🔴 Redis 연결 확인..."
until docker-compose exec redis redis-cli ping > /dev/null; do
    echo "Redis 시작 대기 중..."
    sleep 2
done
echo "✅ Redis 연결 성공"

# Ollama 연결 확인
echo "🤖 Ollama 연결 확인..."
until curl -s http://localhost:11434/api/tags > /dev/null; do
    echo "Ollama 시작 대기 중..."
    sleep 2
done
echo "✅ Ollama 연결 성공"

# FastAPI 서버 확인
echo "⚡ FastAPI 서버 확인..."
until curl -s http://localhost:8000/health > /dev/null; do
    echo "FastAPI 서버 시작 대기 중..."
    sleep 2
done
echo "✅ FastAPI 서버 연결 성공"

echo ""
echo "🎉 백엔드 서비스 시작 완료!"
echo ""
echo "📋 백엔드 서비스 접속 정보:"
echo "  - FastAPI 서버: http://localhost:8000"
echo "  - API 문서: http://localhost:8000/api/docs"
echo "  - PostgreSQL: localhost:5432"
echo "  - Elasticsearch: http://localhost:9200"
echo "  - Ollama: http://localhost:11434"
echo "  - Redis: localhost:6379"
echo ""
echo "🔑 기본 관리자 계정:"
echo "  - 사용자명: admin"
echo "  - 비밀번호: admin123"
echo ""
echo "📚 다음 단계:"
echo "  1. ./start_frontend.sh 실행하여 프론트엔드 시작"
echo "  2. 또는 http://localhost:8000/api/docs 에서 API 테스트"
echo ""
echo "🛑 백엔드 중지: ./stop_backend.sh"
echo "📊 로그 확인: docker-compose logs -f fastapi"
echo ""
