import { useCallback, useEffect, useState } from "react";
import { fleetApi } from "../lib/api.js";
import PageHeader from "../components/ui/PageHeader.jsx";

export default function DemandForecastPage() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const load = useCallback(async () => {
    try { setSummary(await fleetApi.operationsSummary()); setError(""); }
    catch { setError("Forecast service unavailable"); }
  }, []);
  useEffect(() => { load(); }, [load]);
  async function simulateDemand() {
    setSending(true);
    try {
      await fleetApi.ingestRentalEvent({ event_type: "reservation", site_id: "SITE-001", equipment_type: "Excavator", event_at: new Date().toISOString() });
      await load();
    } catch { setError("Could not save live rental event"); } finally { setSending(false); }
  }
  const total = summary?.sites.reduce((sum, site) => sum + site.forecast_active_rentals, 0) ?? "—";
  return <div className="min-h-screen bg-[#F8F9FB] pb-16 text-slate-900">
    <PageHeader tag="Demand model" title="Demand Forecast" description="Next-day site demand" actions={<div className="flex gap-2"><button onClick={load} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold">Refresh</button><button onClick={simulateDemand} disabled={sending} className="rounded-lg bg-amber-500 px-3 py-2 text-xs font-bold text-slate-950 disabled:opacity-60">{sending ? "Saving…" : "Add live reservation"}</button></div>} />
    <main className="mx-auto max-w-5xl px-4 py-7 sm:px-6">
      {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <div className="mb-5 flex flex-wrap gap-3"><Stat label="Forecast" value={summary?.forecast_for ?? "Loading"} /><Stat label="Total demand" value={total} /><Stat label="Sites" value={summary?.sites.length ?? "—"} /></div>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><h2 className="font-semibold">Site outlook</h2><span className="text-xs text-emerald-700">● CSV live feed</span></div><div className="overflow-x-auto"><table className="min-w-full text-sm"><thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">Site</th><th className="px-5 py-3 text-right">Now</th><th className="px-5 py-3 text-right">Next day</th><th className="px-5 py-3 text-right">Δ</th><th className="px-5 py-3">Action</th></tr></thead><tbody className="divide-y divide-slate-100">{summary?.sites.map((site) => <tr key={site.site_id}><td className="px-5 py-3.5 font-mono font-bold">{site.site_id}</td><td className="px-5 py-3.5 text-right">{site.active_rentals_today}</td><td className="px-5 py-3.5 text-right font-bold">{site.forecast_active_rentals}</td><td className={`px-5 py-3.5 text-right font-bold ${site.change > 0 ? "text-emerald-700" : site.change < 0 ? "text-amber-700" : "text-slate-500"}`}>{site.change > 0 ? "+" : ""}{site.change}</td><td className="px-5 py-3.5 text-xs text-slate-600">{site.recommendation}</td></tr>)}</tbody></table></div></div>
    </main>
  </div>;
}
function Stat({ label, value }) { return <div className="min-w-32 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm"><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{label}</p><p className="mt-1 font-mono text-lg font-bold">{value}</p></div>; }
