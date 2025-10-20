#!/bin/bash

# Scourt Dev AI Agent - Docker 서비스 상태 확인 스크립트

echo "📊 Scourt Dev AI Agent Docker 서비스 상태 확인"
echo "================================================"

# Docker Compose 서비스 상태
echo "🐳 Docker Compose 서비스 상태:"
docker-compose ps

echo ""
echo "🔍 개별 서비스 연결 테스트:"

# PostgreSQL 연결 테스트
echo -n "📊 PostgreSQL (포트 5432): "
if docker-compose exec postgres pg_isready -U admin -d scourt > /dev/null 2>&1; then
    echo "✅ 연결 성공"
else
    echo "❌ 연결 실패"
fi

# Redis 연결 테스트
echo -n "🔴 Redis (포트 6380): "
if docker-compose exec redis redis-cli ping > /dev/null 2>&1; then
    echo "✅ 연결 성공"
else
    echo "❌ 연결 실패"
fi

# Elasticsearch 연결 테스트
echo -n "🔍 Elasticsearch (포트 9200): "
if curl -s http://localhost:9200/_cluster/health > /dev/null 2>&1; then
    echo "✅ 연결 성공"
else
    echo "❌ 연결 실패"
fi

# Ollama 연결 테스트
echo -n "🤖 Ollama (포트 11434): "
if curl -s http://localhost:11434/api/tags > /dev/null 2>&1; then
    echo "✅ 연결 성공"
else
    echo "❌ 연결 실패"
fi

# FastAPI 서버 연결 테스트
echo -n "⚡ FastAPI (포트 8000): "
if curl -s http://localhost:8000/health > /dev/null 2>&1; then
    echo "✅ 연결 성공"
else
    echo "❌ 연결 실패"
fi

# 프론트엔드 연결 테스트
echo -n "🌐 프론트엔드 (포트 3000): "
if curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo "✅ 연결 성공"
else
    echo "❌ 연결 실패"
fi

echo ""
echo "📋 포트 사용 현황:"
echo "=================="

# 포트 사용 현황 확인
for port in 3000 5432 6380 8000 9200 11434; do
    echo -n "포트 $port: "
    if lsof -i :$port > /dev/null 2>&1; then
        process=$(lsof -i :$port | tail -n +2 | awk '{print $1}' | head -1)
        echo "✅ 사용 중 ($process)"
    else
        echo "❌ 사용 안함"
    fi
done

echo ""
echo "💾 Docker 리소스 사용량:"
echo "======================="
docker system df

echo ""
echo "🔧 유용한 명령어:"
echo "================="
echo "  - 서비스 시작: ./docker_up.sh"
echo "  - 서비스 중지: ./docker_down.sh"
echo "  - 서비스 재시작: ./docker_restart.sh"
echo "  - 로그 확인: ./docker_logs.sh"
echo "  - 실시간 로그: docker-compose logs -f"
echo "  - 특정 서비스 로그: docker-compose logs [서비스명]"
echo ""
