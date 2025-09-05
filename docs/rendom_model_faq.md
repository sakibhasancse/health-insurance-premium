# Health Insurance Premium Model - FAQ

## What algorithm is used?
A Random Forest Regressor is used, wrapped in a pipeline with preprocessing (scaling and one-hot encoding).

## What features are used for prediction?
- age (numeric)
- sex (categorical: male/female)
- bmi (numeric)
- children (numeric)
- smoker (categorical: yes/no)
- region (categorical: southwest, southeast, northwest, northeast)

## How was the data prepared?
- The original dataset was augmented 5x using random sampling and small noise added to numeric columns.
- Categorical features are one-hot encoded, numeric features are scaled.

## How is the model trained?
- The data is split into train/test sets (80/20).
- The pipeline is fit on the training set and evaluated on the test set.
- The trained model is saved as `insurance_model.pkl`.

## How do I use the model?
- Use the `/predict` API endpoint (see backend docs) with a JSON payload containing all features.
- The model returns the predicted insurance charge.

## How accurate is the model?
- The R² score on the test set is printed after training (e.g., 0.88 means 88% of variance explained).

## Can I retrain with new data?
- Yes! Replace the CSV file, run the training script, and redeploy the backend with the new model file.

## What are common reasons for prediction errors?
- Out-of-distribution values (e.g., ages or BMIs not seen in training)
- Typos or invalid categories in input fields
- Data drift (real-world data changes over time)

## How do I improve the model?
- Collect more real data
- Try other regression algorithms (e.g., XGBoost, LightGBM)
- Tune hyperparameters
- Engineer new features (e.g., BMI categories)

---

## Packages and Methods Used

### What packages are used for training the random forest model?
1. **Pandas**: For data manipulation and preprocessing.
2. **NumPy**: For numerical operations.
3. **Scikit-learn**: For splitting the dataset, training the model, and evaluating performance.
4. **Matplotlib/Seaborn**: For data visualization during exploratory data analysis (EDA).

### How do these packages work together?
1. **Data Preprocessing**:
   - Pandas is used to clean and preprocess the dataset (e.g., handling missing values, encoding categorical variables).
   - NumPy is used for numerical transformations and calculations.
2. **Model Training**:
   - Scikit-learn's `RandomForestRegressor` is used to train the model on the training data.
3. **Evaluation**:
   - Scikit-learn provides metrics like R², MAE, MSE, and RMSE to evaluate model performance.
4. **Visualization**:
   - Matplotlib and Seaborn are used to visualize feature importance, distributions, and residuals.

### How does the training process work?
1. The dataset is split into training and testing sets using Scikit-learn's `train_test_split`.
2. The `RandomForestRegressor` model is trained on the training set using the `fit` method.
3. Predictions are made on both the training and testing sets using the `predict` method.
4. Evaluation metrics are calculated to assess the model's performance.
5. Feature importance is analyzed to understand the contribution of each feature to the predictions.

---
For more, see the code and README or ask your data scientist!
