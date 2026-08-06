import React from "react";
import SearchBar from "../ui/SearchBar.jsx";
import FilterDropdown from "../ui/FilterDropdown.jsx";

export default function AssetFilters({
  search,
  onSearchChange,
  statusFilter,
  onStatusChange,
  typeFilter,
  onTypeChange,
  siteFilter,
  onSiteChange,
  typeOptions,
  siteOptions,
}) {
  const statusOptionsList = [
    { value: "all", label: "All Statuses" },
    { value: "active", label: "Active" },
    { value: "idle", label: "Idle" },
    { value: "overdue", label: "Overdue" },
    { value: "maintenance", label: "Maintenance" },
  ];

  const typeOptionsList = [
    { value: "all", label: "All Types" },
    ...typeOptions.map((t) => ({ value: t, label: t })),
  ];

  const siteOptionsList = [
    { value: "all", label: "All Sites" },
    ...siteOptions.map((s) => ({ value: s, label: s })),
  ];

  return (
    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))] items-end">
        {/* Search Input using SearchBar Primitive */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
            Search Equipment
          </label>
          <SearchBar
            value={search}
            onChange={onSearchChange}
            onClear={() => onSearchChange("")}
            placeholder="Equipment ID, operator, site, condition..."
          />
        </div>

        {/* Status Filter Dropdown Primitive */}
        <FilterDropdown
          label="Status"
          value={statusFilter}
          onChange={onStatusChange}
          options={statusOptionsList}
        />

        {/* Type Filter Dropdown Primitive */}
        <FilterDropdown
          label="Equipment Type"
          value={typeFilter}
          onChange={onTypeChange}
          options={typeOptionsList}
        />

        {/* Site Filter Dropdown Primitive */}
        <FilterDropdown
          label="Deployment Site"
          value={siteFilter}
          onChange={onSiteChange}
          options={siteOptionsList}
        />
      </div>
    </div>
  );
}