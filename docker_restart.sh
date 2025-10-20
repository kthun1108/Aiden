#!/bin/bash

# Scourt Dev AI Agent - Docker Compose 서비스 재시작 스크립트

echo "🔄 Scourt Dev AI Agent Docker 서비스 재시작 중..."

# 현재 실행 중인 서비스 확인
echo "🔍 현재 실행 중인 서비스 확인..."
docker-compose ps

echo ""
echo "⚠️  다음 서비스들이 재시작됩니다:"
echo "  - FastAPI (포트 8000)"
echo "  - PostgreSQL (포트 5432)"
echo "  - Elasticsearch (포트 9200)"
echo "  - Ollama (포트 11434)"
echo "  - Redis (포트 6380)"
echo ""

# 사용자 확인
read -p "정말로 모든 서비스를 재시작하시겠습니까? (y/n): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "❌ 서비스 재시작을 취소했습니다."
    exit 1
fi

# 1단계: 모든 서비스 중지
echo "🛑 모든 서비스 중지 중..."
docker-compose stop

echo "⏳ 서비스 중지 대기 중..."
sleep 5

# 2단계: 모든 서비스 시작
echo "🚀 모든 서비스 시작 중..."
docker-compose up -d

echo "⏳ 서비스 시작 대기 중..."
sleep 15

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
echo "🎉 모든 Docker 서비스 재시작 완료!"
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
