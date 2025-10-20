#!/bin/bash

# Scourt Dev AI Agent - 프론트엔드 시작 스크립트

echo "🚀 Scourt Dev AI Agent 프론트엔드 시작 중..."

# 백엔드 서비스가 실행 중인지 확인
echo "🔍 백엔드 서비스 상태 확인 중..."
if ! curl -s http://localhost:8000/health > /dev/null; then
    echo "❌ 백엔드 서비스가 실행되지 않았습니다."
    echo "📋 다음 중 하나를 선택하세요:"
    echo "  1. ./start_backend.sh 실행하여 백엔드 먼저 시작"
    echo "  2. ./init.sh 실행하여 전체 시스템 시작"
    echo ""
    read -p "백엔드를 먼저 시작하시겠습니까? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "🔄 백엔드 시작 중..."
        ./start_backend.sh
        echo "⏳ 백엔드 시작 완료 대기 중..."
        sleep 10
    else
        echo "❌ 프론트엔드 시작을 취소했습니다."
        exit 1
    fi
fi

echo "✅ 백엔드 서비스 연결 확인 완료"

# 프론트엔드 디렉토리로 이동
cd frontend

# Node.js 의존성 확인 및 설치
if [ ! -d "node_modules" ]; then
    echo "📦 Node.js 의존성 설치 중..."
    npm install
    echo "✅ 의존성 설치 완료"
fi

# 프론트엔드 서버 시작
echo "🌐 프론트엔드 서버 시작 중..."
echo ""
echo "📋 프론트엔드 접속 정보:"
echo "  - React 개발 서버: http://localhost:3000"
echo "  - 백엔드 API: http://localhost:8000"
echo ""
echo "🔑 기본 관리자 계정:"
echo "  - 사용자명: admin"
echo "  - 비밀번호: admin123"
echo ""
echo "💡 사용법:"
echo "  1. 웹 브라우저에서 http://localhost:3000 접속"
echo "  2. 관리자 계정으로 로그인"
echo "  3. AI 페르소나와 대화 시작"
echo ""
echo "🛑 프론트엔드 중지: Ctrl+C 또는 ./stop_frontend.sh"
echo ""

# 개발 서버 실행
npm run dev
