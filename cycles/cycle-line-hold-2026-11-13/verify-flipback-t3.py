#!/usr/bin/env python3
"""Verify T3 flip-back distribution (IMPLEMENT-T4.md §2) from t3-probe-seed8.json.

Definition (T3): per (team, line) sequence in tick order, a flip-back is
seq[i].to == seq[i-2].to with span = tick[i] - tick[i-2] <= 150 ticks (5 s).
Span = ticks from the transition into the intermediate state to the
flip-back transition. Intermediate dwell = tick[i] - tick[i-1]: the
intermediate state is seq[i-1].to, entered at tick[i-1], exited at tick[i].

Writes nothing except stdout; used to verify the numbers recorded in
IMPLEMENT-T4.md §2 before running the §2 N-candidate A/B.
"""
import json
from collections import Counter, defaultdict

CYC = "/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-line-hold-2026-11-13"
d = json.load(open(f"{CYC}/t3-probe-seed8.json"))
tr = d["transitions"]
print("total transitions:", len(tr))

seqs = defaultdict(list)
for t in tr:
    seqs[(t["team"], t["line"])].append(t)
for k in seqs:
    seqs[k].sort(key=lambda t: t["tick"])

n_fb = 0
spans, dwells_mid = [], []
buckets = Counter()
for k, s in seqs.items():
    for i in range(2, len(s)):
        if s[i]["to"] == s[i - 2]["to"]:
            span = s[i]["tick"] - s[i - 2]["tick"]
            if span <= 150:
                n_fb += 1
                spans.append(span)
                dwells_mid.append(s[i]["tick"] - s[i - 1]["tick"])
                buckets[(span - 1) // 6 + 1] += 1  # 6-tick bucket, 1-based
print("flip-back:", n_fb, f"({100*n_fb/len(tr):.1f}%)")


def pct(vals, p):
    vals = sorted(vals)
    idx = (len(vals) - 1) * p / 100
    lo, hi = int(idx), min(int(idx) + 1, len(vals) - 1)
    return vals[lo] + (vals[hi] - vals[lo]) * (idx - lo)


for name, vals in [("span", spans), ("intermediate dwell", dwells_mid)]:
    print(f"{name}: n={len(vals)} p50={pct(vals,50):.0f} p75={pct(vals,75):.0f} "
          f"p90={pct(vals,90):.0f} p95={pct(vals,95):.0f}")
print("span buckets (6-tick):", dict(sorted(buckets.items())))
for N in [1, 4, 12, 20, 25]:
    frac = sum(1 for v in dwells_mid if v <= N * 6) / len(dwells_mid)
    print(f"flip-backs with intermediate dwell <= {N} cycles ({N*6} tick): {100*frac:.1f}%")

# Overall median dwell per line = gap between consecutive transitions, same line
gaps = []
for k, s in seqs.items():
    for i in range(1, len(s)):
        gaps.append(s[i]["tick"] - s[i - 1]["tick"])
print(f"overall dwell (all lines): median={pct(gaps,50):.0f} tick, n={len(gaps)}")
# N candidates from span percentiles: ceil(p/6)
for p in [50, 75, 90, 95]:
    import math
    print(f"span p{p} -> N=ceil({pct(spans,p):.0f}/6)={math.ceil(pct(spans,p)/6)}")
