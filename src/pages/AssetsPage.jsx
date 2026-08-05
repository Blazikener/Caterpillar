import { useEffect, useMemo, useState } from "react";
import {
  generateMockAssets,
  getStatus,
} from "../data/mockData.js";
import AssetFilters from "../components/assets/AssetFilters.jsx";
import AssetTable from "../components/assets/AssetTable.jsx";
import AssetDetailPanel from "../components/assets/AssetDetailPanel.jsx";
import CheckInOutModal from "../components/assets/CheckInOutModal.jsx";

const DAY_MS = 1000 * 60 * 60 * 24;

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

export default function AssetsPage() {
  const [assets, setAssets] = useState(() =>
    generateMockAssets(25).map((asset) => ({ ...asset, isCheckedOut: true }))
  );
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [siteFilter, setSiteFilter] = useState("all");
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [panelAsset, setPanelAsset] = useState(null);
  const [actionRequest, setActionRequest] = useState(null);
  const [mountedAction, setMountedAction] = useState(null);

  useEffect(() => {
    if (selectedAsset) {
      setPanelAsset(selectedAsset);
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setPanelAsset(null);
    }, 260);

    return () => window.clearTimeout(timeoutId);
  }, [selectedAsset]);

  useEffect(() => {
    if (actionRequest) {
      setMountedAction(actionRequest);
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setMountedAction(null);
    }, 260);

    return () => window.clearTimeout(timeoutId);
  }, [actionRequest]);

  const typeOptions = useMemo(
    () => Array.from(new Set(assets.map((asset) => asset.equipmentType))).sort(),
    [assets]
  );

  const siteOptions = useMemo(
    () => Array.from(new Set(assets.map((asset) => asset.siteId))).sort(),
    [assets]
  );

  function closeDetailAndModal() {
    setActionRequest(null);
    setSelectedAsset(null);
  }

  function openActionModal(asset, actionType) {
    setActionRequest({ asset, actionType });
  }

  function handleSubmitAssetAction(values) {
    if (!actionRequest) return;

    const submittedAt = values.actionType === "check-in"
      ? parseDateInputValue(values.returnDate)
      : new Date();
    submittedAt.setHours(0, 0, 0, 0);

    setAssets((currentAssets) =>
      currentAssets.map((asset) => {
        if (asset.equipmentId !== actionRequest.asset.equipmentId) return asset;

        if (values.actionType === "check-out") {
          const rentalDays = Math.max(1, Number(values.rentalDays) || 1);
          const checkOutDate = new Date(submittedAt);
          checkOutDate.setDate(checkOutDate.getDate() + rentalDays);

          return {
            ...asset,
            equipmentId: values.equipmentId.trim() || asset.equipmentId,
            siteId: values.siteId,
            lastOperatorId: values.operatorId.trim() || null,
            rentalDays,
            checkInDate: submittedAt,
            checkOutDate,
            isCheckedOut: true,
          };
        }

        const returnDate = submittedAt;
        const rentalDays = Math.max(
          1,
          Math.round((returnDate - asset.checkInDate) / DAY_MS) || asset.rentalDays
        );

        return {
          ...asset,
          equipmentId: values.equipmentId.trim() || asset.equipmentId,
          condition: values.condition,
          checkOutDate: returnDate,
          rentalDays,
          isCheckedOut: false,
        };
      })
    );

    closeDetailAndModal();
  }

  const filteredAssets = useMemo(() => {
    const query = search.trim().toLowerCase();

    return assets.filter((asset) => {
      const status = getStatus(asset);
      const matchesSearch =
        query.length === 0 ||
        [
          asset.equipmentId,
          asset.equipmentType,
          asset.siteId,
          asset.condition,
          asset.lastOperatorId ?? "Unassigned",
          status,
        ]
          .join(" ")
          .toLowerCase()
          .includes(query);

      const matchesStatus = statusFilter === "all" || status === statusFilter;
      const matchesType = typeFilter === "all" || asset.equipmentType === typeFilter;
      const matchesSite = siteFilter === "all" || asset.siteId === siteFilter;

      return matchesSearch && matchesStatus && matchesType && matchesSite;
    });
  }, [assets, search, statusFilter, typeFilter, siteFilter]);

  return (
    <div className="min-h-screen bg-bg">
      <header className="border-b border-border bg-panel/50 px-6 py-5 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-end justify-between gap-4">
          <div>
            <p className="font-heading text-xs uppercase tracking-[0.2em] text-accent">
              CAT Rental Tracker
            </p>
            <h1 className="font-heading text-3xl font-bold uppercase tracking-wide text-text-primary">
              Asset Table
            </h1>
            <p className="mt-1 text-sm text-text-dim">
              Operations console for individual equipment records.
            </p>
          </div>

          <div className="hidden text-right sm:block">
            <p className="font-heading text-xs uppercase tracking-[0.2em] text-text-dim">
              Showing
            </p>
            <p className="data-readout mt-1 text-sm text-text-primary">
              {filteredAssets.length} / {assets.length}
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="space-y-5">
          <AssetFilters
            search={search}
            onSearchChange={setSearch}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            typeFilter={typeFilter}
            onTypeChange={setTypeFilter}
            siteFilter={siteFilter}
            onSiteChange={setSiteFilter}
            typeOptions={typeOptions}
            siteOptions={siteOptions}
          />

          <AssetTable assets={filteredAssets} onRowClick={setSelectedAsset} />
        </div>
      </main>

      {panelAsset && (
        <AssetDetailPanel
          asset={panelAsset}
          isOpen={Boolean(selectedAsset)}
          isActionModalOpen={Boolean(actionRequest)}
          onClose={closeDetailAndModal}
          onActionClick={openActionModal}
        />
      )}

      {mountedAction && (
        <CheckInOutModal
          asset={mountedAction.asset}
          actionType={mountedAction.actionType}
          isOpen={Boolean(actionRequest)}
          siteOptions={siteOptions}
          onClose={() => setActionRequest(null)}
          onSubmit={handleSubmitAssetAction}
        />
      )}
    </div>
  );
}