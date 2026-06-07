"""
train.py - XGBoost model training for Vehicle Maintenance Prediction.

This is NOT the tuning script. Tuning was done once in notebooks/03_model_training.ipynb
(GridSearchCV 2-stage, 270 fits). The confirmed best parameters are stored in TUNED_PARAMS.

This script reproduces the exact same model as the notebook using those confirmed params.
Run this only when you need to retrain (e.g. data update), not for tuning.

Standalone usage (from project root):
    python src/train.py
    python src/train.py --data data/vehicle_maintenance_dataset.csv --out models/xgboost_v1.pkl

Module usage (e.g. from FastAPI):
    from src.train import load_model, TUNED_PARAMS
"""

import os
import argparse

import joblib
import pandas as pd
from sklearn.metrics import classification_report, f1_score, roc_auc_score
from xgboost import XGBClassifier

from src.preprocess import get_train_test_split, FEATURES, TARGET

# ---------------------------------------------------------------------------
# Constants
# ---------------------------------------------------------------------------

RANDOM_STATE = 42

BASELINE_PARAMS = {
    "n_estimators": 200,
    "max_depth": 5,
    "learning_rate": 0.1,
}

TUNED_PARAMS = {
    "n_estimators": 300,
    "max_depth": 7,
    "learning_rate": 0.1,
    "subsample": 0.8,
    "colsample_bytree": 1.0,
    "min_child_weight": 1,
}

DEFAULT_DATA_PATH = "data/vehicle_maintenance_dataset.csv"
DEFAULT_MODEL_PATH = "models/xgboost_v1.pkl"

# ---------------------------------------------------------------------------
# Utility functions
# ---------------------------------------------------------------------------


def compute_scale_pos_weight(y: pd.Series) -> float:
    """Compute scale_pos_weight = count(class_0) / count(class_1)."""
    pos = y.sum()
    neg = len(y) - pos
    return neg / pos


def build_model(
    params: dict | None = None,
    scale_pos_weight: float | None = None,
) -> XGBClassifier:
    """Create an XGBClassifier with the given hyperparameters.

    Parameters
    ----------
    params : dict, optional
        Hyperparameter dict. Defaults to TUNED_PARAMS.
    scale_pos_weight : float, optional
        Class imbalance weight. If None, must be set before fitting.
    """
    if params is None:
        params = TUNED_PARAMS

    model_kwargs = {
        **params,
        "eval_metric": "logloss",
        "random_state": RANDOM_STATE,
        "n_jobs": -1,
    }

    if scale_pos_weight is not None:
        model_kwargs["scale_pos_weight"] = scale_pos_weight

    return XGBClassifier(**model_kwargs)


def train_and_save(
    model: XGBClassifier,
    X_train: pd.DataFrame,
    y_train: pd.Series,
    path: str,
) -> XGBClassifier:
    """Fit the model on training data and save to disk."""
    model.fit(X_train, y_train)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    joblib.dump(model, path)
    return model


def load_model(path: str) -> XGBClassifier:
    """Load a saved XGBClassifier from disk."""
    return joblib.load(path)


# ---------------------------------------------------------------------------
# Main - end-to-end training pipeline
# ---------------------------------------------------------------------------


def main(data_path: str = DEFAULT_DATA_PATH, model_path: str = DEFAULT_MODEL_PATH):
    """Run the full training pipeline: load data -> train -> evaluate -> save.

    Steps:
        1. Load CSV and split into X_train/X_test/y_train/y_test
           (feature selection + encoding handled by src.preprocess)
        2. Compute scale_pos_weight from y_train class ratio
        3. Build XGBClassifier with TUNED_PARAMS
        4. Fit on X_train, y_train
        5. Evaluate on X_test, y_test (classification report + ROC-AUC)
        6. Save model to .pkl

    Features (X) - 7 columns from src.preprocess.FEATURES:
        Mileage, Vehicle_Age, Service_History,
        Maintenance_History (Poor=0, Average=1, Good=2),
        Tire_Condition (Fail=0, Pass=1),
        Brake_Condition (Fail=0, Pass=1),
        Battery_Status (Fail=0, Pass=1)

    Target (y) - Need_Maintenance (0=No, 1=Yes)
    """
    print(f"[1/5] Loading data: {data_path}")
    print(f"      Features (X): {FEATURES}")
    print(f"      Target   (y): {TARGET}")
    X_train, X_test, y_train, y_test = get_train_test_split(data_path)
    print(f"      Train: {X_train.shape[0]} rows, Test: {X_test.shape[0]} rows")

    print("[2/5] Computing class weights")
    spw = compute_scale_pos_weight(y_train)
    pos = y_train.sum()
    neg = len(y_train) - pos
    print(f"      Class 0 (No): {neg} | Class 1 (Yes): {pos}")
    print(f"      scale_pos_weight = {spw:.4f}")

    print("[3/5] Building model with TUNED_PARAMS")
    model = build_model(params=TUNED_PARAMS, scale_pos_weight=spw)
    print(f"      {model.get_params()}")

    print("[4/5] Training...")
    model.fit(X_train, y_train)

    print("[5/5] Evaluating on test set")
    y_pred = model.predict(X_test)
    y_proba = model.predict_proba(X_test)[:, 1]

    f1 = f1_score(y_test, y_pred, average="weighted")
    auc = roc_auc_score(y_test, y_proba)
    print(classification_report(y_test, y_pred, digits=4,
          target_names=["No Maintenance (0)", "Need Maintenance (1)"]))
    print(f"      F1 (weighted): {f1:.4f}")
    print(f"      ROC-AUC:       {auc:.4f}")

    # Save
    os.makedirs(os.path.dirname(model_path), exist_ok=True)
    joblib.dump(model, model_path)
    size_kb = os.path.getsize(model_path) / 1024
    print(f"\nModel saved: {model_path} ({size_kb:.1f} KB)")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train XGBoost maintenance model")
    parser.add_argument("--data", default=DEFAULT_DATA_PATH, help="Path to CSV dataset")
    parser.add_argument("--out", default=DEFAULT_MODEL_PATH, help="Output model path")
    args = parser.parse_args()
    main(data_path=args.data, model_path=args.out)
