import React from "react";

/**
 * Reusable status badge with variant colors, optional pulse dot, and size options.
 */
export default function MetricBadge({
  children,
  variant = "info", // success | warning | danger | info | accent | neutral
  size = "md", // sm | md
  hasDot = true,
  className = ""
}) {
  const variantStyles = {
    success: "bg-emerald-50 text-emerald-700 border-emerald-200/80 dot-bg-emerald-500",
    warning: "bg-amber-50 text-amber-800 border-amber-200/80 dot-bg-amber-500",
    danger: "bg-red-50 text-red-700 border-red-200/80 dot-bg-red-500",
    info: "bg-blue-50 text-blue-700 border-blue-200/80 dot-bg-blue-500",
    accent: "bg-amber-100 text-amber-900 border-amber-300 dot-bg-amber-600",
    neutral: "bg-slate-100 text-slate-700 border-slate-200 dot-bg-slate-400"
  }[variant] || "bg-slate-100 text-slate-700 border-slate-200";

  const dotColors = {
    success: "#10B981",
    warning: "#F59E0B",
    danger: "#EF4444",
    info: "#3B82F6",
    accent: "#D97706",
    neutral: "#94A3B8"
  }[variant] || "#94A3B8";

  const sizeStyles = {
    sm: "px-2 py-0.5 text-[10px]",
    md: "px-2.5 py-1 text-xs"
  }[size] || "px-2.5 py-1 text-xs";

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider rounded-md border shadow-2xs ${sizeStyles} ${variantStyles} ${className}`}
    >
      {hasDot && (
        <span
          className="h-1.5 w-1.5 rounded-full shrink-0"
          style={{ backgroundColor: dotColors }}
        />
      )}
      <span>{children}</span>
    </span>
  );
}
