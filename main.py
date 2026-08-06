from pathlib import Path
from typing import Optional
from datetime import date
import math

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel, ConfigDict, Field
import pandas as pd
import joblib

BASE_DIR = Path(__file__).resolve().parent
ANOMALIES_FILE = BASE_DIR / "flagged_anomalies.csv"
FORECAST_MODEL_FILE = BASE_DIR / "demand_forecast_model.pkl"
DAILY_DEMAND_FILE = BASE_DIR / "daily_demand.csv"
DASHBOARD_FILE = BASE_DIR / "index.html"

app = FastAPI(
    title="Equipment Intelligence API",
    version="1.0.0",
    description="Anomaly detection and demand-forecasting endpoints for fleet operations.",
)

# Load the trained forecasting model on startup
try:
    forecast_model = joblib.load(FORECAST_MODEL_FILE)
except FileNotFoundError:
    forecast_model = None


class AnomalyAsset(BaseModel):
    """A flagged equipment rental record, ordered by anomaly severity."""

    model_config = ConfigDict(extra="ignore")

    equipment_id: str
    type: Optional[str] = None
    site_id: Optional[str] = None
    check_in_date: str
    check_out_date: str
    engine_hours_day: float = Field(ge=0)
    idle_hours_day: float = Field(ge=0)
    rental_days: int = Field(ge=0)
    operator_id: Optional[str] = None
    anomaly_type: str
    utilization_ratio: float = Field(ge=0, le=1)
    site_missing: int = Field(ge=0, le=1)
    operator_missing: int = Field(ge=0, le=1)
    anomaly_score_raw: float
    predicted_anomaly: bool


class AnomalyResponse(BaseModel):
    flagged_assets: list[AnomalyAsset]
    total_count: int = Field(ge=0)


class ForecastRequest(BaseModel):
    """Site/type demand signals used to forecast the next day's rentals."""

    model_config = ConfigDict(extra="forbid")

    site_id: str = Field(pattern=r"^SITE-\d{3}$")
    equipment_type: str = Field(min_length=1, max_length=50)
    active_rentals_yesterday: int = Field(ge=0, le=100_000)
    active_rentals_last_week: int = Field(ge=0, le=100_000)
    rolling_avg_7_days: float = Field(ge=0, le=100_000)
    forecast_date: date


class ForecastResponse(BaseModel):
    predicted_active_rentals_tomorrow: int = Field(ge=0)
    selected_strategy: str
    status: str


def build_forecast_features(
    *,
    equipment_type: str,
    active_rentals_yesterday: int,
    active_rentals_last_week: int,
    rolling_avg_7_days: float,
    forecast_date: date,
) -> pd.DataFrame:
    """Create one inference row with the exact feature names used in training."""
    day_of_year = forecast_date.timetuple().tm_yday
    return pd.DataFrame(
        [[
            active_rentals_yesterday,
            active_rentals_last_week,
            rolling_avg_7_days,
            forecast_date.weekday(),
            math.sin(2 * math.pi * day_of_year / 90),
            math.cos(2 * math.pi * day_of_year / 90),
            equipment_type,
        ]],
        columns=forecast_model["feature_columns"],
    )


def forecast_site_type(site_id: str, features: pd.DataFrame, fallback: int) -> tuple[int, str]:
    """Use the validated winning strategy for a site's equipment demand."""
    strategy = forecast_model["strategies"][site_id]
    if strategy == "random_forest":
        prediction = forecast_model["models"][site_id].predict(features)[0]
    else:
        prediction = fallback
    return max(0, round(prediction)), strategy


@app.get("/api/v1/anomalies", response_model=AnomalyResponse)
def get_anomalies() -> AnomalyResponse:
    try:
        anomalies_df = pd.read_csv(ANOMALIES_FILE)

        # Convert dataframe NaN values to actual Python None values before JSON encoding.
        # ``where(..., None)`` alone preserves NaN in float-typed pandas columns.
        clean_df = anomalies_df.astype(object).where(pd.notnull(anomalies_df), None)
        results = clean_df.sort_values("anomaly_score_raw").to_dict(orient="records")
        return AnomalyResponse(flagged_assets=results, total_count=len(results))
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Anomaly data not found. Run Step 2 first.")


@app.post("/api/v1/predict-demand", response_model=ForecastResponse)
def predict_demand(req: ForecastRequest) -> ForecastResponse:
    if forecast_model is None:
        raise HTTPException(status_code=500, detail="Forecast model not found. Run Step 3 first.")

    strategies = forecast_model["strategies"]
    if req.site_id not in strategies:
        raise HTTPException(status_code=404, detail=f"No forecast configuration for {req.site_id}.")

    features = build_forecast_features(
        equipment_type=req.equipment_type,
        active_rentals_yesterday=req.active_rentals_yesterday,
        active_rentals_last_week=req.active_rentals_last_week,
        rolling_avg_7_days=req.rolling_avg_7_days,
        forecast_date=req.forecast_date,
    )
    predicted_demand, strategy = forecast_site_type(
        req.site_id, features, req.active_rentals_yesterday
    )

    return ForecastResponse(
        predicted_active_rentals_tomorrow=predicted_demand,
        selected_strategy=strategy,
        status="success",
    )


@app.get("/api/v1/operations-summary")
def get_operations_summary() -> dict:
    """Return a dashboard-ready view of site demand, forecasts, and risk."""
    if forecast_model is None:
        raise HTTPException(status_code=500, detail="Forecast model not found. Run Step 3 first.")
    try:
        demand = pd.read_csv(DAILY_DEMAND_FILE, parse_dates=["date"])
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Demand data not found. Run Step 1 first.")

    latest_date = demand["date"].max()
    forecast_for = (latest_date + pd.Timedelta(days=1)).date()
    sites = []

    for site_id, site_data in demand.groupby("site_id", sort=True):
        current_total = 0
        forecast_total = 0
        model_backed_types = 0
        for equipment_type, history in site_data.groupby("equipment_type"):
            history = history.sort_values("date")
            current = int(history.iloc[-1]["active_rentals"])
            last_week = int(history.iloc[-7]["active_rentals"])
            rolling_average = float(history.iloc[-7:]["active_rentals"].mean())
            features = build_forecast_features(
                equipment_type=equipment_type,
                active_rentals_yesterday=current,
                active_rentals_last_week=last_week,
                rolling_avg_7_days=rolling_average,
                forecast_date=forecast_for,
            )
            predicted, strategy = forecast_site_type(site_id, features, current)
            current_total += current
            forecast_total += predicted
            model_backed_types += strategy == "random_forest"

        change = forecast_total - current_total
        if change >= 2:
            recommendation = f"Prepare {change} additional asset(s) for expected demand growth."
        elif change <= -2:
            recommendation = f"Review {-change} potentially idle asset(s) for redeployment."
        else:
            recommendation = "Maintain current allocation; expected demand is stable."
        sites.append({
            "site_id": site_id,
            "active_rentals_today": current_total,
            "forecast_active_rentals": forecast_total,
            "change": change,
            "model_backed_equipment_types": model_backed_types,
            "recommendation": recommendation,
        })

    anomalies = pd.read_csv(ANOMALIES_FILE)
    return {
        "data_through": latest_date.strftime("%Y-%m-%d"),
        "forecast_for": forecast_for.isoformat(),
        "total_flagged_assets": int(len(anomalies)),
        "sites": sites,
    }


@app.get("/", include_in_schema=False)
def dashboard() -> FileResponse:
    """Serve the zero-build Fleet Command Center dashboard."""
    return FileResponse(DASHBOARD_FILE)
