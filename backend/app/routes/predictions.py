"""
Prediction routes for ML model predictions and history
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.user import User
from app.models.prediction import Prediction
from app.utils.auth import get_current_user, validate_input_data

predictions_bp = Blueprint('predictions', __name__)

# Required input fields for prediction
REQUIRED_FIELDS = [
    'age', 'sex', 'bmi', 'children', 'smoker', 'region'
]

@predictions_bp.route('/predict', methods=['POST'])
@jwt_required()
def predict():
    """Make a health insurance prediction"""
    try:
        user_id = int(get_jwt_identity())
        user = User.find_by_id(user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        data = request.get_json()
        
        # Validate input data
        is_valid, message = validate_input_data(data, REQUIRED_FIELDS)
        if not is_valid:
            return jsonify({'error': message}), 400
        
        # Import ML service here to avoid circular imports
        from app.services.ml_service import MLService
        
        ml_service = MLService()
        
        # Get model type from request (default to random_forest)
        model_type = data.get('model_type', 'random_forest')
        
        # Make prediction
        result = ml_service.predict(data, model_type)
        
        if 'error' in result:
            return jsonify(result), 400
        
        # Save prediction to database
        prediction = Prediction(
            user_id=user_id,
            input_data=data,
            predicted_price=result['predicted_price'],
            confidence_interval_lower=result.get('confidence_interval', {}).get('lower'),
            confidence_interval_upper=result.get('confidence_interval', {}).get('upper'),
            model_used=model_type,
            feature_importance=result.get('feature_importance'),
            shap_values=result.get('shap_values'),
            health_risk_score=result.get('health_risk_score'),
            risk_factors=result.get('risk_factors')
        )
        
        db.session.add(prediction)
        db.session.commit()
        
        # Return prediction with ID
        result['prediction_id'] = prediction.id
        result['created_at'] = prediction.created_at.isoformat()
        
        return jsonify(result), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Prediction failed', 'details': str(e)}), 500

@predictions_bp.route('/history', methods=['GET'])
@jwt_required()
def get_prediction_history():
    """Get user's prediction history"""
    try:
        user_id = int(get_jwt_identity())
        
        # Get query parameters
        limit = request.args.get('limit', 50, type=int)
        page = request.args.get('page', 1, type=int)
        
        # Validate parameters
        if limit > 100:
            limit = 100
        if page < 1:
            page = 1
        
        # Get predictions with pagination
        predictions_query = Prediction.query.filter_by(user_id=user_id).order_by(
            Prediction.created_at.desc()
        )
        
        # Apply pagination
        offset = (page - 1) * limit
        predictions = predictions_query.offset(offset).limit(limit).all()
        
        # Get total count for pagination
        total_count = predictions_query.count()
        
        # Convert to dictionaries
        predictions_data = [pred.to_dict() for pred in predictions]
        
        return jsonify({
            'predictions': predictions_data,
            'pagination': {
                'page': page,
                'limit': limit,
                'total': total_count,
                'pages': (total_count + limit - 1) // limit
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Failed to get prediction history', 'details': str(e)}), 500

@predictions_bp.route('/<int:prediction_id>', methods=['GET'])
@jwt_required()
def get_prediction_details():
    """Get detailed information about a specific prediction"""
    try:
        user_id = int(get_jwt_identity())
        prediction_id = request.view_args['prediction_id']
        
        # Find prediction and verify ownership
        prediction = Prediction.query.filter_by(
            id=prediction_id, 
            user_id=user_id
        ).first()
        
        if not prediction:
            return jsonify({'error': 'Prediction not found'}), 404
        
        return jsonify({
            'prediction': prediction.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Failed to get prediction details', 'details': str(e)}), 500

@predictions_bp.route('/<int:prediction_id>/what-if', methods=['POST'])
@jwt_required()
def what_if_analysis():
    """Perform what-if analysis based on existing prediction"""
    try:
        user_id = int(get_jwt_identity())
        prediction_id = request.view_args['prediction_id']
        
        # Find original prediction
        original_prediction = Prediction.query.filter_by(
            id=prediction_id, 
            user_id=user_id
        ).first()
        
        if not original_prediction:
            return jsonify({'error': 'Original prediction not found'}), 404
        
        data = request.get_json()
        
        # Start with original input data
        modified_data = original_prediction.get_input_data().copy()
        
        # Apply modifications
        modifications = data.get('modifications', {})
        for field, value in modifications.items():
            if field in REQUIRED_FIELDS:
                modified_data[field] = value
        
        # Validate modified data
        is_valid, message = validate_input_data(modified_data, REQUIRED_FIELDS)
        if not is_valid:
            return jsonify({'error': message}), 400
        
        # Import ML service
        from app.services.ml_service import MLService
        
        ml_service = MLService()
        
        # Make new prediction with modified data
        model_type = original_prediction.model_used
        result = ml_service.predict(modified_data, model_type)
        
        if 'error' in result:
            return jsonify(result), 400
        
        # Compare with original prediction
        price_difference = result['predicted_price'] - original_prediction.predicted_price
        percentage_change = (price_difference / original_prediction.predicted_price) * 100
        
        return jsonify({
            'original_price': original_prediction.predicted_price,
            'new_price': result['predicted_price'],
            'price_difference': price_difference,
            'percentage_change': percentage_change,
            'modifications': modifications,
            'prediction_details': result
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'What-if analysis failed', 'details': str(e)}), 500

@predictions_bp.route('/stats', methods=['GET'])
@jwt_required()
def get_user_stats():
    """Get user's prediction statistics"""
    try:
        user_id = int(get_jwt_identity())
        
        # Get user's predictions
        predictions = Prediction.query.filter_by(user_id=user_id).all()
        
        if not predictions:
            return jsonify({
                'total_predictions': 0,
                'average_price': 0,
                'min_price': 0,
                'max_price': 0,
                'models_used': {}
            }), 200
        
        # Calculate statistics
        prices = [p.predicted_price for p in predictions]
        models_used = {}
        
        for prediction in predictions:
            model = prediction.model_used
            models_used[model] = models_used.get(model, 0) + 1
        
        stats = {
            'total_predictions': len(predictions),
            'average_price': round(sum(prices) / len(prices), 2),
            'min_price': round(min(prices), 2),
            'max_price': round(max(prices), 2),
            'models_used': models_used,
            'latest_prediction': predictions[0].created_at.isoformat() if predictions else None
        }
        
        return jsonify(stats), 200
        
    except Exception as e:
        return jsonify({'error': 'Failed to get user stats', 'details': str(e)}), 500