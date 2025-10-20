#!/bin/bash

# Scourt Dev AI Agent - 프론트엔드 중지 스크립트

echo "🛑 Scourt Dev AI Agent 프론트엔드 중지 중..."

# 프론트엔드 프로세스 찾기 및 종료
echo "🔍 프론트엔드 프로세스 확인 중..."

# Node.js 개발 서버 프로세스 찾기
FRONTEND_PID=$(ps aux | grep "npm run dev\|vite\|react-scripts" | grep -v grep | awk '{print $2}')

if [ -n "$FRONTEND_PID" ]; then
    echo "📱 프론트엔드 프로세스 발견: PID $FRONTEND_PID"
    echo "🔄 프로세스 종료 중..."
    kill -TERM $FRONTEND_PID
    
    # 프로세스가 종료될 때까지 대기
    sleep 3
    
    # 강제 종료가 필요한지 확인
    if ps -p $FRONTEND_PID > /dev/null; then
        echo "⚠️  정상 종료 실패, 강제 종료 중..."
        kill -KILL $FRONTEND_PID
        sleep 1
    fi
    
    echo "✅ 프론트엔드 프로세스 종료 완료"
else
    echo "ℹ️  실행 중인 프론트엔드 프로세스가 없습니다."
fi

# 포트 3000 사용 프로세스 확인 및 종료
PORT_3000_PID=$(lsof -ti:3000 2>/dev/null)
if [ -n "$PORT_3000_PID" ]; then
    echo "🔌 포트 3000 사용 프로세스 발견: PID $PORT_3000_PID"
    echo "🔄 포트 3000 프로세스 종료 중..."
    kill -TERM $PORT_3000_PID
    sleep 2
    
    # 강제 종료가 필요한지 확인
    if lsof -ti:3000 > /dev/null 2>&1; then
        echo "⚠️  포트 3000 강제 해제 중..."
        kill -KILL $PORT_3000_PID
    fi
    
    echo "✅ 포트 3000 해제 완료"
fi

echo ""
echo "🎉 프론트엔드 중지 완료!"
echo ""
echo "📋 현재 상태:"
echo "  - 프론트엔드: 중지됨"
echo "  - 백엔드: $(curl -s http://localhost:8000/health > /dev/null && echo "실행 중" || echo "중지됨")"
echo ""
echo "🚀 다시 시작하려면:"
echo "  - 프론트엔드: ./start_frontend.sh"
echo "  - 백엔드: ./start_backend.sh"
echo "  - 전체: ./init.sh"
echo ""
