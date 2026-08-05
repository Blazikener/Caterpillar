from urllib.parse import urlencode

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def build_live_location_url(machine_id: str, base_url: str = "http://localhost:8001") -> str:
    query = urlencode({"machine": machine_id})
    return f"{base_url.rstrip('/')}/?{query}"


machines = {
    "QR-CAT-101": {
        "machine_id": "CAT-101",
        "qr_id": "QR-CAT-101",
        "type": "Excavator",
        "model": "CAT 320",
        "site_id": "SITE-01",
        "operator_id": "OP-101",
        "status": "RENTED",
        "check_out": "2026-08-01",
        "expected_return": "2026-08-15",
        "engine_hours": 1200,
        "idle_hours": 120,
        "latitude": 13.0827,
        "longitude": 80.2707,
        "geofence_status": "INSIDE"
    },

    "QR-CAT-205": {
        "machine_id": "CAT-205",
        "qr_id": "QR-CAT-205",
        "type": "Bulldozer",
        "model": "CAT D6",
        "site_id": "SITE-02",
        "operator_id": "OP-205",
        "status": "AVAILABLE",
        "check_out": None,
        "expected_return": None,
        "engine_hours": 850,
        "idle_hours": 80,
        "latitude": 13.0850,
        "longitude": 80.2750,
        "geofence_status": "INSIDE"
    },

    "QR-CAT-303": {
        "machine_id": "CAT-303",
        "qr_id": "QR-CAT-303",
        "type": "Loader",
        "model": "CAT 950",
        "site_id": "SITE-03",
        "operator_id": "OP-303",
        "status": "RENTED",
        "check_out": "2026-08-03",
        "expected_return": "2026-08-20",
        "engine_hours": 640,
        "idle_hours": 55,
        "latitude": 13.0900,
        "longitude": 80.2800,
        "geofence_status": "INSIDE"
    }
}


@app.get("/")
def home():
    return {"message": "Machine QR API running"}


@app.get("/api/machines/qr/{qr_id}")
def get_machine(qr_id: str):

    machine = machines.get(qr_id)

    if not machine:
        raise HTTPException(
            status_code=404,
            detail="Machine not found"
        )

    machine["live_location_url"] = build_live_location_url(machine["machine_id"])

    return machine