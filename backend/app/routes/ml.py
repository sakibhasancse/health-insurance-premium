"""
ML-specific routes for model management and advanced features
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from app.utils.auth import admin_required
from app.services.ml_service import MLService

ml_bp = Blueprint('ml', __name__)

@ml_bp.route('/models', methods=['GET'])
@jwt_required()
def get_available_models():
    """Get information about available ML models"""
    try:
        ml_service = MLService()
        model_info = ml_service.get_model_info()
        
        return jsonify({
            'models': model_info
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Failed to get model information', 'details': str(e)}), 500

@ml_bp.route('/retrain', methods=['POST'])
@admin_required
def retrain_models():
    """Retrain ML models with new dataset (admin only)"""
    try:
        # Check if file is provided
        if 'dataset' not in request.files:
            return jsonify({'error': 'No dataset file provided'}), 400
        
        file = request.files['dataset']
        
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        if not file.filename.endswith('.csv'):
            return jsonify({'error': 'File must be a CSV file'}), 400
        
        # Save uploaded file temporarily
        import os
        import tempfile
        
        temp_dir = tempfile.mkdtemp()
        file_path = os.path.join(temp_dir, file.filename)
        file.save(file_path)
        
        # Retrain models
        ml_service = MLService()
        result = ml_service.retrain_models(file_path)
        
        # Clean up temporary file
        os.remove(file_path)
        os.rmdir(temp_dir)
        
        if 'error' in result:
            return jsonify(result), 400
        
        return jsonify(result), 200
        
    except Exception as e:
        return jsonify({'error': 'Retraining failed', 'details': str(e)}), 500

@ml_bp.route('/bias-check', methods=['POST'])
@admin_required
def bias_fairness_check():
    """Check model bias and fairness across different groups"""
    try:
        data = request.get_json()
        
        # Get test scenarios for different demographic groups
        scenarios = data.get('scenarios', [])
        
        if not scenarios:
            return jsonify({'error': 'No test scenarios provided'}), 400
        
        ml_service = MLService()
        model_type = data.get('model_type', 'random_forest')
        
        # Run predictions for each scenario
        results = []
        for scenario in scenarios:
            # Make prediction
            prediction_result = ml_service.predict(scenario['data'], model_type)
            
            if 'error' in prediction_result:
                continue
            
            results.append({
                'group': scenario['group'],
                'data': scenario['data'],
                'predicted_price': prediction_result['predicted_price'],
                'health_risk_score': prediction_result.get('health_risk_score')
            })
        
        # Analyze bias
        bias_analysis = analyze_bias(results)
        
        return jsonify({
            'results': results,
            'bias_analysis': bias_analysis
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Bias check failed', 'details': str(e)}), 500

@ml_bp.route('/synthetic-data', methods=['POST'])
@admin_required
def generate_synthetic_data():
    """Generate synthetic data for testing (admin only)"""
    try:
        data = request.get_json()
        
        # Parameters for synthetic data generation
        num_samples = data.get('num_samples', 100)
        base_profile = data.get('base_profile', {})
        
        if num_samples > 1000:
            num_samples = 1000  # Limit to prevent abuse
        
        # Generate synthetic data
        synthetic_data = generate_synthetic_profiles(num_samples, base_profile)
        
        return jsonify({
            'synthetic_data': synthetic_data,
            'count': len(synthetic_data)
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Synthetic data generation failed', 'details': str(e)}), 500

@ml_bp.route('/health-risk', methods=['POST'])
@jwt_required()
def calculate_health_risk():
    """Calculate health risk score without making insurance prediction"""
    try:
        data = request.get_json()
        
        # Validate required fields for health risk assessment
        required_fields = ['age', 'bmi', 'smoker', 'blood_pressure_systolic', 'exercise_frequency']
        
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        ml_service = MLService()
        
        # Calculate health risk score
        health_risk_score = ml_service.calculate_health_risk_score(data)
        risk_factors = ml_service.identify_risk_factors(data)
        
        # Generate health recommendations
        recommendations = generate_health_recommendations(data, risk_factors)
        
        return jsonify({
            'health_risk_score': health_risk_score,
            'risk_factors': risk_factors,
            'recommendations': recommendations
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Health risk calculation failed', 'details': str(e)}), 500

def analyze_bias(results):
    """Analyze prediction bias across different demographic groups"""
    try:
        if len(results) < 2:
            return {'error': 'Need at least 2 groups for bias analysis'}
        
        # Group results by demographic group
        groups = {}
        for result in results:
            group = result['group']
            if group not in groups:
                groups[group] = []
            groups[group].append(result['predicted_price'])
        
        # Calculate statistics for each group
        group_stats = {}
        for group, prices in groups.items():
            group_stats[group] = {
                'count': len(prices),
                'mean_price': sum(prices) / len(prices),
                'min_price': min(prices),
                'max_price': max(prices)
            }
        
        # Calculate bias metrics
        mean_prices = [stats['mean_price'] for stats in group_stats.values()]
        price_variance = max(mean_prices) - min(mean_prices)
        
        bias_analysis = {
            'group_statistics': group_stats,
            'price_variance': price_variance,
            'bias_level': 'High' if price_variance > 2000 else 'Moderate' if price_variance > 1000 else 'Low'
        }
        
        return bias_analysis
        
    except Exception as e:
        return {'error': f'Bias analysis failed: {str(e)}'}

def generate_synthetic_profiles(num_samples, base_profile):
    """Generate synthetic user profiles for testing"""
    import random
    
    synthetic_data = []
    
    for i in range(num_samples):
        # Base values
        profile = {
            'age': random.randint(18, 80),
            'sex': random.choice(['male', 'female']),
            'bmi': round(random.uniform(15, 45), 1),
            'children': random.randint(0, 5),
            'smoker': random.choice(['yes', 'no']),
            'region': random.choice(['northeast', 'northwest', 'southeast', 'southwest']),
            'blood_pressure_systolic': random.randint(90, 180),
            'blood_pressure_diastolic': random.randint(60, 120),
            'alcohol_consumption': random.randint(0, 7),
            'exercise_frequency': random.randint(0, 7),
            'family_history': random.choice(['yes', 'no'])
        }
        
        # Apply base profile overrides
        for key, value in base_profile.items():
            if key in profile:
                profile[key] = value
        
        synthetic_data.append(profile)
    
    return synthetic_data

def generate_health_recommendations(data, risk_factors):
    """Generate health recommendations based on risk factors"""
    recommendations = []
    
    # BMI recommendations
    bmi = data.get('bmi', 0)
    if bmi > 30:
        recommendations.append({
            'category': 'Weight Management',
            'recommendation': 'Consider consulting with a healthcare provider about weight management strategies',
            'priority': 'High'
        })
    elif bmi > 25:
        recommendations.append({
            'category': 'Weight Management',
            'recommendation': 'Consider maintaining a healthy diet and regular exercise routine',
            'priority': 'Medium'
        })
    
    # Smoking recommendations
    if data.get('smoker') == 'yes':
        recommendations.append({
            'category': 'Smoking Cessation',
            'recommendation': 'Consider smoking cessation programs to improve health and reduce insurance costs',
            'priority': 'High'
        })
    
    # Exercise recommendations
    exercise = data.get('exercise_frequency', 0)
    if exercise < 2:
        recommendations.append({
            'category': 'Physical Activity',
            'recommendation': 'Aim for at least 150 minutes of moderate exercise per week',
            'priority': 'Medium'
        })
    
    # Blood pressure recommendations
    bp_systolic = data.get('blood_pressure_systolic', 0)
    if bp_systolic > 140:
        recommendations.append({
            'category': 'Blood Pressure',
            'recommendation': 'Consult with a healthcare provider about blood pressure management',
            'priority': 'High'
        })
    
    return recommendations