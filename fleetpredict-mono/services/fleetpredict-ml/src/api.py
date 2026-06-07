"""
api.py - FastAPI serving for Vehicle Maintenance Prediction.

Loads the trained XGBoost model and exposes a /predict endpoint.
Input: 7 features (raw strings or pre-encoded integers)
Output: probability, binary prediction, 3-tier classification

Run (from project root):
    uvicorn src.api:app --reload --port 8000
"""

import json
import os
from contextlib import asynccontextmanager

import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from src.preprocess import FEATURES, encode_features
from src.redis_client import get_redis_client

# ---------------------------------------------------------------------------
# Config
MODEL_PATH = os.path.join(os.path.dirname(__file__), "..", "models", "xgboost_v1.pkl")

TIER_THRESHOLDS = {"healthy": 0.5, "maintenance_required": 0.7}

# ---------------------------------------------------------------------------
# Pydantic schemas
class PredictRequest(BaseModel):
    """Input schema - accepts raw strings OR pre-encoded integers.

    Raw string examples:
        Maintenance_History: "Poor" / "Average" / "Good"
        Tire_Condition: "Worn Out" / "Good" / "New"
        Brake_Condition: "Worn Out" / "Good" / "New"
        Battery_Status: "Weak" / "Good" / "New"

    Pre-encoded integer examples:
        Maintenance_History: 0 / 1 / 2
        Tire_Condition: 0 / 1
        Brake_Condition: 0 / 1
        Battery_Status: 0 / 1

    Optional async tracking fields:
        predictionId / vehicleId are passed through from the API when the
        request originated from the async pipeline (vehicle:created event via
        n8n). When predictionId is set, the scored result is ALSO LPUSHed to
        the Redis `ml:completion` list so the API worker can update the pending
        ml_predictions row. When absent, the endpoint behaves like the old sync
        endpoint — useful for manual curl testing.
    """
    Mileage: int = Field(..., ge=0, description="Vehicle mileage in km")
    Vehicle_Age: int = Field(..., ge=0, description="Vehicle age in years")
    Service_History: int = Field(..., ge=0, description="Number of past services")
    Maintenance_History: str | int = Field(..., description="Poor/Average/Good or 0/1/2")
    Tire_Condition: str | int = Field(..., description="Worn Out/Good/New or 0/1")
    Brake_Condition: str | int = Field(..., description="Worn Out/Good/New or 0/1")
    Battery_Status: str | int = Field(..., description="Weak/Good/New or 0/1")
    predictionId: str | None = Field(None, description="If set, result is LPUSHed to ml:completion")
    vehicleId: str | None = Field(None, description="Echoed back in the completion payload")


class PredictResponse(BaseModel):
    probability: float = Field(..., description="Predicted probability of needing maintenance (0.0-1.0)")
    prediction: int = Field(..., description="Binary prediction (0=No, 1=Yes)")
    tier: str = Field(..., description="3-tier classification: Healthy / Attention Needed / Maintenance Required")
    features_encoded: dict = Field(..., description="Encoded feature values actually fed to model")


# ---------------------------------------------------------------------------
# App lifecycle - load model once at startup
model = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global model
    abs_path = os.path.abspath(MODEL_PATH)
    if not os.path.exists(abs_path):
        raise RuntimeError(f"Model file not found: {abs_path}")
    model = joblib.load(abs_path)
    print(f"Model loaded: {abs_path}")
    yield
    model = None


app = FastAPI(
    title="FleetPredict ML API",
    description="Vehicle maintenance prediction using tuned XGBoost model",
    version="1.0.0",
    lifespan=lifespan,
)

# ---------------------------------------------------------------------------
# Helper
def classify_tier(prob: float) -> str:
    """Map probability to 3-tier classification."""
    if prob >= TIER_THRESHOLDS["maintenance_required"]:
        return "Maintenance Required"
    elif prob >= TIER_THRESHOLDS["healthy"]:
        return "Attention Needed"
    else:
        return "Healthy"


def prepare_features(req: PredictRequest) -> pd.DataFrame:
    """Convert request to encoded DataFrame ready for model.predict().

    If categorical fields are strings -> encode via preprocess.encode_features()
    If categorical fields are already ints -> use as-is
    """
    data = req.model_dump()
    needs_encoding = any(isinstance(data[col], str) for col in
                         ["Maintenance_History", "Tire_Condition", "Brake_Condition", "Battery_Status"])

    # Restrict to the seven model features — drop tracking fields like predictionId
    # that ride along in the request body but aren't part of the model signature.
    df = pd.DataFrame([{k: data[k] for k in FEATURES}], columns=FEATURES)

    if needs_encoding:
        df = encode_features(df)

    return df


# ---------------------------------------------------------------------------
# Endpoints
@app.post("/predict", response_model=PredictResponse)
async def predict(req: PredictRequest):
    """Predict maintenance need for a single vehicle.

    If predictionId is set on the request, also LPUSH the result onto the Redis
    `ml:completion` list so the API's background worker can update the pending
    ml_predictions row. The HTTP response is still returned as normal so n8n
    (or curl) sees a 200.
    """
    if model is None:
        raise HTTPException(status_code=503, detail="Model not loaded")

    df = prepare_features(req)

    prob = float(model.predict_proba(df)[:, 1][0])
    pred = int(prob >= 0.5)
    tier = classify_tier(prob)

    # iloc[0].to_dict() returns numpy scalar types which json.dumps can't serialize.
    # Cast to native Python types so both the HTTP response AND the Redis payload work.
    features_encoded = {k: (int(v) if hasattr(v, "item") else v) for k, v in df.iloc[0].to_dict().items()}

    # Async pipeline: forward the result to the API via Redis so the pending
    # ml_predictions row can be flipped to 'complete'. Failures here are logged
    # but don't 500 the request — n8n's retry would just re-score the same inputs.
    if req.predictionId:
        try:
            r = get_redis_client()
            r.lpush("ml:completion", json.dumps({
                "predictionId": req.predictionId,
                "vehicleId": req.vehicleId,
                "probability": round(prob, 4),
                "prediction": pred,
                "tier": tier,
                "features_encoded": features_encoded,
            }))
        except Exception as e:
            print(f"[predict] failed to LPUSH completion for {req.predictionId}: {e}")

    return PredictResponse(
        probability=round(prob, 4),
        prediction=pred,
        tier=tier,
        features_encoded=features_encoded,
    )


@app.get("/health")
async def health():
    """Health check endpoint."""
    return {
        "status": "ok",
        "model_loaded": model is not None,
        "features": FEATURES,
        "tiers": {
            "Healthy": f"prob < {TIER_THRESHOLDS['healthy']}",
            "Attention Needed": f"{TIER_THRESHOLDS['healthy']} <= prob < {TIER_THRESHOLDS['maintenance_required']}",
            "Maintenance Required": f"prob >= {TIER_THRESHOLDS['maintenance_required']}",
        },
    }
