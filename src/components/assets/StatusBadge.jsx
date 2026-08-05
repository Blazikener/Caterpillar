import React from "react";
import MetricBadge from "../ui/MetricBadge.jsx";

const STATUS_VARIANT_MAP = {
  active: { variant: "success", label: "Active" },
  idle: { variant: "warning", label: "Idle" },
  overdue: { variant: "danger", label: "Overdue" },
  maintenance: { variant: "neutral", label: "Maintenance" },
};

export default function StatusBadge({ status, children, className = "" }) {
  const config = STATUS_VARIANT_MAP[status] ?? STATUS_VARIANT_MAP.maintenance;
  const content = children ?? config.label;

  return (
    <MetricBadge
      variant={config.variant}
      size="sm"
      hasDot={true}
      className={className}
    >
      {content}
    </MetricBadge>
  );
}