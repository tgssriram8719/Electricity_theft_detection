"""Prediction API routes."""

from fastapi import APIRouter
from pydantic import BaseModel
import joblib
import numpy as np
from pathlib import Path

router = APIRouter()

BASE_DIR = Path(__file__).resolve().parents[2]

MODEL_PATH = BASE_DIR / "models" / "electricity_theft_model (1).pkl"

model = joblib.load(MODEL_PATH)

FEATURES = [
    "avg_consumption",
    "max_consumption",
    "min_consumption",
    "std_consumption",
    "median_consumption",
    "total_consumption",
    "zero_days",
    "range_consumption",
    "consumption_cv",
    "sudden_drop_count",
    "sudden_spike_count",
    "high_usage_days",
    "low_usage_days"
]

class ConsumerInput(BaseModel):
    avg_consumption: float
    max_consumption: float
    min_consumption: float
    std_consumption: float
    median_consumption: float
    total_consumption: float
    zero_days: float
    range_consumption: float
    consumption_cv: float
    sudden_drop_count: float
    sudden_spike_count: float
    high_usage_days: float
    low_usage_days: float


@router.post("/predict")
def predict(data: ConsumerInput):
    input_data = np.array([[getattr(data, feature) for feature in FEATURES]])

    probability = model.predict_proba(input_data)[0][1]
    prediction = 1 if probability >= 0.5 else 0

    if probability >= 0.75:
        risk_level = "High Risk"
    elif probability >= 0.5:
        risk_level = "Medium Risk"
    else:
        risk_level = "Low Risk"

    return {
        "prediction": int(prediction),
        "status": "Theft Suspected" if prediction == 1 else "Normal Consumer",
        "theft_probability": round(float(probability), 4),
        "risk_level": risk_level
    }