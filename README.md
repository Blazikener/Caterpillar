# CAT Fleet Command Center

An end-to-end equipment intelligence demo for the Caterpillar hiring hackathon. It simulates daily machine telemetry, flags operational anomalies, forecasts site-level equipment demand, and presents the results in one dashboard.

## What it demonstrates

- Daily telemetry for active equipment: engine hours, idle hours, site, type, operator, and rental duration.
- Real-time scoring API: each incoming telemetry event is scored immediately against an Isolation Forest trained from historical telemetry.
- Underutilization report: latest asset readings are flagged when utilization is at or below 40% and idle time is at least 4 hours/day.
- Exactly 8% injected operational anomalies: zero engine usage, unassigned assets, and severe underutilization.
- Isolation Forest anomaly detection using utilization, usage, rental duration, and assignment signals.
- Site- and equipment-type-aware demand forecasts using lagged demand, rolling averages, weekday, and 90-day seasonal features.
- Honest model selection: every site uses Random Forest only when it beats the naïve `lag_1_day` baseline; otherwise it falls back to the baseline.

## Run locally

```powershell
.\.venv\Scripts\python.exe generate_dataset.py
.\.venv\Scripts\python.exe anomaly_detection.py
.\.venv\Scripts\python.exe train_forecast.py
npm install
npm run build
.\.venv\Scripts\python.exe -m uvicorn main:app --reload
```

Open `http://127.0.0.1:8000` for the connected Fleet Command Center, or `http://127.0.0.1:8000/docs` for Swagger API documentation. For frontend development with live reload, run `npm run dev` and open `http://127.0.0.1:5173`.

For local development, use two terminals:

```powershell
# Terminal 1 — API and ML services
npm run api

# Terminal 2 — React frontend
npm run dev

# Terminal 3 — geofencing simulator (separate WebSocket service)
Set-Location .\geofence-demo\geofence-demo
..\..\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8002
```

## API

- `GET /api/v1/anomalies` returns the anomaly queue sorted by severity.
- `POST /api/v1/telemetry` ingests a current machine telemetry aggregate and returns its real-time anomaly score.
- `POST /api/v1/rental-events` appends a dealer check-out, return, reservation, or cancellation to the live demand signal.
- `GET /api/v1/reports/underutilization` returns the current redeployment/off-rent alert queue. Thresholds can be tuned with `max_utilization` and `min_idle_hours` query parameters.
- `GET /api/v1/operations-summary` returns dashboard-ready site demand and recommendation data.
- `POST /api/v1/predict-demand` forecasts one site/equipment-type demand value.

Live events are appended to `live_telemetry.csv` and `rental_events.csv`. The historical training files are retained unchanged; the API merges them with these live CSV feeds for current anomaly scoring and demand forecasts.

## Geofence live feed

The Map & Live Telemetry page consumes `ws://127.0.0.1:8002/ws`. The simulator broadcasts the same location events used to update map markers and generate boundary alerts. A physical GPS gateway can replace the simulator by posting a location event to:

```http
POST /api/locations/{machine_id}
{
  "lat": 13.095,
  "lng": 80.270,
  "timestamp": "2026-08-06T07:35:00Z"
}
```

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

Example real-time telemetry message:

```json
{
  "equipment_id": "LIVE-CAT-001",
  "equipment_type": "Excavator",
  "site_id": "SITE-001",
  "operator_id": "OP-101",
  "engine_hours_day": 1.0,
  "idle_hours_day": 10.0,
  "rental_days": 14
}
```
