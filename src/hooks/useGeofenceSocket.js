import { useState, useEffect, useRef } from "react";

const DEFAULT_WS_URL = "ws://localhost:8000/ws";
const RECONNECT_INTERVAL = 3000;
const MAX_ALERTS = 20;

/**
 * Custom hook to consume real-time geofence telemetry WebSocket feed.
 * Manages latest machine location/status state, incoming alerts feed,
 * and auto-reconnect handling.
 */
export default function useGeofenceSocket(url = DEFAULT_WS_URL) {
  const [machines, setMachines] = useState({});
  const [alerts, setAlerts] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [hasEverConnected, setHasEverConnected] = useState(false);

  const socketRef = useRef(null);
  const reconnectTimerRef = useRef(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;

    function connect() {
      if (!isMountedRef.current) return;

      try {
        const ws = new WebSocket(url);
        socketRef.current = ws;

        ws.onopen = () => {
          if (!isMountedRef.current) return;
          setIsConnected(true);
          setHasEverConnected(true);
        };

        ws.onmessage = (event) => {
          if (!isMountedRef.current) return;
          try {
            const data = JSON.parse(event.data);
            if (data.type === "location_update" && data.machine_id) {
              setMachines((prev) => ({
                ...prev,
                [data.machine_id]: {
                  machine_id: data.machine_id,
                  site: data.site,
                  lat: data.lat,
                  lng: data.lng,
                  status: data.status,
                  timestamp: data.timestamp,
                },
              }));
            } else if (data.type === "alert") {
              setAlerts((prev) => {
                const newAlert = {
                  id: data.id || `${data.machine_id}-${Date.now()}-${Math.random()}`,
                  machine_id: data.machine_id,
                  site: data.site,
                  message: data.message,
                  timestamp: data.timestamp,
                };
                return [newAlert, ...prev].slice(0, MAX_ALERTS);
              });
            }
          } catch (err) {
            console.error("Error parsing WebSocket message:", err);
          }
        };

        ws.onerror = () => {
          if (!isMountedRef.current) return;
          setIsConnected(false);
        };

        ws.onclose = () => {
          if (!isMountedRef.current) return;
          setIsConnected(false);
          reconnectTimerRef.current = setTimeout(() => {
            if (isMountedRef.current) {
              connect();
            }
          }, RECONNECT_INTERVAL);
        };
      } catch (err) {
        if (!isMountedRef.current) return;
        setIsConnected(false);
        reconnectTimerRef.current = setTimeout(() => {
          if (isMountedRef.current) {
            connect();
          }
        }, RECONNECT_INTERVAL);
      }
    }

    connect();

    return () => {
      isMountedRef.current = false;
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
      }
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, [url]);

  return {
    machines,
    alerts,
    isConnected,
    hasEverConnected,
  };
}
