"""
Real-Time Machinery Tracking & Geofencing System — Demo Backend
==================================================================

No hardware required. This backend runs a built-in SIMULATOR that plays the
role of "Machine + GPS Tracker" from the system design. It generates live
lat/lng points for a few virtual machines, checks each point against its
assigned geofence, updates status (inside / outside / offline), raises
alerts on boundary violations, and pushes everything to the dashboard over
WebSocket — exactly the same contract a real GPS tracker feed would use.

To go from this demo to production, you would only replace `simulator.py`
logic with a real MQTT subscriber that receives points from actual GPS
trackers. Nothing else in this file needs to change.

Run:
    pip install -r requirements.txt --break-system-packages
    uvicorn main:app --reload --port 8000
Then open http://localhost:8000 in a browser.
"""

import asyncio
import json
import math
import random
import time
import uuid
from datetime import datetime, timezone

from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from shapely.geometry import Point, Polygon

app = FastAPI(title="Machinery Geofencing Demo")

# ---------------------------------------------------------------------------
# 1. GEOFENCE DEFINITIONS
# ---------------------------------------------------------------------------
# Site A: polygon geofence (a rough rectangular work-site boundary)
SITE_A_CENTER = (13.0850, 80.2700)
_half = 0.0035  # ~ 390m
SITE_A_POLYGON_POINTS = [
    (SITE_A_CENTER[0] + _half, SITE_A_CENTER[1] - _half),
    (SITE_A_CENTER[0] + _half, SITE_A_CENTER[1] + _half),
    (SITE_A_CENTER[0] - _half, SITE_A_CENTER[1] + _half),
    (SITE_A_CENTER[0] - _half, SITE_A_CENTER[1] - _half),
]
SITE_A_SHAPE = Polygon(SITE_A_POLYGON_POINTS)

# Site B: circular geofence (e.g. a smaller yard / quarry boundary)
SITE_B_CENTER = (13.0700, 80.2750)
SITE_B_RADIUS_M = 300

GEOFENCES = [
    {
        "id": "site-a",
        "name": "Site A (Main Yard)",
        "type": "polygon",
        "points": [[lat, lng] for lat, lng in SITE_A_POLYGON_POINTS],
    },
    {
        "id": "site-b",
        "name": "Site B (Quarry)",
        "type": "circle",
        "center": [SITE_B_CENTER[0], SITE_B_CENTER[1]],
        "radius_m": SITE_B_RADIUS_M,
    },
]

# ---------------------------------------------------------------------------
# 2. MACHINE REGISTRY
# ---------------------------------------------------------------------------
MACHINES = {
    "CAT-101": {"site": "site-a", "kind": "polygon-wander"},
    "CAT-205": {"site": "site-b", "kind": "circle-orbit"},
    "CAT-303": {"site": "site-a", "kind": "goes-offline"},
}

# Live state, mutated by the simulator loop
STATE = {
    m: {
        "machine_id": m,
        "site": info["site"],
        "lat": None,
        "lng": None,
        "status": "offline",   # inside | outside | offline
        "last_seen": None,
    }
    for m, info in MACHINES.items()
}

ALERTS: list[dict] = []
MAX_ALERTS = 50

# ---------------------------------------------------------------------------
# 3. GEO HELPERS
# ---------------------------------------------------------------------------
EARTH_R = 6371000.0


def haversine_m(lat1, lng1, lat2, lng2):
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlmb = math.radians(lng2 - lng1)
    a = math.sin(dphi / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dlmb / 2) ** 2
    return 2 * EARTH_R * math.asin(math.sqrt(a))


def check_geofence(machine_id: str, lat: float, lng: float) -> str:
    """Returns 'inside' or 'outside' for the machine's assigned geofence."""
    site_id = MACHINES[machine_id]["site"]
    fence = next(f for f in GEOFENCES if f["id"] == site_id)
    if fence["type"] == "polygon":
        return "inside" if SITE_A_SHAPE.contains(Point(lat, lng)) else "outside"
    else:  # circle
        d = haversine_m(lat, lng, fence["center"][0], fence["center"][1])
        return "inside" if d <= fence["radius_m"] else "outside"


# ---------------------------------------------------------------------------
# 4. WEBSOCKET CONNECTION MANAGER
# ---------------------------------------------------------------------------
class ConnectionManager:
    def __init__(self):
        self.active: list[WebSocket] = []

    async def connect(self, ws: WebSocket):
        await ws.accept()
        self.active.append(ws)

    def disconnect(self, ws: WebSocket):
        if ws in self.active:
            self.active.remove(ws)

    async def broadcast(self, message: dict):
        dead = []
        for ws in self.active:
            try:
                await ws.send_text(json.dumps(message))
            except Exception:
                dead.append(ws)
        for d in dead:
            self.disconnect(d)


manager = ConnectionManager()


def now_iso():
    return datetime.now(timezone.utc).isoformat()


class LocationEvent(BaseModel):
    """GPS message contract used by either a physical tracker or the simulator."""

    lat: float = Field(ge=-90, le=90)
    lng: float = Field(ge=-180, le=180)
    timestamp: datetime | None = None


async def push_location(machine_id: str):
    s = STATE[machine_id]
    await manager.broadcast({
        "type": "location_update",
        "machine_id": machine_id,
        "site": s["site"],
        "lat": s["lat"],
        "lng": s["lng"],
        "status": s["status"],
        "timestamp": s["last_seen"],
    })


async def raise_alert(machine_id: str, message: str):
    alert = {
        "id": str(uuid.uuid4())[:8],
        "machine_id": machine_id,
        "site": STATE[machine_id]["site"],
        "message": message,
        "timestamp": now_iso(),
    }
    ALERTS.insert(0, alert)
    del ALERTS[MAX_ALERTS:]
    await manager.broadcast({"type": "alert", **alert})


async def process_location(machine_id: str, lat: float, lng: float, timestamp: datetime | None = None):
    """Single source of truth for map state, boundary detection and alerts."""
    if machine_id not in MACHINES:
        raise HTTPException(status_code=404, detail=f"Unknown machine: {machine_id}")
    previous_status = STATE[machine_id]["status"]
    status = check_geofence(machine_id, lat, lng)
    STATE[machine_id].update(
        lat=lat,
        lng=lng,
        status=status,
        last_seen=(timestamp or datetime.now(timezone.utc)).isoformat(),
    )
    if status == "outside" and previous_status != "outside":
        await raise_alert(machine_id, f"{machine_id} left {STATE[machine_id]['site']} boundary")
    elif status == "inside" and previous_status == "outside":
        await raise_alert(machine_id, f"{machine_id} returned inside boundary")
    await push_location(machine_id)
    return STATE[machine_id]


# ---------------------------------------------------------------------------
# 5. SIMULATOR — stands in for real GPS trackers over MQTT
# ---------------------------------------------------------------------------
async def simulate_polygon_wander(machine_id: str, start_time: float):
    """Mostly wanders inside Site A; periodically drifts outside the fence."""
    lat, lng = SITE_A_CENTER
    prev_status = None
    cycle_len = 30  # seconds: ~22s inside-ish, ~8s excursion outside
    while True:
        elapsed = time.time() - start_time
        in_excursion = (elapsed % cycle_len) > (cycle_len - 8)

        if in_excursion:
            # deliberately step outside the polygon boundary
            lat = SITE_A_CENTER[0] + _half * 2.2 + random.uniform(-0.0003, 0.0003)
            lng = SITE_A_CENTER[1] + random.uniform(-0.0006, 0.0006)
        else:
            # small random walk, pulled back toward the site center
            lat += random.uniform(-0.0004, 0.0004) + (SITE_A_CENTER[0] - lat) * 0.05
            lng += random.uniform(-0.0004, 0.0004) + (SITE_A_CENTER[1] - lng) * 0.05

        status = check_geofence(machine_id, lat, lng)
        STATE[machine_id].update(lat=lat, lng=lng, status=status, last_seen=now_iso())

        if status == "outside" and prev_status != "outside":
            await raise_alert(machine_id, f"{machine_id} left {STATE[machine_id]['site']} boundary")
        elif status == "inside" and prev_status == "outside":
            await raise_alert(machine_id, f"{machine_id} returned inside boundary")
        prev_status = status

        await push_location(machine_id)
        await asyncio.sleep(2)


async def simulate_circle_orbit(machine_id: str, start_time: float):
    """Orbits Site B's center; orbit radius oscillates past the fence radius."""
    prev_status = None
    period = 40  # seconds for a full breathing cycle
    angular_speed = 2 * math.pi / 25  # radians/sec, full turn every 25s
    while True:
        elapsed = time.time() - start_time
        angle = elapsed * angular_speed
        radius_m = SITE_B_RADIUS_M * (0.7 + 0.5 * math.sin(2 * math.pi * elapsed / period))

        dlat = (radius_m * math.cos(angle)) / 111320
        dlng = (radius_m * math.sin(angle)) / (111320 * math.cos(math.radians(SITE_B_CENTER[0])))
        lat = SITE_B_CENTER[0] + dlat
        lng = SITE_B_CENTER[1] + dlng

        status = check_geofence(machine_id, lat, lng)
        STATE[machine_id].update(lat=lat, lng=lng, status=status, last_seen=now_iso())

        if status == "outside" and prev_status != "outside":
            await raise_alert(machine_id, f"{machine_id} left {STATE[machine_id]['site']} boundary")
        elif status == "inside" and prev_status == "outside":
            await raise_alert(machine_id, f"{machine_id} returned inside boundary")
        prev_status = status

        await push_location(machine_id)
        await asyncio.sleep(2)


async def simulate_goes_offline(machine_id: str, start_time: float):
    """Stays inside Site A, but periodically stops transmitting (offline)."""
    lat, lng = SITE_A_CENTER[0] - 0.001, SITE_A_CENTER[1] - 0.001
    cycle_len = 45  # seconds: ~30s online, ~15s silent (offline)
    was_offline = False
    while True:
        elapsed = time.time() - start_time
        silent = (elapsed % cycle_len) > (cycle_len - 15)

        if silent:
            if not was_offline:
                STATE[machine_id]["status"] = "offline"
                await manager.broadcast({
                    "type": "location_update",
                    "machine_id": machine_id,
                    "site": STATE[machine_id]["site"],
                    "lat": STATE[machine_id]["lat"],
                    "lng": STATE[machine_id]["lng"],
                    "status": "offline",
                    "timestamp": now_iso(),
                })
                was_offline = True
            await asyncio.sleep(2)
            continue

        was_offline = False
        lat += random.uniform(-0.0003, 0.0003)
        lng += random.uniform(-0.0003, 0.0003)
        status = check_geofence(machine_id, lat, lng)
        STATE[machine_id].update(lat=lat, lng=lng, status=status, last_seen=now_iso())
        await push_location(machine_id)
        await asyncio.sleep(2)


SIMULATORS = {
    "polygon-wander": simulate_polygon_wander,
    "circle-orbit": simulate_circle_orbit,
    "goes-offline": simulate_goes_offline,
}


@app.on_event("startup")
async def start_simulators():
    start_time = time.time()
    for machine_id, info in MACHINES.items():
        fn = SIMULATORS[info["kind"]]
        asyncio.create_task(fn(machine_id, start_time))


# ---------------------------------------------------------------------------
# 6. API ROUTES
# ---------------------------------------------------------------------------
@app.get("/api/machines")
async def get_machines():
    return list(STATE.values())


@app.get("/api/geofences")
async def get_geofences():
    return GEOFENCES


@app.get("/api/alerts")
async def get_alerts():
    return ALERTS


@app.post("/api/locations/{machine_id}")
async def ingest_location(machine_id: str, event: LocationEvent):
    """Receive a live GPS reading and immediately synchronize all dashboards."""
    return await process_location(machine_id, event.lat, event.lng, event.timestamp)


@app.websocket("/ws")
async def websocket_endpoint(ws: WebSocket):
    await manager.connect(ws)
    try:
        # Replay current state and recent transitions before streaming new data.
        # The map and alert feed therefore describe the same geofence state on load.
        for m in STATE.values():
            if m["lat"] is not None:
                await ws.send_text(json.dumps({"type": "location_update", **m}))
        for alert in ALERTS:
            await ws.send_text(json.dumps({"type": "alert", **alert}))
        while True:
            await ws.receive_text()  # we don't expect client messages; just keep alive
    except WebSocketDisconnect:
        manager.disconnect(ws)


@app.get("/")
async def index():
    return FileResponse("static/index.html")


app.mount("/static", StaticFiles(directory="static"), name="static")
