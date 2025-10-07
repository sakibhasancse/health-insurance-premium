"""
Admin routes for user and prediction management
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from sqlalchemy import func, desc
from app import db
from app.models.user import User
from app.models.prediction import Prediction
from app.utils.auth import admin_required

admin_bp = Blueprint('admin', __name__)

@admin_bp.route('/users', methods=['GET'])
@admin_required
def get_all_users():
    """Get all users (admin only)"""
    try:
        # Get query parameters
        page = request.args.get('page', 1, type=int)
        limit = request.args.get('limit', 50, type=int)
        search = request.args.get('search', '', type=str)
        
        # Validate parameters
        if limit > 100:
            limit = 100
        if page < 1:
            page = 1
        
        # Build query
        query = User.query
        
        # Apply search filter
        if search:
            query = query.filter(
                db.or_(
                    User.name.ilike(f'%{search}%'),
                    User.email.ilike(f'%{search}%')
                )
            )
        
        # Apply pagination
        offset = (page - 1) * limit
        users = query.order_by(User.created_at.desc()).offset(offset).limit(limit).all()
        
        # Get total count
        total_count = query.count()
        
        # Convert to dictionaries
        users_data = []
        for user in users:
            user_dict = user.to_dict()
            # Add prediction count
            user_dict['prediction_count'] = Prediction.query.filter_by(user_id=user.id).count()
            users_data.append(user_dict)
        
        return jsonify({
            'users': users_data,
            'pagination': {
                'page': page,
                'limit': limit,
                'total': total_count,
                'pages': (total_count + limit - 1) // limit
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Failed to get users', 'details': str(e)}), 500

@admin_bp.route('/users/<int:user_id>', methods=['GET'])
@admin_required
def get_user_details():
    """Get detailed user information (admin only)"""
    try:
        user_id = request.view_args['user_id']
        user = User.find_by_id(user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Get user's prediction statistics
        predictions = Prediction.query.filter_by(user_id=user_id).all()
        
        user_data = user.to_dict()
        user_data['prediction_count'] = len(predictions)
        
        if predictions:
            prices = [p.predicted_price for p in predictions]
            user_data['average_prediction'] = round(sum(prices) / len(prices), 2)
            user_data['total_predicted_value'] = round(sum(prices), 2)
            user_data['latest_prediction'] = predictions[0].created_at.isoformat()
        else:
            user_data['average_prediction'] = 0
            user_data['total_predicted_value'] = 0
            user_data['latest_prediction'] = None
        
        return jsonify({'user': user_data}), 200
        
    except Exception as e:
        return jsonify({'error': 'Failed to get user details', 'details': str(e)}), 500

@admin_bp.route('/users/<int:user_id>/toggle-status', methods=['PUT'])
@admin_required
def toggle_user_status():
    """Toggle user active status (admin only)"""
    try:
        user_id = request.view_args['user_id']
        user = User.find_by_id(user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Don't allow deactivating admin users
        if user.is_admin():
            return jsonify({'error': 'Cannot deactivate admin users'}), 403
        
        user.is_active = not user.is_active
        db.session.commit()
        
        status = 'activated' if user.is_active else 'deactivated'
        return jsonify({
            'message': f'User {status} successfully',
            'user': user.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to toggle user status', 'details': str(e)}), 500

@admin_bp.route('/predictions', methods=['GET'])
@admin_required
def get_all_predictions():
    """Get all predictions (admin only)"""
    try:
        # Get query parameters
        page = request.args.get('page', 1, type=int)
        limit = request.args.get('limit', 50, type=int)
        user_id = request.args.get('user_id', type=int)
        model_type = request.args.get('model_type', type=str)
        
        # Validate parameters
        if limit > 100:
            limit = 100
        if page < 1:
            page = 1
        
        # Build query
        query = Prediction.query.join(User)
        
        # Apply filters
        if user_id:
            query = query.filter(Prediction.user_id == user_id)
        
        if model_type:
            query = query.filter(Prediction.model_used == model_type)
        
        # Apply pagination
        offset = (page - 1) * limit
        predictions = query.order_by(Prediction.created_at.desc()).offset(offset).limit(limit).all()
        
        # Get total count
        total_count = query.count()
        
        # Convert to dictionaries with user info
        predictions_data = []
        for prediction in predictions:
            pred_dict = prediction.to_dict()
            pred_dict['user'] = {
                'name': prediction.user.name,
                'email': prediction.user.email
            }
            predictions_data.append(pred_dict)
        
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
        return jsonify({'error': 'Failed to get predictions', 'details': str(e)}), 500

@admin_bp.route('/analytics/overview', methods=['GET'])
@admin_required
def get_analytics_overview():
    """Get platform analytics overview (admin only)"""
    try:
        # User statistics
        total_users = User.query.count()
        active_users = User.query.filter_by(is_active=True).count()
        admin_users = User.query.filter_by(role='admin').count()
        
        # Prediction statistics
        prediction_stats = Prediction.get_prediction_stats()
        
        # Model usage statistics
        model_usage = db.session.query(
            Prediction.model_used,
            func.count(Prediction.id).label('count')
        ).group_by(Prediction.model_used).all()
        
        model_usage_dict = {model: count for model, count in model_usage}
        
        # Recent activity (last 30 days)
        from datetime import datetime, timedelta
        thirty_days_ago = datetime.utcnow() - timedelta(days=30)
        
        recent_predictions = Prediction.query.filter(
            Prediction.created_at >= thirty_days_ago
        ).count()
        
        recent_users = User.query.filter(
            User.created_at >= thirty_days_ago
        ).count()
        
        # Price distribution
        price_ranges = [
            {'range': '0-1000', 'min': 0, 'max': 1000},
            {'range': '1000-5000', 'min': 1000, 'max': 5000},
            {'range': '5000-10000', 'min': 5000, 'max': 10000},
            {'range': '10000-20000', 'min': 10000, 'max': 20000},
            {'range': '20000+', 'min': 20000, 'max': float('inf')}
        ]
        
        price_distribution = {}
        for price_range in price_ranges:
            if price_range['max'] == float('inf'):
                count = Prediction.query.filter(
                    Prediction.predicted_price >= price_range['min']
                ).count()
            else:
                count = Prediction.query.filter(
                    Prediction.predicted_price >= price_range['min'],
                    Prediction.predicted_price < price_range['max']
                ).count()
            price_distribution[price_range['range']] = count
        
        return jsonify({
            'user_stats': {
                'total_users': total_users,
                'active_users': active_users,
                'admin_users': admin_users,
                'recent_users': recent_users
            },
            'prediction_stats': {
                **prediction_stats,
                'recent_predictions': recent_predictions
            },
            'model_usage': model_usage_dict,
            'price_distribution': price_distribution
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Failed to get analytics', 'details': str(e)}), 500

@admin_bp.route('/analytics/trends', methods=['GET'])
@admin_required
def get_analytics_trends():
    """Get platform trends data (admin only)"""
    try:
        # Get date range from query parameters
        days = request.args.get('days', 30, type=int)
        
        if days > 365:
            days = 365
        
        from datetime import datetime, timedelta
        start_date = datetime.utcnow() - timedelta(days=days)
        
        # Daily predictions trend
        daily_predictions = db.session.query(
            func.date(Prediction.created_at).label('date'),
            func.count(Prediction.id).label('count')
        ).filter(
            Prediction.created_at >= start_date
        ).group_by(
            func.date(Prediction.created_at)
        ).order_by('date').all()
        
        # Daily user registrations trend
        daily_registrations = db.session.query(
            func.date(User.created_at).label('date'),
            func.count(User.id).label('count')
        ).filter(
            User.created_at >= start_date
        ).group_by(
            func.date(User.created_at)
        ).order_by('date').all()
        
        # Format trends data
        predictions_trend = [
            {'date': str(date), 'count': count} 
            for date, count in daily_predictions
        ]
        
        registrations_trend = [
            {'date': str(date), 'count': count} 
            for date, count in daily_registrations
        ]
        
        return jsonify({
            'predictions_trend': predictions_trend,
            'registrations_trend': registrations_trend,
            'period_days': days
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Failed to get trends', 'details': str(e)}), 500