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
For more, see the code and README or ask your data scientist!
