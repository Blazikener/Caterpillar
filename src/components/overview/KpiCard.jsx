import { useEffect, useRef, useState } from "react";
import StatCard from "../ui/StatCard.jsx";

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

  const formattedValue = `${displayValue}${suffix}`;

  const dotColor =
    accent === "active"
      ? "#10B981"
      : accent === "idle"
      ? "#F59E0B"
      : accent === "overdue"
      ? "#EF4444"
      : "#F59E0B";

  const statusLabel =
    accent === "active"
      ? "Operational"
      : accent === "idle"
      ? "Idle Rebalance"
      : accent === "overdue"
      ? "Attention Needed"
      : "Live Readout";

  return (
    <StatCard
      label={label}
      value={formattedValue}
      icon={icon}
      subtext={
        <span className="flex items-center gap-1.5 font-medium text-slate-500">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: dotColor }}
          />
          <span>{statusLabel}</span>
        </span>
      }
    />
  );
}
