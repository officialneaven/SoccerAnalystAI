"""L6 AMEND-E: measured bases for DELAY_M (recorded data only — no sim run).
- offside flags: d = secondLast - attackX (negative = beyond the line)
- crossings: margin distribution (how far beyond the line crossers go)
- per-second secondLast changes are NOT used: the series is contaminated
  by defender-identity switches (median drop -1.63m/s, min -25.9m — impossible
  as physical movement), so no DELAY_M basis is taken from it.
"""
import json, statistics
from collections import Counter

with open('../cycle-l5c-diag-2026-11-06/diag-l5b-raw.json') as f:
    d = json.load(f)

flags = []
for e in d['l5b']:
    flags += e['diag']['offFlags']
ds = [fl['d'] for fl in flags]
print(f"flags total: {len(flags)}")
print(f"flag d (secondLast-attackX): median={statistics.median(ds):.3f} mean={statistics.mean(ds):.3f} min={min(ds):.3f} max={max(ds):.3f}")
print(f"  |d| < 0.55m: {sum(1 for x in ds if abs(x) < 0.55)}/{len(ds)}")
print(f"  |d| < 1.0m: {sum(1 for x in ds if abs(x) < 1.0)}/{len(ds)}")
print(f"  |d| < 1.5m: {sum(1 for x in ds if abs(x) < 1.5)}/{len(ds)}")
print(f"  by receiver role: {Counter(fl['role'] for fl in flags)}")
print(f"  by runKind: {Counter(str(fl['runKind']) for fl in flags)}")
print(f"  liveRun at flag: {Counter(str(fl['liveRun']) for fl in flags)}")

cross = []
for e in d['l5b']:
    cross += e['diag']['crossings']
margins = [c['margin'] for c in cross]
def pct(xs, q):
    xs = sorted(xs)
    return xs[min(len(xs) - 1, int(q * len(xs)))]
print(f"\ncrossings total: {len(cross)}")
print(f"margin: median={statistics.median(margins):.3f} p90={pct(margins,0.90):.3f} p99={pct(margins,0.99):.3f} max={max(margins):.3f}")
for t in (0.32, 0.55, 1.0, 1.5, 2.0):
    print(f"  margin < {t}m: {sum(1 for m in margins if m < t)} ({100*sum(1 for m in margins if m < t)/len(margins):.1f}%)")
print(f"  crossings duringFlight: {Counter(str(c['duringFlight']) for c in cross)}")
print(f"  crossings by branch: {Counter(str(c['branch']) for c in cross)}")
print(f"  crossings by runKind: {Counter(str(c['runKind']) for c in cross)}")
