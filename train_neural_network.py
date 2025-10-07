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
    
    # Scale numerical features
    numerical_features = ['age', 'bmi', 'children']
    scaler = StandardScaler()
    X_processed[numerical_features] = scaler.fit_transform(X[numerical_features])
    
    # Scale target variable (helps with training)
    target_scaler = StandardScaler()
    y_scaled = target_scaler.fit_transform(y.values.reshape(-1, 1)).flatten()
    
    return X_processed, y_scaled, encoders, scaler, target_scaler


def create_neural_network(input_dim):
    """Create a neural network model"""
    print(f"Creating neural network with input dimension: {input_dim}")
    
    model = keras.Sequential([
        # Input layer
        layers.Dense(128, activation='relu', input_shape=(input_dim,)),
        layers.Dropout(0.3),
        
        # Hidden layers
        layers.Dense(64, activation='relu'),
        layers.Dropout(0.2),
        
        layers.Dense(32, activation='relu'),
        layers.Dropout(0.1),
        
        # Output layer
        layers.Dense(1, activation='linear')
    ])
    
    # Compile the model
    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=0.001),
        loss='mse',
        metrics=['mae']
    )
    
    print("Neural network architecture:")
    model.summary()
    
    return model


def train_model():
    """Train the neural network model"""
    print("Starting neural network training...")
    
    # Load and prepare data
    X, y = load_and_prepare_data()
    X_processed, y_scaled, encoders, scaler, target_scaler = preprocess_data(X, y)
    
    # Split the data
    X_train, X_test, y_train, y_test = train_test_split(
        X_processed, y_scaled, test_size=0.2, random_state=42
    )
    
    print(f"Training set size: {X_train.shape}")
    print(f"Test set size: {X_test.shape}")
    
    # Create the model
    model = create_neural_network(X_train.shape[1])
    
    # Set up callbacks
    early_stopping = keras.callbacks.EarlyStopping(
        monitor='val_loss',
        patience=20,
        restore_best_weights=True
    )
    
    reduce_lr = keras.callbacks.ReduceLROnPlateau(
        monitor='val_loss',
        factor=0.5,
        patience=10,
        min_lr=0.0001
    )
    
    # Train the model
    print("Training the neural network...")
    history = model.fit(
        X_train, y_train,
        epochs=200,
        batch_size=32,
        validation_split=0.2,
        callbacks=[early_stopping, reduce_lr],
        verbose=1
    )
    
    # Evaluate the model
    print("Evaluating the model...")
    train_loss, train_mae = model.evaluate(X_train, y_train, verbose=0)
    test_loss, test_mae = model.evaluate(X_test, y_test, verbose=0)
    
    # Make predictions for R² score
    y_train_pred = model.predict(X_train, verbose=0)
    y_test_pred = model.predict(X_test, verbose=0)
    
    # Convert back to original scale for evaluation
    y_train_actual = target_scaler.inverse_transform(y_train.reshape(-1, 1)).flatten()
    y_test_actual = target_scaler.inverse_transform(y_test.reshape(-1, 1)).flatten()
    y_train_pred_actual = target_scaler.inverse_transform(y_train_pred).flatten()
    y_test_pred_actual = target_scaler.inverse_transform(y_test_pred).flatten()
    
    # Calculate metrics
    train_r2 = r2_score(y_train_actual, y_train_pred_actual)
    test_r2 = r2_score(y_test_actual, y_test_pred_actual)
    train_mae_actual = mean_absolute_error(y_train_actual, y_train_pred_actual)
    test_mae_actual = mean_absolute_error(y_test_actual, y_test_pred_actual)
    
    print(f"\nModel Performance:")
    print(f"Training R² Score: {train_r2:.3f}")
    print(f"Test R² Score: {test_r2:.3f}")
    print(f"Training MAE: ${train_mae_actual:.2f}")
    print(f"Test MAE: ${test_mae_actual:.2f}")
    
    # Save the model and preprocessors
    print("Saving model and preprocessors...")
    
    # Create models directory if it doesn't exist
    os.makedirs('backend/models', exist_ok=True)
    
    # Save the neural network model
    model.save('backend/models/neural_network_model.h5')
    
    # Save preprocessors
    joblib.dump(encoders, 'backend/models/nn_encoders.pkl')
    joblib.dump(scaler, 'backend/models/nn_scaler.pkl')
    joblib.dump(target_scaler, 'backend/models/nn_target_scaler.pkl')
    
    # Save feature names
    feature_names = list(X_processed.columns)
    joblib.dump(feature_names, 'backend/models/nn_feature_names.pkl')
    
    print("Neural network model saved successfully!")
    print(f"Model files saved in: backend/models/")
    print(f"- neural_network_model.h5")
    print(f"- nn_encoders.pkl")
    print(f"- nn_scaler.pkl")
    print(f"- nn_target_scaler.pkl")
    print(f"- nn_feature_names.pkl")
    
    return model, encoders, scaler, target_scaler, feature_names


if __name__ == "__main__":
    print("=== Health Insurance Neural Network Training ===")
    model, encoders, scaler, target_scaler, feature_names = train_model()
    print("Training completed successfully!")