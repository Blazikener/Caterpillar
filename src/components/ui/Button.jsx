import React from "react";

/**
 * Enterprise Button component with primary, secondary, outline, ghost, and danger variants.
 */
export default function Button({
  children,
  variant = "primary", // primary | secondary | outline | ghost | danger
  size = "md", // sm | md | lg
  disabled = false,
  isLoading = false,
  leftIcon,
  rightIcon,
  onClick,
  className = "",
  type = "button",
  ...props
}) {
  const baseStyles =
    "inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-amber-400/30 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none disabled:active:scale-100 select-none cursor-pointer";

  const sizeStyles = {
    sm: "px-3 py-1.5 text-xs gap-1.5 h-8",
    md: "px-4 py-2 text-xs sm:text-sm gap-2 h-10",
    lg: "px-5 py-2.5 text-sm sm:text-base gap-2.5 h-12"
  }[size] || "px-4 py-2 text-xs sm:text-sm gap-2 h-10";

  const variantStyles = {
    primary: "bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-2xs border border-amber-400/80 font-bold",
    secondary: "bg-slate-900 text-white hover:bg-slate-800 shadow-2xs",
    outline: "bg-white text-slate-700 hover:bg-slate-50 border border-slate-200/80 shadow-2xs",
    ghost: "bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900",
    danger: "bg-red-600 text-white hover:bg-red-500 shadow-2xs"
  }[variant] || "bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-2xs";

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      className={`${baseStyles} ${sizeStyles} ${variantStyles} ${className}`}
      {...props}
    >
      {isLoading ? (
        <svg className="animate-spin h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : (
        <>
          {leftIcon && <span className="shrink-0">{leftIcon}</span>}
          <span>{children}</span>
          {rightIcon && <span className="shrink-0">{rightIcon}</span>}
        </>
      )}
    </button>
  );
}
