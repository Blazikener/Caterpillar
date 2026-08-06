const API_ROOT = import.meta.env.VITE_API_URL ?? "";

async function request(path, options) {
  const response = await fetch(`${API_ROOT}${path}`, options);
  if (!response.ok) throw new Error(`API request failed (${response.status})`);
  return response.json();
}

export const fleetApi = {
  operationsSummary: () => request("/api/v1/operations-summary"),
  anomalies: () => request("/api/v1/anomalies"),
  underutilization: () => request("/api/v1/reports/underutilization"),
  ingestTelemetry: (event) => request("/api/v1/telemetry", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(event),
  }),
  ingestRentalEvent: (event) => request("/api/v1/rental-events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(event),
  }),
};
