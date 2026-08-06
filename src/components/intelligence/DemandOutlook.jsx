import { LineChart, Line, XAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function DemandOutlook() {
  const data = [
    { day: "Mon", demand: 62 },
    { day: "Tue", demand: 68 },
    { day: "Wed", demand: 75 },
    { day: "Thu", demand: 88 }, // Peak
    { day: "Fri", demand: 82 },
    { day: "Sat", demand: 60 },
    { day: "Sun", demand: 52 },
  ];

  return (
    <div className="light-card p-5 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-sm font-semibold text-slate-900 tracking-tight">
            7-Day Demand Outlook
          </h3>
          <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
            +18% Peak Expected
          </span>
        </div>

        <div className="mt-3 text-xs text-slate-500">
          Predicted excavator & heavy truck demand across Sector 4 (Thursday surge expected).
        </div>

        <div className="mt-3 h-32 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
              <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "#94A3B8", fontSize: 10 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0F172A",
                  borderColor: "#1E293B",
                  borderRadius: "8px",
                  color: "#FFFFFF",
                  fontSize: "12px",
                }}
                formatter={(val) => [`${val}% Demand`, "Projected"]}
              />
              <Line
                type="monotone"
                dataKey="demand"
                stroke="#F59E0B"
                strokeWidth={2.5}
                dot={{ fill: "#F59E0B", r: 3 }}
                activeDot={{ r: 5, fill: "#D97706" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
        <span>Model: Predictive Telemetry v3</span>
        <span className="text-slate-700 font-medium">Site D Capacity Alert</span>
      </div>
    </div>
  );
}
