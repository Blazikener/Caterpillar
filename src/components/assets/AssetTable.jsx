import { useMemo, useState } from "react";
import {
  getRemainingDays,
  getStatus,
  getUtilization,
} from "../../data/mockData.js";
import StatusBadge from "./StatusBadge.jsx";

const SORTABLE_COLUMNS = [
  { key: "equipmentId", label: "Equipment ID", numeric: false },
  { key: "equipmentType", label: "Type", numeric: false },
  { key: "siteId", label: "Site", numeric: false },
  { key: "status", label: "Status", numeric: false },
  { key: "lastOperatorId", label: "Last Operator", numeric: false },
  { key: "engineHoursPerDay", label: "Engine Hrs/Day", numeric: true },
  { key: "idleHoursPerDay", label: "Idle Hrs/Day", numeric: true },
  { key: "rentalDays", label: "Rental Days", numeric: true },
  { key: "remainingDays", label: "Remaining Days", numeric: true },
  { key: "condition", label: "Condition", numeric: false },
];

const STATUS_ORDER = {
  overdue: 0,
  idle: 1,
  active: 2,
  maintenance: 3,
};

function getComparableValue(asset, key) {
  if (key === "status") return STATUS_ORDER[getStatus(asset)] ?? 99;
  if (key === "remainingDays") return getRemainingDays(asset);
  if (key === "utilization") return getUtilization(asset);
  if (key === "lastOperatorId") return asset.lastOperatorId ?? "Unassigned";
  return asset[key];
}

function SortIndicator({ active, direction }) {
  return (
    <span className={`ml-1 inline-flex flex-col leading-none ${active ? "text-accent" : "text-text-dim"}`}>
      <span className={`-mb-0.5 text-[8px] ${direction === "asc" ? "opacity-100" : "opacity-30"}`}>
        ▲
      </span>
      <span className={`text-[8px] ${direction === "desc" ? "opacity-100" : "opacity-30"}`}>
        ▼
      </span>
    </span>
  );
}

function CellValue({ asset, columnKey }) {
  if (columnKey === "status") {
    return <StatusBadge status={getStatus(asset)} />;
  }

  if (columnKey === "lastOperatorId") {
    if (asset.lastOperatorId === null) {
      return <span className="rounded border border-dashed border-border px-2 py-1 font-heading text-[11px] uppercase tracking-[0.18em] text-text-dim">Unassigned</span>;
    }
    return <span className="data-readout text-sm text-text-primary">{asset.lastOperatorId}</span>;
  }

  if (columnKey === "engineHoursPerDay" || columnKey === "idleHoursPerDay") {
    return <span className="data-readout text-sm text-text-primary">{asset[columnKey].toFixed(1)}h</span>;
  }

  if (columnKey === "rentalDays") {
    return <span className="data-readout text-sm text-text-primary">{asset.rentalDays}d</span>;
  }

  if (columnKey === "remainingDays") {
    const remainingDays = getRemainingDays(asset);
    return (
      <span className={`data-readout text-sm ${remainingDays < 0 ? "text-status-overdue" : "text-text-primary"}`}>
        {remainingDays}d
      </span>
    );
  }

  if (columnKey === "condition") {
    return (
      <span
        className="font-heading text-xs uppercase tracking-[0.18em]"
        style={{
          color:
            asset.condition === "Needs Service"
              ? "var(--status-maintenance)"
              : "var(--text)",
        }}
      >
        {asset.condition}
      </span>
    );
  }

  return <span className="data-readout text-sm text-text-primary">{asset[columnKey]}</span>;
}

export default function AssetTable({ assets, onRowClick = () => {} }) {
  const [sortKey, setSortKey] = useState("equipmentId");
  const [sortDirection, setSortDirection] = useState("asc");

  const sortedAssets = useMemo(() => {
    const items = [...assets];

    items.sort((left, right) => {
      const leftValue = getComparableValue(left, sortKey);
      const rightValue = getComparableValue(right, sortKey);

      if (typeof leftValue === "number" && typeof rightValue === "number") {
        return sortDirection === "asc" ? leftValue - rightValue : rightValue - leftValue;
      }

      const leftText = String(leftValue ?? "");
      const rightText = String(rightValue ?? "");
      return sortDirection === "asc"
        ? leftText.localeCompare(rightText)
        : rightText.localeCompare(leftText);
    });

    return items;
  }, [assets, sortKey, sortDirection]);

  function handleHeaderClick(columnKey) {
    setSortKey((currentKey) => {
      if (currentKey === columnKey) {
        setSortDirection((currentDirection) => (currentDirection === "asc" ? "desc" : "asc"));
        return currentKey;
      }

      setSortDirection(columnKey === "remainingDays" || columnKey === "rentalDays" || columnKey === "engineHoursPerDay" || columnKey === "idleHoursPerDay" ? "desc" : "asc");
      return columnKey;
    });
  }

  return (
    <div className="panel overflow-hidden">
      <div className="border-b border-border px-4 py-4 md:px-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="panel-header">Assets</h2>
            <p className="mt-1 text-sm text-text-dim">
              Dense operational view for tracked rental equipment.
            </p>
          </div>
          <p className="data-readout text-sm text-text-dim">{sortedAssets.length} rows</p>
        </div>
      </div>

      <div className="asset-table-scroll smooth-scroll-x overflow-x-auto">
        <table className="min-w-full border-collapse">
          <thead className="bg-bg/60">
            <tr>
              {SORTABLE_COLUMNS.map((column) => {
                const active = sortKey === column.key;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    className={`whitespace-nowrap border-b border-border px-4 py-3 text-left ${
                      column.numeric ? "text-right" : "text-left"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleHeaderClick(column.key)}
                      className={`inline-flex items-center font-heading text-[11px] uppercase tracking-[0.18em] transition-smooth ${
                        active ? "text-accent" : "text-text-dim hover:text-text-primary"
                      } ${column.numeric ? "justify-end" : "justify-start"}`}
                    >
                      {column.label}
                      <SortIndicator active={active} direction={sortDirection} />
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {sortedAssets.length === 0 ? (
              <tr>
                <td colSpan={SORTABLE_COLUMNS.length} className="px-4 py-12 text-center">
                  <p className="font-heading text-sm uppercase tracking-[0.18em] text-text-dim">
                    No matching assets
                  </p>
                  <p className="mt-1 text-sm text-text-dim">
                    Adjust the filters to bring rows back into view.
                  </p>
                </td>
              </tr>
            ) : (
              sortedAssets.map((asset) => {
                const status = getStatus(asset);

                return (
                  <tr
                    key={asset.equipmentId}
                    onClick={() => onRowClick(asset)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        onRowClick(asset);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={`Open asset ${asset.equipmentId}`}
                    className="group cursor-pointer border-b border-border/70 transition-smooth hover:bg-bg/50 focus:bg-bg/60 focus:outline-none"
                  >
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="data-readout text-sm font-medium text-accent transition-smooth">
                        {asset.equipmentId}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="font-heading text-xs uppercase tracking-[0.18em] text-text-primary transition-smooth">
                        {asset.equipmentType}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="font-heading text-xs uppercase tracking-[0.18em] text-text-primary transition-smooth">
                        {asset.siteId}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <StatusBadge status={status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <CellValue asset={asset} columnKey="lastOperatorId" />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <CellValue asset={asset} columnKey="engineHoursPerDay" />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <CellValue asset={asset} columnKey="idleHoursPerDay" />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <CellValue asset={asset} columnKey="rentalDays" />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <CellValue asset={asset} columnKey="remainingDays" />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <CellValue asset={asset} columnKey="condition" />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}