# Real-Time Machinery Tracking & Geofencing — Demo

A complete, runnable demo of the system described in the hackathon brief —
**with no GPS hardware needed**. A built-in simulator plays the role of
"Machine + GPS Tracker", generating live coordinates for 3 virtual machines
so you can demo the whole pipeline end-to-end:

```
Simulated GPS points → Geofence check (FastAPI + Shapely) → WebSocket → Live map dashboard
```

## What it demonstrates

- **JCB-101** — wanders inside a polygon geofence ("Site A"), then
  deliberately drifts outside every ~30 seconds and back — shows an
  `outside` alert firing, then a "returned inside" event.
- **CAT-205** — orbits the center of a circular geofence ("Site B") with a
  breathing radius, crossing the boundary rhythmically — same alert cycle,
  circle-geometry version.
- **EXC-303** — stays inside Site A but periodically stops transmitting for
  ~15 seconds, demonstrating **offline** detection.

Every location update and alert streams to the dashboard live over
WebSocket. Markers change color: 🟢 inside · 🔴 outside · ⚫ offline.

## Run it

```bash
pip install -r requirements.txt --break-system-packages   # or just: pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Then open **http://localhost:8000** in your browser. Watch for ~30 seconds
and you'll see a marker turn red with a toast alert, then turn green again.

## Project structure

```
geofence-demo/
├── main.py            # FastAPI backend: geofence logic, simulator, WebSocket
├── requirements.txt
├── static/
│   └── index.html      # Leaflet dashboard (map, markers, alert panel)
└── README.md
```

## How this maps to the original architecture

| Brief's component                  | This demo                                             |
|-------------------------------------|--------------------------------------------------------|
| Machine + GPS/GNSS Tracker          | `simulate_*` functions in `main.py` (fake but realistic GPS feed) |
| 4G/5G / MQTT transport              | Skipped for the demo — simulator calls the backend directly in-process. Swap for a real MQTT subscriber later, no other code changes needed. |
| Backend (check geofence, store)     | `check_geofence()`, in-memory `STATE` dict |
| PostgreSQL + PostGIS                | In-memory store for the demo (Shapely does the polygon math). Swap in Postgres/PostGIS for persistence at scale. |
| WebSocket                           | `/ws` endpoint, real WebSocket, real push |
| React + Mapbox/Google Maps          | Plain HTML + Leaflet (no build step, no API key) — swap for React later if needed |

## Going from demo → production

The only thing that changes is **where the coordinates come from**:

1. Real GPS trackers publish `{machine_id, lat, lng, timestamp}` to an MQTT
   broker instead of the simulator generating them.
2. An MQTT subscriber (e.g. `paho-mqtt` or `aiomqtt`) replaces the
   `simulate_*` loops, calling the same `check_geofence()` → `raise_alert()`
   → `push_location()` chain.
3. Swap the in-memory `STATE`/`ALERTS` for PostgreSQL + PostGIS so history
   persists and geofences can be authored via SQL/GIS tools.

Everything downstream (dashboard, alert logic, WebSocket contract) stays
exactly the same — which is the point of simulating the hardware layer for
the demo.
