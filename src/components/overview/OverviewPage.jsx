import { useMemo } from "react";
import {
  generateMockAssets,
  getStatus,
  getUtilization,
} from "../../data/mockData.js";
import KpiCard from "./KpiCard.jsx";
import StatusBreakdownChart from "./StatusBreakdownChart.jsx";
import AlertsFeed from "./AlertsFeed.jsx";

function getChartCategory(asset) {
  const status = getStatus(asset);
  if (status === "overdue") return "overdue";
  if (asset.condition === "Needs Service") return "maintenance";
  if (status === "idle") return "idle";
  return "active";
}

function FleetIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="1" y="6" width="22" height="12" rx="2" />
      <circle cx="6" cy="18" r="2" />
      <circle cx="18" cy="18" r="2" />
    </svg>
  );
}

function ActiveIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  );
}

function OverdueIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

function IdleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <line x1="10" y1="15" x2="10" y2="9" />
      <line x1="14" y1="15" x2="14" y2="9" />
    </svg>
  );
}

function UtilIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 20V10" />
      <path d="M18 20V4" />
      <path d="M6 20v-4" />
    </svg>
  );
}

export default function OverviewPage() {
  const assets = useMemo(() => generateMockAssets(25), []);

  const stats = useMemo(() => {
    let active = 0;
    let overdue = 0;
    let idle = 0;
    let utilSum = 0;

    const breakdown = { active: 0, idle: 0, overdue: 0, maintenance: 0 };

    assets.forEach((asset) => {
      const status = getStatus(asset);
      if (status === "active") active++;
      if (status === "overdue") overdue++;
      if (status === "idle") idle++;
      utilSum += getUtilization(asset);

      const category = getChartCategory(asset);
      breakdown[category]++;
    });

    return {
      total: assets.length,
      active,
      overdue,
      idle,
      avgUtilization: assets.length ? (utilSum / assets.length) * 100 : 0,
      breakdown,
    };
  }, [assets]);

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="min-h-screen bg-bg">
      <header className="border-b border-border bg-panel/50 px-6 py-5 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-end justify-between">
          <div>
            <p className="font-heading text-xs uppercase tracking-[0.2em] text-accent">
              CAT Rental Tracker
            </p>
            <h1 className="font-heading text-3xl font-bold uppercase tracking-wide text-text-primary">
              Fleet Overview
            </h1>
          </div>
          <p className="data-readout hidden text-sm text-text-dim sm:block">{today}</p>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <section
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5"
          aria-label="Key performance indicators"
        >
          <KpiCard
            label="Total Assets"
            value={stats.total}
            accent="accent"
            icon={<FleetIcon />}
            delay={0}
          />
          <KpiCard
            label="Active Rentals"
            value={stats.active}
            accent="active"
            icon={<ActiveIcon />}
            delay={80}
          />
          <KpiCard
            label="Overdue"
            value={stats.overdue}
            accent="overdue"
            icon={<OverdueIcon />}
            delay={160}
          />
          <KpiCard
            label="Idle Assets"
            value={stats.idle}
            accent="idle"
            icon={<IdleIcon />}
            delay={240}
          />
          <KpiCard
            label="Avg Utilization"
            value={stats.avgUtilization}
            suffix="%"
            decimals={1}
            accent="accent"
            icon={<UtilIcon />}
            delay={320}
          />
        </section>

        <section className="mt-8 grid min-h-[480px] grid-cols-1 gap-6 lg:grid-cols-2">
          <StatusBreakdownChart breakdown={stats.breakdown} />
          <AlertsFeed assets={assets} getStatus={getStatus} />
        </section>
      </main>
    </div>
  );
}
