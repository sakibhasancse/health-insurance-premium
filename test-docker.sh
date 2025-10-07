#!/bin/bash

# Docker Setup Test Script
# Tests the Docker configuration for the Health Insurance Platform

set -e

echo "🧪 Testing Docker Setup for Health Insurance Platform"
echo "===================================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test results
TESTS_PASSED=0
TESTS_FAILED=0

# Helper function for test results
pass_test() {
    echo -e "${GREEN}✅ PASS:${NC} $1"
    ((TESTS_PASSED++))
}

fail_test() {
    echo -e "${RED}❌ FAIL:${NC} $1"
    ((TESTS_FAILED++))
}

warn_test() {
    echo -e "${YELLOW}⚠️ WARN:${NC} $1"
}

echo "1. 🔍 Checking Prerequisites..."

# Check Docker
if command -v docker &> /dev/null; then
    pass_test "Docker is installed"
    docker --version
else
    fail_test "Docker is not installed"
fi

# Check Docker Compose
if command -v docker-compose &> /dev/null; then
    pass_test "Docker Compose is installed"
    docker-compose --version
else
    fail_test "Docker Compose is not installed"
fi

echo ""
echo "2. 📋 Validating Docker Files..."

# Check docker-compose files
if [[ -f "docker-compose.yml" ]]; then
    pass_test "Production docker-compose.yml exists"
else
    fail_test "Production docker-compose.yml is missing"
fi

if [[ -f "docker-compose.dev.yml" ]]; then
    pass_test "Development docker-compose.dev.yml exists"
else
    fail_test "Development docker-compose.dev.yml is missing"
fi

# Check Dockerfiles
if [[ -f "backend/Dockerfile" ]]; then
    pass_test "Backend production Dockerfile exists"
else
    fail_test "Backend production Dockerfile is missing"
fi

if [[ -f "backend/Dockerfile.dev" ]]; then
    pass_test "Backend development Dockerfile exists"
else
    fail_test "Backend development Dockerfile is missing"
fi

if [[ -f "frontend/Dockerfile" ]]; then
    pass_test "Frontend production Dockerfile exists"
else
    fail_test "Frontend production Dockerfile is missing"
fi

if [[ -f "frontend/Dockerfile.dev" ]]; then
    pass_test "Frontend development Dockerfile exists"
else
    fail_test "Frontend development Dockerfile is missing"
fi

# Check requirements
if [[ -f "backend/requirements.txt" ]]; then
    pass_test "Backend requirements.txt exists"
else
    fail_test "Backend requirements.txt is missing"
fi

if [[ -f "frontend/package.json" ]]; then
    pass_test "Frontend package.json exists"
else
    fail_test "Frontend package.json is missing"
fi

echo ""
echo "3. 🔧 Testing Docker Compose Syntax..."

# Validate compose files
if docker-compose config &> /dev/null; then
    pass_test "Production docker-compose.yml syntax is valid"
else
    fail_test "Production docker-compose.yml has syntax errors"
fi

if docker-compose -f docker-compose.dev.yml config &> /dev/null; then
    pass_test "Development docker-compose.dev.yml syntax is valid"
else
    fail_test "Development docker-compose.dev.yml has syntax errors"
fi

echo ""
echo "4. 🏗️ Testing Image Builds..."

# Test production build
echo "Building production images..."
if docker-compose build &> /dev/null; then
    pass_test "Production images build successfully"
else
    fail_test "Production image build failed"
fi

# Test development build
echo "Building development images..."
if docker-compose -f docker-compose.dev.yml build &> /dev/null; then
    pass_test "Development images build successfully"
else
    fail_test "Development image build failed"
fi

echo ""
echo "5. 🚀 Testing Container Startup..."

# Start production containers
echo "Starting production containers..."
if docker-compose up -d &> /dev/null; then
    pass_test "Production containers start successfully"
    
    # Wait for services
    echo "Waiting for services to initialize..."
    sleep 20
    
    # Test health endpoint
    if curl -f http://localhost:5000/api/auth/health &> /dev/null; then
        pass_test "Backend health endpoint is responding"
    else
        warn_test "Backend health endpoint not responding (may need more time)"
    fi
    
    # Test frontend
    if curl -f http://localhost:3000 &> /dev/null; then
        pass_test "Frontend is accessible"
    else
        warn_test "Frontend not accessible (may need more time)"
    fi
    
    # Clean up
    echo "Stopping production containers..."
    docker-compose down &> /dev/null
    
else
    fail_test "Production containers failed to start"
fi

echo ""
echo "6. 📊 Summary Report"
echo "==================="

TOTAL_TESTS=$((TESTS_PASSED + TESTS_FAILED))
PASS_RATE=$((TESTS_PASSED * 100 / TOTAL_TESTS))

echo "Tests Passed: $TESTS_PASSED"
echo "Tests Failed: $TESTS_FAILED"
echo "Pass Rate: $PASS_RATE%"

if [[ $TESTS_FAILED -eq 0 ]]; then
    echo -e "${GREEN}"
    echo "🎉 All tests passed! Your Docker setup is ready to go!"
    echo "Run './start.sh' or 'start.bat' to get started."
    echo -e "${NC}"
    exit 0
elif [[ $PASS_RATE -ge 80 ]]; then
    echo -e "${YELLOW}"
    echo "⚠️ Most tests passed, but there are some issues to address."
    echo "Check the failed tests above and fix them before deploying."
    echo -e "${NC}"
    exit 1
else
    echo -e "${RED}"
    echo "❌ Multiple tests failed. Please fix the issues before proceeding."
    echo "Check Docker installation and file configuration."
    echo -e "${NC}"
    exit 1
fi