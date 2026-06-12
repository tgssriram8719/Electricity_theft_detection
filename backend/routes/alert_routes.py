"""Alert API routes."""

from fastapi import APIRouter
from database import load_dataset
import joblib
import pandas as pd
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

@router.get("/alerts")
def get_alerts():
    df = load_dataset()

    X = df[FEATURES]
    probabilities = model.predict_proba(X)[:, 1]

    df = df.copy()
    df["theft_probability"] = probabilities

    df["risk_level"] = pd.cut(
        df["theft_probability"],
        bins=[0, 0.5, 0.75, 1],
        labels=["Low Risk", "Medium Risk", "High Risk"],
        include_lowest=True
    )

    alerts = df[df["theft_probability"] >= 0.75]

    result = alerts[
        [
            "CONS_NO",
            "theft_probability",
            "risk_level",
            "avg_consumption",
            "std_consumption",
            "zero_days",
            "sudden_drop_count"
        ]
    ].sort_values(by="theft_probability", ascending=False)

    return result.head(100).to_dict(orient="records")