import React from "react";

/**
 * Structured Panel component with optional Header title, Action slot, and Footer section.
 */
export default function Panel({
  title,
  subtitle,
  actions,
  children,
  footer,
  className = "",
  headerClassName = "",
  bodyClassName = "",
  footerClassName = ""
}) {
  return (
    <div className={`bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between overflow-hidden ${className}`}>
      {(title || actions) && (
        <div className={`px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4 ${headerClassName}`}>
          <div>
            {title && (
              <h3 className="text-sm font-semibold text-slate-900 tracking-tight">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
            )}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}

      <div className={`p-6 flex-1 ${bodyClassName}`}>{children}</div>

      {footer && (
        <div className={`px-6 py-3.5 bg-slate-50/50 border-t border-slate-100 ${footerClassName}`}>
          {footer}
        </div>
      )}
    </div>
  );
}
