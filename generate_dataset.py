"""Generate daily, site-aware synthetic telematics and demand data.

Outputs:
  - equipment_utilization_dataset.csv: one active equipment record per day
  - daily_demand.csv: zero-filled daily demand for every site/equipment type
"""

from datetime import datetime, timedelta

import numpy as np
import pandas as pd


SEED = 42
RNG = np.random.default_rng(SEED)
DATE_SPAN_DAYS = 270
N_EQUIPMENT = 120
N_SITES = 8
ANOMALY_FRACTION = 0.08

EQUIPMENT_TYPES = [
    "Excavator", "Bulldozer", "Crane", "Forklift",
    "Backhoe Loader", "Skid Steer Loader", "Dump Truck", "Compactor",
]

end_date = datetime.today().date()
start_date = end_date - timedelta(days=DATE_SPAN_DAYS)
all_days = [start_date + timedelta(days=offset) for offset in range(DATE_SPAN_DAYS + 1)]
site_ids = [f"SITE-{number:03d}" for number in range(1, N_SITES + 1)]
operator_ids = [f"OP-{number:03d}" for number in range(1, 91)]

# Keep an even fleet mix so every equipment type can appear at every site.
equipment = pd.DataFrame({
    "equipment_id": [f"EQ-{number:04d}" for number in range(1, N_EQUIPMENT + 1)],
    "type": [equipment_type for equipment_type in EQUIPMENT_TYPES for _ in range(N_EQUIPMENT // len(EQUIPMENT_TYPES))],
})
equipment_by_type = {
    equipment_type: equipment.loc[equipment["type"] == equipment_type, "equipment_id"].to_numpy()
    for equipment_type in EQUIPMENT_TYPES
}

# Each site/type pair has a different normal workload, making the site forecasts meaningful.
site_type_baseline = {
    (site_id, equipment_type): RNG.uniform(0.45, 0.80)
    for site_id in site_ids
    for equipment_type in EQUIPMENT_TYPES
}


def demand_multiplier(day):
    """90-day seasonality, gradual growth, and a lower weekend workload."""
    day_index = (day - start_date).days
    trend = 1 + (0.0012 * day_index)
    seasonal = 1 + (0.45 * np.sin(2 * np.pi * day_index / 90))
    weekday = 0.62 if day.weekday() >= 5 else 1.0
    return trend * seasonal * weekday


def choose_daily_assignments(day):
    """Assign each active asset to at most one site for the current day."""
    multiplier = demand_multiplier(day)
    assignments = []

    for equipment_type, fleet in equipment_by_type.items():
        requested = []
        for site_id in site_ids:
            average = site_type_baseline[(site_id, equipment_type)] * multiplier
            requested.append(max(0, int(round(RNG.normal(average, 0.45)))))

        # A machine cannot be at two sites on the same day.
        requested = np.array(requested)
        if requested.sum() > len(fleet):
            requested = np.floor(requested * len(fleet) / requested.sum()).astype(int)

        active_equipment = RNG.choice(fleet, size=int(requested.sum()), replace=False)
        cursor = 0
        for site_id, active_count in zip(site_ids, requested):
            for equipment_id in active_equipment[cursor:cursor + active_count]:
                assignments.append((equipment_id, equipment_type, site_id))
            cursor += active_count

    return assignments


rows = []
previous_assignment = {}
for day in all_days:
    for equipment_id, equipment_type, site_id in choose_daily_assignments(day):
        previous = previous_assignment.get(equipment_id)
        if previous and previous["site_id"] == site_id and previous["date"] == day - timedelta(days=1):
            check_in_date = previous["check_in_date"]
            rental_days = previous["rental_days"] + 1
        else:
            check_in_date = day
            rental_days = 1

        previous_assignment[equipment_id] = {
            "site_id": site_id,
            "date": day,
            "check_in_date": check_in_date,
            "rental_days": rental_days,
        }
        rows.append({
            "date": day,
            "equipment_id": equipment_id,
            "type": equipment_type,
            "site_id": site_id,
            "check_in_date": check_in_date,
            "check_out_date": day,
            "engine_hours_day": round(float(np.clip(RNG.normal(6.5, 2.0), 1.5, 12)), 2),
            "idle_hours_day": round(float(np.clip(RNG.normal(2.0, 1.2), 0, 6)), 2),
            "rental_days": rental_days,
            "operator_id": RNG.choice(operator_ids),
            "anomaly_type": "Normal",
        })

telemetry = pd.DataFrame(rows)
telemetry["date"] = pd.to_datetime(telemetry["date"])
telemetry["check_in_date"] = pd.to_datetime(telemetry["check_in_date"])
telemetry["check_out_date"] = pd.to_datetime(telemetry["check_out_date"])

# Inject an exactly 8% mix of daily operational anomalies.
anomaly_count = int(round(len(telemetry) * ANOMALY_FRACTION))
anomaly_indices = RNG.choice(telemetry.index, size=anomaly_count, replace=False)
for anomaly_type, index_group in zip(
    ["Zero Engine Usage", "Unassigned Asset", "Severe Underutilization"],
    np.array_split(anomaly_indices, 3),
):
    if anomaly_type == "Zero Engine Usage":
        telemetry.loc[index_group, "engine_hours_day"] = 0.0
        telemetry.loc[index_group, "idle_hours_day"] = RNG.uniform(8.1, 16, len(index_group)).round(2)
        telemetry.loc[index_group, "rental_days"] = RNG.integers(16, 31, len(index_group))
        telemetry.loc[index_group, "check_in_date"] = telemetry.loc[index_group, "date"] - pd.to_timedelta(
            telemetry.loc[index_group, "rental_days"] - 1, unit="D"
        )
    elif anomaly_type == "Unassigned Asset":
        telemetry.loc[index_group, ["site_id", "operator_id"]] = None
        telemetry.loc[index_group, "engine_hours_day"] = RNG.uniform(0, 3, len(index_group)).round(2)
        telemetry.loc[index_group, "idle_hours_day"] = RNG.uniform(5.1, 14, len(index_group)).round(2)
    else:
        telemetry.loc[index_group, "engine_hours_day"] = RNG.uniform(0, 0.99, len(index_group)).round(2)
        telemetry.loc[index_group, "idle_hours_day"] = RNG.uniform(10.1, 18, len(index_group)).round(2)
    telemetry.loc[index_group, "anomaly_type"] = anomaly_type

# Aggregate directly from daily telemetry. Reindexing retains zero-demand days,
# which are necessary for time-series lag and rolling features.
demand = (
    telemetry.dropna(subset=["site_id"])
    .groupby(["date", "site_id", "type"], as_index=False)["equipment_id"]
    .nunique()
    .rename(columns={"type": "equipment_type", "equipment_id": "active_rentals"})
)
demand_index = pd.MultiIndex.from_product(
    [pd.to_datetime(all_days), site_ids, EQUIPMENT_TYPES],
    names=["date", "site_id", "equipment_type"],
)
daily_demand = (
    demand.set_index(["date", "site_id", "equipment_type"])
    .reindex(demand_index, fill_value=0)
    .reset_index()
)
daily_demand["active_rentals"] = daily_demand["active_rentals"].astype(int)

telemetry = telemetry.sort_values(["date", "equipment_id"]).reset_index(drop=True)
telemetry["date"] = telemetry["date"].dt.strftime("%Y-%m-%d")
telemetry["check_in_date"] = telemetry["check_in_date"].dt.strftime("%Y-%m-%d")
telemetry["check_out_date"] = telemetry["check_out_date"].dt.strftime("%Y-%m-%d")
telemetry.to_csv("equipment_utilization_dataset.csv", index=False)
daily_demand["date"] = daily_demand["date"].dt.strftime("%Y-%m-%d")
daily_demand.to_csv("daily_demand.csv", index=False)

print(f"Daily telemetry records: {len(telemetry):,}")
print(f"Injected anomalies: {anomaly_count:,} ({anomaly_count / len(telemetry):.1%})")
print(telemetry["anomaly_type"].value_counts())
print(f"Site/type daily demand rows: {len(daily_demand):,}")
