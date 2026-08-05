"""
Synthetic Equipment Utilization Dataset Generator (v2)
--------------------------------------------------------
Generates equipment rental/usage records spanning ~9 months with:
  1. A baked-in SEASONAL DEMAND PATTERN (so forecasting has a real signal
     to learn instead of pure noise) - construction demand peaks in
     certain months and dips in others, modeled as a ~90-day cycle plus
     slow growth trend plus weekday/weekend effect.
  2. 12-14% injected anomalies across 3 types.
  3. A daily aggregated demand table (for the forecasting task) derived
     from how many rentals are "active" on each calendar day.

Outputs:
  - equipment_utilization_dataset.csv   (row-level, for anomaly/underutilization)
  - daily_demand.csv                    (aggregated, for forecasting)
"""

import pandas as pd
import numpy as np
import random
from datetime import datetime, timedelta

# ----------------------------
# Config
# ----------------------------
SEED = 42
random.seed(SEED)
np.random.seed(SEED)

N_ROWS = 480
ANOMALY_FRACTION = 0.08
DATE_SPAN_DAYS = 270  # ~9 months

EQUIPMENT_TYPES = [
    "Excavator", "Bulldozer", "Crane", "Forklift",
    "Backhoe Loader", "Skid Steer Loader", "Dump Truck", "Compactor"
]

n_equipment = 60
n_sites = 15
n_operators = 40

equipment_ids = [f"EQ-{i:04d}" for i in range(1, n_equipment + 1)]
equipment_type_map = {eid: random.choice(EQUIPMENT_TYPES) for eid in equipment_ids}
site_ids = [f"SITE-{i:03d}" for i in range(1, n_sites + 1)]
operator_ids = [f"OP-{i:03d}" for i in range(1, n_operators + 1)]

end_date = datetime.today().date()
start_date = end_date - timedelta(days=DATE_SPAN_DAYS)
all_days = [start_date + timedelta(days=i) for i in range(DATE_SPAN_DAYS + 1)]

# ----------------------------
# Seasonal demand curve
# ----------------------------
def seasonal_weight(day):
    t = (day - start_date).days
    trend = 1 + 0.0015 * t
    seasonal = 1 + 0.6 * np.sin(2 * np.pi * t / 90)
    weekday_factor = 0.6 if day.weekday() >= 5 else 1.0
    return max(trend * seasonal * weekday_factor, 0.05)

weights = np.array([seasonal_weight(d) for d in all_days])
weights = weights / weights.sum()


def random_checkin_date():
    return np.random.choice(all_days, p=weights)


def build_normal_row(row_id):
    check_in = random_checkin_date()
    rental_days = int(np.clip(np.random.normal(loc=7, scale=4), 1, 30))
    check_out = check_in + timedelta(days=rental_days)

    engine_hours_day = round(np.clip(np.random.normal(loc=6.5, scale=2.0), 1.5, 12), 2)
    idle_hours_day = round(np.clip(np.random.normal(loc=2.0, scale=1.2), 0, 6), 2)

    return {
        "equipment_id": random.choice(equipment_ids),
        "type": None,
        "site_id": random.choice(site_ids),
        "check_in_date": check_in,
        "check_out_date": check_out,
        "engine_hours_day": engine_hours_day,
        "idle_hours_day": idle_hours_day,
        "rental_days": rental_days,
        "operator_id": random.choice(operator_ids),
        "anomaly_type": "Normal",
    }


def inject_zero_engine_usage(row):
    row["engine_hours_day"] = 0.0
    row["idle_hours_day"] = round(np.random.uniform(8.1, 16), 2)
    row["rental_days"] = int(np.random.randint(16, 31))
    row["check_out_date"] = row["check_in_date"] + timedelta(days=int(row["rental_days"]))
    row["anomaly_type"] = "Zero Engine Usage"
    return row


def inject_unassigned_asset(row):
    row["site_id"] = None
    row["operator_id"] = None
    row["idle_hours_day"] = round(np.random.uniform(5.1, 14), 2)
    row["engine_hours_day"] = round(np.random.uniform(0, 3), 2)
    row["anomaly_type"] = "Unassigned Asset"
    return row


def inject_severe_underutilization(row):
    row["engine_hours_day"] = round(np.random.uniform(0, 0.99), 2)
    row["idle_hours_day"] = round(np.random.uniform(10.1, 18), 2)
    row["anomaly_type"] = "Severe Underutilization"
    return row


ANOMALY_INJECTORS = [
    inject_zero_engine_usage,
    inject_unassigned_asset,
    inject_severe_underutilization,
]

# ----------------------------
# Build row-level dataset
# ----------------------------
rows = [build_normal_row(i) for i in range(N_ROWS)]
df = pd.DataFrame(rows)
df["type"] = df["equipment_id"].map(equipment_type_map)

n_anomalies = int(round(N_ROWS * ANOMALY_FRACTION))
anomaly_indices = np.random.choice(df.index, size=n_anomalies, replace=False)
splits = np.array_split(anomaly_indices, 3)

for injector, idx_group in zip(ANOMALY_INJECTORS, splits):
    for idx in idx_group:
        updated = injector(df.loc[idx].to_dict())
        for col, val in updated.items():
            df.at[idx, col] = val

df["check_in_date"] = pd.to_datetime(df["check_in_date"])
df["check_out_date"] = pd.to_datetime(df["check_out_date"])

mask_normal = df["anomaly_type"] == "Normal"
df.loc[mask_normal, "rental_days"] = (
    df.loc[mask_normal, "check_out_date"] - df.loc[mask_normal, "check_in_date"]
).dt.days

df_out = df.copy()
df_out["check_in_date"] = df_out["check_in_date"].dt.strftime("%Y-%m-%d")
df_out["check_out_date"] = df_out["check_out_date"].dt.strftime("%Y-%m-%d")
df_out = df_out.sample(frac=1, random_state=SEED).reset_index(drop=True)
df_out = df_out[[
    "equipment_id", "type", "site_id", "check_in_date", "check_out_date",
    "engine_hours_day", "idle_hours_day", "rental_days", "operator_id", "anomaly_type",
]]
df_out.to_csv("equipment_utilization_dataset.csv", index=False)

# ----------------------------
# Build daily aggregated demand table (for forecasting)
# ----------------------------
active = df[df["anomaly_type"] == "Normal"][["check_in_date", "check_out_date"]]

demand_records = []
for day in all_days:
    day_ts = pd.Timestamp(day)
    active_count = ((active["check_in_date"] <= day_ts) & (active["check_out_date"] >= day_ts)).sum()
    demand_records.append({"date": day_ts.strftime("%Y-%m-%d"), "active_rentals": int(active_count)})

daily_demand = pd.DataFrame(demand_records)
daily_demand.to_csv("daily_demand.csv", index=False)

# ----------------------------
# Summary
# ----------------------------
print(f"Row-level dataset: {len(df_out)} rows -> equipment_utilization_dataset.csv")
print(f"Anomalies: {n_anomalies} ({n_anomalies/len(df_out):.1%})")
print(df_out["anomaly_type"].value_counts())
print(f"\nDaily demand table: {len(daily_demand)} days -> daily_demand.csv")
print(daily_demand["active_rentals"].describe())
