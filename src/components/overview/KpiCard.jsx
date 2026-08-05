import { useEffect, useRef, useState } from "react";

function useAnimatedNumber(target, duration = 800) {
  const [display, setDisplay] = useState(0);
  const frameRef = useRef(null);

  useEffect(() => {
    const start = performance.now();
    const from = 0;

    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(from + (target - from) * eased);
      if (progress < 1) frameRef.current = requestAnimationFrame(tick);
    }

    frameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameRef.current);
  }, [target, duration]);

  return display;
}

export default function KpiCard({
  label,
  value,
  suffix = "",
  decimals = 0,
  accent = "default",
  icon,
  delay = 0,
}) {
  const isNumeric = typeof value === "number";
  const animated = useAnimatedNumber(isNumeric ? value : 0);
  const displayValue = isNumeric
    ? decimals > 0
      ? animated.toFixed(decimals)
      : Math.round(animated)
    : value;

  const cardShadowColor =
    accent === "active"
      ? "var(--status-active)"
      : accent === "idle"
        ? "var(--status-idle)"
        : accent === "overdue"
          ? "var(--status-overdue)"
          : "var(--accent)";

  return (
    <div
      className="panel kpi-card-surface relative overflow-hidden p-5 hover:border-accent/40"
      style={{ animationDelay: `${delay}ms`, ["--card-shadow-color"]: cardShadowColor }}
    >
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent" />

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-heading text-xs uppercase tracking-[0.15em] text-text-dim">
            {label}
          </p>
          <p
            className="data-readout mt-2 text-3xl font-semibold text-text-primary animate-count-up"
            style={{ animationDelay: `${delay + 100}ms` }}
          >
            {displayValue}
            {suffix && (
              <span className="ml-1 text-lg text-text-dim">{suffix}</span>
            )}
          </p>
        </div>
        {icon && (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-border bg-bg/60 text-accent transition-smooth group-hover:text-accent">
            {icon}
          </div>
        )}
      </div>

      <div className="mt-3 flex items-center gap-2">
        <span
          className="h-1.5 w-1.5 rounded-full animate-pulse-dot"
          style={{
            backgroundColor:
              accent === "active"
                ? "var(--status-active)"
                : accent === "idle"
                  ? "var(--status-idle)"
                  : accent === "overdue"
                    ? "var(--status-overdue)"
                    : "var(--accent)",
          }}
        />
        <span className="font-mono text-[10px] uppercase tracking-widest text-text-dim">
          Live readout
        </span>
      </div>
    </div>
  );
}
