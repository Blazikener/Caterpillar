"""Train site-specific demand forecasters and select only winning models."""

import json

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder


FEATURE_COLUMNS = [
    "lag_1_day", "lag_7_days", "rolling_avg_7_days",
    "weekday", "season_sin", "season_cos", "equipment_type",
]


def add_features(demand):
    demand = demand.copy()
    demand["date"] = pd.to_datetime(demand["date"])
    demand = demand.sort_values(["site_id", "equipment_type", "date"])
    group = demand.groupby(["site_id", "equipment_type"])["active_rentals"]
    demand["lag_1_day"] = group.shift(1)
    demand["lag_7_days"] = group.shift(7)
    demand["rolling_avg_7_days"] = group.transform(lambda values: values.shift(1).rolling(7).mean())
    demand["weekday"] = demand["date"].dt.weekday
    day_of_year = demand["date"].dt.dayofyear
    demand["season_sin"] = np.sin(2 * np.pi * day_of_year / 90)
    demand["season_cos"] = np.cos(2 * np.pi * day_of_year / 90)
    return demand.dropna().reset_index(drop=True)


def build_model():
    preprocessor = ColumnTransformer(
        [("equipment_type", OneHotEncoder(handle_unknown="ignore"), ["equipment_type"])],
        remainder="passthrough",
    )
    return Pipeline([
        ("preprocessor", preprocessor),
        ("model", RandomForestRegressor(n_estimators=250, min_samples_leaf=2, random_state=42)),
    ])


demand = add_features(pd.read_csv("daily_demand.csv"))
models = {}
strategies = {}
metrics = []

for site_id, site_data in demand.groupby("site_id", sort=True):
    site_data = site_data.sort_values("date")
    split_index = int(len(site_data) * 0.8)
    train, test = site_data.iloc[:split_index], site_data.iloc[split_index:]

    model = build_model()
    model.fit(train[FEATURE_COLUMNS], train["active_rentals"])
    model_predictions = np.clip(model.predict(test[FEATURE_COLUMNS]), 0, None)
    baseline_predictions = test["lag_1_day"].to_numpy()

    model_mae = mean_absolute_error(test["active_rentals"], model_predictions)
    baseline_mae = mean_absolute_error(test["active_rentals"], baseline_predictions)
    use_model = model_mae < baseline_mae

    strategies[site_id] = "random_forest" if use_model else "naive_lag_1"
    if use_model:
        models[site_id] = model
    metrics.append({
        "site_id": site_id,
        "random_forest_mae": round(float(model_mae), 3),
        "naive_lag_1_mae": round(float(baseline_mae), 3),
        "selected_strategy": strategies[site_id],
    })

bundle = {"models": models, "strategies": strategies, "feature_columns": FEATURE_COLUMNS}
joblib.dump(bundle, "demand_forecast_model.pkl")
pd.DataFrame(metrics).to_csv("forecast_evaluation.csv", index=False)
print(pd.DataFrame(metrics).to_string(index=False))
print(f"Saved {len(models)} winning Random Forest model(s) and baseline fallback choices.")
