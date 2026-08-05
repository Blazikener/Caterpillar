export const MOCK_FLEET_INTELLIGENCE = {
  fleetHealthScore: 88,
  fleetStatus: "Operational", // Operational | Warning | Critical
  costImpactFormatted: "₹1.85 Lakhs",
  costImpactValue: 185000,
  
  todaysSummary: [
    { id: 1, text: "3 rentals become overdue today", type: "overdue" },
    { id: 2, text: "Excavator demand expected to increase tomorrow", type: "demand" },
    { id: 3, text: "2 assets have unusually high idle hours", type: "idle" },
    { id: 4, text: "1 operator is unassigned", type: "operator" }
  ],

  highlightedRecommendation: {
    id: "rec-top-1",
    title: "Relocate CAT-4012 Heavy Excavator",
    action: "Move Excavator CAT-4012 from Site A to Site D",
    rationale: "Site D demands high-capacity excavation starting tomorrow 08:00 AM while Site A is currently running at 35% utilization.",
    expectedResults: [
      { label: "Idle Time", value: "↓ 42%", isPositive: true },
      { label: "Utilization", value: "↑ 18%", isPositive: true }
    ],
    savings: "₹45,000 / week"
  },

  fleetMetrics: {
    healthScore: 88,
    utilizationPercent: 84,
    assetsActive: 112,
    idleAssets: 7,
    overdueAssets: 3,
    totalFleetSize: 122,
    maintenancePending: 4
  },

  executiveBriefing: {
    headline: "Fleet posture remains STRONG with localized idle bottlenecks in Region North.",
    overview: "Overall fleet health is at 88/100, driven by 84% active asset utilization across 12 construction sectors. Acting on 4 high-priority recommendations will unlock an estimated ₹1.85 Lakhs in weekly cost savings and prevent project delays at Site D.",
    keyTakeaways: [
      "Heavy Machinery cluster at Site A is under-utilized by 42%.",
      "High rental demand predicted in Sector 4 over the next 72 hours.",
      "Contract renewals required for 3 overdue assets to avoid penalty fees."
    ]
  },

  recommendations: [
    {
      id: "rec-1",
      title: "Move asset to another site",
      assetId: "CAT-4012",
      assetName: "CAT 336 Hydraulic Excavator",
      fromSite: "Site A (Mining North)",
      toSite: "Site D (Metro Rail)",
      description: "Transfer idle excavator from Site A to Site D to meet tomorrow's projected excavation spike.",
      priority: "HIGH",
      impact: "Idle Time ↓ 42% | Savings: ₹45,000/wk",
      category: "Relocation",
      status: "Pending"
    },
    {
      id: "rec-2",
      title: "Schedule preventive maintenance",
      assetId: "CAT-7890",
      assetName: "CAT 777G Off-Highway Truck",
      fromSite: "Site B (Quarry West)",
      toSite: "Central Workshop",
      description: "Hydraulic pressure sensor anomalies detected during heavy load operations.",
      priority: "HIGH",
      impact: "Prevents ₹1.2L Major Overhaul",
      category: "Maintenance",
      status: "Pending"
    },
    {
      id: "rec-3",
      title: "Contact customer for overdue rental",
      assetId: "CAT-1044",
      assetName: "CAT D8T Dozer",
      fromSite: "Site C (Industrial Highway)",
      toSite: "Client Account - InfraCorp",
      description: "Rental agreement ended 2 days ago. Equipment remains unreturned without extension request.",
      priority: "HIGH",
      impact: "Rental Recovery: ₹32,000",
      category: "Overdue",
      status: "Action Needed"
    },
    {
      id: "rec-4",
      title: "Assign operator to idle asset",
      assetId: "CAT-3099",
      assetName: "CAT 14M3 Motor Grader",
      fromSite: "Site A (Mining North)",
      toSite: "Operator Hub #2",
      description: "Asset idling for 8.5 consecutive hours due to missing certified operator assignment.",
      priority: "MEDIUM",
      impact: "Unlocks 100% Shift Uptime",
      category: "Dispatch",
      status: "Pending"
    },
    {
      id: "rec-5",
      title: "Optimize fuel consumption routing",
      assetId: "CAT-5021",
      assetName: "CAT 988K Wheel Loader",
      fromSite: "Site E (Port Extension)",
      toSite: "Site E (Port Extension)",
      description: "Engine telemetry shows excessive low-speed transport cycles between loading docks.",
      priority: "LOW",
      impact: "Fuel Efficiency ↑ 14%",
      category: "Optimization",
      status: "Suggested"
    }
  ],

  priorityActions: [
    {
      id: "act-1",
      urgency: "HIGH",
      title: "Rental overdue - CAT D8T Dozer (CAT-1044)",
      subtitle: "Site C • Exceeded contract by 48 hours",
      time: "Immediate",
      actionText: "Call Client / Send Notice"
    },
    {
      id: "act-2",
      urgency: "HIGH",
      title: "Critical Telemetry Fault - Hydraulic Sensor (CAT-7890)",
      subtitle: "Site B • Risk of catastrophic pump wear",
      time: "Within 2 Hours",
      actionText: "Issue Maintenance Order"
    },
    {
      id: "act-3",
      urgency: "MEDIUM",
      title: "Asset idle for 8.5 hours (CAT-3099 Grader)",
      subtitle: "Site A • Unassigned operator shift",
      time: "Today 14:00",
      actionText: "Assign Operator"
    },
    {
      id: "act-4",
      urgency: "MEDIUM",
      title: "Confirm Site D Relocation Plan (CAT-4012)",
      subtitle: "Dispatch flatbed transport carrier",
      time: "Today 17:00",
      actionText: "Approve Dispatch"
    },
    {
      id: "act-5",
      urgency: "LOW",
      title: "Demand increase expected tomorrow in Sector 4",
      subtitle: "Prepare 2 backup wheel loaders for deployment",
      time: "Tomorrow 08:00 AM",
      actionText: "Pre-allocate Fleet"
    }
  ],

  savingsImpact: {
    totalPotentialSavingsFormatted: "₹1.85 Lakhs",
    totalPotentialSavingsValue: 185000,
    breakdown: [
      {
        id: "sav-1",
        label: "Potential Rental Recovery",
        amountFormatted: "₹65,000",
        amountValue: 65000,
        percentage: 35,
        description: "Revenue recovered from overdue extensions & late return penalties",
        color: "var(--accent)"
      },
      {
        id: "sav-2",
        label: "Idle Cost Reduction",
        amountFormatted: "₹48,000",
        amountValue: 48000,
        percentage: 26,
        description: "Elimination of wasted fuel & unassigned operator standing hours",
        color: "var(--status-active)"
      },
      {
        id: "sav-3",
        label: "Late Return Prevention",
        amountFormatted: "₹72,000",
        amountValue: 72000,
        percentage: 39,
        description: "Avoiding client SLA breach liquidated damages through proactive notices",
        color: "var(--status-idle)"
      }
    ]
  }
};
