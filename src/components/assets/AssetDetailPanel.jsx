import React from "react";
import { getRemainingDays, getStatus, getUtilization } from "../../data/mockData.js";
import StatusBadge from "./StatusBadge.jsx";
import Drawer from "../ui/Drawer.jsx";
import Button from "../ui/Button.jsx";
import MetricBadge from "../ui/MetricBadge.jsx";

function formatDate(date) {
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function SectionBlock({ title, children }) {
  return (
    <div className="space-y-2">
      <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
        {title}
      </h4>
      <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4">
        {children}
      </div>
    </div>
  );
}

function MetricItem({ label, value, mono = false, valueClassName = "" }) {
  return (
    <div>
      <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </dt>
      <dd className={`mt-0.5 text-sm font-semibold text-slate-900 ${mono ? "font-mono" : ""} ${valueClassName}`}>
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
  if (!asset) return null;

  const status = getStatus(asset);
  const remainingDays = getRemainingDays(asset);
  const utilization = getUtilization(asset) * 100;
  const isCheckedOut = asset.isCheckedOut ?? true;
  const actionLabel = isCheckedOut ? "Check In Asset" : "Check Out Asset";
  const actionType = isCheckedOut ? "check-in" : "check-out";

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      width="w-full max-w-lg"
      title={
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-xl font-bold text-slate-900">
            {asset.equipmentId}
          </span>
          <StatusBadge status={status} />
        </div>
      }
      subtitle={`${asset.equipmentType} • ${asset.siteId}`}
      footer={
        <Button
          variant="primary"
          size="lg"
          className="w-full font-bold"
          onClick={() => onActionClick?.(asset, actionType)}
        >
          {actionLabel}
        </Button>
      }
    >
      <div className="space-y-6">
        {/* 1. General Information */}
        <SectionBlock title="General Information">
          <div className="grid grid-cols-2 gap-4">
            <MetricItem label="Equipment Type" value={asset.equipmentType} />
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Condition
              </dt>
              <dd className="mt-1">
                <span
                  className={`inline-block px-2.5 py-0.5 rounded text-xs font-semibold ${
                    asset.condition === "Needs Service"
                      ? "bg-amber-100 text-amber-800"
                      : "bg-emerald-100 text-emerald-800"
                  }`}
                >
                  {asset.condition}
                </span>
              </dd>
            </div>
          </div>
        </SectionBlock>

        {/* 2. Location & Operator */}
        <SectionBlock title="Location & Operator">
          <div className="grid grid-cols-2 gap-4">
            <MetricItem label="Deployment Site" value={asset.siteId} />
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Assigned Operator
              </dt>
              <dd className="mt-1">
                {asset.lastOperatorId === null ? (
                  <MetricBadge variant="neutral" size="sm" hasDot={false}>
                    Unassigned
                  </MetricBadge>
                ) : (
                  <span className="font-mono text-xs font-bold text-slate-900">
                    {asset.lastOperatorId}
                  </span>
                )}
              </dd>
            </div>
          </div>
        </SectionBlock>

        {/* 3. Usage Metrics */}
        <SectionBlock title="Equipment Usage">
          <div className="grid grid-cols-3 gap-3">
            <MetricItem label="Engine Hrs/Day" value={`${asset.engineHoursPerDay.toFixed(1)}h`} mono />
            <MetricItem label="Idle Hrs/Day" value={`${asset.idleHoursPerDay.toFixed(1)}h`} mono />
            <MetricItem label="Utilization" value={`${utilization.toFixed(1)}%`} mono />
          </div>
        </SectionBlock>

        {/* 4. Rental Information */}
        <SectionBlock title="Rental Agreement">
          <div className="grid grid-cols-2 gap-4">
            <MetricItem label="Check-in Date" value={formatDate(asset.checkInDate)} />
            <MetricItem label="Check-out Date" value={formatDate(asset.checkOutDate)} />
            <MetricItem label="Total Duration" value={`${asset.rentalDays} Days`} mono />
            <MetricItem
              label="Remaining Period"
              value={`${remainingDays} Days`}
              mono
              valueClassName={remainingDays < 0 ? "text-red-600" : "text-emerald-600"}
            />
          </div>
        </SectionBlock>
      </div>
    </Drawer>
  );
}