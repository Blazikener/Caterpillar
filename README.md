# Real-Time Machinery Tracking & Geofencing Demo

A complete, runnable demo of the system described in the hackathon brief, with no GPS hardware needed. A built-in simulator plays the role of a machine plus GPS tracker, generating live coordinates for 3 virtual machines so you can demo the whole pipeline end-to-end.

## What it demonstrates

- JCB-101 wanders inside a polygon geofence (Site A), then deliberately drifts outside every 30 seconds and back, showing an `outside` alert and a returned-inside event.
- CAT-205 orbits the center of a circular geofence (Site B) with a breathing radius, crossing the boundary rhythmically and triggering the same alert cycle.
- EXC-303 stays inside Site A but periodically stops transmitting for about 15 seconds, demonstrating offline detection.

Every location update and alert streams to the dashboard live over WebSocket. Markers change color: green inside, red outside, black offline.

## Run it

```bash
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Then open http://localhost:8000 in your browser. Watch for about 30 seconds and you will see a marker turn red with a toast alert, then turn green again.

## Project structure

```text
geofence-demo/
|-- main.py            # FastAPI backend: geofence logic, simulator, WebSocket
|-- requirements.txt
|-- static/
|   `-- index.html     # Leaflet dashboard (map, markers, alert panel)
`-- README.md
```

## How this maps to the original architecture

| Brief component | This demo |
|---|---|
| Machine + GPS/GNSS Tracker | `simulate_*` functions in `main.py` (fake but realistic GPS feed) |
| 4G/5G / MQTT transport | Skipped for the demo. The simulator calls the backend directly in-process. |
| Backend (check geofence, store) | `check_geofence()`, in-memory `STATE` dict |
| PostgreSQL + PostGIS | In-memory store for the demo. Swap in Postgres/PostGIS for persistence at scale. |
| WebSocket | `/ws` endpoint, real WebSocket, real push |
| React + Mapbox/Google Maps | Plain HTML + Leaflet, no build step or API key |

## Going from demo to production

The only thing that changes is where the coordinates come from:

1. Real GPS trackers publish `{machine_id, lat, lng, timestamp}` to an MQTT broker instead of the simulator generating them.
2. An MQTT subscriber replaces the `simulate_*` loops, calling the same `check_geofence()` -> `raise_alert()` -> `push_location()` chain.
3. Swap the in-memory `STATE` and `ALERTS` for PostgreSQL + PostGIS so history persists and geofences can be authored via SQL or GIS tools.

Everything downstream, including the dashboard, alert logic, and WebSocket contract, stays the same, which is the point of simulating the hardware layer for the demo.

## Notes

The repository root also contains a smaller top-level demo entry point. The nested `geofence-demo/` folder holds the more complete version of the same project.