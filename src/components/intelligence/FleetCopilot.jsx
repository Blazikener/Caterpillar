import { useState } from "react";

function EquipmentIllustration() {
  return (
    <div className="relative flex items-center justify-center p-4 w-full h-full min-h-[220px]">
      <svg
        className="w-full h-auto max-h-[240px] drop-shadow-sm transition-transform duration-500 hover:scale-[1.02]"
        viewBox="0 0 400 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Background Accent Circle */}
        <circle cx="200" cy="120" r="95" fill="#FEF3C7" opacity="0.4" />

        {/* Tracks / Base Ground */}
        <path
          d="M 60 190 L 320 190"
          stroke="#CBD5E1"
          strokeWidth="3"
          strokeDasharray="6 6"
        />

        {/* Excavator Track Chassis */}
        <rect
          x="100"
          y="160"
          width="180"
          height="24"
          rx="12"
          fill="#1E293B"
          stroke="#0F172A"
          strokeWidth="2"
        />
        {/* Track Wheels */}
        <circle cx="120" cy="172" r="7" fill="#F59E0B" />
        <circle cx="155" cy="172" r="7" fill="#475569" />
        <circle cx="190" cy="172" r="7" fill="#475569" />
        <circle cx="225" cy="172" r="7" fill="#475569" />
        <circle cx="260" cy="172" r="7" fill="#F59E0B" />

        {/* Main Body Structure (CAT Yellow) */}
        <path
          d="M 130 160 L 130 120 C 130 110 140 100 150 100 L 230 100 C 240 100 248 108 248 118 L 248 160 Z"
          fill="#F59E0B"
          stroke="#D97706"
          strokeWidth="2"
        />

        {/* Operator Cab Window */}
        <path
          d="M 195 106 L 240 106 C 244 106 245 109 245 112 L 245 138 L 195 138 Z"
          fill="#0F172A"
          opacity="0.85"
        />
        {/* Glass Reflection */}
        <path d="M 205 110 L 235 110 L 215 134 Z" fill="#93C5FD" opacity="0.3" />

        {/* Counterweight */}
        <rect x="110" y="112" width="30" height="42" rx="4" fill="#334155" />
        <text
          x="115"
          y="138"
          fill="#F59E0B"
          fontSize="10"
          fontWeight="bold"
          fontFamily="monospace"
        >
          CAT
        </text>

        {/* Main Boom Arm */}
        <path
          d="M 235 125 L 295 70 C 302 64 312 68 310 77 L 290 120"
          stroke="#1E293B"
          strokeWidth="14"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 235 125 L 295 70 C 302 64 312 68 310 77 L 290 120"
          stroke="#F59E0B"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Stick Arm */}
        <path
          d="M 305 73 L 340 145"
          stroke="#1E293B"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M 305 73 L 340 145"
          stroke="#D97706"
          strokeWidth="5"
          strokeLinecap="round"
        />

        {/* Bucket */}
        <path
          d="M 338 140 L 370 145 L 365 170 L 332 165 Z"
          fill="#334155"
          stroke="#0F172A"
          strokeWidth="2"
        />
        {/* Bucket Teeth */}
        <path
          d="M 365 170 L 372 178 M 361 169 L 367 177 M 356 168 L 362 176"
          stroke="#F59E0B"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Hydraulic Pistons */}
        <path
          d="M 215 110 L 275 80"
          stroke="#94A3B8"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export default function FleetCopilot({ data }) {
  const [actionDispatched, setActionDispatched] = useState(false);
  const copilot = data || {};
  const {
    fleetHealthScore = 88,
    fleetStatus = "Operational",
    costImpactFormatted = "₹1.85 Lakhs",
    todaysSummary = [],
    highlightedRecommendation = {}
  } = copilot;

  return (
    <section className="light-card relative overflow-hidden bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200">
      {/* Background Soft Yellow Gradient Glow */}
      <div className="pointer-events-none absolute right-0 top-0 h-96 w-96 rounded-full bg-gradient-to-br from-amber-100/50 via-yellow-50/30 to-transparent blur-3xl" />

      <div className="relative z-10 grid gap-8 lg:grid-cols-12 items-center">
        {/* Left Column: Health Score, Status & Highlights */}
        <div className="lg:col-span-7 space-y-6">
          {/* Badge & Title */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 border border-amber-200/80">
              <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
              Caterpillar Fleet Copilot AI
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 border border-emerald-200/60">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {fleetStatus}
            </span>
          </div>

          {/* Hero Health Score Display */}
          <div className="flex items-baseline gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Overall Fleet Health Score
              </p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-5xl font-black tracking-tight text-slate-900">
                  {fleetHealthScore}
                </span>
                <span className="text-lg font-medium text-slate-400">/ 100</span>
                <span className="ml-2 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/60">
                  +4% vs last week
                </span>
              </div>
            </div>
          </div>

          {/* Today's Highlights Bullet List */}
          <div>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Today's Key Highlights
            </h3>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {todaysSummary.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-50/80 border border-slate-100 text-xs text-slate-700 font-medium"
                >
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{
                      backgroundColor:
                        item.type === "overdue"
                          ? "#EF4444"
                          : item.type === "idle"
                          ? "#F59E0B"
                          : "#10B981",
                    }}
                  />
                  <span className="truncate">{item.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Top Recommendation Banner */}
          <div className="rounded-xl bg-amber-50/60 border border-amber-200/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-200/60 px-2 py-0.5 rounded">
                AI Recommendation Spotlight
              </span>
              <p className="text-sm font-semibold text-slate-900 mt-1">
                {highlightedRecommendation.action || "Move Excavator CAT-4012 from Site A to Site D"}
              </p>
              <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-600">
                <span className="text-emerald-700 font-semibold">Idle Time ↓ 42%</span>
                <span>•</span>
                <span className="text-emerald-700 font-semibold">Utilization ↑ 18%</span>
                <span>•</span>
                <span className="text-amber-800 font-bold">Est. Savings: {costImpactFormatted}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActionDispatched(true)}
              className={`shrink-0 px-4 py-2.5 text-xs font-semibold rounded-lg transition-all duration-150 shadow-sm ${
                actionDispatched
                  ? "bg-emerald-600 text-white cursor-default"
                  : "bg-slate-900 text-white hover:bg-slate-800 active:scale-[0.98]"
              }`}
            >
              {actionDispatched ? "✓ Action Applied" : "Execute Relocation Plan"}
            </button>
          </div>
        </div>

        {/* Right Column: Minimalist Equipment Vector Illustration */}
        <div className="lg:col-span-5 flex justify-center">
          <EquipmentIllustration />
        </div>
      </div>
    </section>
  );
}
