#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to check if a port is in use
check_port() {
    local port=$1
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1; then
        return 0  # Port is in use
    else
        return 1  # Port is free
    fi
}

# Function to kill processes on specific ports
kill_port() {
    local port=$1
    local pids=$(lsof -ti:$port 2>/dev/null)
    if [ ! -z "$pids" ]; then
        print_warning "Killing processes on port $port: $pids"
        kill -9 $pids 2>/dev/null
        sleep 2
    fi
}

# Function to start backend
start_backend() {
    print_status "Starting backend server..."
    
    # Check if backend directory exists
    if [ ! -d "backend" ]; then
        print_error "Backend directory not found!"
        exit 1
    fi
    
    # Kill any existing backend processes
    kill_port 8000
    
    # Check if Python is available
    if ! command -v python &> /dev/null; then
        print_error "Python is not installed or not in PATH"
        exit 1
    fi
    
    # Install backend dependencies if needed
    if [ ! -d "backend/venv" ] && [ ! -d "backend/.venv" ]; then
        print_status "Installing backend dependencies..."
        cd backend
        pip install -r requirements.txt
        cd ..
    fi
    
    # Start backend in background
    cd backend
    print_status "Starting backend on http://localhost:8000"
    # Override DATABASE_URL for local development
    DATABASE_URL=sqlite:///./ra_agent.db python main.py &
    BACKEND_PID=$!
    cd ..
    
    # Wait for backend to start
    print_status "Waiting for backend to start..."
    for i in {1..30}; do
        if curl -s http://localhost:8000/health >/dev/null 2>&1; then
            print_success "Backend is running on http://localhost:8000"
            break
        fi
        sleep 1
    done
    
    if [ $i -eq 30 ]; then
        print_error "Backend failed to start within 30 seconds"
        kill $BACKEND_PID 2>/dev/null
        exit 1
    fi
}

# Function to start frontend
start_frontend() {
    print_status "Starting frontend server..."
    
    # Check if frontend directory exists
    if [ ! -d "frontend" ]; then
        print_error "Frontend directory not found!"
        exit 1
    fi
    
    # Kill any existing frontend processes
    kill_port 5173
    
    # Check if Node.js is available
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed or not in PATH"
        exit 1
    fi
    
    # Use the latest Node.js version
    export PATH="/opt/homebrew/bin:$PATH"
    
    # Check if npm is available
    if ! command -v npm &> /dev/null; then
        print_error "npm is not installed or not in PATH"
        exit 1
    fi
    
    # Install frontend dependencies if needed
    if [ ! -d "frontend/node_modules" ]; then
        print_status "Installing frontend dependencies..."
        cd frontend
        npm install
        cd ..
    fi
    
    # Start frontend in background
    cd frontend
    print_status "Starting frontend on http://localhost:5173"
    npm run dev &
    FRONTEND_PID=$!
    cd ..
    
    # Wait for frontend to start
    print_status "Waiting for frontend to start..."
    for i in {1..30}; do
        if curl -s http://localhost:5173 >/dev/null 2>&1; then
            print_success "Frontend is running on http://localhost:5173"
            break
        fi
        sleep 1
    done
    
    if [ $i -eq 30 ]; then
        print_error "Frontend failed to start within 30 seconds"
        kill $FRONTEND_PID 2>/dev/null
        exit 1
    fi
}

# Function to cleanup on exit
cleanup() {
    print_status "Shutting down servers..."
    if [ ! -z "$BACKEND_PID" ]; then
        kill $BACKEND_PID 2>/dev/null
    fi
    if [ ! -z "$FRONTEND_PID" ]; then
        kill $FRONTEND_PID 2>/dev/null
    fi
    kill_port 8000
    kill_port 5173
    print_success "Servers stopped"
    exit 0
}

# Function to show status
show_status() {
    echo ""
    print_status "=== Application Status ==="
    
    if check_port 8000; then
        print_success "Backend: Running on http://localhost:8000"
        echo "  Health: $(curl -s http://localhost:8000/health 2>/dev/null | head -c 100)..."
    else
        print_error "Backend: Not running"
    fi
    
    if check_port 5173; then
        print_success "Frontend: Running on http://localhost:5173"
    else
        print_error "Frontend: Not running"
    fi
    
    echo ""
    print_status "=== Available URLs ==="
    echo "  🌐 Website: http://localhost:5173"
    echo "  🔐 Login: http://localhost:5173/login"
    echo "  📱 App: http://localhost:5173/app"
    echo "  🔧 API: http://localhost:8000"
    echo "  📊 API Docs: http://localhost:8000/docs"
    echo ""
}

# Function to show help
show_help() {
    echo "Usage: $0 [OPTIONS]"
    echo ""
    echo "Options:"
    echo "  start     Start both frontend and backend servers"
    echo "  stop      Stop all servers"
    echo "  restart   Restart all servers"
    echo "  status    Show server status"
    echo "  backend   Start only backend server"
    echo "  frontend  Start only frontend server"
    echo "  help      Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 start     # Start both servers"
    echo "  $0 stop      # Stop all servers"
    echo "  $0 status    # Check server status"
    echo ""
}

# Main script logic
case "${1:-start}" in
    "start")
        print_status "Starting Recruitment Agent Application..."
        echo ""
        
        # Set up signal handlers
        trap cleanup SIGINT SIGTERM
        
        # Start backend
        start_backend
        echo ""
        
        # Start frontend
        start_frontend
        echo ""
        
        # Show status
        show_status
        
        # Keep script running and show logs
        print_status "Both servers are running. Press Ctrl+C to stop."
        print_status "Check the terminal output for server logs."
        echo ""
        
        # Wait for user interrupt
        wait
        ;;
    
    "stop")
        print_status "Stopping all servers..."
        kill_port 8000
        kill_port 5173
        print_success "All servers stopped"
        ;;
    
    "restart")
        print_status "Restarting all servers..."
        kill_port 8000
        kill_port 5173
        sleep 2
        $0 start
        ;;
    
    "status")
        show_status
        ;;
    
    "backend")
        print_status "Starting backend only..."
        start_backend
        echo ""
        print_status "Backend is running. Press Ctrl+C to stop."
        wait
        ;;
    
    "frontend")
        print_status "Starting frontend only..."
        start_frontend
        echo ""
        print_status "Frontend is running. Press Ctrl+C to stop."
        wait
        ;;
    
    "help"|"-h"|"--help")
        show_help
        ;;
    
    *)
        print_error "Unknown option: $1"
        show_help
        exit 1
        ;;
esac


