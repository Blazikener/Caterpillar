import React, { useEffect, useMemo, useState } from "react";
import { Circle, MapContainer, Marker, Polygon, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import useGeofenceSocket from "../hooks/useGeofenceSocket.js";
import PageHeader from "../components/ui/PageHeader.jsx";
import MetricBadge from "../components/ui/MetricBadge.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import Card from "../components/ui/Card.jsx";

// Target machine scope
const EXPECTED_MACHINES = ["JCB-101", "CAT-205", "EXC-303"];

// Custom Leaflet marker icons using design system tokens
function createMarkerIcon(status) {
  const color =
    status === "inside"
      ? "var(--ds-success, #10B981)"
      : status === "outside"
      ? "var(--ds-danger, #EF4444)"
      : "var(--ds-text-muted, #64748B)";

  const html = `
    <div style="
      position: relative;
      width: 28px;
      height: 28px;
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <div style="
        position: absolute;
        width: 100%;
        height: 100%;
        border-radius: 50%;
        background-color: ${color};
        opacity: 0.25;
        animation: pulse-dot 2s ease-in-out infinite;
      "></div>
      <div style="
        position: relative;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background-color: ${color};
        border: 2px solid #ffffff;
        box-shadow: 0 2px 5px rgba(0,0,0,0.3);
      "></div>
    </div>
  `;

  return L.divIcon({
    html,
    className: "geofence-leaflet-marker",
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
}

// Component to re-center map when bounds/coordinates update
function ChangeView({ center }) {
  const map = useMap();
  if (center && center[0] && center[1]) {
    map.setView(center, map.getZoom());
  }
  return null;
}

function FitBoundsToGeofences({ geofences }) {
  const map = useMap();

  useEffect(() => {
    if (!geofences?.length) return;

    const bounds = L.latLngBounds([]);
    geofences.forEach((fence) => {
      if (fence.type === "polygon") {
        fence.points.forEach((point) => bounds.extend([point[0], point[1]]));
      } else if (fence.type === "circle" && Array.isArray(fence.center)) {
        bounds.extend([fence.center[0], fence.center[1]]);
      }
    });

    if (bounds.isValid()) {
      map.fitBounds(bounds.pad(0.25), { maxZoom: 15 });
    }
  }, [geofences, map]);

  return null;
}

function GeofenceAlertItem({ alert }) {
  const isSuccess =
    alert.message?.toLowerCase().includes("inside") ||
    alert.message?.toLowerCase().includes("returned");

  const badgeVariant = isSuccess ? "success" : "danger";
  const formattedTime = alert.timestamp
    ? new Date(alert.timestamp).toLocaleTimeString()
    : "Just now";

  return (
    <li className="rounded-xl border border-slate-200/80 bg-white p-3.5 transition-all hover:border-slate-300 hover:shadow-2xs">
      <div className="flex items-start gap-3">
        <span
          className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
            isSuccess ? "bg-emerald-500" : "bg-red-500 animate-pulse"
          }`}
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-slate-900">
                {alert.machine_id}
              </span>
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                {alert.site || "Geofence Zone"}
              </span>
            </div>
            <MetricBadge variant={badgeVariant} size="sm" hasDot={false}>
              {isSuccess ? "Returned" : "Alert"}
            </MetricBadge>
          </div>
          <p className="mt-1 text-xs font-medium text-slate-700 leading-relaxed">
            {alert.message}
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-400">
            {formattedTime}
          </p>
        </div>
      </div>
    </li>
  );
}

export default function MapPage() {
  const { machines, alerts, isConnected, hasEverConnected } = useGeofenceSocket();
  const [geofences, setGeofences] = useState([]);

  useEffect(() => {
    let isCancelled = false;
    const fallbackGeofences = [
      {
        id: "site-a",
        name: "Site A (Main Yard)",
        type: "polygon",
        points: [
          [13.0885, 80.2665],
          [13.0885, 80.2735],
          [13.0815, 80.2735],
          [13.0815, 80.2665],
        ],
      },
      {
        id: "site-b",
        name: "Site B (Quarry)",
        type: "circle",
        center: [13.07, 80.275],
        radius_m: 300,
      },
    ];

    fetch("http://127.0.0.1:8002/api/geofences")
      .then((res) => {
        if (!res.ok) throw new Error("Unable to load geofences");
        return res.json();
      })
      .then((data) => {
        if (!isCancelled) setGeofences(Array.isArray(data) ? data : fallbackGeofences);
      })
      .catch(() => {
        if (!isCancelled) setGeofences(fallbackGeofences);
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  const machinesList = useMemo(() => {
    return Object.values(machines);
  }, [machines]);

  // Compute map center from active machine coordinates or default to benchmark coordinates
  const mapCenter = useMemo(() => {
    if (machinesList.length > 0) {
      const valid = machinesList.filter((m) => typeof m.lat === "number" && typeof m.lng === "number");
      if (valid.length > 0) {
        const avgLat = valid.reduce((acc, m) => acc + m.lat, 0) / valid.length;
        const avgLng = valid.reduce((acc, m) => acc + m.lng, 0) / valid.length;
        return [avgLat, avgLng];
      }
    }
    return [13.08, 80.27];
  }, [machinesList]);

  const showEmptyState = !isConnected && !hasEverConnected && machinesList.length === 0;

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <PageHeader
        title="Live Geofence Telemetry & Map"
        subtitle="Real-time WebSocket location tracking for machines JCB-101, CAT-205, and EXC-303"
        action={
          <div className="flex items-center gap-2">
            <MetricBadge
              variant={isConnected ? "success" : "danger"}
              size="md"
              hasDot={true}
            >
              {isConnected ? "Live Feed Connected" : "Feed Disconnected"}
            </MetricBadge>
          </div>
        }
      />

      {showEmptyState ? (
        <EmptyState
          title="Live Tracking Unavailable"
          description="Unable to connect to the geofence WebSocket feed at ws://localhost:8002/ws. Please check if the geofencing backend server is running."
          icon={
            <svg
              className="w-6 h-6 text-red-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Map View Column */}
          <div className="lg:col-span-2 space-y-4">
            <Card className="p-0 overflow-hidden border border-slate-200/80 shadow-xs rounded-2xl relative min-h-[480px]">
              <MapContainer
                center={mapCenter}
                zoom={13}
                scrollWheelZoom={true}
                className="w-full h-[520px] z-10"
              >
                <ChangeView center={mapCenter} />
                <FitBoundsToGeofences geofences={geofences} />
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {geofences.map((fence) => {
                  if (fence.type === "polygon") {
                    return (
                      <Polygon
                        key={fence.id}
                        positions={fence.points.map(([lat, lng]) => [lat, lng])}
                        pathOptions={{
                          color: "#f59e0b",
                          weight: 3,
                          fillColor: "#fbbf24",
                          fillOpacity: 0.2,
                          dashArray: "4 4",
                        }}
                      />
                    );
                  }

                  if (fence.type === "circle" && Array.isArray(fence.center)) {
                    return (
                      <Circle
                        key={fence.id}
                        center={[fence.center[0], fence.center[1]]}
                        radius={fence.radius_m}
                        pathOptions={{
                          color: "#f59e0b",
                          weight: 3,
                          fillColor: "#fbbf24",
                          fillOpacity: 0.16,
                          dashArray: "4 4",
                        }}
                      />
                    );
                  }

                  return null;
                })}

                {machinesList.map((m) => {
                  if (typeof m.lat !== "number" || typeof m.lng !== "number") return null;
                  return (
                    <Marker
                      key={m.machine_id}
                      position={[m.lat, m.lng]}
                      icon={createMarkerIcon(m.status)}
                    >
                      <Popup>
                        <div className="p-1 space-y-1.5 text-slate-800 font-sans min-w-[160px]">
                          <div className="flex items-center justify-between border-b border-slate-100 pb-1">
                            <span className="font-mono font-bold text-xs text-slate-900">
                              {m.machine_id}
                            </span>
                            <span
                              className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                                m.status === "inside"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : m.status === "outside"
                                  ? "bg-red-100 text-red-800"
                                  : "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {m.status}
                            </span>
                          </div>
                          <div className="text-xs text-slate-600">
                            <strong>Site:</strong> {m.site || "N/A"}
                          </div>
                          <div className="text-[11px] font-mono text-slate-500">
                            <strong>Lat/Lng:</strong> {m.lat.toFixed(4)}, {m.lng.toFixed(4)}
                          </div>
                          {m.timestamp && (
                            <div className="text-[10px] font-mono text-slate-400 pt-0.5">
                              {new Date(m.timestamp).toLocaleString()}
                            </div>
                          )}
                        </div>
                      </Popup>
                    </Marker>
                  );
                })}
              </MapContainer>
            </Card>

            {/* Target Machine Telemetry Overview Row */}
            <div className="grid grid-cols-3 gap-3">
              {EXPECTED_MACHINES.map((id) => {
                const machine = machines[id];
                const status = machine?.status || "offline";
                const badgeVariant =
                  status === "inside"
                    ? "success"
                    : status === "outside"
                    ? "danger"
                    : "neutral";

                return (
                  <div
                    key={id}
                    className="p-3.5 bg-white rounded-xl border border-slate-200/80 shadow-2xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-slate-900">
                        {id}
                      </span>
                      <MetricBadge variant={badgeVariant} size="sm" hasDot={true}>
                        {status}
                      </MetricBadge>
                    </div>
                    <p className="text-[11px] text-slate-500 font-medium truncate">
                      {machine?.site ? `Site: ${machine.site}` : "Awaiting telemetry"}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Live Geofence Alerts Feed */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col h-full overflow-hidden min-h-[520px]">
              <div className="border-b border-slate-100 p-5 pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 tracking-tight">
                      Geofence Alerts Feed
                    </h2>
                    <p className="text-xs text-slate-500">
                      Live breach & boundary notifications
                    </p>
                  </div>
                  <MetricBadge variant="warning" size="md" hasDot={false}>
                    {alerts.length} Events
                  </MetricBadge>
                </div>
              </div>

              <ul className="alerts-scroll flex-1 space-y-2.5 overflow-y-auto p-4 max-h-[520px]">
                {alerts.length === 0 ? (
                  <EmptyState
                    title="No Geofence Alerts"
                    description="No boundary breaches or geofence events recorded yet from the live feed."
                  />
                ) : (
                  alerts.map((alert) => (
                    <GeofenceAlertItem key={alert.id} alert={alert} />
                  ))
                )}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
