import React from "react";

/**
 * Reusable wrapper container for charts with clean title header and footer legend area.
 */
export default function ChartCard({
  title,
  subtitle,
  headerAction,
  children,
  footer,
  className = "",
  height = "h-56"
}) {
  return (
    <div className={`bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between transition-all duration-200 hover:shadow-sm ${className}`}>
      <div>
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">
              {title}
            </h3>
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          {headerAction && <div>{headerAction}</div>}
        </div>

        <div className={`mt-4 w-full ${height} flex items-center justify-center`}>
          {children}
        </div>
      </div>

      {footer && (
        <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
          {footer}
        </div>
      )}
    </div>
  );
}
