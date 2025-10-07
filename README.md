# Health Insurance Prediction Platform

A comprehensive, research-grade health insurance prediction platform built with Flask backend and React frontend.

## 🏗️ Project Overview

This platform expands a simple health insurance prediction model into a full-featured research platform with:

- **Multi-model ML Pipeline**: Random Forest, XGBoost with explainable AI (SHAP/LIME)
- **JWT Authentication**: Role-based access control (user/admin)  
- **Modern React Frontend**: Responsive UI with routing and state management
- **RESTful APIs**: Comprehensive backend with prediction, admin, and ML services
- **Database Integration**: SQLAlchemy ORM with SQLite (easily configurable to MySQL/PostgreSQL)
- **Admin Dashboard**: User management, analytics, and model monitoring

## 🛠️ Technology Stack

### Backend
- **Framework**: Flask 3.1.2
- **Database**: SQLAlchemy 3.1.1 (SQLite/MySQL/PostgreSQL)
- **Authentication**: JWT-Extended 4.7.1
- **ML Stack**: 
  - scikit-learn 1.3.2 (Random Forest)
  - XGBoost 2.0.1 (Gradient Boosting)
  - SHAP 0.42.1 (Global explainability)
  - LIME 0.2.0.1 (Local explanations)
- **API**: Flask-CORS for cross-origin requests

### Frontend  
- **Framework**: React 19.1.1
- **Routing**: React Router 6.8.0
- **HTTP Client**: Axios 1.6.0
- **State Management**: React Context + useReducer
- **Styling**: Custom CSS with responsive design

## 🚀 Getting Started

### Prerequisites
- Python 3.8+ 
- Node.js 16+
- npm or yarn

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Install Python dependencies**:
   ```bash
   pip install flask flask-sqlalchemy flask-cors flask-jwt-extended scikit-learn pandas numpy xgboost shap lime python-dotenv werkzeug Flask-Migrate bcrypt
   ```

3. **Start Flask server**:
   ```bash
   python app.py
   ```
   Backend will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install Node.js dependencies**:
   ```bash
   npm install
   ```

3. **Start React development server**:
   ```bash
   npm start
   ```
   Frontend will run on `http://localhost:3000`

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Predictions
- `POST /api/predictions/predict` - Generate insurance prediction
- `GET /api/predictions/history` - Get user's prediction history

### Machine Learning
- `POST /api/ml/explain` - Get model explanations (SHAP/LIME)
- `GET /api/ml/models` - List available ML models

### Admin
- `GET /api/admin/users` - List all users
- `GET /api/admin/stats` - Platform statistics

## 🎯 Features

### ✅ Completed
- **Backend Architecture**: Complete Flask app with modular structure
- **Database Models**: User and Prediction models with relationships
- **JWT Authentication**: Registration, login, role-based access
- **ML Service**: Multi-model pipeline with Random Forest & XGBoost
- **Explainable AI**: SHAP global explanations, LIME local explanations  
- **RESTful APIs**: Comprehensive endpoints for all operations
- **React Frontend**: Component structure with routing and authentication
- **Responsive Design**: Mobile-friendly CSS with utility classes

### 🔄 In Progress  
- **Prediction Form**: Enhanced input validation and UX
- **Results Visualization**: Charts and explainability dashboards
- **Admin Dashboard**: User management and analytics interface

## 🔒 Security Features

- **Password Hashing**: bcrypt with salt
- **JWT Tokens**: Secure authentication with expiration
- **CORS Protection**: Configured for frontend domain
- **Role-Based Access**: Admin vs user permissions

## 📊 Machine Learning Pipeline

### Models
1. **Random Forest**: Baseline ensemble model with feature importance
2. **XGBoost**: Gradient boosting with hyperparameter optimization

### Explainability
- **SHAP Values**: Global model explanations and feature impact
- **LIME Explanations**: Local instance-level explanations  
- **Feature Importance**: Model-agnostic importance rankings
- **Confidence Intervals**: Prediction uncertainty quantification

## 🚀 Deployment

### Development
- Frontend: `npm start` (http://localhost:3000)
- Backend: `python app.py` (http://localhost:5000)

### Docker Deployment

#### Production (Recommended)
```bash
# Build and start production containers
docker-compose up --build -d

# Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:5000
# Health Check: http://localhost:5000/api/auth/health
```

#### Development with Docker
```bash
# Start development environment with hot reload
docker-compose -f docker-compose.dev.yml up --build
```

#### Docker Features
- **Multi-stage builds** for optimized production images
- **Health checks** for container monitoring  
- **Volume persistence** for data and development
- **Network isolation** for security
- **Environment configuration** for different deployment stages

See [DOCKER.md](DOCKER.md) for detailed Docker setup and deployment guide.

## 📄 License

This project is licensed under the MIT License.

---

**Built with ❤️ for transparent, explainable health insurance predictions**
