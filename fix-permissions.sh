#!/bin/bash

# Fix database permissions for Docker
# This script ensures the data directory has proper permissions for SQLite in Docker

echo "🔧 Fixing database permissions for Docker..."

# Create data directory if it doesn't exist
mkdir -p ./data

# Fix permissions (Linux/Mac)
if [[ "$OSTYPE" == "linux-gnu"* ]] || [[ "$OSTYPE" == "darwin"* ]]; then
    chmod 777 ./data
    echo "✅ Permissions fixed for Linux/Mac"
elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "win32" ]]; then
    # On Windows with Docker Desktop, this should work automatically
    echo "✅ Windows detected - Docker Desktop should handle permissions automatically"
else
    echo "⚠️ Unknown OS - you may need to manually fix permissions"
fi

# Create a placeholder file to ensure the directory exists in Docker
touch ./data/.keep

echo "🎉 Database directory is ready for Docker!"
echo "📁 Location: ./data/"
echo "🐳 Database will be created at: ./data/health_insurance.db"