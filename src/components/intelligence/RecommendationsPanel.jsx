import { useState } from "react";

export default function RecommendationsPanel({ items = [] }) {
  const [selectedId, setSelectedId] = useState(items[0]?.id || "rec-1");
  const [appliedIds, setAppliedIds] = useState(new Set());

  const activeItem = items.find((i) => i.id === selectedId) || items[0] || {};
  const isApplied = appliedIds.has(activeItem.id);

  function handleApply() {
    setAppliedIds((prev) => {
      const next = new Set(prev);
      if (next.has(activeItem.id)) next.delete(activeItem.id);
      else next.add(activeItem.id);
      return next;
    });
  }

  return (
    <div className="light-card p-5 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between h-full">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-100 text-amber-700 text-xs font-bold">
              AI
            </span>
            <h3 className="text-sm font-semibold text-slate-900 tracking-tight">
              Top AI Recommendations
            </h3>
          </div>
          <span className="text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
            {items.length} Active Insights
          </span>
        </div>

        {/* Selector Tabs */}
        <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {items.slice(0, 4).map((rec) => (
            <button
              key={rec.id}
              type="button"
              onClick={() => setSelectedId(rec.id)}
              className={`px-2.5 py-1 text-xs font-medium rounded-lg whitespace-nowrap transition-colors ${
                selectedId === rec.id
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {rec.title}
            </button>
          ))}
        </div>

        {/* Selected Recommendation Spotlight */}
        <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-mono font-semibold text-slate-500 uppercase">
              Asset: {activeItem.assetId || "CAT-4012"} • {activeItem.category || "Relocation"}
            </span>
            <span
              className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded ${
                activeItem.priority === "HIGH"
                  ? "bg-red-100 text-red-700"
                  : activeItem.priority === "MEDIUM"
                  ? "bg-amber-100 text-amber-800"
                  : "bg-emerald-100 text-emerald-800"
              }`}
            >
              {activeItem.priority || "HIGH"} Priority
            </span>
          </div>

          <h4 className="text-base font-bold text-slate-900 mt-2">
            {activeItem.title}: {activeItem.description}
          </h4>

          {/* Simple Metrics Showing Expected Improvement */}
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="p-2.5 rounded-lg bg-white border border-slate-200/80">
              <span className="text-[11px] font-medium text-slate-400 block">
                Estimated Impact
              </span>
              <span className="text-sm font-bold text-emerald-600 mt-0.5 block">
                {activeItem.impact || "Idle Time ↓ 42%"}
              </span>
            </div>

            <div className="p-2.5 rounded-lg bg-white border border-slate-200/80">
              <span className="text-[11px] font-medium text-slate-400 block">
                Location Action
              </span>
              <span className="text-xs font-semibold text-slate-800 mt-0.5 truncate block">
                {activeItem.fromSite} → {activeItem.toSite}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Large CTA Button */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
        <span className="text-xs text-slate-500">
          Status: <strong className="text-slate-800">{isApplied ? "Scheduled" : "Pending Review"}</strong>
        </span>
        <button
          type="button"
          onClick={handleApply}
          className={`px-5 py-2.5 text-xs font-bold rounded-lg transition-all shadow-sm ${
            isApplied
              ? "bg-emerald-600 text-white"
              : "bg-amber-500 text-slate-950 hover:bg-amber-400 active:scale-[0.98]"
          }`}
        >
          {isApplied ? "✓ Recommendation Dispatched" : "Apply Recommendation"}
        </button>
      </div>
    </div>
  );
}
