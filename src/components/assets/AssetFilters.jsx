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
  return (
    <div className="panel p-4 md:p-5">
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))]">
        <label className="flex flex-col gap-1.5">
          <span className="font-heading text-xs uppercase tracking-[0.18em] text-text-dim">
            Search
          </span>
          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Equipment ID, operator, site, condition"
            className="h-10 rounded border border-border bg-panel px-3 font-mono text-sm text-text-primary outline-none transition-smooth placeholder:text-text-dim focus:border-accent"
            style={{ backgroundColor: "var(--panel)", color: "var(--text)" }}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-heading text-xs uppercase tracking-[0.18em] text-text-dim">
            Status
          </span>
          <select
            value={statusFilter}
            onChange={(event) => onStatusChange(event.target.value)}
            className="h-10 rounded border border-border bg-panel px-3 font-mono text-sm text-text-primary outline-none transition-smooth focus:border-accent"
            style={{ backgroundColor: "var(--panel)", color: "var(--text)" }}
          >
            <option value="all">All statuses</option>
            <option className="bg-panel text-text-primary" value="active">Active</option>
            <option className="bg-panel text-text-primary" value="idle">Idle</option>
            <option className="bg-panel text-text-primary" value="overdue">Overdue</option>
            <option className="bg-panel text-text-primary" value="maintenance">Maintenance</option>
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-heading text-xs uppercase tracking-[0.18em] text-text-dim">
            Type
          </span>
          <select
            value={typeFilter}
            onChange={(event) => onTypeChange(event.target.value)}
            className="h-10 rounded border border-border bg-panel px-3 font-mono text-sm text-text-primary outline-none transition-smooth focus:border-accent"
            style={{ backgroundColor: "var(--panel)", color: "var(--text)" }}
          >
            <option value="all">All types</option>
            {typeOptions.map((type) => (
              <option key={type} className="bg-panel text-text-primary" value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-heading text-xs uppercase tracking-[0.18em] text-text-dim">
            Site
          </span>
          <select
            value={siteFilter}
            onChange={(event) => onSiteChange(event.target.value)}
            className="h-10 rounded border border-border bg-panel px-3 font-mono text-sm text-text-primary outline-none transition-smooth focus:border-accent"
            style={{ backgroundColor: "var(--panel)", color: "var(--text)" }}
          >
            <option value="all">All sites</option>
            {siteOptions.map((site) => (
              <option key={site} className="bg-panel text-text-primary" value={site}>
                {site}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}