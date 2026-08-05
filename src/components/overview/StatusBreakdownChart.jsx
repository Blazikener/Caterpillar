import { useMemo, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Sector, Tooltip } from "recharts";

const STATUS_CONFIG = {
  active: { label: "Active", color: "#10B981" },
  idle: { label: "Idle", color: "#F59E0B" },
  overdue: { label: "Overdue", color: "#EF4444" },
  maintenance: { label: "Maintenance", color: "#94A3B8" },
};

function ActiveShape(props) {
  const {
    cx,
    cy,
    innerRadius,
    outerRadius,
    startAngle,
    endAngle,
    fill,
  } = props;

  return (
    <g>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + 5}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        opacity={0.95}
      />
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius - 3}
        outerRadius={innerRadius}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        opacity={0.4}
      />
    </g>
  );
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="bg-slate-900 text-white rounded-lg p-2.5 shadow-md border border-slate-800 text-xs">
      <p className="font-semibold text-slate-300">{item.label}</p>
      <p className="text-base font-bold mt-0.5" style={{ color: item.color }}>
        {item.value} <span className="text-xs text-slate-400 font-normal">units</span>
      </p>
      <p className="text-[11px] text-slate-400">{item.percent}% of fleet</p>
    </div>
  );
}

export default function StatusBreakdownChart({ breakdown }) {
  const [activeIndex, setActiveIndex] = useState(null);

  const chartData = useMemo(() => {
    const total = Object.values(breakdown).reduce((sum, n) => sum + n, 0) || 1;
    return Object.entries(breakdown)
      .filter(([, count]) => count > 0)
      .map(([key, count]) => ({
        key,
        label: STATUS_CONFIG[key].label,
        color: STATUS_CONFIG[key].color,
        value: count,
        percent: Math.round((count / total) * 100),
      }));
  }, [breakdown]);

  const total = chartData.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 flex flex-col justify-between h-full">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 tracking-tight">
            Fleet Health Distribution
          </h2>
          <p className="text-xs text-slate-500">Asset operational status breakdown</p>
        </div>
        <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
          {total} Total Fleet
        </span>
      </div>

      <div className="mt-4 flex flex-col sm:flex-row items-center gap-6">
        <div className="relative h-[200px] w-[200px] shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={58}
                outerRadius={82}
                paddingAngle={3}
                dataKey="value"
                animationDuration={600}
                activeIndex={activeIndex}
                activeShape={ActiveShape}
                onMouseEnter={(_, index) => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex(null)}
              >
                {chartData.map((entry) => (
                  <Cell
                    key={entry.key}
                    fill={entry.color}
                    stroke="#FFFFFF"
                    strokeWidth={2}
                    style={{ cursor: "pointer" }}
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              {activeIndex !== null ? (
                <>
                  <p
                    className="text-2xl font-black tracking-tight"
                    style={{ color: chartData[activeIndex]?.color }}
                  >
                    {chartData[activeIndex]?.percent}%
                  </p>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    {chartData[activeIndex]?.label}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-2xl font-black tracking-tight text-slate-900">{total}</p>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Assets</p>
                </>
              )}
            </div>
          </div>
        </div>

        <ul className="flex flex-1 flex-col gap-2 w-full">
          {Object.entries(STATUS_CONFIG).map(([key, cfg]) => {
            const count = breakdown[key] ?? 0;
            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
            const isHovered = activeIndex !== null && chartData[activeIndex]?.key === key;

            return (
              <li
                key={key}
                className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs transition-all duration-150 cursor-pointer ${
                  isHovered
                    ? "bg-slate-100/90 font-semibold"
                    : "hover:bg-slate-50 border border-transparent hover:border-slate-200/60"
                }`}
                onMouseEnter={() => {
                  const idx = chartData.findIndex((d) => d.key === key);
                  if (idx >= 0) setActiveIndex(idx);
                }}
                onMouseLeave={() => setActiveIndex(null)}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: cfg.color }}
                  />
                  <span className="font-semibold text-slate-800">{cfg.label}</span>
                </div>
                <div className="flex items-center gap-3 font-mono">
                  <span className="font-bold text-slate-900">{count}</span>
                  <span className="text-slate-400 w-8 text-right text-[11px]">{pct}%</span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
