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

  return Math.round(display);
}

export default function FleetHealthCard({ metrics }) {
  const {
    healthScore = 88,
    utilizationPercent = 84,
    assetsActive = 112,
    idleAssets = 7,
    overdueAssets = 3
  } = metrics || {};

  const animatedHealth = useAnimatedNumber(healthScore);
  const animatedUtil = useAnimatedNumber(utilizationPercent);
  const animatedActive = useAnimatedNumber(assetsActive);
  const animatedIdle = useAnimatedNumber(idleAssets);
  const animatedOverdue = useAnimatedNumber(overdueAssets);

  return (
    <div className="panel p-5 relative overflow-hidden h-full flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border/80 pb-3">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <h2 className="font-heading text-sm uppercase tracking-[0.18em] text-text-primary">
              Fleet Health & Metrics
            </h2>
          </div>
          <span className="font-mono text-[10px] text-text-dim">Overall Telemetry</span>
        </div>

        {/* Primary Health Score Banner */}
        <div className="mt-4 rounded-lg border border-accent/30 bg-bg/60 p-4">
          <div className="flex items-end justify-between">
            <div>
              <p className="font-heading text-[11px] uppercase tracking-[0.15em] text-text-dim">
                Fleet Health Index
              </p>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="data-readout text-4xl font-extrabold text-accent">
                  {animatedHealth}
                </span>
                <span className="font-mono text-xs text-text-dim">/ 100</span>
              </div>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center gap-1 rounded bg-status-active/10 border border-status-active/30 px-2 py-0.5 font-mono text-[10px] uppercase text-status-active">
                <span className="h-1.5 w-1.5 rounded-full bg-status-active" />
                Optimal
              </span>
            </div>
          </div>

          {/* Health Bar */}
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-border">
            <div
              className="h-full bg-gradient-to-r from-status-idle via-accent to-status-active transition-all duration-1000"
              style={{ width: `${animatedHealth}%` }}
            />
          </div>
        </div>

        {/* Breakdown Metric Grid */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          {/* Utilization */}
          <div className="rounded border border-border bg-panel p-3">
            <p className="font-heading text-[10px] uppercase tracking-wider text-text-dim">
              Utilization Rate
            </p>
            <p className="data-readout mt-1 text-2xl font-bold text-status-active">
              {animatedUtil}%
            </p>
            <div className="mt-1.5 h-1 w-full bg-border rounded-full overflow-hidden">
              <div className="h-full bg-status-active" style={{ width: `${animatedUtil}%` }} />
            </div>
          </div>

          {/* Assets Active */}
          <div className="rounded border border-border bg-panel p-3">
            <p className="font-heading text-[10px] uppercase tracking-wider text-text-dim">
              Assets Active
            </p>
            <p className="data-readout mt-1 text-2xl font-bold text-text-primary">
              {animatedActive}
            </p>
            <span className="text-[10px] font-mono text-status-active mt-1 block">
              ● Renting / On-Site
            </span>
          </div>

          {/* Idle Assets */}
          <div className="rounded border border-border bg-panel p-3">
            <p className="font-heading text-[10px] uppercase tracking-wider text-text-dim">
              Idle Assets
            </p>
            <p className="data-readout mt-1 text-2xl font-bold text-status-idle">
              {animatedIdle}
            </p>
            <span className="text-[10px] font-mono text-status-idle mt-1 block">
              ▲ Requires Reallocation
            </span>
          </div>

          {/* Overdue */}
          <div className="rounded border border-border bg-panel p-3">
            <p className="font-heading text-[10px] uppercase tracking-wider text-text-dim">
              Overdue Rentals
            </p>
            <p className="data-readout mt-1 text-2xl font-bold text-status-overdue">
              {animatedOverdue}
            </p>
            <span className="text-[10px] font-mono text-status-overdue mt-1 block">
              ⚠ Action Required
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
