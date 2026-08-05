import qrcode
import os
import json
import base64

# Try to import the backend machines dict so QR images match backend data
try:
    import main as backend_main
    backend_machines = list(backend_main.machines.values())
except Exception:
    backend_machines = []

os.makedirs("qr_codes", exist_ok=True)

if not backend_machines:
    print("No backend machines found; please run this from the backend folder or define machines list.")

for m in backend_machines:
    qr_id = m.get('qr_id') or f"QR-{m.get('machine_id')}"
    machine_id = m.get('machine_id')

    # Create a compact JSON payload and encode it URL-safely
    payload_json = json.dumps(m, separators=(',', ':'))
    payload_b = payload_json.encode('utf-8')
    b64 = base64.urlsafe_b64encode(payload_b).decode('ascii').rstrip('=')

    # Encode a direct URL that opens the frontend and carries the full payload
    # The base can be overridden with the FRONTEND_BASE env var (e.g. http://192.168.1.42:5173)
    import os
    base = os.environ.get('FRONTEND_BASE', 'http://localhost:5173').rstrip('/')
    frontend_url = f"{base}/qr?payload={b64}"

    qr = qrcode.make(frontend_url)
    filename = machine_id or qr_id
    qr.save(f"qr_codes/{filename}.png")
    # Save a sidecar text file with the exact URL/payload for easier inspection
    with open(f"qr_codes/{filename}.txt", "w", encoding="utf-8") as fh:
        fh.write(frontend_url + "\n")

    print(f"Generated QR: {filename} -> {qr_id} -> payload length={len(b64)}")