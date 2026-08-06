import React from "react";

/**
 * Reusable InfoCard supporting info, success, warning, and danger themes with left accent indicator.
 */
export default function InfoCard({
  title,
  children,
  variant = "info", // info | success | warning | danger
  icon,
  action,
  className = ""
}) {
  const variantStyles = {
    info: "bg-blue-50/60 border-blue-200 text-blue-950 accent-blue-500",
    success: "bg-emerald-50/60 border-emerald-200 text-emerald-950 accent-emerald-500",
    warning: "bg-amber-50/60 border-amber-200 text-amber-950 accent-amber-500",
    danger: "bg-red-50/60 border-red-200 text-red-950 accent-red-500"
  }[variant] || "bg-blue-50/60 border-blue-200 text-blue-950";

  return (
    <div className={`p-4 rounded-xl border relative overflow-hidden flex items-start justify-between gap-3 ${variantStyles} ${className}`}>
      <div className="flex items-start gap-3">
        {icon && <div className="mt-0.5 shrink-0 text-current">{icon}</div>}
        <div>
          {title && <h4 className="text-xs font-bold uppercase tracking-wider mb-1">{title}</h4>}
          <div className="text-xs leading-relaxed opacity-90">{children}</div>
        </div>
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
