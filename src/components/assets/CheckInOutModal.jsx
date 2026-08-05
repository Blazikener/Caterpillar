import React, { useEffect, useMemo, useRef, useState } from "react";
import { getStatus } from "../../data/mockData.js";
import Drawer from "../ui/Drawer.jsx";
import Button from "../ui/Button.jsx";

function toDateInputValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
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
  const [equipmentId, setEquipmentId] = useState(asset?.equipmentId || "");
  const [siteId, setSiteId] = useState(asset?.siteId || "");
  const [operatorId, setOperatorId] = useState(asset?.lastOperatorId ?? "");
  const [rentalDays, setRentalDays] = useState(String(asset?.rentalDays || 1));
  const [condition, setCondition] = useState(asset?.condition || "Good");
  const [returnDate, setReturnDate] = useState(toDateInputValue(today));
  const scanTimeoutRef = useRef(null);

  useEffect(() => {
    if (!isOpen || !asset) return undefined;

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
      if (asset) setEquipmentId(asset.equipmentId);
      setScanning(false);
      scanTimeoutRef.current = null;
    }, 1000);
  }

  function handleSubmitForm(event) {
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

  if (!asset) return null;

  const title = actionType === "check-in" ? "Check In Asset" : "Check Out Asset";

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      width="w-full max-w-lg"
      title={title}
      subtitle={`Equipment ID: ${asset.equipmentId} • Status: ${getStatus(asset)}`}
      footer={
        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full font-bold"
          onClick={handleSubmitForm}
        >
          Confirm {title}
        </Button>
      }
    >
      <form onSubmit={handleSubmitForm} className="space-y-6">
        {/* Entry Method Selector Tabs */}
        <div className="flex rounded-xl bg-slate-100 p-1 border border-slate-200/80">
          <button
            type="button"
            onClick={() => setEntryMethod("scan")}
            className={`flex-1 rounded-lg py-2 text-xs font-bold transition-all ${
              entryMethod === "scan"
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            Barcode / RFID Scan
          </button>
          <button
            type="button"
            onClick={() => setEntryMethod("manual")}
            className={`flex-1 rounded-lg py-2 text-xs font-bold transition-all ${
              entryMethod === "manual"
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            Manual Entry
          </button>
        </div>

        {/* Equipment Identification Field */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Equipment Identifier
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={equipmentId}
              onChange={(e) => setEquipmentId(e.target.value)}
              readOnly={entryMethod === "scan"}
              className="w-full h-10 rounded-xl border border-slate-200 bg-white px-3 font-mono text-sm text-slate-900 shadow-xs outline-none transition-all focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 disabled:bg-slate-50 disabled:text-slate-500"
            />
            {entryMethod === "scan" && (
              <Button
                type="button"
                variant="outline"
                size="md"
                isLoading={scanning}
                onClick={handleSimulateScan}
                className="shrink-0"
              >
                {scanning ? "Scanning..." : "Simulate Scan"}
              </Button>
            )}
          </div>
        </div>

        {/* Action Type Fields */}
        {actionType === "check-out" ? (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Target Deployment Site
              </label>
              <select
                value={siteId}
                onChange={(e) => setSiteId(e.target.value)}
                className="w-full h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-900 shadow-xs outline-none transition-all focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 cursor-pointer"
              >
                {siteOptions.map((site) => (
                  <option key={site} value={site}>
                    {site}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                  Operator Identifier
                </label>
                <input
                  type="text"
                  value={operatorId}
                  onChange={(e) => setOperatorId(e.target.value)}
                  placeholder="OP-101"
                  className="w-full h-10 rounded-xl border border-slate-200 bg-white px-3 font-mono text-sm text-slate-900 shadow-xs outline-none transition-all focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                  Rental Period (Days)
                </label>
                <input
                  type="number"
                  min="1"
                  value={rentalDays}
                  onChange={(e) => setRentalDays(e.target.value)}
                  className="w-full h-10 rounded-xl border border-slate-200 bg-white px-3 font-mono text-sm text-slate-900 shadow-xs outline-none transition-all focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Condition On Return
              </label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="w-full h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-900 shadow-xs outline-none transition-all focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 cursor-pointer"
              >
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
                <option value="Needs Service">Needs Service</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Confirm Return Date
              </label>
              <input
                type="date"
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
                className="w-full h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-900 shadow-xs outline-none transition-all focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20"
              />
            </div>
          </div>
        )}
      </form>
    </Drawer>
  );
}