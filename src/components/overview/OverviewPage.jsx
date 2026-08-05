import { useMemo } from "react";
import {
  generateMockAssets,
  getStatus,
  getUtilization,
} from "../../data/mockData.js";
import KpiCard from "./KpiCard.jsx";
import StatusBreakdownChart from "./StatusBreakdownChart.jsx";
import AlertsFeed from "./AlertsFeed.jsx";
import PageHeader from "../ui/PageHeader.jsx";

function getChartCategory(asset) {
  const status = getStatus(asset);
  if (status === "overdue") return "overdue";
  if (asset.condition === "Needs Service") return "maintenance";
  if (status === "idle") return "idle";
  return "active";
}

function FleetIcon() {
  return (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="1" y="6" width="22" height="12" rx="2" />
      <circle cx="6" cy="18" r="2" />
      <circle cx="18" cy="18" r="2" />
    </svg>
  );
}

function ActiveIcon() {
  return (
    <svg className="w-5 h-5 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  );
}

function OverdueIcon() {
  return (
    <svg className="w-5 h-5 text-red-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

function IdleIcon() {
  return (
    <svg className="w-5 h-5 text-amber-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <line x1="10" y1="15" x2="10" y2="9" />
      <line x1="14" y1="15" x2="14" y2="9" />
    </svg>
  );
}

function UtilIcon() {
  return (
    <svg className="w-5 h-5 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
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
    <div className="min-h-screen bg-[#F8F9FB] text-slate-900 pb-16">
      <PageHeader
        tag="Operations Dashboard"
        title="Fleet Overview"
        description="Real-time macro fleet metrics and equipment health status."
        actions={
          <span className="font-mono text-xs text-slate-500 font-medium bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
            {today}
          </span>
        }
      />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-8">
        {/* 5 KPI Stat Cards */}
        <section
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5"
          aria-label="Key performance indicators"
        >
          <KpiCard
            label="Total Assets"
            value={stats.total}
            accent="accent"
            icon={<FleetIcon />}
          />
          <KpiCard
            label="Active Rentals"
            value={stats.active}
            accent="active"
            icon={<ActiveIcon />}
          />
          <KpiCard
            label="Overdue Rentals"
            value={stats.overdue}
            accent="overdue"
            icon={<OverdueIcon />}
          />
          <KpiCard
            label="Idle Assets"
            value={stats.idle}
            accent="idle"
            icon={<IdleIcon />}
          />
          <KpiCard
            label="Avg Utilization"
            value={stats.avgUtilization}
            suffix="%"
            decimals={1}
            accent="accent"
            icon={<UtilIcon />}
          />
        </section>

        {/* Fleet Health Donut + What Needs Attention Alerts */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6">
            <StatusBreakdownChart breakdown={stats.breakdown} />
          </div>
          <div className="lg:col-span-6">
            <AlertsFeed assets={assets} getStatus={getStatus} />
          </div>
        </section>
      </main>
    </div>
  );
}
