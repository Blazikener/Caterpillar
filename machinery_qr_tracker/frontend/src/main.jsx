import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const API = 'http://localhost:8000';

function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  // last segment of the path (scanner may open a direct URL or just paste id)
  const raw = location.pathname.split('/').filter(Boolean).pop() || '';

  // normalize to QR- prefix
  const qrId = raw.startsWith('QR-') ? raw : (raw ? `QR-${raw}` : '');

  useEffect(() => {
    // If a payload param exists we decode it and use that data directly
    const params = new URLSearchParams(location.search);
    const payload = params.get('payload');
    if (payload) {
      try {
        // base64 url-safe -> standard base64
        let b = payload.replace(/-/g, '+').replace(/_/g, '/');
        while (b.length % 4) b += '=';
        const jsonStr = atob(b);
        const parsed = JSON.parse(jsonStr);
        setData(parsed);
        return;
      } catch (err) {
        setError('Invalid payload');
        return;
      }
    }

    if (!qrId) return;
    fetch(`${API}/api/machines/qr/${qrId}`)
      .then((r) => {
        if (!r.ok) throw new Error('Machine not found');
        return r.json();
      })
      .then(setData)
      .catch((e) => setError(e.message));
  }, [qrId]);

  if (!qrId) return (
    <main>
      <h1>Machinery QR Tracker</h1>
      <p>Scan a machine QR code to view its details.</p>
    </main>
  );

  if (error) return <main><h2>{error}</h2></main>;
  if (!data) return <main><h2>Loading {qrId}…</h2></main>;

  return (
    <main>
      <section className="card">
        <div className="top">
          <div>
            <small>MACHINE</small>
            <h1>{data.machine_id}</h1>
            <h2>{data.type} — {data.model}</h2>
          </div>
          <span className={'badge ' + data.status.toLowerCase()}>{data.status}</span>
        </div>

        <div className="grid">
          <Info k="QR ID" v={data.qr_id} />
          <Info k="Site" v={data.site_id || 'Unassigned'} />
          <Info k="Operator" v={data.operator_id || 'Unassigned'} />
          <Info k="Check Out" v={data.check_out || '—'} />
          <Info k="Expected Return" v={data.expected_return || '—'} />
          <Info k="Engine Hours" v={data.engine_hours} />
          <Info k="Idle Hours" v={data.idle_hours} />
          <Info k="Geofence" v={data.geofence_status} />
        </div>

        <h3>Current Location</h3>
        <p>{data.latitude}, {data.longitude}</p>

        <a
          href={data.live_location_url || `http://localhost:8001/?machine=${data.machine_id}`}
          target="_blank"
          rel="noreferrer"
          className="live-link"
        >
          View Live Location
        </a>
      </section>
    </main>
  );
}

function Info({ k, v }) { return <div className="info"><small>{k}</small><strong>{v}</strong></div> }

createRoot(document.getElementById('root')).render(<App />);
