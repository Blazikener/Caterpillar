import React from "react";

/**
 * Reusable EmptyState component with icon illustration, title, message, and action CTA.
 */
export default function EmptyState({
  title = "No Data Found",
  description = "There are no records matching your current filter criteria.",
  icon,
  action,
  className = ""
}) {
  return (
    <div className={`p-8 text-center bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col items-center justify-center ${className}`}>
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500 mb-3">
        {icon || (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
        )}
      </div>

      <h3 className="text-base font-bold text-slate-900 tracking-tight">
        {title}
      </h3>
      <p className="text-xs text-slate-500 max-w-sm mt-1 leading-relaxed">
        {description}
      </p>

      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
