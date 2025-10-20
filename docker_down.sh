#!/bin/bash

# Scourt Dev AI Agent - Docker Compose 서비스 중지 스크립트

echo "🛑 Scourt Dev AI Agent Docker 서비스 중지 중..."

# 현재 실행 중인 서비스 확인
echo "🔍 현재 실행 중인 서비스 확인..."
docker-compose ps

echo ""
echo "⚠️  다음 서비스들이 중지됩니다:"
echo "  - FastAPI (포트 8000)"
echo "  - PostgreSQL (포트 5432)"
echo "  - Elasticsearch (포트 9200)"
echo "  - Ollama (포트 11434)"
echo "  - Redis (포트 6380)"
echo ""

# 사용자 확인
read -p "정말로 모든 서비스를 중지하시겠습니까? (y/n): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "❌ 서비스 중지를 취소했습니다."
    exit 1
fi

# Docker Compose 서비스 중지
echo "🐳 Docker Compose 서비스 중지 중..."

# 1단계: FastAPI 중지
echo "⚡ FastAPI 중지 중..."
docker-compose stop fastapi

# 2단계: Ollama 중지
echo "🤖 Ollama 중지 중..."
docker-compose stop ollama

# 3단계: Elasticsearch 중지
echo "🔍 Elasticsearch 중지 중..."
docker-compose stop elasticsearch

# 4단계: Redis 중지
echo "🔴 Redis 중지 중..."
docker-compose stop redis

# 5단계: PostgreSQL 중지
echo "📊 PostgreSQL 중지 중..."
docker-compose stop postgres

echo "⏳ 서비스 중지 대기 중..."
sleep 5

# 서비스 상태 확인
echo "🔍 서비스 중지 상태 확인 중..."

# PostgreSQL 중지 확인
if ! docker-compose exec postgres pg_isready -U admin -d scourt > /dev/null 2>&1; then
    echo "✅ PostgreSQL 중지됨"
else
    echo "⚠️  PostgreSQL이 아직 실행 중입니다."
fi

# Elasticsearch 중지 확인
if ! curl -s http://localhost:9200/_cluster/health > /dev/null 2>&1; then
    echo "✅ Elasticsearch 중지됨"
else
    echo "⚠️  Elasticsearch가 아직 실행 중입니다."
fi

# Redis 중지 확인
if ! docker-compose exec redis redis-cli ping > /dev/null 2>&1; then
    echo "✅ Redis 중지됨"
else
    echo "⚠️  Redis가 아직 실행 중입니다."
fi

# Ollama 중지 확인
if ! curl -s http://localhost:11434/api/tags > /dev/null 2>&1; then
    echo "✅ Ollama 중지됨"
else
    echo "⚠️  Ollama가 아직 실행 중입니다."
fi

# FastAPI 서버 중지 확인
if ! curl -s http://localhost:8000/health > /dev/null 2>&1; then
    echo "✅ FastAPI 서버 중지됨"
else
    echo "⚠️  FastAPI 서버가 아직 실행 중입니다."
fi

echo ""
echo "🎉 Docker 서비스 중지 완료!"
echo ""
echo "📋 현재 상태:"
echo "  - Docker 서비스: 중지됨"
echo "  - 프론트엔드: $(curl -s http://localhost:3000 > /dev/null 2>&1 && echo "실행 중" || echo "중지됨")"
echo ""
echo "🚀 다시 시작하려면:"
echo "  - Docker 서비스: ./docker_up.sh"
echo "  - 백엔드: ./start_backend.sh"
echo "  - 프론트엔드: ./start_frontend.sh"
echo "  - 전체: ./init.sh"
echo ""
echo "🗑️  완전 정리 옵션:"
echo "  - 컨테이너만 중지: docker-compose stop"
echo "  - 컨테이너 + 네트워크 삭제: docker-compose down"
echo "  - 컨테이너 + 네트워크 + 볼륨 삭제: docker-compose down -v"
echo "  - 모든 Docker 리소스 정리: docker system prune -f"
echo ""
