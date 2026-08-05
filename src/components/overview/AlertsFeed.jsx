import { useMemo, useState } from "react";
import StatusBadge from "../assets/StatusBadge.jsx";
import MetricBadge from "../ui/MetricBadge.jsx";
import EmptyState from "../ui/EmptyState.jsx";

const SEVERITY = { overdue: 0, idle: 1, "no-operator": 2 };

const SEVERITY_CONFIG = {
  overdue: {
    label: "Overdue",
    variant: "danger",
    description: "Past check-out date",
  },
  idle: {
    label: "High Idle",
    variant: "warning",
    description: "Idle hours exceed 4/day",
  },
  "no-operator": {
    label: "No Operator",
    variant: "accent",
    description: "Missing operator assignment",
  },
};

function getAlertReasons(asset, getStatus) {
  const reasons = [];
  if (getStatus(asset) === "overdue") reasons.push("overdue");
  if (asset.idleHoursPerDay > 4) reasons.push("idle");
  if (asset.lastOperatorId === null) reasons.push("no-operator");
  return reasons;
}

function AlertItem({ alert, isExpanded, onToggle, getStatus }) {
  const primary = alert.reasons[0];
  const cfg = SEVERITY_CONFIG[primary];

  return (
    <li className="rounded-xl border border-slate-200/80 bg-white transition-all hover:border-slate-300 hover:shadow-2xs overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-start gap-3 p-4 text-left transition-colors hover:bg-slate-50/50"
      >
        <span
          className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
            primary === "overdue"
              ? "bg-red-500 animate-pulse"
              : primary === "idle"
              ? "bg-amber-500"
              : "bg-amber-600"
          }`}
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-bold text-slate-900">
              {alert.asset.equipmentId}
            </span>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {alert.asset.equipmentType}
            </span>
            <StatusBadge status={getStatus(alert.asset)} />
          </div>

          <p className="mt-1 text-xs font-medium text-slate-700">{cfg.description}</p>

          <div className="mt-2 flex flex-wrap gap-1.5">
            {alert.reasons.map((reason) => (
              <MetricBadge
                key={reason}
                variant={SEVERITY_CONFIG[reason].variant}
                size="sm"
                hasDot={false}
              >
                {SEVERITY_CONFIG[reason].label}
              </MetricBadge>
            ))}
          </div>
        </div>

        <div className="shrink-0 text-right">
          <span className="text-xs font-bold text-slate-700">
            {alert.asset.siteId}
          </span>
          <p className="font-mono text-xs text-amber-700 font-semibold mt-0.5">
            {alert.asset.idleHoursPerDay}h idle
          </p>
        </div>
      </button>

      {isExpanded && (
        <div className="border-t border-slate-100 bg-slate-50/80 px-4 py-3">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Check-in Date</dt>
              <dd className="font-mono font-medium text-slate-800 mt-0.5">
                {alert.asset.checkInDate.toLocaleDateString()}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Check-out Date</dt>
              <dd className="font-mono font-medium text-slate-800 mt-0.5">
                {alert.asset.checkOutDate.toLocaleDateString()}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Engine hrs/day</dt>
              <dd className="font-mono font-medium text-slate-800 mt-0.5">{alert.asset.engineHoursPerDay}h</dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Condition</dt>
              <dd className="font-medium text-slate-800 mt-0.5">{alert.asset.condition}</dd>
            </div>
          </dl>
        </div>
      )}
    </li>
  );
}

export default function AlertsFeed({ assets, getStatus }) {
  const [expandedId, setExpandedId] = useState(null);
  const [filter, setFilter] = useState("all");

  const alerts = useMemo(() => {
    const items = assets
      .map((asset) => {
        const reasons = getAlertReasons(asset, getStatus);
        if (reasons.length === 0) return null;
        reasons.sort((a, b) => SEVERITY[a] - SEVERITY[b]);
        return { asset, reasons, severity: SEVERITY[reasons[0]] };
      })
      .filter(Boolean)
      .sort((a, b) => a.severity - b.severity);

    if (filter === "all") return items;
    return items.filter((a) => a.reasons.includes(filter));
  }, [assets, getStatus, filter]);

  const counts = useMemo(() => {
    const c = { all: 0, overdue: 0, idle: 0, "no-operator": 0 };
    assets.forEach((asset) => {
      const reasons = getAlertReasons(asset, getStatus);
      if (reasons.length > 0) c.all++;
      reasons.forEach((r) => {
        c[r]++;
      });
    });
    return c;
  }, [assets, getStatus]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col h-full overflow-hidden">
      <div className="border-b border-slate-100 p-5 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              Operational Alerts Feed
            </h2>
            <p className="text-xs text-slate-500">Real-time equipment telemetry exceptions</p>
          </div>
          <MetricBadge variant="danger" size="md">
            {alerts.length} Active
          </MetricBadge>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {[
            { key: "all", label: "All", count: counts.all },
            { key: "overdue", label: "Overdue", count: counts.overdue },
            { key: "idle", label: "High Idle", count: counts.idle },
            { key: "no-operator", label: "No Op", count: counts["no-operator"] },
          ].map(({ key, label, count }) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                filter === key
                  ? "bg-slate-900 text-white shadow-2xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {label} <span className="ml-1 opacity-70 font-mono">({count})</span>
            </button>
          ))}
        </div>
      </div>

      <ul className="alerts-scroll flex-1 space-y-2.5 overflow-y-auto p-4 max-h-[380px]">
        {alerts.length === 0 ? (
          <EmptyState
            title="All Operational Clear"
            description="No active telemetry exceptions or overdue alerts for the selected filter."
          />
        ) : (
          alerts.map((alert) => (
            <AlertItem
              key={alert.asset.equipmentId}
              alert={alert}
              isExpanded={expandedId === alert.asset.equipmentId}
              onToggle={() =>
                setExpandedId((prev) =>
                  prev === alert.asset.equipmentId ? null : alert.asset.equipmentId
                )
              }
              getStatus={getStatus}
            />
          ))
        )}
      </ul>
    </div>
  );
}
