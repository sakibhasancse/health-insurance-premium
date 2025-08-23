import pandas as pd
import numpy as np

# Load original data
input_path = 'Health_insurance.csv'
df = pd.read_csv(input_path)

# Number of times to increase dataset (5x total, so 4x new + original)
multiplier = 5
augmented = [df]

for i in range(multiplier - 1):
    sampled = df.sample(frac=1, replace=True, random_state=42+i).reset_index(drop=True)
    # Add small noise to numeric columns
    sampled['age'] = sampled['age'] + np.random.randint(-2, 3, size=len(sampled))
    sampled['age'] = sampled['age'].clip(lower=0, upper=120)
    sampled['bmi'] = sampled['bmi'] + np.random.normal(0, 1.5, size=len(sampled))
    sampled['bmi'] = sampled['bmi'].clip(lower=10, upper=60)
    sampled['charges'] = sampled['charges'] + np.random.normal(0, 500, size=len(sampled))
    sampled['charges'] = sampled['charges'].clip(lower=0)
    augmented.append(sampled)

# Concatenate and shuffle
aug_df = pd.concat(augmented, ignore_index=True)
aug_df = aug_df.sample(frac=1, random_state=123).reset_index(drop=True)

# Save to new CSV
aug_df.to_csv('Health_insurance_augmented.csv', index=False)
print(f"Augmented dataset saved as Health_insurance_augmented.csv with {len(aug_df)} rows.")
