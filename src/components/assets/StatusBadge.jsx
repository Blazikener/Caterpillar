const STATUS_CONFIG = {
  active: {
    label: "Active",
    color: "var(--status-active)",
  },
  idle: {
    label: "Idle",
    color: "var(--status-idle)",
  },
  overdue: {
    label: "Overdue",
    color: "var(--status-overdue)",
  },
  maintenance: {
    label: "Maintenance",
    color: "var(--status-maintenance)",
  },
};

export default function StatusBadge({ status, children, className = "" }) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.maintenance;
  const content = children ?? config.label;

  return (
    <span
      className={`inline-flex items-center rounded border px-2.5 py-1 font-heading text-[11px] uppercase tracking-[0.18em] ${className}`}
      style={{
        color: config.color,
        borderColor: `color-mix(in srgb, ${config.color} 34%, transparent)`,
        backgroundColor: `color-mix(in srgb, ${config.color} 12%, transparent)`,
      }}
    >
      {content}
    </span>
  );
}