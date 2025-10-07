"""
Database configuration and initialization
"""
import os
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from flask_migrate import Migrate
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Initialize extensions
db = SQLAlchemy()
jwt = JWTManager()
migrate = Migrate()

def create_app():
    """Application factory pattern"""
    app = Flask(__name__)
    
    # Configuration
    app.config['SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'dev-secret-key')
    app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'dev-secret-key')
    app.config['JWT_ACCESS_TOKEN_EXPIRES'] = int(os.getenv('JWT_ACCESS_TOKEN_EXPIRES', 86400))
    
    # Database configuration - using SQLite for development
    import os as path_os
    from pathlib import Path
    
    database_url = os.getenv('DATABASE_URL', 'sqlite:///health_insurance.db')
    app.config['SQLALCHEMY_DATABASE_URI'] = database_url
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    
    # Ensure database directory exists if using SQLite
    if database_url.startswith('sqlite:///'):
        db_path = database_url.replace('sqlite:///', '')
        db_dir = Path(db_path).parent
        path_os.makedirs(db_dir, exist_ok=True)
        # Ensure directory is writable
        path_os.chmod(db_dir, 0o777)
    
    # Initialize extensions with app
    db.init_app(app)
    jwt.init_app(app)
    migrate.init_app(app, db)
    
    # CORS configuration
    CORS(app, origins=[os.getenv('FRONTEND_URL', 'http://localhost:3000')])
    
    # Register blueprints
    from .routes.auth import auth_bp
    from .routes.predictions import predictions_bp
    from .routes.admin import admin_bp
    from .routes.ml import ml_bp
    
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(predictions_bp, url_prefix='/api/predictions')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')
    app.register_blueprint(ml_bp, url_prefix='/api/ml')
    
    # Create tables
    with app.app_context():
        try:
            db.create_all()
            print("✅ Database tables created successfully")
            
            # Create admin user if not exists
            from .models.user import User
            from .utils.auth import hash_password
            
            admin_email = os.getenv('ADMIN_EMAIL')
            if admin_email and not User.query.filter_by(email=admin_email).first():
                admin = User(
                    name='Admin',
                    email=admin_email,
                    password=hash_password(os.getenv('ADMIN_PASSWORD', 'admin123')),
                    role='admin'
                )
                db.session.add(admin)
                db.session.commit()
                print(f"✅ Admin user created: {admin_email}")
        except Exception as e:
            print(f"❌ Database initialization error: {e}")
            print(f"Database URL: {app.config['SQLALCHEMY_DATABASE_URI']}")
            # Don't fail the app start, just log the error
            import traceback
            traceback.print_exc()
    
    return app