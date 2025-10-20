#!/bin/bash

# Scourt Dev AI Agent - Docker Compose 서비스 시작 스크립트

echo "🐳 Scourt Dev AI Agent Docker 서비스 시작 중..."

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

# 포트 충돌 확인 및 해결
echo "🔍 포트 충돌 확인 중..."

# Redis 포트 6380 확인
if lsof -i :6380 > /dev/null 2>&1; then
    echo "⚠️  포트 6380 (Redis)가 이미 사용 중입니다."
    echo "🔄 기존 Redis 프로세스를 중지합니다..."
    pkill -f redis-server || true
    sleep 2
fi

# PostgreSQL 포트 5432 확인
if lsof -i :5432 > /dev/null 2>&1; then
    echo "⚠️  포트 5432 (PostgreSQL)가 이미 사용 중입니다."
    echo "🔄 기존 PostgreSQL 프로세스를 중지합니다..."
    pkill -f postgres || true
    sleep 2
fi

# Elasticsearch 포트 9200 확인
if lsof -i :9200 > /dev/null 2>&1; then
    echo "⚠️  포트 9200 (Elasticsearch)가 이미 사용 중입니다."
    echo "🔄 기존 Elasticsearch 프로세스를 중지합니다..."
    pkill -f elasticsearch || true
    sleep 2
fi

# Ollama 포트 11434 확인
if lsof -i :11434 > /dev/null 2>&1; then
    echo "⚠️  포트 11434 (Ollama)가 이미 사용 중입니다."
    echo "🔄 기존 Ollama 프로세스를 중지합니다..."
    pkill -f ollama || true
    sleep 2
fi

echo "✅ 포트 충돌 해결 완료"

# Docker Compose로 모든 서비스 시작
echo "🚀 Docker Compose 서비스 시작 중..."

# 1단계: PostgreSQL 먼저 시작
echo "📊 PostgreSQL 시작 중..."
docker-compose up -d postgres
sleep 5

# 2단계: Redis 시작
echo "🔴 Redis 시작 중..."
docker-compose up -d redis
sleep 3

# 3단계: Elasticsearch 시작
echo "🔍 Elasticsearch 시작 중..."
docker-compose up -d elasticsearch
sleep 10

# 4단계: Ollama 시작
echo "🤖 Ollama 시작 중..."
docker-compose up -d ollama
sleep 5

# 5단계: FastAPI 시작
echo "⚡ FastAPI 시작 중..."
docker-compose up -d fastapi
sleep 5

echo "⏳ 모든 서비스 시작 완료 대기 중..."
sleep 10

# 서비스 상태 확인
echo "🔍 서비스 상태 확인 중..."

# PostgreSQL 연결 확인
echo "📊 PostgreSQL 연결 확인..."
until docker-compose exec postgres pg_isready -U admin -d scourt 2>/dev/null; do
    echo "PostgreSQL 시작 대기 중..."
    sleep 2
done
echo "✅ PostgreSQL 연결 성공"

# Redis 연결 확인
echo "🔴 Redis 연결 확인..."
until docker-compose exec redis redis-cli ping 2>/dev/null; do
    echo "Redis 시작 대기 중..."
    sleep 2
done
echo "✅ Redis 연결 성공"

# Elasticsearch 연결 확인
echo "🔍 Elasticsearch 연결 확인..."
until curl -s http://localhost:9200/_cluster/health > /dev/null 2>&1; do
    echo "Elasticsearch 시작 대기 중..."
    sleep 2
done
echo "✅ Elasticsearch 연결 성공"

# Ollama 연결 확인
echo "🤖 Ollama 연결 확인..."
until curl -s http://localhost:11434/api/tags > /dev/null 2>&1; do
    echo "Ollama 시작 대기 중..."
    sleep 2
done
echo "✅ Ollama 연결 성공"

# FastAPI 서버 확인
echo "⚡ FastAPI 서버 확인..."
until curl -s http://localhost:8000/health > /dev/null 2>&1; do
    echo "FastAPI 서버 시작 대기 중..."
    sleep 2
done
echo "✅ FastAPI 서버 연결 성공"

echo ""
echo "🎉 모든 Docker 서비스 시작 완료!"
echo ""
echo "📋 서비스 접속 정보:"
echo "  - FastAPI 서버: http://localhost:8000"
echo "  - API 문서: http://localhost:8000/api/docs"
echo "  - PostgreSQL: localhost:5432"
echo "  - Elasticsearch: http://localhost:9200"
echo "  - Ollama: http://localhost:11434"
echo "  - Redis: localhost:6380"
echo ""
echo "🔑 기본 관리자 계정:"
echo "  - 사용자명: admin"
echo "  - 비밀번호: admin123"
echo ""
echo "📚 다음 단계:"
echo "  1. ./start_frontend.sh 실행하여 프론트엔드 시작"
echo "  2. 또는 http://localhost:8000/api/docs 에서 API 테스트"
echo ""
echo "🛑 서비스 중지: ./docker_down.sh"
echo "📊 로그 확인: docker-compose logs -f"
echo "📊 서비스 상태: docker-compose ps"
echo ""
