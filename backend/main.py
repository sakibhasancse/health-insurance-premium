from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import joblib
import numpy as np
import pandas as pd

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# Allow CORS for all origins (for development)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load model at startup
model = joblib.load('insurance_model.pkl')

# Define input schema (adjust fields as per your dataset)
class InsuranceInput(BaseModel):
    age: int
    sex: str
    bmi: float
    children: int
    smoker: str
    region: str

@app.post('/predict')
def predict(input: InsuranceInput):
    print(f"Received input: {input}")
    try:
        # Prepare input as DataFrame with correct column names
        data = pd.DataFrame([{
            'age': input.age,
            'sex': input.sex,
            'bmi': input.bmi,
            'children': input.children,
            'smoker': input.smoker,
            'region': input.region
        }])
        pred = model.predict(data)
        return {"predicted_charge": float(pred[0])}
    except Exception as e:
        print(f"Error during prediction: {e}")
        raise HTTPException(status_code=400, detail=str(e))
