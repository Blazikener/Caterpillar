function MiniSparkline({ data = [40, 55, 48, 65, 72, 68, 84], color = "#10B981" }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const points = data
    .map((val, idx) => {
      const x = (idx / (data.length - 1)) * 80;
      const y = 24 - ((val - min) / (max - min || 1)) * 18;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg className="w-20 h-7 overflow-visible" viewBox="0 0 80 24" fill="none">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

export default function FleetKpiRow({ metrics = {} }) {
  const {
    assetsActive = 112,
    utilizationPercent = 84,
    idleAssets = 7,
    overdueAssets = 3,
    costImpactFormatted = "₹1.85 Lakhs"
  } = metrics;

  const kpis = [
    {
      id: "active",
      label: "Active Assets",
      value: assetsActive,
      sub: "In Operation",
      color: "#10B981", // Green
      sparkData: [95, 98, 102, 108, 110, 112]
    },
    {
      id: "utilization",
      label: "Utilization",
      value: `${utilizationPercent}%`,
      sub: "Fleet Capacity",
      color: "#3B82F6", // Blue
      sparkData: [70, 74, 78, 80, 82, 84]
    },
    {
      id: "idle",
      label: "Idle Assets",
      value: idleAssets,
      sub: "Awaiting Reallocation",
      color: "#F59E0B", // Amber
      sparkData: [14, 12, 10, 9, 8, 7]
    },
    {
      id: "overdue",
      label: "Overdue Rentals",
      value: overdueAssets,
      sub: "Action Required",
      color: "#EF4444", // Red
      sparkData: [6, 5, 5, 4, 4, 3]
    },
    {
      id: "savings",
      label: "Est. Weekly Savings",
      value: costImpactFormatted,
      sub: "From AI Actions",
      color: "#D97706", // CAT Yellow / Amber
      sparkData: [1.1, 1.3, 1.4, 1.6, 1.75, 1.85]
    }
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      {kpis.map((kpi) => (
        <div
          key={kpi.id}
          className="light-card p-4 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between"
        >
          <div>
            <p className="text-xs font-medium text-slate-500 tracking-tight">
              {kpi.label}
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1 tracking-tight">
              {kpi.value}
            </p>
          </div>

          <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-400">
              {kpi.sub}
            </span>
            <MiniSparkline data={kpi.sparkData} color={kpi.color} />
          </div>
        </div>
      ))}
    </div>
  );
}
