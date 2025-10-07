@echo off
REM Fix database permissions for Docker on Windows

echo 🔧 Fixing database permissions for Docker...

REM Create data directory if it doesn't exist
if not exist ".\data" mkdir ".\data"

REM On Windows with Docker Desktop, permissions should work automatically
echo ✅ Windows detected - Docker Desktop handles permissions automatically

REM Create a placeholder file to ensure the directory exists in Docker
echo. > ".\data\.keep"

echo 🎉 Database directory is ready for Docker!
echo 📁 Location: .\data\
echo 🐳 Database will be created at: .\data\health_insurance.db
pause