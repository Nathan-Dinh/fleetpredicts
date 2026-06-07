"""
preprocess.py - Deterministic feature encoding for Vehicle Maintenance Prediction.

Usage:
    from src.preprocess import FEATURES, TARGET, encode_features, load_and_prepare

Functions:
    encode_features(df)  - Apply categorical encoding to a DataFrame with raw feature columns.
    load_and_prepare(path) - Load CSV, select features, encode, return (X, y).
"""

import pandas as pd
from sklearn.model_selection import train_test_split

FEATURES = [
    "Mileage", "Vehicle_Age", "Service_History",
    "Maintenance_History", "Tire_Condition", "Brake_Condition", "Battery_Status",
]
TARGET = "Need_Maintenance"
RANDOM_STATE = 42

# Allowed categorical values. Keeping these explicit guards against silent
# NaN rows during inference when the API forwards unexpected strings (the
# .map lookup used to return NaN for "Excellent", etc.).
TIRE_BRAKE_VALUES = {"Worn Out", "Good", "New"}
BATTERY_VALUES = {"Weak", "Good", "New"}
MAINTENANCE_MAP = {"Poor": 0, "Average": 1, "Good": 2}


def _assert_in(series: pd.Series, allowed: set, column: str) -> None:
    unknown = set(series.dropna().unique()) - allowed
    if unknown:
        raise ValueError(
            f"{column} contains unsupported values: {sorted(unknown)}. "
            f"Expected one of: {sorted(allowed)}"
        )


def encode_features(df: pd.DataFrame) -> pd.DataFrame:
    """Apply deterministic categorical encoding to the feature dataframe.

    Tire_Condition / Brake_Condition: Worn Out -> 0, else -> 1
    Battery_Status: Weak -> 0, else -> 1
    Maintenance_History: Poor -> 0, Average -> 1, Good -> 2

    Raises ValueError if any categorical column contains values outside the
    supported set, so the model never silently sees NaN-encoded rows.

    Parameters
    ----------
    df : pd.DataFrame
        Must contain the 4 categorical columns listed above.

    Returns
    -------
    pd.DataFrame
        Copy of *df* with categorical columns replaced by integers.
    """
    df = df.copy()

    _assert_in(df["Tire_Condition"], TIRE_BRAKE_VALUES, "Tire_Condition")
    _assert_in(df["Brake_Condition"], TIRE_BRAKE_VALUES, "Brake_Condition")
    _assert_in(df["Battery_Status"], BATTERY_VALUES, "Battery_Status")
    _assert_in(df["Maintenance_History"], set(MAINTENANCE_MAP), "Maintenance_History")

    df["Tire_Condition"] = df["Tire_Condition"].map(lambda x: 0 if x == "Worn Out" else 1)
    df["Brake_Condition"] = df["Brake_Condition"].map(lambda x: 0 if x == "Worn Out" else 1)
    df["Battery_Status"] = df["Battery_Status"].map(lambda x: 0 if x == "Weak" else 1)
    df["Maintenance_History"] = df["Maintenance_History"].map(MAINTENANCE_MAP)

    return df


def load_and_prepare(path: str) -> tuple[pd.DataFrame, pd.Series]:
    """Load raw CSV → select features → encode → return (X, y).

    Parameters
    ----------
    path : str
        Path to the raw CSV file.

    Returns
    -------
    (X, y) : tuple[pd.DataFrame, pd.Series]
    """
    df = pd.read_csv(path)
    df_selected = df[FEATURES + [TARGET]].copy()
    df_encoded = encode_features(df_selected)
    X = df_encoded[FEATURES]
    y = df_encoded[TARGET]
    return X, y


def get_train_test_split(path: str, test_size: float = 0.2):
    """Load, encode, and split into train/test sets.

    Parameters
    ----------
    path : str
        Path to the raw CSV file.
    test_size : float
        Fraction for the test set (default 0.2).

    Returns
    -------
    (X_train, X_test, y_train, y_test)
    """
    X, y = load_and_prepare(path)
    return train_test_split(
        X, y, test_size=test_size, random_state=RANDOM_STATE, stratify=y
    )
