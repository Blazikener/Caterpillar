import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

export default function HealthDistributionChart({ metrics = {} }) {
  const data = [
    { name: "Active", value: metrics.assetsActive || 112, color: "#10B981" },
    { name: "Idle", value: metrics.idleAssets || 7, color: "#F59E0B" },
    { name: "Overdue", value: metrics.overdueAssets || 3, color: "#EF4444" },
    { name: "Maintenance", value: metrics.maintenancePending || 4, color: "#94A3B8" },
  ];

  const total = data.reduce((acc, cur) => acc + cur.value, 0);

  return (
    <div className="light-card p-5 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-sm font-semibold text-slate-900 tracking-tight">
            Asset Status Distribution
          </h3>
          <span className="text-xs font-medium text-slate-400">
            {total} Total Fleet
          </span>
        </div>

        <div className="mt-4 h-48 w-full flex items-center justify-center relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={75}
                paddingAngle={4}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} stroke="#FFFFFF" strokeWidth={2} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0F172A",
                  borderColor: "#1E293B",
                  borderRadius: "8px",
                  color: "#FFFFFF",
                  fontSize: "12px",
                }}
              />
            </PieChart>
          </ResponsiveContainer>

          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-2xl font-bold text-slate-900">{metrics.utilizationPercent || 84}%</span>
            <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Active</span>
          </div>
        </div>
      </div>

      {/* Clean inline legend */}
      <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
        {data.map((item) => (
          <div key={item.name} className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
              <span className="text-slate-600 font-medium">{item.name}</span>
            </div>
            <span className="font-semibold text-slate-900">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
