#!/bin/bash

# Scourt Dev AI Agent - Docker 로그 확인 스크립트

echo "📊 Scourt Dev AI Agent Docker 로그 확인"

# 현재 실행 중인 서비스 확인
echo "🔍 현재 실행 중인 서비스:"
docker-compose ps

echo ""
echo "📋 로그 확인 옵션:"
echo "  1. 모든 서비스 로그"
echo "  2. FastAPI 로그"
echo "  3. PostgreSQL 로그"
echo "  4. Elasticsearch 로그"
echo "  5. Ollama 로그"
echo "  6. Redis 로그"
echo "  7. 실시간 로그 (tail -f)"
echo "  8. 특정 서비스 실시간 로그"
echo ""

read -p "선택하세요 (1-8): " choice

case $choice in
    1)
        echo "📊 모든 서비스 로그 확인 중..."
        docker-compose logs
        ;;
    2)
        echo "⚡ FastAPI 로그 확인 중..."
        docker-compose logs fastapi
        ;;
    3)
        echo "📊 PostgreSQL 로그 확인 중..."
        docker-compose logs postgres
        ;;
    4)
        echo "🔍 Elasticsearch 로그 확인 중..."
        docker-compose logs elasticsearch
        ;;
    5)
        echo "🤖 Ollama 로그 확인 중..."
        docker-compose logs ollama
        ;;
    6)
        echo "🔴 Redis 로그 확인 중..."
        docker-compose logs redis
        ;;
    7)
        echo "📊 실시간 로그 확인 중... (Ctrl+C로 종료)"
        docker-compose logs -f
        ;;
    8)
        echo ""
        echo "📋 서비스 목록:"
        echo "  - fastapi"
        echo "  - postgres"
        echo "  - elasticsearch"
        echo "  - ollama"
        echo "  - redis"
        echo ""
        read -p "서비스명을 입력하세요: " service_name
        echo "📊 $service_name 실시간 로그 확인 중... (Ctrl+C로 종료)"
        docker-compose logs -f $service_name
        ;;
    *)
        echo "❌ 잘못된 선택입니다."
        exit 1
        ;;
esac

echo ""
echo "💡 추가 명령어:"
echo "  - 서비스 상태: docker-compose ps"
echo "  - 서비스 시작: ./docker_up.sh"
echo "  - 서비스 중지: ./docker_down.sh"
echo "  - 서비스 재시작: ./docker_restart.sh"
echo ""
