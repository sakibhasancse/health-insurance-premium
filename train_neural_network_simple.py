"""
Neural Network Model Training Script
Trains a neural network for health insurance premium prediction using scikit-learn
"""
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.neural_network import MLPRegressor
from sklearn.metrics import mean_absolute_error, r2_score
import joblib
import os
import warnings
warnings.filterwarnings('ignore')


def load_and_prepare_data():
    """Load and prepare the insurance dataset"""
    print("Loading insurance dataset...")
    
    # Load the dataset
    df = pd.read_csv('Health_insurance.csv')
    print(f"Dataset shape: {df.shape}")
    print(f"Columns: {list(df.columns)}")
    
    # Separate features and target
    X = df.drop('charges', axis=1)
    y = df['charges']
    
    print(f"Features: {list(X.columns)}")
    print(f"Target: charges (mean: ${y.mean():.2f})")
    
    return X, y


def preprocess_data(X, y):
    """Preprocess the data for neural network training"""
    print("Preprocessing data...")
    
    # Create encoders for categorical variables
    encoders = {}
    X_processed = X.copy()
    
    # Encode categorical variables
    categorical_features = ['sex', 'smoker', 'region']
    for feature in categorical_features:
        le = LabelEncoder()
        X_processed[feature] = le.fit_transform(X[feature])
        encoders[feature] = le
        print(f"Encoded {feature}: {le.classes_}")
    
    # Scale all features (neural networks work better with scaled data)
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X_processed)
    
    return X_scaled, y, encoders, scaler


def create_neural_network():
    """Create a neural network model using scikit-learn"""
    print("Creating neural network model...")
    
    model = MLPRegressor(
        hidden_layer_sizes=(128, 64, 32),  # 3 hidden layers
        activation='relu',
        solver='adam',
        alpha=0.001,  # L2 regularization
        learning_rate_init=0.001,
        max_iter=500,
        early_stopping=True,
        validation_fraction=0.2,
        n_iter_no_change=20,
        random_state=42,
        verbose=True
    )
    
    print("Neural network configuration:")
    print(f"Hidden layers: {model.hidden_layer_sizes}")
    print(f"Activation: {model.activation}")
    print(f"Solver: {model.solver}")
    print(f"Learning rate: {model.learning_rate_init}")
    print(f"Regularization: {model.alpha}")
    
    return model


def train_model():
    """Train the neural network model"""
    print("=== Starting Neural Network Training ===")
    
    # Load and prepare data
    X, y = load_and_prepare_data()
    X_processed, y_processed, encoders, scaler = preprocess_data(X, y)
    
    # Split the data
    X_train, X_test, y_train, y_test = train_test_split(
        X_processed, y_processed, test_size=0.2, random_state=42
    )
    
    print(f"Training set size: {X_train.shape}")
    print(f"Test set size: {X_test.shape}")
    
    # Create the model
    model = create_neural_network()
    
    # Train the model
    print("Training the neural network...")
    model.fit(X_train, y_train)
    
    # Make predictions
    y_train_pred = model.predict(X_train)
    y_test_pred = model.predict(X_test)
    
    # Calculate metrics
    train_r2 = r2_score(y_train, y_train_pred)
    test_r2 = r2_score(y_test, y_test_pred)
    train_mae = mean_absolute_error(y_train, y_train_pred)
    test_mae = mean_absolute_error(y_test, y_test_pred)
    
    print(f"\n=== Model Performance ===")
    print(f"Training R² Score: {train_r2:.3f}")
    print(f"Test R² Score: {test_r2:.3f}")
    print(f"Training MAE: ${train_mae:.2f}")
    print(f"Test MAE: ${test_mae:.2f}")
    print(f"Number of iterations: {model.n_iter_}")
    
    # Save the model and preprocessors
    print("\nSaving model and preprocessors...")
    
    # Create models directory if it doesn't exist
    os.makedirs('backend/models', exist_ok=True)
    
    # Save the neural network model
    joblib.dump(model, 'backend/models/neural_network_model.pkl')
    
    # Save preprocessors
    joblib.dump(encoders, 'backend/models/nn_encoders.pkl')
    joblib.dump(scaler, 'backend/models/nn_scaler.pkl')
    
    # Save feature names
    feature_names = list(X.columns)
    joblib.dump(feature_names, 'backend/models/nn_feature_names.pkl')
    
    print("Neural network model saved successfully!")
    print(f"Model files saved in: backend/models/")
    print(f"- neural_network_model.pkl")
    print(f"- nn_encoders.pkl") 
    print(f"- nn_scaler.pkl")
    print(f"- nn_feature_names.pkl")
    
    return model, encoders, scaler, feature_names


def test_prediction(model, encoders, scaler):
    """Test the trained model with sample data"""
    print("\n=== Testing Prediction ===")
    
    # Sample data for testing
    sample_data = {
        'age': 30,
        'sex': 'male',
        'bmi': 25.0,
        'children': 2,
        'smoker': 'no',
        'region': 'northeast'
    }
    
    print(f"Input data: {sample_data}")
    
    # Prepare the data like in the ML service
    df = pd.DataFrame([sample_data])
    
    # Encode categorical variables
    for feature in ['sex', 'smoker', 'region']:
        df[feature] = encoders[feature].transform(df[feature])
    
    # Scale the features
    X_scaled = scaler.transform(df)
    
    # Make prediction
    prediction = model.predict(X_scaled)[0]
    
    print(f"Predicted premium: ${prediction:.2f}")
    
    return prediction


if __name__ == "__main__":
    print("=== Health Insurance Neural Network Training ===")
    model, encoders, scaler, feature_names = train_model()
    
    # Test the model
    test_prediction(model, encoders, scaler)
    
    print("\nTraining completed successfully!")