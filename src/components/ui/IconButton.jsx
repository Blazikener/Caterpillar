import React from "react";

/**
 * Reusable IconButton with hover states, tooltips, and size variants.
 */
export default function IconButton({
  icon,
  label,
  variant = "ghost", // ghost | outline | filled
  size = "md", // sm | md | lg
  disabled = false,
  onClick,
  className = "",
  type = "button",
  ...props
}) {
  const sizeStyles = {
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-12 w-12 text-base"
  }[size] || "h-10 w-10 text-sm";

  const variantStyles = {
    ghost: "text-slate-500 hover:text-slate-900 hover:bg-slate-100/80",
    outline: "border border-slate-200/80 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 shadow-2xs",
    filled: "bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-900"
  }[variant] || "text-slate-500 hover:text-slate-900 hover:bg-slate-100/80";

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`inline-flex items-center justify-center rounded-xl font-medium transition-all duration-150 active:scale-95 focus:outline-none focus:ring-2 focus:ring-amber-400/30 disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${sizeStyles} ${variantStyles} ${className}`}
      {...props}
    >
      {icon}
    </button>
  );
}
