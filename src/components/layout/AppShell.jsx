import { useState } from "react";
import Sidebar from "./Sidebar.jsx";
import OverviewPage from "../overview/OverviewPage.jsx";
import AssetsPage from "../../pages/AssetsPage.jsx";
import FleetIntelligencePage from "../../pages/FleetIntelligencePage.jsx";
import MapPage from "../../pages/MapPage.jsx";
import DemandForecastPage from "../../pages/DemandForecastPage.jsx";
import AnomalyEnginePage from "../../pages/AnomalyEnginePage.jsx";

export default function AppShell() {
  const [activeTab, setActiveTab] = useState("Fleet Intelligence");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8F9FB] text-slate-900 font-sans lg:flex">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      </div>

      {/* Mobile Top Navigation Header */}
      <div className="lg:hidden flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sticky top-0 z-30 shadow-xs">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-500 text-slate-950 font-black text-xs">
            CAT
          </div>
          <span className="font-extrabold text-sm text-slate-900">Fleet Workspace</span>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 focus:outline-none"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d={mobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}
            />
          </svg>
        </button>
      </div>

      {/* Mobile Sidebar Slide Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-64 bg-white z-50 h-full shadow-xl">
            <Sidebar
              activeTab={activeTab}
              onTabChange={(tab) => {
                setActiveTab(tab);
                setMobileMenuOpen(false);
              }}
            />
          </div>
        </div>
      )}

      {/* Main View Container */}
      <main className="min-w-0 flex-1">
        {activeTab === "Overview" ? (
          <OverviewPage />
        ) : activeTab === "Fleet Intelligence" ? (
          <FleetIntelligencePage />
        ) : activeTab === "Forecast" ? (
          <DemandForecastPage />
        ) : activeTab === "Anomalies" ? (
          <AnomalyEnginePage />
        ) : activeTab === "Map" ? (
          <MapPage />
        ) : (
          <AssetsPage />
        )}
      </main>
    </div>
  );
}
