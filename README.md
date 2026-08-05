# CAT Fleet Command Center

An end-to-end equipment intelligence demo for the Caterpillar hiring hackathon. It simulates daily machine telemetry, flags operational anomalies, forecasts site-level equipment demand, and presents the results in one dashboard.

## What it demonstrates

- Daily telemetry for active equipment: engine hours, idle hours, site, type, operator, and rental duration.
- Exactly 8% injected operational anomalies: zero engine usage, unassigned assets, and severe underutilization.
- Isolation Forest anomaly detection using utilization, usage, rental duration, and assignment signals.
- Site- and equipment-type-aware demand forecasts using lagged demand, rolling averages, weekday, and 90-day seasonal features.
- Honest model selection: every site uses Random Forest only when it beats the naïve `lag_1_day` baseline; otherwise it falls back to the baseline.

## Run locally

```powershell
.\.venv\Scripts\python.exe generate_dataset.py
.\.venv\Scripts\python.exe anomaly_detection.py
.\.venv\Scripts\python.exe train_forecast.py
.\.venv\Scripts\python.exe -m uvicorn main:app --reload
```

Open `http://127.0.0.1:8000` for the Fleet Command Center, or `http://127.0.0.1:8000/docs` for Swagger API documentation.

## API

- `GET /api/v1/anomalies` returns the anomaly queue sorted by severity.
- `GET /api/v1/operations-summary` returns dashboard-ready site demand and recommendation data.
- `POST /api/v1/predict-demand` forecasts one site/equipment-type demand value.

Example request:

```json
{
  "site_id": "SITE-001",
  "equipment_type": "Excavator",
  "active_rentals_yesterday": 4,
  "active_rentals_last_week": 3,
  "rolling_avg_7_days": 3.4,
  "forecast_date": "2026-08-06"
}
```
