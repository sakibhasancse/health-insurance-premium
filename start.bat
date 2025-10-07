@echo off
REM Health Insurance Prediction Platform - Quick Start Script (Windows)
REM This script helps you get the platform running quickly with Docker

title Health Insurance Prediction Platform

echo 🏥 Health Insurance Prediction Platform - Quick Start
echo ==================================================

REM Check if Docker is installed
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not installed. Please install Docker Desktop first.
    pause
    exit /b 1
)

docker-compose --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker Compose is not installed. Please install Docker Desktop first.
    pause
    exit /b 1
)

echo ✅ Docker and Docker Compose are installed

:menu
echo.
echo Please choose an option:
echo 1. 🚀 Start Production Environment (Recommended)
echo 2. 🛠️  Start Development Environment (Hot Reload)
echo 3. 🏥 Check Health Status
echo 4. 📊 View Container Status
echo 5. 📝 View Logs
echo 6. 🛑 Stop All Containers
echo 7. 🧹 Clean Up (Remove containers and volumes)
echo 8. ❌ Exit
echo.
set /p choice="Enter your choice (1-8): "

if "%choice%"=="1" goto start_production
if "%choice%"=="2" goto start_development
if "%choice%"=="3" goto check_health
if "%choice%"=="4" goto view_status
if "%choice%"=="5" goto view_logs
if "%choice%"=="6" goto stop_containers
if "%choice%"=="7" goto cleanup
if "%choice%"=="8" goto exit
echo ❌ Invalid option. Please choose 1-8.
goto menu

:start_production
echo � Fixing database permissions...
call fix-permissions.bat

echo �🚀 Starting production environment...
docker-compose up --build -d

echo ⏳ Waiting for services to be ready...
timeout /t 10 /nobreak >nul

echo 🏥 Checking health...
curl -f http://localhost:5000/api/auth/health >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Backend is healthy!
) else (
    echo ⚠️  Backend might still be starting up...
)

echo.
echo 🎉 Production environment is running!
echo Frontend: http://localhost:3000
echo Backend API: http://localhost:5000
echo Health Check: http://localhost:5000/api/auth/health
goto menu_wait

:start_development
echo � Fixing database permissions...
call fix-permissions.bat

echo �🛠️ Starting development environment...
docker-compose -f docker-compose.dev.yml up --build -d

echo ⏳ Waiting for services to be ready...
timeout /t 15 /nobreak >nul

echo.
echo 🎉 Development environment is running!
echo Frontend: http://localhost:3000 (Hot reload enabled)
echo Backend API: http://localhost:5000 (Auto reload enabled)
echo Health Check: http://localhost:5000/api/auth/health
echo.
echo 💡 Tip: Edit files in backend/ or frontend/src/ to see live changes!
goto menu_wait

:check_health
echo 🏥 Checking application health...

curl -s http://localhost:5000/api/auth/health >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Backend is healthy and responding!
) else (
    echo ❌ Backend is not responding. Check if containers are running.
)

curl -s http://localhost:3000 >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Frontend is accessible!
) else (
    echo ❌ Frontend is not accessible. Check if containers are running.
)
goto menu_wait

:view_status
echo 📊 Container Status:
docker-compose ps
echo.
echo 💾 Volume Usage:
docker volume ls | findstr health-insurance
echo.
echo 🌐 Network Status:
docker network ls | findstr health-insurance
goto menu_wait

:view_logs
echo 📝 Recent logs from all services:
echo =================================
docker-compose logs --tail=50
echo.
pause
goto menu

:stop_containers
echo 🛑 Stopping all containers...
docker-compose down
docker-compose -f docker-compose.dev.yml down
echo ✅ All containers stopped!
goto menu_wait

:cleanup
echo 🧹 Cleaning up containers and volumes...
echo ⚠️  WARNING: This will remove all data including the database!
set /p confirm="Are you sure you want to continue? (y/N): "

if /i "%confirm%"=="y" (
    docker-compose down -v
    docker-compose -f docker-compose.dev.yml down -v
    docker system prune -f
    echo ✅ Cleanup completed!
) else (
    echo ❌ Cleanup cancelled.
)
goto menu_wait

:menu_wait
echo.
pause
goto menu

:exit
echo 👋 Goodbye!
pause
exit /b 0