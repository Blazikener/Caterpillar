# Machinery QR Tracker

A minimal QR-based machine details demo using FastAPI + SQLite + React/Vite.

## 1. Start backend

```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

API: `http://localhost:8000`

## 2. Start frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend: `http://localhost:5173`

Test directly: `http://localhost:5173/machine/EQX1001`

## 3. Generate QR codes

With the backend venv active:

```bash
cd backend
python generate_qr.py
```

QR images appear in `qr_codes/`.

### Scan using your phone

`localhost` inside a QR points to the phone itself. Before generating QRs for phone testing:

1. Put laptop and phone on the same Wi-Fi.
2. Run `ipconfig` on Windows and find the laptop IPv4 address (example `192.168.1.5`).
3. In `backend/generate_qr.py`, change `FRONTEND_BASE_URL` to `http://192.168.1.5:5173`.
4. Start Vite so it is reachable on the LAN: `npm run dev -- --host 0.0.0.0`.
5. Regenerate the QR codes.

For production, replace this LAN URL with your deployed HTTPS domain and add authentication/opaque QR tokens.

## Demo data

Includes EQX1001 through EQX1007 based on the provided reference table.

## Next integration

The `View Live Location` button is intentionally left as the connection point to your existing machine tracking/geofencing map. Use the same `machine_id` to open/filter the correct live machine.
