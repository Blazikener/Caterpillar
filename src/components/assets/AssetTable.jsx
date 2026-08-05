import { useMemo, useState } from "react";
import {
  getRemainingDays,
  getStatus,
  getUtilization,
} from "../../data/mockData.js";
import StatusBadge from "./StatusBadge.jsx";
import MetricBadge from "../ui/MetricBadge.jsx";
import EmptyState from "../ui/EmptyState.jsx";

const SORTABLE_COLUMNS = [
  { key: "equipmentId", label: "Equipment ID", numeric: false },
  { key: "equipmentType", label: "Type", numeric: false },
  { key: "siteId", label: "Site", numeric: false },
  { key: "status", label: "Status", numeric: false },
  { key: "lastOperatorId", label: "Operator", numeric: false },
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
    <span className={`ml-1.5 inline-flex text-xs ${active ? "text-amber-600 font-bold" : "text-slate-300 opacity-60"}`}>
      {active ? (direction === "asc" ? "↑" : "↓") : "↕"}
    </span>
  );
}

function CellValue({ asset, columnKey }) {
  if (columnKey === "status") {
    return <StatusBadge status={getStatus(asset)} />;
  }

  if (columnKey === "lastOperatorId") {
    if (asset.lastOperatorId === null) {
      return (
        <MetricBadge variant="neutral" size="sm" hasDot={false}>
          Unassigned
        </MetricBadge>
      );
    }
    return <span className="font-mono text-xs font-semibold text-slate-800">{asset.lastOperatorId}</span>;
  }

  if (columnKey === "engineHoursPerDay" || columnKey === "idleHoursPerDay") {
    return <span className="font-mono text-xs text-slate-700">{asset[columnKey].toFixed(1)}h</span>;
  }

  if (columnKey === "rentalDays") {
    return <span className="font-mono text-xs text-slate-700">{asset.rentalDays}d</span>;
  }

  if (columnKey === "remainingDays") {
    const remainingDays = getRemainingDays(asset);
    return (
      <span className={`font-mono text-xs font-bold ${remainingDays < 0 ? "text-red-600" : "text-slate-800"}`}>
        {remainingDays}d
      </span>
    );
  }

  if (columnKey === "condition") {
    const isService = asset.condition === "Needs Service";
    return (
      <span className={`text-xs font-medium ${isService ? "text-amber-700 font-semibold" : "text-slate-700"}`}>
        {asset.condition}
      </span>
    );
  }

  return <span className="text-xs font-medium text-slate-800">{asset[columnKey]}</span>;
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

      setSortDirection(
        columnKey === "remainingDays" ||
          columnKey === "rentalDays" ||
          columnKey === "engineHoursPerDay" ||
          columnKey === "idleHoursPerDay"
          ? "desc"
          : "asc"
      );
      return columnKey;
    });
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      {/* Table Header Bar */}
      <div className="border-b border-slate-100 px-6 py-4 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 tracking-tight">
            Equipment Assets
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Operational directory of tracked rental equipment
          </p>
        </div>
        <span className="font-mono text-xs text-slate-500 font-semibold bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-md">
          {sortedAssets.length} Assets
        </span>
      </div>

      {/* Scrollable Table View */}
      <div className="asset-table-scroll smooth-scroll-x overflow-x-auto">
        <table className="min-w-full border-collapse text-left text-xs">
          <thead className="bg-slate-50/90 backdrop-blur-xs sticky top-0 z-10 border-b border-slate-200/80">
            <tr>
              {SORTABLE_COLUMNS.map((column) => {
                const active = sortKey === column.key;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    className={`whitespace-nowrap px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 select-none ${
                      column.numeric ? "text-right" : "text-left"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleHeaderClick(column.key)}
                      className={`inline-flex items-center transition-colors ${
                        active ? "text-amber-700 font-bold" : "hover:text-slate-900"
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

          <tbody className="divide-y divide-slate-100 bg-white">
            {sortedAssets.length === 0 ? (
              <tr>
                <td colSpan={SORTABLE_COLUMNS.length} className="p-8">
                  <EmptyState
                    title="No Matching Equipment Assets"
                    description="Try clearing search queries or adjusting filters to bring rows back into view."
                  />
                </td>
              </tr>
            ) : (
              sortedAssets.map((asset) => {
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
                    className="group transition-colors hover:bg-slate-50/80 focus:bg-slate-100/60 focus:outline-none"
                  >
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <span className="font-mono text-xs font-bold text-slate-900 group-hover:text-amber-600 transition-colors">
                        {asset.equipmentId}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <span className="font-medium text-slate-700">
                        {asset.equipmentType}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <span className="font-medium text-slate-700">
                        {asset.siteId}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <CellValue asset={asset} columnKey="status" />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <CellValue asset={asset} columnKey="lastOperatorId" />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <CellValue asset={asset} columnKey="engineHoursPerDay" />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <CellValue asset={asset} columnKey="idleHoursPerDay" />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <CellValue asset={asset} columnKey="rentalDays" />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <CellValue asset={asset} columnKey="remainingDays" />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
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