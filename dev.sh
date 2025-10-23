#!/bin/bash

# Quick development script for Recruitment Agent
# This script starts both frontend and backend with minimal output

echo "🚀 Starting Recruitment Agent Development Environment..."

# Kill existing processes
echo "🧹 Cleaning up existing processes..."
lsof -ti:8000 | xargs kill -9 2>/dev/null || true
lsof -ti:5173 | xargs kill -9 2>/dev/null || true

# Start backend
echo "🔧 Starting backend server..."
cd backend
python main.py > ../backend.log 2>&1 &
BACKEND_PID=$!
cd ..

# Start frontend
echo "🎨 Starting frontend server..."
cd frontend
npm run dev > ../frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..

# Wait a moment for servers to start
sleep 3

echo ""
echo "✅ Development servers started!"
echo ""
echo "🌐 Website: http://localhost:5173"
echo "🔐 Login: http://localhost:5173/login"
echo "📱 App: http://localhost:5173/app"
echo "🔧 API: http://localhost:8000"
echo "📊 API Docs: http://localhost:8000/docs"
echo ""
echo "📝 Logs:"
echo "  Backend: tail -f backend.log"
echo "  Frontend: tail -f frontend.log"
echo ""
echo "🛑 To stop: kill $BACKEND_PID $FRONTEND_PID"
echo ""

# Keep script running
wait


