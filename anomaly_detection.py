"""
Anomaly Detection - Isolation Forest
--------------------------------------
Unsupervised: does not use the 'anomaly_type' label to train, only to
evaluate afterward (since in production you won't have ground-truth labels).

How Isolation Forest works (quick intuition):
  It builds many random binary-split trees over the data. An outlier
  needs FEWER random splits to end up alone in a leaf than a normal
  point does, because outliers sit far from the bulk of the data on at
  least one feature. Average "path length" across all trees -> anomaly
  score. Short average path = anomalous.
"""

import pandas as pd
import numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.metrics import classification_report, confusion_matrix

df = pd.read_csv("equipment_utilization_dataset.csv")

# ----------------------------
# Feature engineering
# ----------------------------
# Isolation Forest needs numeric features. We:
#  - use engine_hours_day, idle_hours_day, rental_days directly
#  - add utilization_ratio (a derived signal that's very informative)
#  - add binary flags for missing site_id / operator_id (the
#    "Unassigned Asset" anomaly shows up here, not in the hours columns)
df["utilization_ratio"] = df["engine_hours_day"] / (
    df["engine_hours_day"] + df["idle_hours_day"] + 1e-6
)
df["site_missing"] = df["site_id"].isna().astype(int)
df["operator_missing"] = df["operator_id"].isna().astype(int)

feature_cols = [
    "engine_hours_day",
    "idle_hours_day",
    "rental_days",
    "utilization_ratio",
    "site_missing",
    "operator_missing",
]
X = df[feature_cols]

# ----------------------------
# Fit Isolation Forest
# ----------------------------
# contamination = expected proportion of outliers. In a real deployment
# you wouldn't know this exactly - start with a reasonable estimate
# (e.g. 10-15%) based on domain knowledge, or tune it later.
model = IsolationForest(
    n_estimators=200,
    contamination=0.08,
    random_state=42,
)
df["anomaly_score"] = model.fit_predict(X)          # -1 = anomaly, 1 = normal
df["anomaly_score_raw"] = model.decision_function(X)  # lower = more anomalous
df["predicted_anomaly"] = df["anomaly_score"] == -1

# ----------------------------
# Evaluate against injected ground truth
# ----------------------------
df["true_anomaly"] = df["anomaly_type"] != "Normal"

print("=== Confusion Matrix (rows=actual, cols=predicted) ===")
print(confusion_matrix(df["true_anomaly"], df["predicted_anomaly"]))
print()
print("=== Classification Report ===")
print(classification_report(df["true_anomaly"], df["predicted_anomaly"], target_names=["Normal", "Anomaly"]))

# Break down recall by anomaly type - this tells you WHICH types the
# model catches well vs poorly, which is a great hackathon demo slide.
print("=== Detection rate by anomaly type ===")
for atype in df["anomaly_type"].unique():
    if atype == "Normal":
        continue
    subset = df[df["anomaly_type"] == atype]
    caught = subset["predicted_anomaly"].sum()
    print(f"  {atype}: {caught}/{len(subset)} caught ({caught/len(subset):.0%})")

# ----------------------------
# Save flagged rows for the dashboard/demo
# ----------------------------
flagged = df[df["predicted_anomaly"]].sort_values("anomaly_score_raw")
flagged.to_csv("flagged_anomalies.csv", index=False)
print(f"\nFlagged {len(flagged)} rows -> flagged_anomalies.csv (most anomalous first)")
