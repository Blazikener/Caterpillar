import { useEffect, useMemo, useRef, useState } from "react";
import { getStatus } from "../../data/mockData.js";

function CloseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function TabButton({ active, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex-1 rounded border px-3 py-2 font-heading text-xs uppercase tracking-[0.18em] transition-colors ${
        active
          ? "border-accent bg-accent/10 text-accent"
          : "border-border text-text-dim hover:border-accent/40 hover:text-text-primary"
      }`}
    >
      {children}
    </button>
  );
}

function FieldLabel({ children }) {
  return (
    <label className="font-body text-[11px] uppercase tracking-[0.18em] text-text-dim">
      {children}
    </label>
  );
}

function toDateInputValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDateInputValue(value) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export default function CheckInOutModal({
  asset,
  actionType,
  isOpen,
  siteOptions,
  onClose,
  onSubmit,
}) {
  const today = useMemo(() => new Date(), []);
  const [entryMethod, setEntryMethod] = useState("scan");
  const [scanning, setScanning] = useState(false);
  const [equipmentId, setEquipmentId] = useState(asset.equipmentId);
  const [siteId, setSiteId] = useState(asset.siteId);
  const [operatorId, setOperatorId] = useState(asset.lastOperatorId ?? "");
  const [rentalDays, setRentalDays] = useState(String(asset.rentalDays));
  const [condition, setCondition] = useState(asset.condition);
  const [returnDate, setReturnDate] = useState(toDateInputValue(today));
  const scanTimeoutRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    setEntryMethod("scan");
    setScanning(false);
    setEquipmentId(asset.equipmentId);
    setSiteId(asset.siteId);
    setOperatorId(asset.lastOperatorId ?? "");
    setRentalDays(String(asset.rentalDays));
    setCondition(asset.condition);
    setReturnDate(toDateInputValue(new Date()));

    return undefined;
  }, [asset, isOpen]);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    if (!isOpen) return undefined;

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      if (scanTimeoutRef.current) {
        window.clearTimeout(scanTimeoutRef.current);
      }
      setScanning(false);
    };
  }, []);

  function handleSimulateScan() {
    if (scanTimeoutRef.current) {
      window.clearTimeout(scanTimeoutRef.current);
    }

    setScanning(true);
    scanTimeoutRef.current = window.setTimeout(() => {
      setEquipmentId(asset.equipmentId);
      setScanning(false);
      scanTimeoutRef.current = null;
    }, 1000);
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit({
      actionType,
      equipmentId,
      siteId,
      operatorId,
      rentalDays,
      condition,
      returnDate,
    });
  }

  const title = actionType === "check-in" ? "Check In" : "Check Out";

  return (
    <div
      className={`fixed inset-0 z-40 transition-opacity duration-300 ${
        isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
      }`}
      aria-hidden={!isOpen}
    >
      <button
        type="button"
        aria-label="Close check in or out modal"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-bg/70 backdrop-blur-[2px]"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`${title} asset ${asset.equipmentId}`}
        className={`absolute right-0 top-0 flex h-full w-full max-w-xl transform flex-col border-l border-border bg-panel shadow-2xl transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <header className="flex items-start justify-between gap-4 border-b border-border px-6 py-5">
          <div className="min-w-0">
            <p className="font-heading text-xs uppercase tracking-[0.2em] text-accent">
              Asset Action
            </p>
            <h2 className="mt-2 truncate font-heading text-2xl font-bold uppercase tracking-wide text-text-primary">
              {title} {asset.equipmentId}
            </h2>
            <p className="mt-2 text-sm text-text-dim">
              {getStatus(asset)} asset - use scan or manual entry.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 items-center justify-center rounded border border-border bg-bg/60 text-text-dim transition-colors hover:border-accent hover:text-accent"
          >
            <CloseIcon />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-y-auto px-6 py-5">
          <div className="flex gap-2">
            <TabButton active={entryMethod === "scan"} onClick={() => setEntryMethod("scan")}>
              Scan
            </TabButton>
            <TabButton active={entryMethod === "manual"} onClick={() => setEntryMethod("manual")}>
              Manual Entry
            </TabButton>
          </div>

          <div className="mt-4 space-y-4">
            <div className="space-y-1.5">
              <FieldLabel>Equipment ID</FieldLabel>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={equipmentId}
                  onChange={(event) => setEquipmentId(event.target.value)}
                  readOnly={entryMethod === "scan"}
                  className="h-10 min-w-0 flex-1 rounded border border-border bg-bg/70 px-3 font-mono text-sm text-text-primary outline-none transition-colors placeholder:text-text-dim focus:border-accent disabled:cursor-not-allowed"
                />
                {entryMethod === "scan" && (
                  <button
                    type="button"
                    onClick={handleSimulateScan}
                    disabled={scanning}
                    className="rounded border border-accent bg-accent/10 px-4 py-2 font-heading text-xs uppercase tracking-[0.18em] text-accent transition-colors hover:bg-accent/15 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {scanning ? "Scanning..." : "Simulate Scan"}
                  </button>
                )}
              </div>
            </div>

            {actionType === "check-out" ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <FieldLabel>Site</FieldLabel>
                  <select
                    value={siteId}
                    onChange={(event) => setSiteId(event.target.value)}
                    className="h-10 w-full rounded border border-border bg-bg/70 px-3 font-mono text-sm text-text-primary outline-none transition-colors focus:border-accent"
                  >
                    {siteOptions.map((site) => (
                      <option key={site} value={site}>
                        {site}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <FieldLabel>Operator ID</FieldLabel>
                  <input
                    type="text"
                    value={operatorId}
                    onChange={(event) => setOperatorId(event.target.value)}
                    className="h-10 w-full rounded border border-border bg-bg/70 px-3 font-mono text-sm text-text-primary outline-none transition-colors placeholder:text-text-dim focus:border-accent"
                    placeholder="OP-101"
                  />
                </div>

                <div className="space-y-1.5">
                  <FieldLabel>Rental Days</FieldLabel>
                  <input
                    type="number"
                    min="1"
                    value={rentalDays}
                    onChange={(event) => setRentalDays(event.target.value)}
                    className="h-10 w-full rounded border border-border bg-bg/70 px-3 font-mono text-sm text-text-primary outline-none transition-colors focus:border-accent"
                  />
                </div>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <FieldLabel>Condition on return</FieldLabel>
                  <select
                    value={condition}
                    onChange={(event) => setCondition(event.target.value)}
                    className="h-10 w-full rounded border border-border bg-bg/70 px-3 font-mono text-sm text-text-primary outline-none transition-colors focus:border-accent"
                  >
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                    <option value="Needs Service">Needs Service</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <FieldLabel>Confirm return date</FieldLabel>
                  <input
                    type="date"
                    value={returnDate}
                    onChange={(event) => setReturnDate(event.target.value)}
                    className="h-10 w-full rounded border border-border bg-bg/70 px-3 font-mono text-sm text-text-primary outline-none transition-colors focus:border-accent"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="mt-auto border-t border-border pt-4">
            <button
              type="submit"
              className="flex w-full items-center justify-center rounded border border-accent bg-accent px-4 py-3 font-heading text-xs uppercase tracking-[0.2em] text-bg transition-colors hover:bg-accent/90"
            >
              {title}
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}