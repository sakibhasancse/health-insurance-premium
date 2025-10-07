"""
Quick test script to verify the AI ML service works locally
Run this to test the backend API without Docker
"""
import sys
import os

# Add the backend directory to the path
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

def test_ml_service():
    """Test the ML service directly"""
    try:
        from backend.app.services.ml_service import MLService
        
        print("🔧 Testing ML Service directly...")
        ml_service = MLService()
        
        # Test data
        test_data = {
            'age': 30,
            'sex': 'male',
            'bmi': 25.0,
            'children': 2,
            'smoker': 'no',
            'region': 'northeast'
        }
        
        print(f"📝 Test data: {test_data}")
        
        # Make prediction
        result = ml_service.predict(test_data, 'neural_network')
        
        print(f"✅ ML Service Test Result:")
        print(f"   Prediction ID: {result.get('prediction_id', 'NOT SET')}")
        print(f"   Predicted Price: ${result.get('predicted_price', 'ERROR'):.2f}")
        print(f"   Model Used: {result.get('model_used', 'UNKNOWN')}")
        print(f"   Risk Level: {result.get('ai_analysis', {}).get('risk_level', 'UNKNOWN')}")
        
        return True
    except Exception as e:
        print(f"❌ ML Service Test Failed: {e}")
        import traceback
        traceback.print_exc()
        return False

def test_flask_app():
    """Test the Flask app startup"""
    try:
        print("\n🌐 Testing Flask App startup...")
        from backend.app import create_app
        
        app = create_app()
        print(f"✅ Flask app created successfully")
        print(f"   App name: {app.name}")
        print(f"   Debug mode: {app.debug}")
        
        # Test if routes are registered
        routes = []
        for rule in app.url_map.iter_rules():
            routes.append(f"{rule.methods} {rule.rule}")
        
        prediction_routes = [r for r in routes if 'predict' in r.lower()]
        print(f"   Prediction routes found: {len(prediction_routes)}")
        for route in prediction_routes:
            print(f"     {route}")
        
        return True
    except Exception as e:
        print(f"❌ Flask App Test Failed: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    print("🚀 Starting Backend API Tests...")
    print("=" * 50)
    
    # Test ML service
    ml_success = test_ml_service()
    
    # Test Flask app
    flask_success = test_flask_app()
    
    print("\n" + "=" * 50)
    print("📊 Test Results:")
    print(f"   ML Service: {'✅ PASS' if ml_success else '❌ FAIL'}")
    print(f"   Flask App: {'✅ PASS' if flask_success else '❌ FAIL'}")
    
    if ml_success and flask_success:
        print("\n🎉 Backend is ready! You can now:")
        print("   1. Run: python backend/main.py")
        print("   2. Test the frontend prediction form")
    else:
        print("\n⚠️  Backend has issues that need to be fixed first")