import React from "react";

/**
 * Enterprise PageHeader banner component with category tag, bold page title, description, and right action slots.
 */
export default function PageHeader({
  tag,
  title,
  description,
  actions,
  className = ""
}) {
  return (
    <header className={`bg-white border-b border-slate-200/80 px-6 py-5 sticky top-0 z-20 shadow-xs ${className}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <div>
          {tag && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200/80">
                {tag}
              </span>
            </div>
          )}
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            {title}
          </h1>
          {description && (
            <p className="text-xs text-slate-500 mt-0.5">{description}</p>
          )}
        </div>

        {actions && <div className="flex items-center gap-3">{actions}</div>}
      </div>
    </header>
  );
}
