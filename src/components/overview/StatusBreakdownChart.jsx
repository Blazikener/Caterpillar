import { useMemo, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Sector, Tooltip } from "recharts";

const STATUS_CONFIG = {
  active: { label: "Active", color: "var(--status-active)" },
  idle: { label: "Idle", color: "var(--status-idle)" },
  overdue: { label: "Overdue", color: "var(--status-overdue)" },
  maintenance: { label: "Maintenance", color: "var(--status-maintenance)" },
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
    payload,
  } = props;

  return (
    <g>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + 6}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        opacity={0.9}
        style={{ filter: `drop-shadow(0 0 8px ${fill})`, transition: "all 0.3s ease" }}
      />
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius - 4}
        outerRadius={innerRadius}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        opacity={0.3}
      />
    </g>
  );
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="panel px-3 py-2 shadow-lg">
      <p className="font-heading text-xs uppercase tracking-wider text-text-dim">
        {item.label}
      </p>
      <p className="data-readout mt-1 text-lg font-semibold" style={{ color: item.color }}>
        {item.value}
        <span className="ml-1 text-sm text-text-dim">units</span>
      </p>
      <p className="font-mono text-xs text-text-dim">{item.percent}%</p>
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
    <div className="panel flex h-full flex-col p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="panel-header">Fleet Status</h2>
        <span className="data-readout text-sm text-text-dim">{total} total</span>
      </div>

      <div className="flex flex-1 items-center gap-6">
        <div className="relative h-[220px] w-[220px] shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={62}
                outerRadius={88}
                paddingAngle={3}
                dataKey="value"
                animationBegin={200}
                animationDuration={900}
                animationEasing="ease-out"
                activeIndex={activeIndex}
                activeShape={ActiveShape}
                onMouseEnter={(_, index) => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex(null)}
              >
                {chartData.map((entry) => (
                  <Cell
                    key={entry.key}
                    fill={entry.color}
                    stroke="var(--panel)"
                    strokeWidth={2}
                    style={{ cursor: "pointer", transition: "opacity 0.2s ease" }}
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
                    className="font-heading text-2xl font-bold transition-colors duration-200"
                    style={{ color: chartData[activeIndex]?.color }}
                  >
                    {chartData[activeIndex]?.percent}%
                  </p>
                  <p className="text-xs uppercase tracking-wider text-text-dim">
                    {chartData[activeIndex]?.label}
                  </p>
                </>
              ) : (
                <>
                  <p className="data-readout text-2xl font-semibold text-accent">{total}</p>
                  <p className="text-xs uppercase tracking-wider text-text-dim">Assets</p>
                </>
              )}
            </div>
          </div>
        </div>

        <ul className="flex flex-1 flex-col gap-3">
          {Object.entries(STATUS_CONFIG).map(([key, cfg]) => {
            const count = breakdown[key] ?? 0;
            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
            const isHovered = activeIndex !== null && chartData[activeIndex]?.key === key;

            return (
              <li
                key={key}
                className={`flex items-center gap-3 rounded border px-3 py-2 transition-all duration-200 ${
                  isHovered
                    ? "border-accent/40 bg-bg/60"
                    : "border-transparent hover:border-border hover:bg-bg/40"
                }`}
                onMouseEnter={() => {
                  const idx = chartData.findIndex((d) => d.key === key);
                  if (idx >= 0) setActiveIndex(idx);
                }}
                onMouseLeave={() => setActiveIndex(null)}
              >
                <span
                  className="h-3 w-3 shrink-0 rounded-sm"
                  style={{ backgroundColor: cfg.color }}
                />
                <span className="flex-1 font-heading text-sm uppercase tracking-wide text-text-primary">
                  {cfg.label}
                </span>
                <span className="data-readout text-sm font-medium">{count}</span>
                <span className="data-readout w-10 text-right text-xs text-text-dim">
                  {pct}%
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
