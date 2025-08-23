# Data Augmentation & Sampling for Health Insurance Dataset

## Why Augment the Data?
- To increase the size of the dataset for better model training and generalization.
- To simulate more real-world scenarios and reduce overfitting.

## How Was the Data Augmented?
- The original dataset (`Health_insurance.csv`) was sampled with replacement 4 times (in addition to the original), resulting in a 5x larger dataset.
- For each sampled copy, small random noise was added to numeric columns (age, bmi, charges) to create realistic variation.
- Categorical columns (sex, smoker, region) were kept unchanged to preserve valid categories.

## Steps Used in the Script
1. **Load the original data**
   - Read the CSV into a pandas DataFrame.
2. **Sampling with Replacement**
   - Use `df.sample(frac=1, replace=True)` to create a new sample of the same size as the original.
   - Repeat this process 4 times (for a total of 5 datasets including the original).
3. **Add Noise to Numeric Columns**
   - For each sampled dataset, add small random values to `age`, `bmi`, and `charges`.
   - Example: `age` is perturbed by ±2 years, `bmi` by ±1.5, `charges` by ±$500.
   - Values are clipped to stay within realistic bounds.
4. **Concatenate and Shuffle**
   - All datasets are combined and shuffled to create the final augmented dataset.
5. **Save the Augmented Data**
   - The result is saved as `Health_insurance_augmented.csv`.

## Example Code Snippet
```python
sampled = df.sample(frac=1, replace=True, random_state=42)
sampled['age'] = sampled['age'] + np.random.randint(-2, 3, size=len(sampled))
sampled['bmi'] = sampled['bmi'] + np.random.normal(0, 1.5, size=len(sampled))
sampled['charges'] = sampled['charges'] + np.random.normal(0, 500, size=len(sampled))
```

## Benefits
- More data for training, which can improve model performance.
- Simulates real-world variability.
- Reduces risk of overfitting to the original small dataset.

---
For more details, see `augment_data.py` in the project root.
