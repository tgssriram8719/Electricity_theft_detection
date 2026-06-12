"""Dashboard API routes."""

from fastapi import APIRouter
from database import load_dataset

router = APIRouter()

@router.get("/dashboard-summary")
def dashboard_summary():
    df = load_dataset()

    total_consumers = len(df)
    theft_consumers = int(df["FLAG"].sum())
    normal_consumers = total_consumers - theft_consumers
    theft_percentage = (theft_consumers / total_consumers) * 100

    return {
        "total_consumers": total_consumers,
        "normal_consumers": normal_consumers,
        "theft_consumers": theft_consumers,
        "theft_percentage": round(theft_percentage, 2)
    }


@router.get("/feature-stats")
def feature_stats():
    df = load_dataset()
    feature_df = df.drop(columns=["CONS_NO", "FLAG"], errors="ignore")
    return feature_df.describe().to_dict()