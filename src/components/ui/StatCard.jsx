import React from "react";

/**
 * Reusable KPI StatCard displaying metric values, subtext, trend badges, and optional sparkline.
 * Built to match 16px radius, soft shadow, and identical card padding across the app.
 */
export default function StatCard({
  label,
  value,
  subtext,
  trend,
  isPositive = true,
  icon,
  sparkline,
  className = "",
  valueClassName = ""
}) {
  return (
    <div className={`bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between transition-all duration-200 hover:shadow-md hover:-translate-y-[1px] ${className}`}>
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-500 tracking-tight">
            {label}
          </span>
          {icon && (
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-50 text-slate-600 border border-slate-100">
              {icon}
            </div>
          )}
        </div>

        <div className="mt-3 flex items-baseline justify-between gap-2">
          <span className={`text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight ${valueClassName}`}>
            {value}
          </span>
          {trend && (
            <span
              className={`inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-md ${
                isPositive
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                  : "bg-red-50 text-red-700 border border-red-200/60"
              }`}
            >
              {trend}
            </span>
          )}
        </div>
      </div>

      {(subtext || sparkline) && (
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
          {subtext && (
            <div className="text-[11px] font-medium text-slate-500">
              {subtext}
            </div>
          )}
          {sparkline && <div className="ml-auto">{sparkline}</div>}
        </div>
      )}
    </div>
  );
}
