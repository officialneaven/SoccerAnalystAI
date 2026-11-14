#!/usr/bin/env python3
"""Merge T4 step-0 A/B gain runs into one file (DESIGN-T4-DELTA §1).

Reads ab-t4-step0-g0.json / -g005.json / -g025.json (each: mode ab, one gain,
10 seeds 42/1..9), computes per-seed PAIRED deltas (g=0.25 minus g=0, same
seed) for the 8 play metrics, and pooled D9 (mean-of-rows, NOT pair-weighted)
per gain. Writes ab-t4-step0.json.

Usage: python3 merge-ab-t4-step0.py [cycle-dir]
"""
import json
import sys
from pathlib import Path

CYCLE = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent
METRICS = ["goals", "shots", "offsides", "fouls", "passes", "passFailed", "corners", "saves"]
# Paired-delta allowances from delta §1 (B-21 paired delta +/- ceil(pop SD per-seed at g=0)).
ALLOWANCES = {
    "goals": [-4, 2], "shots": [-8, 6], "offsides": [-6, 2], "fouls": [-8, 4],
    "passes": [-48, 93], "passFailed": [-50, 61], "corners": [-2, 1], "saves": [-2, 4],
}


def load(gain_suffix):
    with open(CYCLE / f"ab-t4-step0-{gain_suffix}.json") as f:
        return json.load(f)


def main():
    by_gain = {}
    for suffix, gain in [("g0", 0), ("g005", 0.05), ("g025", 0.25)]:
        d = load(suffix)
        rows = {r["seed"]: r for r in d["rows"]}
        assert set(rows) == {42, 1, 2, 3, 4, 5, 6, 7, 8, 9}, f"{suffix} seeds {sorted(rows)}"
        assert all(r["gPull"] == gain for r in d["rows"]), f"{suffix} gain mismatch"
        by_gain[gain] = rows

    seeds = [42, 1, 2, 3, 4, 5, 6, 7, 8, 9]
    paired = []
    for s in seeds:
        g0, g25 = by_gain[0][s], by_gain[0.25][s]
        row = {"seed": s}
        for m in METRICS:
            row[m] = g25[m] - g0[m]
        # D9 per-seed (literal; null at g=0 — vacuous, not compared)
        row["d9a_g005"] = by_gain[0.05][s].get("d9", {}).get("meanAbsEAfterPull")
        row["d9a_g025"] = g25.get("d9", {}).get("meanAbsEAfterPull")
        row["d9b_g005"] = by_gain[0.05][s].get("d9", {}).get("pctIncreased")
        row["d9b_g025"] = g25.get("d9", {}).get("pctIncreased")
        paired.append(row)

    # Paired-delta gate check
    gate = {}
    for m in METRICS:
        deltas = [r[m] for r in paired]
        lo, hi = ALLOWANCES[m]
        gate[m] = {
            "allowance": [lo, hi],
            "min": min(deltas), "max": max(deltas),
            "pass": all(lo <= v <= hi for v in deltas),
            "violations": [{"seed": r["seed"], "delta": r[m]} for r in paired if not (lo <= r[m] <= hi)],
        }

    # Pooled D9 = mean-of-rows per gain (delta §1: NOT pair-weighted)
    def pooled(gain, key):
        vals = [by_gain[gain][s].get("d9", {}).get(key) for s in seeds]
        vals = [v for v in vals if v is not None]
        return round(sum(vals) / len(vals), 3) if vals else None

    d9 = {}
    for gain in [0.05, 0.25]:
        d9[str(gain)] = {
            "meanAbsEAfterPull_pooled": pooled(gain, "meanAbsEAfterPull"),
            "pctIncreased_pooled": pooled(gain, "pctIncreased"),
        }
    per_seed_a = sum(1 for r in paired if r["d9a_g025"] is not None and r["d9a_g005"] is not None and r["d9a_g025"] <= r["d9a_g005"])
    increases = []
    for r in paired:
        if r["d9a_g025"] is not None and r["d9a_g005"] is not None and r["d9a_g025"] > r["d9a_g005"]:
            increases.append({"seed": r["seed"], "pct": round(100 * (r["d9a_g025"] - r["d9a_g005"]) / r["d9a_g005"], 2)})
    d9_gate = {
        "pooled_a_025_le_005": d9["0.25"]["meanAbsEAfterPull_pooled"] <= d9["0.05"]["meanAbsEAfterPull_pooled"],
        "per_seed_a_le_005_count": per_seed_a,
        "per_seed_a_le_005_pass": per_seed_a >= 8,
        "increases": increases,
        "increases_le_1pct_pass": all(i["pct"] <= 1.0 for i in increases),
        "pooled_b_025_le_005": d9["0.25"]["pctIncreased_pooled"] <= d9["0.05"]["pctIncreased_pooled"],
    }

    out = {
        "mode": "ab-merged-t4-step0",
        "gains": [0, 0.05, 0.25],
        "seeds": seeds,
        "paired_delta_025_minus_0": paired,
        "paired_delta_gate": gate,
        "paired_delta_all_pass": all(g["pass"] for g in gate.values()),
        "d9_pooled_mean_of_rows": d9,
        "d9_gate": d9_gate,
        "d9_all_pass": all([
            d9_gate["pooled_a_025_le_005"], d9_gate["per_seed_a_le_005_pass"],
            d9_gate["increases_le_1pct_pass"], d9_gate["pooled_b_025_le_005"],
        ]),
        "rows_by_gain": {str(g): [by_gain[g][s] for s in seeds] for g in [0, 0.05, 0.25]},
    }
    with open(CYCLE / "ab-t4-step0.json", "w") as f:
        json.dump(out, f, indent=2)
    print("paired_delta_all_pass:", out["paired_delta_all_pass"])
    print("d9_all_pass:", out["d9_all_pass"])
    print("d9 pooled:", json.dumps(d9))
    print("per-seed D9(a) 0.25<=0.05:", per_seed_a, "/10; increases:", increases)
    for m, g in gate.items():
        if not g["pass"]:
            print("FAIL", m, g["violations"])
    print("WROTE", CYCLE / "ab-t4-step0.json")


if __name__ == "__main__":
    main()
