import { useState } from "react";
import Sidebar from "./Sidebar.jsx";
import OverviewPage from "../overview/OverviewPage.jsx";
import AssetsPage from "../../pages/AssetsPage.jsx";

export default function AppShell() {
  const [activeTab, setActiveTab] = useState("Overview");

  return (
    <div className="min-h-screen bg-bg lg:flex">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="min-w-0 flex-1">
        {activeTab === "Overview" ? <OverviewPage /> : <AssetsPage />}
      </main>
    </div>
  );
}