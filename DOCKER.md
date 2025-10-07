# Docker Setup Guide

This directory contains Docker configurations for running the Health Insurance Prediction Platform in both development and production environments.

## 📁 Docker Files Overview

```
├── docker-compose.yml         # Production configuration
├── docker-compose.dev.yml     # Development configuration
├── backend/
│   ├── Dockerfile            # Production backend image
│   ├── Dockerfile.dev        # Development backend image
│   ├── .dockerignore         # Backend build exclusions
│   ├── .env.docker           # Docker environment template
│   └── requirements.txt      # Python dependencies
├── frontend/
│   ├── Dockerfile           # Production frontend image (multi-stage)
│   ├── Dockerfile.dev       # Development frontend image
│   └── .dockerignore        # Frontend build exclusions
└── DOCKER.md               # This file
```

## 🚀 Quick Start

### Fix Database Permissions (Important!)
Before starting Docker containers, ensure database permissions are correct:

**Windows:**
```bash
fix-permissions.bat
```

**Linux/Mac:**
```bash
chmod +x fix-permissions.sh
./fix-permissions.sh
```

### Production Deployment
```bash
# Build and start production containers
docker-compose up --build -d

# View logs
docker-compose logs -f

# Stop containers
docker-compose down
```

### Development Environment
```bash
# Build and start development containers with hot reload
docker-compose -f docker-compose.dev.yml up --build

# Run in background
docker-compose -f docker-compose.dev.yml up --build -d

# Stop development containers
docker-compose -f docker-compose.dev.yml down
```

## 🔧 Configuration

### Environment Variables

#### Backend (.env.docker)
- `FLASK_APP=app` - Flask application entry point
- `FLASK_ENV=production|development` - Flask environment
- `DATABASE_URL` - Database connection string
- `JWT_SECRET_KEY` - JWT token secret (CHANGE IN PRODUCTION!)
- `ADMIN_EMAIL` - Default admin user email
- `ADMIN_PASSWORD` - Default admin user password
- `FRONTEND_URL` - CORS allowed frontend URL

#### Frontend
- `REACT_APP_API_URL` - Backend API base URL
- `GENERATE_SOURCEMAP=false` - Disable source maps in production

### Ports
- **Frontend**: `http://localhost:3000`
- **Backend**: `http://localhost:5000`
- **Health Check**: `http://localhost:5000/api/auth/health`

## 🏗️ Architecture

### Production Setup
- **Multi-stage builds** for optimized image sizes
- **Non-root users** for security
- **Health checks** for container monitoring
- **Data persistence** with Docker volumes
- **Network isolation** with custom networks

### Development Setup
- **Volume mounting** for hot reload
- **Source code sync** for live development
- **Debug mode enabled** for both backend and frontend
- **Simplified builds** for faster iteration

## 💾 Data Persistence

### Volumes
- `backend_data` - Production database and files
- `backend_dev_data` - Development database and files

### Database
- **SQLite** for development and testing
- **Easily configurable** to MySQL/PostgreSQL for production

## 🔍 Health Monitoring

### Backend Health Check
```bash
curl http://localhost:5000/api/auth/health
```

Response:
```json
{
  "status": "healthy",
  "service": "health-insurance-api",
  "timestamp": "2025-10-07T10:30:00.000Z",
  "database": "connected"
}
```

### Container Health
```bash
# Check container health status
docker ps
docker-compose ps

# View health check logs
docker inspect <container_name> | jq '.[0].State.Health'
```

## 🛠️ Development Workflow

### 1. Initial Setup
```bash
# Clone repository
git clone <repository>
cd health-insurance-premium

# Start development environment
docker-compose -f docker-compose.dev.yml up --build
```

### 2. Development
- **Backend**: Edit files in `backend/` - auto-reloads
- **Frontend**: Edit files in `frontend/src/` - hot reload
- **Database**: Persisted in Docker volume

### 3. Testing
```bash
# Run backend tests
docker-compose -f docker-compose.dev.yml exec backend-dev python -m pytest

# Run frontend tests
docker-compose -f docker-compose.dev.yml exec frontend-dev npm test
```

### 4. Production Build
```bash
# Build production images
docker-compose build

# Test production locally
docker-compose up
```

## 🚀 Deployment Options

### 1. Local Production
```bash
docker-compose up -d
```

### 2. Cloud Deployment
Deploy `docker-compose.yml` to:
- **AWS ECS**
- **Google Cloud Run**
- **Azure Container Instances**
- **DigitalOcean App Platform**

### 3. Kubernetes
Convert Docker Compose to Kubernetes manifests:
```bash
kompose convert
```

## 🔒 Security Considerations

### Production Security
1. **Change default secrets** in `.env.docker`
2. **Use secure database** (PostgreSQL/MySQL)
3. **Enable HTTPS** with reverse proxy (Nginx)
4. **Regular security updates** for base images
5. **Non-root containers** (already implemented)

### Environment Variables
Never commit production secrets to version control:
```bash
# Create production environment file
cp backend/.env.docker backend/.env.production
# Edit with production values
nano backend/.env.production
```

## 📊 Monitoring & Logging

### Container Logs
```bash
# View all logs
docker-compose logs

# Follow specific service
docker-compose logs -f backend

# View last N lines
docker-compose logs --tail=50 frontend
```

### Resource Usage
```bash
# Container stats
docker stats

# System usage
docker system df
```

### Log Management
Consider adding log aggregation:
- **ELK Stack** (Elasticsearch, Logstash, Kibana)
- **Grafana + Prometheus**
- **Cloud logging** (AWS CloudWatch, GCP Logging)

## 🧹 Maintenance

### Cleanup Commands
```bash
# Remove stopped containers
docker container prune

# Remove unused images
docker image prune

# Remove unused volumes (BE CAREFUL!)
docker volume prune

# Complete cleanup (BE VERY CAREFUL!)
docker system prune -a
```

### Updates
```bash
# Rebuild with latest code
docker-compose up --build

# Pull latest base images
docker-compose pull
docker-compose up --build --force-recreate
```

## 🐛 Troubleshooting

### Common Issues

#### 1. Port Already in Use
```bash
# Find process using port
lsof -i :3000
lsof -i :5000

# Kill process or change ports in docker-compose.yml
```

#### 2. Volume Permissions
```bash
# Fix volume permissions (Linux)
sudo chown -R $USER:$USER ./data
```

#### 3. Build Failures
```bash
# Clear Docker cache
docker builder prune

# Rebuild from scratch
docker-compose build --no-cache
```

#### 4. Database Issues
```bash
# SQLite permission error: "unable to open database file"
# Solution 1: Fix permissions
./fix-permissions.sh  # or fix-permissions.bat on Windows

# Solution 2: Reset database (DESTRUCTIVE!)
docker-compose down -v
rm -rf ./data/*  # or rmdir /s data on Windows
docker-compose up --build

# Solution 3: Check database path in environment
# Ensure DATABASE_URL=sqlite:///app/data/health_insurance.db
```

### Debug Mode
```bash
# Run with debug output
docker-compose -f docker-compose.dev.yml up --build

# Exec into container
docker-compose exec backend-dev bash
docker-compose exec frontend-dev sh
```

## 📈 Performance Optimization

### Production Optimizations
1. **Multi-stage builds** (implemented)
2. **Smaller base images** (alpine)
3. **Layer caching** with .dockerignore
4. **Gzip compression** in reverse proxy
5. **Static file serving** via CDN

### Development Speed
1. **Volume mounting** for instant reload
2. **Dependency caching** in Docker layers
3. **Parallel builds** with docker-compose

## 🔄 CI/CD Integration

### GitHub Actions Example
```yaml
name: Build and Deploy
on: [push]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Build images
        run: docker-compose build
      - name: Run tests
        run: docker-compose run backend pytest
```

### GitLab CI Example
```yaml
build:
  script:
    - docker-compose build
    - docker-compose run backend pytest
```

---

## 📞 Support

For Docker-related issues:
1. Check container logs: `docker-compose logs`
2. Verify health checks: `curl localhost:5000/api/auth/health`
3. Check resource usage: `docker stats`
4. Review configuration in `docker-compose.yml`

**Happy Dockerizing! 🐳**