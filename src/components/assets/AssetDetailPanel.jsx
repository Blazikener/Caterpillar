import { useEffect } from "react";
import { getRemainingDays, getStatus, getUtilization } from "../../data/mockData.js";
import StatusBadge from "./StatusBadge.jsx";

function formatDate(date) {
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function CloseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function Metric({ label, value, mono = false, valueClassName = "" }) {
  return (
    <div className="rounded border border-border bg-bg/40 px-3 py-2">
      <dt className="font-heading text-[10px] uppercase tracking-[0.18em] text-text-dim">
        {label}
      </dt>
      <dd className={`mt-1 text-sm text-text-primary ${mono ? "data-readout" : ""} ${valueClassName}`}>
        {value}
      </dd>
    </div>
  );
}

export default function AssetDetailPanel({
  asset,
  isOpen,
  isActionModalOpen = false,
  onClose,
  onActionClick,
}) {
  useEffect(() => {
    if (isActionModalOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isActionModalOpen, onClose]);

  const status = getStatus(asset);
  const remainingDays = getRemainingDays(asset);
  const utilization = getUtilization(asset) * 100;
  const isCheckedOut = asset.isCheckedOut ?? true;
  const actionLabel = isCheckedOut ? "Check In" : "Check Out";
  const actionType = isCheckedOut ? "check-in" : "check-out";

  return (
    <div
      className={`fixed inset-0 z-30 transition-opacity duration-300 ${
        isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
      }`}
      aria-hidden={!isOpen}
    >
      <button
        type="button"
        aria-label="Close asset details"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-bg/70 backdrop-blur-[2px]"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Asset details for ${asset.equipmentId}`}
        className={`absolute right-0 top-0 flex h-full w-full max-w-xl transform flex-col border-l border-border bg-panel shadow-2xl transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <header className="flex items-start justify-between gap-4 border-b border-border px-6 py-5">
          <div className="min-w-0">
            <p className="font-heading text-xs uppercase tracking-[0.2em] text-accent">
              Asset Details
            </p>
            <h2 className="mt-2 truncate font-heading text-2xl font-bold uppercase tracking-wide text-text-primary">
              {asset.equipmentId}
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="font-heading text-xs uppercase tracking-[0.18em] text-text-dim">
                {asset.equipmentType}
              </span>
              <StatusBadge status={status} />
              <span
                className="rounded border px-2.5 py-1 font-heading text-[11px] uppercase tracking-[0.18em]"
                style={{
                  color:
                    asset.condition === "Needs Service"
                      ? "var(--status-maintenance)"
                      : "var(--text)",
                  borderColor: `color-mix(in srgb, var(--border) 100%, transparent)`,
                  backgroundColor: "color-mix(in srgb, var(--bg) 45%, transparent)",
                }}
              >
                {asset.condition}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="flex h-9 w-9 items-center justify-center rounded border border-border bg-bg/60 text-text-dim transition-colors hover:border-accent hover:text-accent"
          >
            <CloseIcon />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <section className="grid gap-3 sm:grid-cols-2">
            <div className="rounded border border-border bg-bg/30 px-4 py-3 sm:col-span-2">
              <p className="font-heading text-[10px] uppercase tracking-[0.18em] text-text-dim">
                Site
              </p>
              <p className="mt-1 font-heading text-sm uppercase tracking-[0.18em] text-text-primary">
                {asset.siteId}
              </p>
            </div>

            <div className="rounded border border-border bg-bg/30 px-4 py-3 sm:col-span-2">
              <p className="font-heading text-[10px] uppercase tracking-[0.18em] text-text-dim">
                Last Operator
              </p>
              {asset.lastOperatorId === null ? (
                <p className="mt-1 inline-flex rounded border border-dashed border-border px-2.5 py-1 font-heading text-[11px] uppercase tracking-[0.18em] text-text-dim">
                  Unassigned
                </p>
              ) : (
                <p className="mt-1 data-readout text-sm text-text-primary">
                  {asset.lastOperatorId}
                </p>
              )}
            </div>
          </section>

          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <Metric label="Engine Hrs / Day" value={`${asset.engineHoursPerDay.toFixed(1)}h`} mono />
            <Metric label="Idle Hrs / Day" value={`${asset.idleHoursPerDay.toFixed(1)}h`} mono />
            <Metric label="Rental Days" value={`${asset.rentalDays}d`} mono />
            <Metric
              label="Remaining Days"
              value={`${remainingDays}d`}
              mono
              valueClassName={remainingDays < 0 ? "text-status-overdue" : ""}
            />
            <Metric label="Utilization" value={`${utilization.toFixed(1)}%`} mono />
          </dl>

          <section className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded border border-border bg-bg/30 px-4 py-3">
              <p className="font-heading text-[10px] uppercase tracking-[0.18em] text-text-dim">
                Check-in Date
              </p>
              <p className="mt-1 text-sm text-text-primary">{formatDate(asset.checkInDate)}</p>
            </div>
            <div className="rounded border border-border bg-bg/30 px-4 py-3">
              <p className="font-heading text-[10px] uppercase tracking-[0.18em] text-text-dim">
                Check-out Date
              </p>
              <p className="mt-1 text-sm text-text-primary">{formatDate(asset.checkOutDate)}</p>
            </div>
          </section>

          <div className="mt-5 border-t border-border pt-4">
            <button
              type="button"
              onClick={() => onActionClick?.(asset, actionType)}
              className="flex w-full items-center justify-center rounded border border-accent bg-accent/10 px-4 py-3 font-heading text-xs uppercase tracking-[0.2em] text-accent transition-colors hover:bg-accent/15"
            >
              {actionLabel}
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}