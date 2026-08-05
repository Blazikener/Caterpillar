const PRIMARY_NAV = ["Overview", "Assets"];
const PLACEHOLDERS = ["Map", "Forecast", "Anomalies"];

function NavButton({ label, active, disabled, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex w-full items-center justify-between rounded border px-3 py-2 text-left transition-colors duration-200 ${
        active
          ? "border-accent bg-accent/10 text-accent"
          : disabled
            ? "cursor-not-allowed border-border/70 text-text-dim opacity-60"
            : "border-border text-text-primary hover:border-accent/40 hover:bg-bg/40"
      }`}
    >
      <span className="font-heading text-xs uppercase tracking-[0.18em]">{label}</span>
      {disabled ? (
        <span className="data-readout text-[10px] uppercase tracking-[0.18em] text-text-dim">
          Soon
        </span>
      ) : active ? (
        <span className="h-2 w-2 rounded-full bg-accent" />
      ) : null}
    </button>
  );
}

export default function Sidebar({ activeTab, onTabChange }) {
  return (
    <aside className="flex h-full w-full flex-col border-r border-border bg-panel px-4 py-5 lg:w-72">
      <div className="mb-6 px-1">
        <p className="font-heading text-xs uppercase tracking-[0.2em] text-accent">
          CAT Rental Tracker
        </p>
        <h1 className="mt-2 font-heading text-2xl font-bold uppercase tracking-wide text-text-primary">
          Operations
        </h1>
        <p className="mt-2 text-sm text-text-dim">
          Switch between fleet overview and asset table.
        </p>
      </div>

      <nav aria-label="Primary" className="space-y-2">
        {PRIMARY_NAV.map((label) => (
          <NavButton
            key={label}
            label={label}
            active={activeTab === label}
            onClick={() => onTabChange(label)}
          />
        ))}
      </nav>

      <div className="mt-6 border-t border-border pt-5">
        <p className="px-1 font-heading text-[11px] uppercase tracking-[0.2em] text-text-dim">
          Coming next
        </p>
        <div className="mt-3 space-y-2">
          {PLACEHOLDERS.map((label) => (
            <NavButton key={label} label={label} disabled />
          ))}
        </div>
      </div>
    </aside>
  );
}