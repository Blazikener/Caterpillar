import React from "react";
import MetricBadge from "../ui/MetricBadge.jsx";

const PRIMARY_NAV = [
  { id: "Overview", label: "Overview", icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" },
  { id: "Fleet Intelligence", label: "Fleet Intelligence", icon: "M13 10V3L4 14h7v7l9-11h-7z" },
  { id: "Assets", label: "Assets", icon: "M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" },
  { id: "Map", label: "Map & Live Telemetry", icon: "M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" }
];

const ANALYTICS_NAV = [
  { id: "Forecast", label: "Demand Forecast", icon: "M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18" },
  { id: "Anomalies", label: "Anomaly Engine", icon: "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" }
];

function NavItem({ label, icon, active, disabled, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`group flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs sm:text-sm font-medium transition-all duration-150 ${
        active
          ? "bg-amber-50/80 text-slate-900 shadow-2xs border border-amber-200/90 font-semibold"
          : disabled
          ? "cursor-not-allowed text-slate-400 opacity-60"
          : "text-slate-600 hover:bg-slate-100/70 hover:text-slate-900"
      }`}
    >
      <div className="flex items-center gap-3">
        <svg
          className={`h-4 w-4 transition-colors ${
            active ? "text-amber-600" : disabled ? "text-slate-300" : "text-slate-400 group-hover:text-slate-700"
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d={icon} />
        </svg>
        <span className="tracking-tight">{label}</span>
      </div>

      {disabled ? (
        <MetricBadge variant="neutral" size="sm" hasDot={false}>
          Soon
        </MetricBadge>
      ) : active ? (
        <MetricBadge variant="warning" size="sm" hasDot={true}>
          Live
        </MetricBadge>
      ) : null}
    </button>
  );
}

export default function Sidebar({ activeTab, onTabChange }) {
  return (
    <aside className="flex h-full w-full flex-col border-r border-slate-200/80 bg-white px-4 py-6 lg:w-64 shrink-0 select-none">
      {/* Brand Header */}
      <div className="mb-6 px-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500 text-slate-950 font-black text-xs shadow-xs">
            CAT
          </div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
            Enterprise
          </span>
        </div>
        <h1 className="mt-3 text-lg font-extrabold text-slate-900 tracking-tight">
          Fleet Workspace
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Smart Operations & Telemetry
        </p>
      </div>

      {/* Primary Navigation */}
      <div className="space-y-1">
        <p className="px-2 pb-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-400 font-bold">
          Navigation
        </p>
        <nav aria-label="Primary" className="space-y-1">
          {PRIMARY_NAV.map((item) => (
            <NavItem
              key={item.id}
              label={item.label}
              icon={item.icon}
              active={activeTab === item.id}
              onClick={() => onTabChange(item.id)}
            />
          ))}
        </nav>
      </div>

      {/* Analytics Modules */}
      <div className="mt-8 border-t border-slate-100 pt-5 space-y-1">
        <p className="px-2 pb-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-400 font-bold">
          Analytics Engine
        </p>
        <div className="space-y-1">
          {ANALYTICS_NAV.map((item) => (
            <NavItem
              key={item.id}
              label={item.label}
              icon={item.icon}
              active={activeTab === item.id}
              onClick={() => onTabChange(item.id)}
            />
          ))}
        </div>
      </div>

      {/* Bottom Telemetry Status Card */}
      <div className="mt-auto border-t border-slate-100 pt-4 px-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-semibold text-slate-700">System Live</span>
        </div>
        <span className="font-mono text-[10px] text-slate-400">v2.4</span>
      </div>
    </aside>
  );
}
