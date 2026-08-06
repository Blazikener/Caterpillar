export default function ExecutiveSummary({ briefing }) {
  const {
    headline = "Fleet posture remains STRONG with localized idle bottlenecks in Region North.",
    overview = "Overall fleet health is at 88/100, driven by 84% active asset utilization across 12 construction sectors.",
    keyTakeaways = [
      "Heavy Machinery cluster at Site A is under-utilized by 42%.",
      "High rental demand predicted in Sector 4 over the next 72 hours.",
      "Contract renewals required for 3 overdue assets to avoid penalty fees."
    ]
  } = briefing || {};

  return (
    <div className="panel p-5 relative overflow-hidden flex flex-col justify-between h-full">
      <div className="flex items-center justify-between border-b border-border/80 pb-3">
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h2 className="font-heading text-sm uppercase tracking-[0.18em] text-text-primary">
            Executive Briefing
          </h2>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-wider text-accent bg-accent/10 border border-accent/30 px-2 py-0.5 rounded">
          Operational Intel
        </span>
      </div>

      <div className="mt-4 space-y-3">
        <p className="font-heading text-base font-semibold text-accent leading-snug">
          "{headline}"
        </p>

        <p className="text-xs text-text-dim leading-relaxed">
          {overview}
        </p>

        <div className="mt-4 border-t border-border/60 pt-3">
          <p className="font-heading text-[11px] uppercase tracking-[0.15em] text-text-dim mb-2">
            Strategic Takeaways
          </p>
          <ul className="space-y-2">
            {keyTakeaways.map((takeaway, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs text-text-primary">
                <span className="text-accent font-bold font-mono">0{idx + 1}.</span>
                <span>{takeaway}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between font-mono text-[10px] text-text-dim">
        <span>Source: Caterpillar AI Analytics Engine</span>
        <span className="text-status-active">✓ Auto-Updated</span>
      </div>
    </div>
  );
}
