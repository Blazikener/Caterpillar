from pathlib import Path
from typing import Optional
from datetime import date, datetime, timezone
import math
import csv
from threading import Lock

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, ConfigDict, Field
import pandas as pd
import joblib
from sklearn.ensemble import IsolationForest

BASE_DIR = Path(__file__).resolve().parent
ANOMALIES_FILE = BASE_DIR / "flagged_anomalies.csv"
FORECAST_MODEL_FILE = BASE_DIR / "demand_forecast_model.pkl"
DAILY_DEMAND_FILE = BASE_DIR / "daily_demand.csv"
TELEMETRY_FILE = BASE_DIR / "equipment_utilization_dataset.csv"
LIVE_TELEMETRY_FILE = BASE_DIR / "live_telemetry.csv"
RENTAL_EVENTS_FILE = BASE_DIR / "rental_events.csv"
DASHBOARD_DIR = BASE_DIR / "dist"
DASHBOARD_FILE = DASHBOARD_DIR / "index.html"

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


# The anomaly model is fitted from historical telemetry once at startup. New
# events are *scored* immediately; they do not retrain the model on every
# message, which would make the alert threshold drift unpredictably.
ANOMALY_FEATURES = [
    "engine_hours_day",
    "idle_hours_day",
    "rental_days",
    "utilization_ratio",
    "site_missing",
    "operator_missing",
]
try:
    historical_telemetry = pd.read_csv(TELEMETRY_FILE)
    historical_telemetry["utilization_ratio"] = historical_telemetry["engine_hours_day"] / (
        historical_telemetry["engine_hours_day"] + historical_telemetry["idle_hours_day"] + 1e-6
    )
    historical_telemetry["site_missing"] = historical_telemetry["site_id"].isna().astype(int)
    historical_telemetry["operator_missing"] = historical_telemetry["operator_id"].isna().astype(int)
    anomaly_model = IsolationForest(n_estimators=200, contamination=0.08, random_state=42)
    anomaly_model.fit(historical_telemetry[ANOMALY_FEATURES])
except FileNotFoundError:
    historical_telemetry = pd.DataFrame()
    anomaly_model = None

csv_lock = Lock()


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


class TelemetryEvent(BaseModel):
    """One current telemetry aggregate sent by a machine gateway."""

    equipment_id: str = Field(min_length=1, max_length=80)
    equipment_type: str = Field(min_length=1, max_length=50)
    site_id: Optional[str] = Field(default=None, max_length=50)
    operator_id: Optional[str] = Field(default=None, max_length=50)
    engine_hours_day: float = Field(ge=0, le=24)
    idle_hours_day: float = Field(ge=0, le=24)
    rental_days: int = Field(ge=0, le=10_000)
    observed_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class UnderutilizationItem(BaseModel):
    equipment_id: str
    equipment_type: str
    site_id: Optional[str] = None
    utilization_ratio: float
    engine_hours_day: float
    idle_hours_day: float
    alert_level: str
    reason: str
    observed_at: datetime


class RentalEvent(BaseModel):
    """A dealer business event that changes the latest site demand signal."""

    event_type: str = Field(pattern=r"^(check_out|reservation|return|cancellation)$")
    site_id: str = Field(pattern=r"^SITE-\d{3}$")
    equipment_type: str = Field(min_length=1, max_length=50)
    event_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


def append_csv_row(path: Path, row: dict) -> None:
    """Append one event safely; historical training CSVs are never modified."""
    with csv_lock:
        write_header = not path.exists()
        with path.open("a", newline="", encoding="utf-8") as output:
            writer = csv.DictWriter(output, fieldnames=list(row))
            if write_header:
                writer.writeheader()
            writer.writerow(row)


def read_live_telemetry() -> list[TelemetryEvent]:
    if not LIVE_TELEMETRY_FILE.exists():
        return []
    return [TelemetryEvent(**row) for row in pd.read_csv(LIVE_TELEMETRY_FILE).fillna("").to_dict(orient="records")]


def rental_deltas() -> dict[tuple[str, str], int]:
    if not RENTAL_EVENTS_FILE.exists():
        return {}
    deltas: dict[tuple[str, str], int] = {}
    for event in pd.read_csv(RENTAL_EVENTS_FILE).to_dict(orient="records"):
        key = (event["site_id"], event["equipment_type"])
        direction = 1 if event["event_type"] in {"check_out", "reservation"} else -1
        deltas[key] = deltas.get(key, 0) + direction
    return deltas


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


def score_telemetry(event: TelemetryEvent) -> dict:
    """Create derived signals and score a single event against historical data."""
    utilization = event.engine_hours_day / (event.engine_hours_day + event.idle_hours_day + 1e-6)
    row = {
        **event.model_dump(),
        "utilization_ratio": utilization,
        "site_missing": int(not event.site_id),
        "operator_missing": int(not event.operator_id),
    }
    if anomaly_model is not None:
        features = pd.DataFrame([[row[column] for column in ANOMALY_FEATURES]], columns=ANOMALY_FEATURES)
        row["anomaly_score_raw"] = float(anomaly_model.decision_function(features)[0])
        row["is_anomaly"] = bool(anomaly_model.predict(features)[0] == -1)
    else:
        row["anomaly_score_raw"] = None
        row["is_anomaly"] = False
    return row


def latest_telemetry() -> list[dict]:
    """Return one latest record per machine, with live gateway messages preferred."""
    records: dict[str, dict] = {}
    if not historical_telemetry.empty:
        latest = historical_telemetry.sort_values("date").groupby("equipment_id", as_index=False).tail(1)
        for item in latest.to_dict(orient="records"):
            records[item["equipment_id"]] = {
                "equipment_id": item["equipment_id"],
                "equipment_type": item["type"],
                "site_id": item["site_id"] if pd.notna(item["site_id"]) else None,
                "engine_hours_day": float(item["engine_hours_day"]),
                "idle_hours_day": float(item["idle_hours_day"]),
                "rental_days": int(item["rental_days"]),
                "observed_at": pd.Timestamp(item["date"]).to_pydatetime().replace(tzinfo=timezone.utc),
            }
    for event in read_live_telemetry():
        records[event.equipment_id] = score_telemetry(event)
    return list(records.values())


@app.get("/api/v1/anomalies", response_model=AnomalyResponse)
def get_anomalies() -> AnomalyResponse:
    if anomaly_model is None or historical_telemetry.empty:
        raise HTTPException(status_code=404, detail="Telemetry data not found. Run Step 1 first.")

    # An anomaly queue is an operational *current-state* view: retain only the
    # newest historical reading for each asset, then let the newest live gateway
    # message replace that reading for the same asset.
    current = historical_telemetry.sort_values("date").groupby("equipment_id", as_index=False).tail(1)
    records = {
        row["equipment_id"]: {
            "equipment_id": row["equipment_id"],
            "type": row["type"],
            "site_id": row["site_id"] if pd.notna(row["site_id"]) else None,
            "check_in_date": str(row["check_in_date"]),
            "check_out_date": str(row["check_out_date"]),
            "engine_hours_day": float(row["engine_hours_day"]),
            "idle_hours_day": float(row["idle_hours_day"]),
            "rental_days": int(row["rental_days"]),
            "operator_id": row["operator_id"] if pd.notna(row["operator_id"]) else None,
            "anomaly_type": str(row["anomaly_type"]),
        }
        for row in current.to_dict(orient="records")
    }

    latest_live = {}
    for event in read_live_telemetry():
        existing = latest_live.get(event.equipment_id)
        if existing is None or event.observed_at > existing.observed_at:
            latest_live[event.equipment_id] = event
    for event in latest_live.values():
        observed = event.observed_at.date().isoformat()
        records[event.equipment_id] = {
            "equipment_id": event.equipment_id,
            "type": event.equipment_type,
            "site_id": event.site_id,
            "check_in_date": observed,
            "check_out_date": observed,
            "engine_hours_day": event.engine_hours_day,
            "idle_hours_day": event.idle_hours_day,
            "rental_days": event.rental_days,
            "operator_id": event.operator_id,
            "anomaly_type": "Live telemetry anomaly",
        }

    results = []
    for record in records.values():
        utilization = record["engine_hours_day"] / (record["engine_hours_day"] + record["idle_hours_day"] + 1e-6)
        site_missing = int(not record["site_id"])
        operator_missing = int(not record["operator_id"])
        features = pd.DataFrame([[
            record["engine_hours_day"], record["idle_hours_day"], record["rental_days"],
            utilization, site_missing, operator_missing,
        ]], columns=ANOMALY_FEATURES)
        score = float(anomaly_model.decision_function(features)[0])
        if anomaly_model.predict(features)[0] != -1:
            continue
        results.append({
            **record,
            "utilization_ratio": utilization,
            "site_missing": site_missing,
            "operator_missing": operator_missing,
            "anomaly_score_raw": score,
            "predicted_anomaly": True,
        })

    results.sort(key=lambda item: item["anomaly_score_raw"])
    return AnomalyResponse(flagged_assets=results, total_count=len(results))


@app.post("/api/v1/telemetry")
def ingest_telemetry(event: TelemetryEvent) -> dict:
    """Ingest and immediately score a current machine telemetry message."""
    scored = score_telemetry(event)
    append_csv_row(LIVE_TELEMETRY_FILE, {
        **event.model_dump(mode="json"),
        "received_at": datetime.now(timezone.utc).isoformat(),
    })
    return {
        "status": "accepted",
        "equipment_id": event.equipment_id,
        "observed_at": event.observed_at,
        "utilization_ratio": round(scored["utilization_ratio"], 3),
        "is_anomaly": scored["is_anomaly"],
        "anomaly_score_raw": scored["anomaly_score_raw"],
    }


@app.post("/api/v1/rental-events")
def ingest_rental_event(event: RentalEvent) -> dict:
    """Append a dealer rental event used by the live demand forecast."""
    append_csv_row(RENTAL_EVENTS_FILE, event.model_dump(mode="json"))
    return {"status": "accepted", **event.model_dump(mode="json")}


@app.get("/api/v1/reports/underutilization", response_model=list[UnderutilizationItem])
def get_underutilization_report(
    max_utilization: float = 0.40,
    min_idle_hours: float = 4.0,
) -> list[UnderutilizationItem]:
    """Current underutilized assets, calculated from latest telemetry per machine.

    An asset is actionable when it is spending at least ``min_idle_hours`` idle
    and converting no more than ``max_utilization`` of reported hours into work.
    """
    if not 0 < max_utilization <= 1:
        raise HTTPException(status_code=422, detail="max_utilization must be within (0, 1].")
    if min_idle_hours < 0:
        raise HTTPException(status_code=422, detail="min_idle_hours must be non-negative.")

    report = []
    for item in latest_telemetry():
        utilization = item["engine_hours_day"] / (item["engine_hours_day"] + item["idle_hours_day"] + 1e-6)
        if utilization > max_utilization or item["idle_hours_day"] < min_idle_hours:
            continue
        level = "critical" if utilization < 0.20 or item["idle_hours_day"] >= 10 else "warning"
        report.append(UnderutilizationItem(
            equipment_id=item["equipment_id"],
            equipment_type=item["equipment_type"],
            site_id=item["site_id"],
            utilization_ratio=round(utilization, 3),
            engine_hours_day=item["engine_hours_day"],
            idle_hours_day=item["idle_hours_day"],
            alert_level=level,
            reason=(
                f"{utilization:.0%} utilization with {item['idle_hours_day']:.1f} idle hours/day; "
                "review for redeployment or off-rent."
            ),
            observed_at=item["observed_at"],
        ))
    return sorted(report, key=lambda row: (row.utilization_ratio, -row.idle_hours_day))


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

    live_deltas = rental_deltas()
    for site_id, site_data in demand.groupby("site_id", sort=True):
        current_total = 0
        forecast_total = 0
        model_backed_types = 0
        for equipment_type, history in site_data.groupby("equipment_type"):
            history = history.sort_values("date")
            current = max(0, int(history.iloc[-1]["active_rentals"]) + live_deltas.get((site_id, equipment_type), 0))
            last_week = int(history.iloc[-7]["active_rentals"])
            rolling_average = float(pd.concat([history.iloc[-6:]["active_rentals"], pd.Series([current])]).mean())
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

    current_anomaly_count = get_anomalies().total_count
    return {
        "data_through": latest_date.strftime("%Y-%m-%d"),
        "forecast_for": forecast_for.isoformat(),
        "total_flagged_assets": current_anomaly_count,
        "sites": sites,
    }


if (DASHBOARD_DIR / "assets").is_dir():
    app.mount("/assets", StaticFiles(directory=DASHBOARD_DIR / "assets"), name="dashboard-assets")


@app.get("/", include_in_schema=False)
def dashboard() -> FileResponse:
    """Serve the built Fleet Command Center dashboard."""
    if not DASHBOARD_FILE.is_file():
        raise HTTPException(
            status_code=503,
            detail="Dashboard not built. Run `npm install` and `npm run build` first.",
        )
    # Never cache the HTML shell during local development. Vite's asset names
    # are content-hashed, but a cached shell can otherwise keep loading an old
    # JavaScript bundle after a rebuild.
    return FileResponse(
        DASHBOARD_FILE,
        headers={"Cache-Control": "no-store, max-age=0, must-revalidate"},
    )
