import React from "react";

/**
 * Animated skeleton loader supporting text, circle, card, and custom block placeholders.
 */
export default function LoadingSkeleton({
  variant = "text", // text | circle | card | block
  width,
  height,
  className = ""
}) {
  if (variant === "circle") {
    return (
      <div
        className={`animate-pulse rounded-full bg-slate-200 ${className}`}
        style={{ width: width || 40, height: height || 40 }}
      />
    );
  }

  if (variant === "card") {
    return (
      <div className={`animate-pulse p-5 rounded-2xl border border-slate-200 bg-white shadow-xs space-y-4 ${className}`}>
        <div className="h-4 w-1/3 bg-slate-200 rounded" />
        <div className="h-8 w-1/2 bg-slate-200 rounded" />
        <div className="h-3 w-full bg-slate-200 rounded" />
      </div>
    );
  }

  return (
    <div
      className={`animate-pulse rounded bg-slate-200 ${className}`}
      style={{
        width: width || "100%",
        height: height || 16
      }}
    />
  );
}
