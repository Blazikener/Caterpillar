import { useState } from "react";

export default function PriorityActions({ actions = [] }) {
  const [doneIds, setDoneIds] = useState(new Set());

  function toggleDone(id) {
    setDoneIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="light-card p-5 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
            <h3 className="text-sm font-semibold text-slate-900 tracking-tight">
              Priority Actions Queue
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-400">
            {actions.length - doneIds.size} Due Today
          </span>
        </div>

        <div className="mt-3 space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
          {actions.slice(0, 4).map((act) => {
            const isDone = doneIds.has(act.id);
            return (
              <div
                key={act.id}
                className={`p-3 rounded-lg border text-xs transition-all flex items-center justify-between gap-3 ${
                  isDone
                    ? "bg-slate-50 border-slate-100 opacity-60"
                    : act.urgency === "HIGH"
                    ? "bg-red-50/50 border-red-100"
                    : "bg-white border-slate-100 hover:border-slate-200"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-1.5 py-0.2 font-mono text-[9px] font-bold uppercase rounded ${
                        act.urgency === "HIGH"
                          ? "bg-red-100 text-red-700"
                          : act.urgency === "MEDIUM"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {act.urgency}
                    </span>
                    <span className="text-[10px] text-slate-400 truncate">{act.time}</span>
                  </div>
                  <p className={`font-semibold mt-1 truncate ${isDone ? "line-through text-slate-400" : "text-slate-900"}`}>
                    {act.title}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleDone(act.id)}
                  className={`shrink-0 px-2.5 py-1 text-[11px] font-semibold rounded transition-colors ${
                    isDone
                      ? "bg-slate-200 text-slate-600"
                      : "bg-slate-900 text-white hover:bg-slate-800"
                  }`}
                >
                  {isDone ? "Done" : "Resolve"}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
        <span>Urgency-Ranked Queue</span>
        <span>Auto-sorted</span>
      </div>
    </div>
  );
}
