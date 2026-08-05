export default function AlertsOverview() {
  const alerts = [
    {
      id: "alt-1",
      title: "Contract Expiring - CAT-1044",
      site: "Site C",
      time: "10m ago",
      level: "critical",
      msg: "Rental agreement ends today. Client InfraCorp unreached."
    },
    {
      id: "alt-2",
      title: "Hydraulic Sensor Spike - CAT-7890",
      site: "Site B",
      time: "42m ago",
      level: "warning",
      msg: "Pressure exceeded 3,200 PSI threshold during heavy haul."
    },
    {
      id: "alt-3",
      title: "Unassigned Shift - CAT-3099",
      site: "Site A",
      time: "2h ago",
      level: "info",
      msg: "Motor Grader standing idle for 8.5 hours without operator."
    }
  ];

  return (
    <div className="light-card p-5 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-sm font-semibold text-slate-900 tracking-tight">
            Alerts Overview
          </h3>
          <span className="text-xs text-slate-400 font-mono">3 Unread</span>
        </div>

        <div className="mt-3 space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
          {alerts.map((alt) => (
            <div
              key={alt.id}
              className="p-3 rounded-lg bg-slate-50 border border-slate-100 hover:border-slate-200 transition-colors text-xs"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      alt.level === "critical"
                        ? "bg-red-500 animate-pulse"
                        : alt.level === "warning"
                        ? "bg-amber-500"
                        : "bg-blue-500"
                    }`}
                  />
                  <span className="font-bold text-slate-900">{alt.title}</span>
                </div>
                <span className="text-[10px] text-slate-400 font-mono">{alt.time}</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1 pl-4 leading-normal">
                {alt.msg}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
        <span>Fleet Feed Monitor</span>
        <button type="button" className="text-slate-700 font-semibold hover:underline">
          View All Logs →
        </button>
      </div>
    </div>
  );
}
