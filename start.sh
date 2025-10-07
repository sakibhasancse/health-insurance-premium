#!/bin/bash

# Health Insurance Prediction Platform - Quick Start Script
# This script helps you get the platform running quickly with Docker

set -e

echo "🏥 Health Insurance Prediction Platform - Quick Start"
echo "=================================================="

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

echo "✅ Docker and Docker Compose are installed"

# Function to show menu
show_menu() {
    echo ""
    echo "Please choose an option:"
    echo "1. 🚀 Start Production Environment (Recommended)"
    echo "2. 🛠️  Start Development Environment (Hot Reload)"
    echo "3. 🏥 Check Health Status"
    echo "4. 📊 View Container Status"
    echo "5. 📝 View Logs"
    echo "6. 🛑 Stop All Containers"
    echo "7. 🧹 Clean Up (Remove containers and volumes)"
    echo "8. ❌ Exit"
    echo ""
    read -p "Enter your choice (1-8): " choice
}

# Function to start production
start_production() {
    echo "� Fixing database permissions..."
    ./fix-permissions.sh
    
    echo "�🚀 Starting production environment..."
    docker-compose up --build -d
    
    echo "⏳ Waiting for services to be ready..."
    sleep 10
    
    echo "🏥 Checking health..."
    if curl -f http://localhost:5000/api/auth/health &> /dev/null; then
        echo "✅ Backend is healthy!"
    else
        echo "⚠️  Backend might still be starting up..."
    fi
    
    echo ""
    echo "🎉 Production environment is running!"
    echo "Frontend: http://localhost:3000"
    echo "Backend API: http://localhost:5000"
    echo "Health Check: http://localhost:5000/api/auth/health"
}

# Function to start development
start_development() {
    echo "� Fixing database permissions..."
    ./fix-permissions.sh
    
    echo "�🛠️ Starting development environment..."
    docker-compose -f docker-compose.dev.yml up --build -d
    
    echo "⏳ Waiting for services to be ready..."
    sleep 15
    
    echo ""
    echo "🎉 Development environment is running!"
    echo "Frontend: http://localhost:3000 (Hot reload enabled)"
    echo "Backend API: http://localhost:5000 (Auto reload enabled)"
    echo "Health Check: http://localhost:5000/api/auth/health"
    echo ""
    echo "💡 Tip: Edit files in backend/ or frontend/src/ to see live changes!"
}

# Function to check health
check_health() {
    echo "🏥 Checking application health..."
    
    if curl -s http://localhost:5000/api/auth/health | jq . 2>/dev/null; then
        echo "✅ Backend is healthy and responding!"
    else
        echo "❌ Backend is not responding. Check if containers are running."
    fi
    
    if curl -s http://localhost:3000 &> /dev/null; then
        echo "✅ Frontend is accessible!"
    else
        echo "❌ Frontend is not accessible. Check if containers are running."
    fi
}

# Function to view container status
view_status() {
    echo "📊 Container Status:"
    docker-compose ps
    echo ""
    echo "💾 Volume Usage:"
    docker volume ls | grep health-insurance
    echo ""
    echo "🌐 Network Status:"
    docker network ls | grep health-insurance
}

# Function to view logs
view_logs() {
    echo "📝 Recent logs from all services:"
    echo "================================="
    docker-compose logs --tail=50
    echo ""
    read -p "Press Enter to continue..."
}

# Function to stop containers
stop_containers() {
    echo "🛑 Stopping all containers..."
    docker-compose down
    docker-compose -f docker-compose.dev.yml down
    echo "✅ All containers stopped!"
}

# Function to clean up
cleanup() {
    echo "🧹 Cleaning up containers and volumes..."
    echo "⚠️  WARNING: This will remove all data including the database!"
    read -p "Are you sure you want to continue? (y/N): " confirm
    
    if [[ $confirm == [yY] || $confirm == [yY][eE][sS] ]]; then
        docker-compose down -v
        docker-compose -f docker-compose.dev.yml down -v
        docker system prune -f
        echo "✅ Cleanup completed!"
    else
        echo "❌ Cleanup cancelled."
    fi
}

# Main loop
while true; do
    show_menu
    
    case $choice in
        1)
            start_production
            ;;
        2)
            start_development
            ;;
        3)
            check_health
            ;;
        4)
            view_status
            ;;
        5)
            view_logs
            ;;
        6)
            stop_containers
            ;;
        7)
            cleanup
            ;;
        8)
            echo "👋 Goodbye!"
            exit 0
            ;;
        *)
            echo "❌ Invalid option. Please choose 1-8."
            ;;
    esac
    
    echo ""
    read -p "Press Enter to return to menu..."
done