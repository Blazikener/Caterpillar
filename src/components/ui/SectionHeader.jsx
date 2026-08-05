import React from "react";

/**
 * Reusable SectionHeader component for organizing content blocks with titles, subtitles, and actions.
 */
export default function SectionHeader({
  title,
  subtitle,
  icon,
  action,
  className = ""
}) {
  return (
    <div className={`flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/80 ${className}`}>
      <div className="flex items-center gap-2.5">
        {icon && (
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-600 border border-amber-200/60">
            {icon}
          </div>
        )}
        <div>
          <h2 className="text-base font-bold text-slate-900 tracking-tight">
            {title}
          </h2>
          {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
        </div>
      </div>

      {action && <div>{action}</div>}
    </div>
  );
}
