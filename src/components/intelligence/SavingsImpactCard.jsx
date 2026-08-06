import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

export default function SavingsImpactCard({ data }) {
  const {
    totalPotentialSavingsFormatted = "₹1.85 Lakhs",
    breakdown = [
      { id: "sav-1", label: "Rental Recovery", amountFormatted: "₹65,000", amountValue: 65, color: "#F59E0B" },
      { id: "sav-2", label: "Idle Cost", amountFormatted: "₹48,000", amountValue: 48, color: "#10B981" },
      { id: "sav-3", label: "Late Prevention", amountFormatted: "₹72,000", amountValue: 72, color: "#3B82F6" }
    ]
  } = data || {};

  const chartData = breakdown.map(item => ({
    name: item.label,
    amount: item.amountValue || 50,
    formatted: item.amountFormatted,
    color: item.color
  }));

  return (
    <div className="light-card p-5 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 tracking-tight">
              Weekly Savings Impact
            </h3>
            <p className="text-xs text-slate-400">Financial optimization breakdown</p>
          </div>
          <div className="text-right">
            <span className="text-xl font-extrabold text-slate-900">{totalPotentialSavingsFormatted}</span>
          </div>
        </div>

        {/* Minimal Bar Chart */}
        <div className="mt-4 h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: "#64748B", fontSize: 11 }} />
              <YAxis tickLine={false} axisLine={false} tick={{ fill: "#94A3B8", fontSize: 10 }} />
              <Tooltip
                cursor={{ fill: "#F8F9FA" }}
                contentStyle={{
                  backgroundColor: "#0F172A",
                  borderColor: "#1E293B",
                  borderRadius: "8px",
                  color: "#FFFFFF",
                  fontSize: "12px",
                }}
                formatter={(value, name, item) => [`₹${value}k`, item.payload.name]}
              />
              <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`bar-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Summary Legend Footer */}
      <div className="mt-2 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <span>Highest Recovery: <strong className="text-slate-900">Late Prevention (₹72,000)</strong></span>
        <span className="text-emerald-600 font-medium">● AI Recommended</span>
      </div>
    </div>
  );
}
