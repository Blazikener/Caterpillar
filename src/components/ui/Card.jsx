import React from "react";

/**
 * Reusable Card component with clean white surface, 16px radius, border, and elevation options.
 */
export default function Card({
  children,
  className = "",
  padding = "md", // none | sm | md | lg
  hoverable = false,
  bordered = true,
  onClick,
  ...props
}) {
  const paddingStyles = {
    none: "p-0",
    sm: "p-4",
    md: "p-6",
    lg: "p-8"
  }[padding] || "p-6";

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-2xl transition-all duration-200 ${
        bordered ? "border border-slate-200/80" : ""
      } ${
        hoverable
          ? "hover:border-slate-300 hover:shadow-md hover:-translate-y-[1px] cursor-pointer"
          : "shadow-xs"
      } ${paddingStyles} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
