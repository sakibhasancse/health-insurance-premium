"""
Prediction model for storing ML predictions and results
"""
from datetime import datetime
import json
from app import db

class Prediction(db.Model):
    """Model for storing health insurance predictions"""
    
    __tablename__ = 'predictions'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    
    # Input data (stored as JSON)
    input_data = db.Column(db.JSON, nullable=False)
    
    # Prediction results
    predicted_price = db.Column(db.Float, nullable=False)
    confidence_interval_lower = db.Column(db.Float)
    confidence_interval_upper = db.Column(db.Float)
    model_used = db.Column(db.String(50), nullable=False)
    
    # Feature importance and explanations (stored as JSON)
    feature_importance = db.Column(db.JSON)
    shap_values = db.Column(db.JSON)
    
    # Health risk assessment
    health_risk_score = db.Column(db.Float)
    risk_factors = db.Column(db.JSON)
    
    # Metadata
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    prediction_version = db.Column(db.String(20), default='1.0')
    
    def __repr__(self):
        return f'<Prediction {self.id} - ${self.predicted_price:.2f}>'
    
    def to_dict(self):
        """Convert prediction object to dictionary"""
        return {
            'id': self.id,
            'user_id': self.user_id,
            'input_data': self.input_data,
            'predicted_price': round(self.predicted_price, 2),
            'confidence_interval': {
                'lower': round(self.confidence_interval_lower, 2) if self.confidence_interval_lower else None,
                'upper': round(self.confidence_interval_upper, 2) if self.confidence_interval_upper else None
            },
            'model_used': self.model_used,
            'feature_importance': self.feature_importance,
            'shap_values': self.shap_values,
            'health_risk_score': round(self.health_risk_score, 2) if self.health_risk_score else None,
            'risk_factors': self.risk_factors,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'prediction_version': self.prediction_version
        }
    
    def set_input_data(self, data):
        """Set input data from dictionary"""
        self.input_data = data
    
    def get_input_data(self):
        """Get input data as dictionary"""
        return self.input_data if self.input_data else {}
    
    def set_feature_importance(self, importance_dict):
        """Set feature importance from dictionary"""
        self.feature_importance = importance_dict
    
    def set_shap_values(self, shap_dict):
        """Set SHAP values from dictionary"""
        self.shap_values = shap_dict
    
    def set_risk_factors(self, factors_list):
        """Set risk factors from list"""
        self.risk_factors = factors_list
    
    @staticmethod
    def get_user_predictions(user_id, limit=None):
        """Get predictions for a specific user"""
        query = Prediction.query.filter_by(user_id=user_id).order_by(Prediction.created_at.desc())
        if limit:
            query = query.limit(limit)
        return query.all()
    
    @staticmethod
    def get_all_predictions(limit=None):
        """Get all predictions (admin only)"""
        query = Prediction.query.order_by(Prediction.created_at.desc())
        if limit:
            query = query.limit(limit)
        return query.all()
    
    @staticmethod
    def get_prediction_stats():
        """Get prediction statistics for analytics"""
        total_predictions = Prediction.query.count()
        avg_price = db.session.query(db.func.avg(Prediction.predicted_price)).scalar()
        min_price = db.session.query(db.func.min(Prediction.predicted_price)).scalar()
        max_price = db.session.query(db.func.max(Prediction.predicted_price)).scalar()
        
        return {
            'total_predictions': total_predictions,
            'average_price': round(avg_price, 2) if avg_price else 0,
            'min_price': round(min_price, 2) if min_price else 0,
            'max_price': round(max_price, 2) if max_price else 0
        }