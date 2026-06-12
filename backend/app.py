"""Backend entry point for the electricity theft detection API."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.prediction_routes import router as prediction_router
from routes.dashboard_routes import router as dashboard_router
from routes.alert_routes import router as alert_router

app = FastAPI(title="Electricity Theft Detection API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(prediction_router, prefix="/api")
app.include_router(dashboard_router, prefix="/api")
app.include_router(alert_router, prefix="/api")

@app.get("/")
def home():
    return {"message": "Electricity Theft Detection Backend Running"}