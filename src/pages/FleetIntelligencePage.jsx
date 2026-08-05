import { useState } from "react";
import { MOCK_FLEET_INTELLIGENCE } from "../components/intelligence/mockIntelligenceData.js";
import FleetCopilot from "../components/intelligence/FleetCopilot.jsx";
import FleetKpiRow from "../components/intelligence/FleetKpiRow.jsx";
import RecommendationsPanel from "../components/intelligence/RecommendationsPanel.jsx";
import HealthDistributionChart from "../components/intelligence/HealthDistributionChart.jsx";
import SavingsImpactCard from "../components/intelligence/SavingsImpactCard.jsx";
import PriorityActions from "../components/intelligence/PriorityActions.jsx";
import DemandOutlook from "../components/intelligence/DemandOutlook.jsx";
import AlertsOverview from "../components/intelligence/AlertsOverview.jsx";
import PageHeader from "../components/ui/PageHeader.jsx";

export default function FleetIntelligencePage() {
  const [intelligenceData] = useState(MOCK_FLEET_INTELLIGENCE);

  return (
    <div className="min-h-screen bg-[#F8F9FB] text-slate-900 font-sans pb-16">
      {/* Top Header Navigation using Shared PageHeader Primitive */}
      <PageHeader
        tag="Executive Command"
        title="Fleet Intelligence"
        description="Macro fleet health, AI decision support, and operational optimization."
        actions={
          <div className="hidden sm:flex items-center gap-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-right shadow-2xs">
              <span className="block text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                Region North
              </span>
              <span className="text-xs font-bold text-slate-800">12 Active Sites</span>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/60 px-3.5 py-1.5 text-right shadow-2xs">
              <span className="block text-[10px] uppercase tracking-wider font-semibold text-amber-700">
                Active Fleet
              </span>
              <span className="text-xs font-bold text-amber-900">112 / 122 Active Assets</span>
            </div>
          </div>
        }
      />

      {/* Dashboard Main Content */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-8">
        {/* HERO SECTION: Fleet Copilot */}
        <FleetCopilot data={intelligenceData} />

        {/* 5 KPI CARDS WITH SPARK LINES */}
        <section aria-label="Key Performance Indicators">
          <FleetKpiRow
            metrics={{
              ...intelligenceData.fleetMetrics,
              costImpactFormatted: intelligenceData.costImpactFormatted,
            }}
          />
        </section>

        {/* MIDDLE SECTION: 3 Balanced Cards */}
        <section aria-label="Operational Insights" className="grid gap-6 lg:grid-cols-12 items-stretch">
          {/* Card 1: Top Recommendation */}
          <div className="lg:col-span-5">
            <RecommendationsPanel items={intelligenceData.recommendations} />
          </div>

          {/* Card 2: Asset Health Distribution Donut */}
          <div className="lg:col-span-3">
            <HealthDistributionChart metrics={intelligenceData.fleetMetrics} />
          </div>

          {/* Card 3: Weekly Savings Impact Bar */}
          <div className="lg:col-span-4">
            <SavingsImpactCard data={intelligenceData.savingsImpact} />
          </div>
        </section>

        {/* BOTTOM SECTION: 3 Compact Widgets */}
        <section aria-label="Actionable Widgets" className="grid gap-6 lg:grid-cols-12 items-stretch">
          {/* Widget 1: Priority Actions Queue */}
          <div className="lg:col-span-4">
            <PriorityActions actions={intelligenceData.priorityActions} />
          </div>

          {/* Widget 2: Demand Outlook */}
          <div className="lg:col-span-4">
            <DemandOutlook />
          </div>

          {/* Widget 3: Alerts Overview */}
          <div className="lg:col-span-4">
            <AlertsOverview />
          </div>
        </section>
      </main>
    </div>
  );
}
