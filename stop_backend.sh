#!/bin/bash

# Scourt Dev AI Agent - 백엔드 중지 스크립트

echo "🛑 Scourt Dev AI Agent 백엔드 중지 중..."

# 백엔드 서비스 중지
echo "🐳 백엔드 Docker 서비스 중지 중..."
docker-compose stop fastapi postgres elasticsearch redis ollama

echo "⏳ 서비스 중지 대기 중..."
sleep 5

# 서비스 상태 확인
echo "🔍 백엔드 서비스 상태 확인 중..."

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
echo "🎉 백엔드 중지 완료!"
echo ""
echo "📋 현재 상태:"
echo "  - 백엔드: 중지됨"
echo "  - 프론트엔드: $(curl -s http://localhost:3000 > /dev/null 2>&1 && echo "실행 중" || echo "중지됨")"
echo ""
echo "🚀 다시 시작하려면:"
echo "  - 백엔드: ./start_backend.sh"
echo "  - 프론트엔드: ./start_frontend.sh"
echo "  - 전체: ./init.sh"
echo ""
echo "🗑️  완전 정리 (데이터 삭제):"
echo "  - docker-compose down -v"
echo "  - docker system prune -f"
echo ""
