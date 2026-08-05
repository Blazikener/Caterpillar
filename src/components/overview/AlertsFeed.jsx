import { useMemo, useState } from "react";
import StatusBadge from "../assets/StatusBadge.jsx";

const SEVERITY = { overdue: 0, idle: 1, "no-operator": 2 };

const SEVERITY_CONFIG = {
  overdue: {
    label: "Overdue",
    color: "var(--status-overdue)",
    description: "Past check-out date",
  },
  idle: {
    label: "High Idle",
    color: "var(--status-idle)",
    description: "Idle hours exceed 4/day",
  },
  "no-operator": {
    label: "No Operator",
    color: "var(--accent)",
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

function AlertItem({ alert, index, isExpanded, onToggle, getStatus }) {
  const primary = alert.reasons[0];
  const cfg = SEVERITY_CONFIG[primary];

  return (
    <li
      className="animate-fade-slide-in rounded border border-border bg-bg/40 transition-smooth hover:border-accent/30 hover:bg-bg/70"
      style={{ animationDelay: `${index * 60}ms`, opacity: 0 }}
    >
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-start gap-3 p-4 text-left transition-smooth"
      >
        <span
          className="mt-1 h-2 w-2 shrink-0 rounded-full"
          style={{ backgroundColor: cfg.color }}
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="data-readout text-sm font-medium text-accent transition-smooth">
              {alert.asset.equipmentId}
            </span>
            <span className="font-heading text-xs uppercase tracking-wider text-text-dim transition-smooth">
              {alert.asset.equipmentType}
            </span>
            <StatusBadge status={getStatus(alert.asset)} />
          </div>
          <p className="mt-1 text-sm text-text-primary">{cfg.description}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {alert.reasons.map((reason) => (
              <span
                key={reason}
                className="rounded px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider"
                style={{
                  backgroundColor: `color-mix(in srgb, ${SEVERITY_CONFIG[reason].color} 15%, transparent)`,
                  color: SEVERITY_CONFIG[reason].color,
                  border: `1px solid color-mix(in srgb, ${SEVERITY_CONFIG[reason].color} 30%, transparent)`,
                }}
              >
                {SEVERITY_CONFIG[reason].label}
              </span>
            ))}
          </div>
        </div>
        <div className="shrink-0 text-right">
          <span className="font-heading text-xs uppercase tracking-wider text-text-dim transition-smooth">
            {alert.asset.siteId}
          </span>
          <p className="data-readout mt-1 text-xs text-text-dim transition-smooth">
            {alert.asset.idleHoursPerDay}h idle
          </p>
        </div>
      </button>

      {isExpanded && (
        <div className="animate-fade-slide-in border-t border-border px-4 pb-4 pt-2">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <div>
              <dt className="text-xs uppercase tracking-wider text-text-dim">Check-in</dt>
              <dd className="data-readout mt-0.5">
                {alert.asset.checkInDate.toLocaleDateString()}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-text-dim">Check-out</dt>
              <dd className="data-readout mt-0.5">
                {alert.asset.checkOutDate.toLocaleDateString()}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-text-dim">Engine hrs/day</dt>
              <dd className="data-readout mt-0.5">{alert.asset.engineHoursPerDay}h</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-text-dim">Condition</dt>
              <dd className="data-readout mt-0.5">{alert.asset.condition}</dd>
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
    <div className="panel flex h-full flex-col">
      <div className="border-b border-border p-6 pb-4">
        <div className="flex items-center justify-between">
          <h2 className="panel-header">Alerts</h2>
          <span
            className="data-readout rounded-full px-2.5 py-0.5 text-xs font-medium"
            style={{
              backgroundColor: "color-mix(in srgb, var(--status-overdue) 15%, transparent)",
              color: "var(--status-overdue)",
            }}
          >
            {alerts.length} active
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {[
            { key: "all", label: "All", count: counts.all },
            { key: "overdue", label: "Overdue", count: counts.overdue },
            { key: "idle", label: "Idle", count: counts.idle },
            { key: "no-operator", label: "No Op", count: counts["no-operator"] },
          ].map(({ key, label, count }) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded border px-3 py-1 font-heading text-xs uppercase tracking-wider transition-smooth $
                filter === key
                  ? "border-accent bg-accent/10 text-accent"
                  : "border-border text-text-dim hover:border-text-dim hover:text-text-primary"
              }`}
            >
              {label}
              <span className="data-readout ml-1.5 opacity-70">{count}</span>
            </button>
          ))}
        </div>
      </div>

      <ul className="alerts-scroll flex-1 space-y-2 overflow-y-auto p-4 pt-3">
        {alerts.length === 0 ? (
          <li className="flex flex-col items-center justify-center py-12 text-center">
            <span
              className="mb-3 h-3 w-3 rounded-full"
              style={{ backgroundColor: "var(--status-active)" }}
            />
            <p className="font-heading text-sm uppercase tracking-wider text-text-dim">
              All clear
            </p>
            <p className="mt-1 text-sm text-text-dim">No alerts for this filter</p>
          </li>
        ) : (
          alerts.map((alert, i) => (
            <AlertItem
              key={alert.asset.equipmentId}
              alert={alert}
              index={i}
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
