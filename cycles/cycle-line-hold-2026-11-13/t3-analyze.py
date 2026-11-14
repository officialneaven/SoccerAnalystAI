#!/usr/bin/env python3
"""T3 analysis for cycle-line-hold-2026-11-13 (MEASURE-LINE-HOLD.md evidence).

Reads (no sim re-runs):
  - ab-linehold.json / ab-baseline.json / b21.json (10-seed A/B + B-21)
  - t3-probe-seed8.json (single-seed probe: transitions, sampleAgg, summaries,
    phaseWarnings, switches — seed 8, g_pull=0)
  - viewer-3d/timelines/mu-ars-full-seed8-l5c.json (deployed timeline, line-hold engine)
  - cycles/.../mu-ars-full-seed8-p1s7-live-backup-20261113.json (pre-orbit P1 timeline)

Writes human-readable tables to stdout (captured into the report).
Scope per QC round 7 (audit_7.md, FAIL): P1, P4, P4b, D1-D8 only.
  - P2/P3: NOT measurable (0 predictions) — reported as such, never hit-rate 0.
  - D9: reported as DRIFT PROXY only (F-04); no gain chosen.
  - Set-piece windows flagged/excluded (F-09, no frozen flag).
  - Rest-defence breaks read from transitions (F-08, no separate warning).
  - Flicker measured (OF-4, N=1 cycle, no hysteresis).
  - §3.8 matrix = EXPECTED rest state for comparison (not code output);
    the actual-vs-matrix comparison for P1 is defined explicitly below.

Conventions (stated, not hidden):
  - Frame phase label = possessing team's phase. Attacking team per frame
    = ball x sign (MU attacks +x; ball x>0 -> MU attacking, ARS defending).
  - Defending team's phase bucket: opp. organised_attack/progression/build_up
    -> organised_defence; opp. attacking_transition -> defensive_transition
    (approximation: the whole transition window is bucketed as such).
  - Home frame: MU x = frame_x + 55, y = frame_z + 34; ARS mirrored
    x' = 55 - frame_x, y' = 34 - frame_z (anchorFor mirrors x AND y).
  - Channels (PROXY bands, B-22 BLANK): T y<18, TG 18-30, G 30-38, PG 38-50, P >50.
  - Rest length per line = distance between §1.1 anchors (proxy for L0; L0 proper
    is BLANK B-01 — ratios vs anchor length are diagnostics, not L0 ratios).
  - Stand = speed_m_s < 0.5 (same threshold as the exporter's locomotion).
  - Set-piece window = [event_t, event_t+10s] after free_kick/corner/throw_in/
    goal_kick/kickoff events; excluded from phase shape stats, counted separately.
"""
import json, math
from collections import Counter, defaultdict

ROOT = "/home/hatch/workspace/SoccerAnalystAI"
CYC = ROOT + "/cycles/cycle-line-hold-2026-11-13"

# --- §1.1 anchors (home frame) + slot mapping ---------------------------------
ANCHOR = {
    "GK": (5, 34), "LB": (25, 10), "LCB": (24, 26), "RCB": (24, 42),
    "RB": (25, 58), "LDM": (38, 34), "RDM": (52, 34), "LW": (65, 12),
    "CAM": (65, 34), "RW": (65, 56), "ST": (80, 34),
}
# display position -> slot (DC left/right assigned dynamically by mean y)
POS2SLOT = {"GK": "GK", "DL": "LB", "DR": "RB", "DM": "LDM", "MC": "RDM",
            "AML": "LW", "AMC": "CAM", "AMR": "RW", "STC": "ST"}
LINES21 = [
    ("GK", "LCB"), ("GK", "RCB"), ("LB", "LCB"), ("LCB", "RCB"), ("RCB", "RB"),
    ("LB", "LDM"), ("LCB", "LDM"), ("RCB", "RDM"), ("RB", "RDM"), ("LDM", "RDM"),
    ("LDM", "CAM"), ("RDM", "CAM"), ("LB", "LW"), ("RB", "RW"), ("LDM", "LW"),
    ("RDM", "RW"), ("CAM", "LW"), ("CAM", "ST"), ("CAM", "RW"), ("LW", "ST"),
    ("ST", "RW"),
]
TRIANGLES = {  # §1.3 rest areas (m^2)
    ("GK", "LCB", "RCB"): 152, ("LB", "LCB", "LDM"): 116, ("RCB", "RDM", "RB"): 228,
    ("CAM", "LW", "ST"): 165, ("LDM", "RDM", "CAM"): 0, ("LDM", "LW", "LB"): 467,
    ("RDM", "RW", "RB"): 453, ("RDM", "CAM", "RW"): 143, ("CAM", "ST", "RW"): 165,
    ("LDM", "CAM", "LW"): 297,
}
REST_DEF_BOX = [("LCB", "RCB"), ("LCB", "LDM"), ("RCB", "RDM"), ("LDM", "RDM")]


def dist(a, b):
    return math.hypot(a[0] - b[0], a[1] - b[1])


def tri_area(a, b, c):
    return abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2


def hull_area(pts):
    """Monotone chain convex hull area (m^2)."""
    pts = sorted(set(pts))
    if len(pts) < 3:
        return 0.0

    def cross(o, a, b):
        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])

    lower = []
    for p in pts:
        while len(lower) >= 2 and cross(lower[-2], lower[-1], p) <= 0:
            lower.pop()
        lower.append(p)
    upper = []
    for p in reversed(pts):
        while len(upper) >= 2 and cross(upper[-2], upper[-1], p) <= 0:
            upper.pop()
        upper.append(p)
    hull = lower[:-1] + upper[:-1]
    return abs(sum(hull[i][0] * hull[(i + 1) % len(hull)][1] - hull[(i + 1) % len(hull)][0] * hull[i][1]
                   for i in range(len(hull))) / 2)


def chan(y):
    if y < 18:
        return "T"
    if y < 30:
        return "TG"
    if y < 38:
        return "G"
    if y < 50:
        return "PG"
    return "P"


def load(p):
    with open(p) as f:
        return json.load(f)


# --- A. A/B + B-21 aggregates ---------------------------------------------------
ab = load(f"{CYC}/ab-linehold.json")
ab0 = load(f"{CYC}/ab-baseline.json")
b21 = load(f"{CYC}/b21.json")
print("=== A. A/B 10 SEED: summaryByPhase (totals across 10 matches) ===")
agg = defaultdict(lambda: {"cycles": 0, "transitions": 0, "breaks": 0, "p4b": 0})
for r in ab["rows"]:
    for k, v in r["lineHold"]["summaryByPhase"].items():
        for f in agg[k]:
            agg[k][f] += v[f]
for k in sorted(agg):
    v = agg[k]
    print(f"{k:32s} cycles={v['cycles']:6d} transitions={v['transitions']:7d} "
          f"breaks={v['breaks']:4d} ({100*v['breaks']/max(v['transitions'],1):.2f}% of transitions) p4b={v['p4b']}")
tot_breaks = sum(v["breaks"] for v in agg.values())
tot_trans = sum(v["transitions"] for v in agg.values())
print(f"TOTAL breaks={tot_breaks} transitions={tot_trans} break-rate={100*tot_breaks/tot_trans:.2f}%")
print("--- breaks share by phase ---")
by_phase = defaultdict(int)
for k, v in agg.items():
    by_phase[k.split(":")[1]] += v["breaks"]
for k, v in sorted(by_phase.items(), key=lambda x: -x[1]):
    print(f"  {k:24s} {v:4d} ({100*v/tot_breaks:.1f}%)")
print("--- d9 (DRIFT PROXY per QC F-04 — mean |e| over ALL samples, NOT post-pull) ---")
for r in ab["rows"]:
    d = r["d9"]
    print(f"  seed {r['seed']:2d}: meanAbsE={d['meanAbsE']:.3f} m  blank={d['blankSamples']}  "
          f"pctIncreased={d['pctIncreased']}% (pairs {d['incPairs']}/{d['totalPairs']})")
print("--- runLog (10 seeds) ---")
for r in ab["rows"]:
    print(f"  seed {r['seed']:2d}: entries={r['runLog']['entries']} openAtEnd={r['runLog']['openAtEnd']} "
          f"capCloses={r['runLog']['capCloses']} byReason={r['runLog']['byReason']}")
print("--- B-21 D9 by gain (pooled, drift proxy) ---")
for g, v in sorted(b21["summary"]["d9ByGain"].items(), key=lambda x: float(x[0])):
    print(f"  g={g:>4}: meanAbsE={v['meanAbsE']:.3f} pctIncreased={v['pctIncreased']}% "
          f"blankSamples={v['blankSamples']}")

# --- B. Probe (seed 8): P4 per line/phase, D5, D6, D7, D8, flicker, rest-defence ---
probe = load(f"{CYC}/t3-probe-seed8.json")
trans = probe["transitions"]
summ = probe["summaries"]
print("\n=== B1. P4: breaks per line, seed 8 (probe) ===")
br_line = Counter()
br_line_phase = Counter()
tr_line = Counter()
for t in trans:
    tr_line[t["line"]] += 1
    if t["to"] == "NGẮT-đứt":
        br_line[t["line"]] += 1
        br_line_phase[(t["team"], t["line"])] += 1
print(f"total transitions={len(trans)}  breaks(NGẮT-đứt)={sum(br_line.values())} "
      f"break-rate={100*sum(br_line.values())/len(trans):.2f}%")
print("breaks by line (both teams):")
for line, n in br_line.most_common():
    print(f"  {line:14s} {n:4d}  (transitions {tr_line[line]:5d}, rate {100*n/max(tr_line[line],1):.2f}%)")
print("breaks by team+line (top 12):")
for (team, line), n in br_line_phase.most_common(12):
    print(f"  {team} {line:14s} {n:4d}")
# phase per transition: nearest summary (same team, tick <= transition tick)
phase_at = {}
for s in summ:
    phase_at[(s["team"], s["tick"])] = s["phase"]
trans_sorted = sorted(trans, key=lambda t: t["tick"])
# build per-team phase timeline from summaries (1 Hz, ticks are 30/s)
import bisect
sum_ticks = {}
for s in summ:
    sum_ticks.setdefault(s["team"], set()).add(s["tick"])
sum_ticks = {k: sorted(v) for k, v in sum_ticks.items()}
sum_phase = {(s["team"], s["tick"]): s["phase"] for s in summ}


def phase_of(team, tick):
    ts = sum_ticks[team]
    i = bisect.bisect_right(ts, tick) - 1
    return sum_phase[(team, ts[i])] if i >= 0 else "unknown"


br_lp = Counter()
for t in trans:
    if t["to"] == "NGẮT-đứt":
        br_lp[(phase_of(t["team"], t["tick"]), t["line"])] += 1
print("breaks by phase x line (top 15):")
for (ph, line), n in br_lp.most_common(15):
    print(f"  {ph:24s} {line:14s} {n:4d}")
print("--- rest-defence box lines during ATTACK phases (F-08: no separate warning) ---")
rd_att = Counter()
rd_all = Counter()
for t in trans:
    if t["to"] == "NGẮT-đứt":
        a, b = t["line"].split("—")
        if (a, b) in REST_DEF_BOX or (b, a) in REST_DEF_BOX:
            rd_all[(t["team"], t["line"])] += 1
            if phase_of(t["team"], t["tick"]) in ("organised_attack", "progression", "attacking_transition"):
                rd_att[(t["team"], t["line"])] += 1
print("  box-line breaks while OWN team attacking (rest-defence should hold):")
for (team, line), n in sorted(rd_att.items(), key=lambda x: -x[1]):
    print(f"    {team} {line:14s} {n:4d}")
print(f"  total box-line breaks (all phases): {sum(rd_all.values())}")

print("\n=== B2. D5: time-in-state per phase (samples, probe sampleAgg) ===")
agg5 = probe["sampleAgg"]
ph_state = defaultdict(Counter)
line_state = defaultdict(Counter)
for key, v in agg5.items():
    team, phase, line, state = key.split("|")
    ph_state[phase][state] += v["n"]
    line_state[line][state] += v["n"]
for ph in sorted(ph_state):
    tot = sum(ph_state[ph].values())
    parts = "  ".join(f"{s}={100*n/tot:.1f}%" for s, n in ph_state[ph].most_common())
    print(f"  {ph:24s} n={tot:7d}  {parts}")
print("state share by line (worst 6 by NGẮT-đứt share):")
rows = []
for line, c in line_state.items():
    tot = sum(c.values())
    rows.append((100 * c.get("NGẮT-đứt", 0) / tot, line, tot, c))
for rate, line, tot, c in sorted(rows, reverse=True)[:6]:
    parts = "  ".join(f"{s}={100*n/tot:.1f}%" for s, n in c.most_common())
    print(f"  {line:14s} n={tot:7d}  {parts}")

print("\n=== B2b. D1 (module view): mean line length per phase, from sampleAgg lenMean ===")
def restlen(line):
    a, b = line.split("—")
    return dist(ANCHOR[a], ANCHOR[b])  # any line, incl. phase lines GK—LDM/RDM
len_agg = defaultdict(lambda: [0.0, 0])
for key, v in agg5.items():
    team, phase, line, state = key.split("|")
    len_agg[(phase, line)][0] += v["lenMean"] * v["n"]
    len_agg[(phase, line)][1] += v["n"]
for ph in ("build_up", "progression", "organised_attack", "attacking_transition",
           "organised_defence", "defensive_transition"):
    rows = []
    for (p2, line), (s, n) in len_agg.items():
        if p2 == ph and n > 0:
            rl = restlen(line)
            rows.append((abs(s / n / rl - 1), line, s / n, rl))
    rows.sort(reverse=True)
    print(f"  -- {ph} worst drift vs anchor rest length (top 4) --")
    for d, ln, m, r in rows[:4]:
        print(f"    {ln:12s} mean={m:5.1f} rest={r:5.1f} ratio={m/r:.2f} drift={100*d:.0f}%")

print("\n=== B2c. D5 vs matrix §3.8: share of samples in the EXPECTED rest state ===")
MATRIX = {  # §3.8 rest states; '*' = role-dependent (any non-NGẮT counts as match)
    "build_up": {"GK—LCB": "G", "GK—RCB": "G", "LB—LCB": "C", "LCB—RCB": "C", "RCB—RB": "C",
        "LB—LDM": "C", "LCB—LDM": "G", "RCB—RDM": "C", "RB—RDM": "C", "LDM—RDM": "C",
        "LDM—CAM": "C", "RDM—CAM": "G", "LB—LW": "C", "RB—RW": "C", "LDM—LW": "C",
        "RDM—RW": "G", "CAM—LW": "G", "CAM—ST": "G", "CAM—RW": "G", "LW—ST": "G",
        "ST—RW": "G", "GK—LDM": "K", "LDM—RCB": "K", "GK—RDM": "N", "RDM—LCB": "N"},
    "progression": {"GK—LCB": "C", "GK—RCB": "C", "LB—LCB": "G", "LCB—RCB": "G", "RCB—RB": "G",
        "LB—LDM": "G", "LCB—LDM": "C", "RCB—RDM": "C", "RB—RDM": "G", "LDM—RDM": "G",
        "LDM—CAM": "H", "RDM—CAM": "H", "LB—LW": "H", "RB—RW": "H", "LDM—LW": "G",
        "RDM—RW": "G", "CAM—LW": "G", "CAM—ST": "G", "CAM—RW": "G", "LW—ST": "G",
        "ST—RW": "G", "GK—LDM": "N", "LDM—RCB": "N", "GK—RDM": "N", "RDM—LCB": "N"},
    "organised_attack": {"GK—LCB": "C", "GK—RCB": "C", "LB—LCB": "C", "LCB—RCB": "G", "RCB—RB": "C",
        "LB—LDM": "C", "LCB—LDM": "C", "RCB—RDM": "C", "RB—RDM": "C", "LDM—RDM": "G",
        "LDM—CAM": "C", "RDM—CAM": "C", "LB—LW": "H", "RB—RW": "H", "LDM—LW": "C",
        "RDM—RW": "C", "CAM—LW": "H", "CAM—ST": "H", "CAM—RW": "H", "LW—ST": "H",
        "ST—RW": "H", "GK—LDM": "N", "LDM—RCB": "N", "GK—RDM": "N", "RDM—LCB": "N"},
    "organised_defence": {"GK—LCB": "G", "GK—RCB": "G", "LB—LCB": "G", "LCB—RCB": "G", "RCB—RB": "G",
        "LB—LDM": "G", "LCB—LDM": "G", "RCB—RDM": "G", "RB—RDM": "G", "LDM—RDM": "G",
        "LDM—CAM": "N", "RDM—CAM": "N", "LB—LW": "H", "RB—RW": "H", "LDM—LW": "G",
        "RDM—RW": "G", "CAM—LW": "C", "CAM—ST": "G", "CAM—RW": "C", "LW—ST": "C",
        "ST—RW": "C", "GK—LDM": "N", "LDM—RCB": "N", "GK—RDM": "N", "RDM—LCB": "N"},
    "defensive_transition": {"GK—LCB": "G", "GK—RCB": "G", "LB—LCB": "G", "LCB—RCB": "G", "RCB—RB": "G",
        "LB—LDM": "C*", "LCB—LDM": "G", "RCB—RDM": "G", "RB—RDM": "C*", "LDM—RDM": "G",
        "LDM—CAM": "C*", "RDM—CAM": "C*", "LB—LW": "H*", "RB—RW": "H*", "LDM—LW": "*",
        "RDM—RW": "*", "CAM—LW": "H*", "CAM—ST": "G", "CAM—RW": "H*", "LW—ST": "G",
        "ST—RW": "G", "GK—LDM": "N", "LDM—RCB": "N", "GK—RDM": "N", "RDM—LCB": "N"},
    "attacking_transition": {"GK—LCB": "G", "GK—RCB": "G", "LB—LCB": "G", "LCB—RCB": "G", "RCB—RB": "G",
        "LB—LDM": "G", "LCB—LDM": "G", "RCB—RDM": "G", "RB—RDM": "G", "LDM—RDM": "C",
        "LDM—CAM": "C", "RDM—CAM": "C", "LB—LW": "C", "RB—RW": "C", "LDM—LW": "C",
        "RDM—RW": "C", "CAM—LW": "C", "CAM—ST": "C", "CAM—RW": "C", "LW—ST": "C",
        "ST—RW": "C", "GK—LDM": "N", "LDM—RCB": "N", "GK—RDM": "N", "RDM—LCB": "N"},
}
STATE2LETTER = {"GIỮ": "G", "CĂNG": "C", "CHÙNG": "H", "KÍCH HOẠT": "K",
                "NGẮT-rest": "N", "NGẮT-phase": "N", "NGẮT-đứt": "D"}
# NOTE (verified vs sampleAgg): phase lines outside build-up log NGẮT-phase,
# N-rest permanent lines (LDM—CAM/RDM—CAM in organised_defence) log NGẮT-rest
# (7.0% of organised_defence samples ≈ 2/25 lines). Both are matrix N.
for ph in ("build_up", "progression", "organised_attack", "attacking_transition",
           "organised_defence", "defensive_transition"):
    tot = match = ngat = 0
    worst = Counter()
    for key, v in agg5.items():
        team, p2, line, state = key.split("|")
        if p2 != ph or line not in MATRIX[ph]:
            continue
        n = v["n"]
        tot += n
        exp = MATRIX[ph][line]
        got = STATE2LETTER[state]
        if exp.endswith("*") or exp == "*":
            if got in ("G", "C", "H", "K"):
                match += n
            else:
                ngat += n
                worst[line] += n
        elif got == exp:
            match += n
        else:
            if got in ("X", "D"):
                ngat += n
            worst[line] += n
    print(f"  {ph:24s} n={tot:7d}  in-expected-rest={100*match/tot:.1f}%  "
          f"NGẮT-đứt={100*ngat/tot:.1f}%  other-state={100*(tot-match-ngat)/tot:.1f}%")
    print(f"    worst mismatch lines: " +
          ", ".join(f"{ln}={n}" for ln, n in worst.most_common(4)))

print("\n=== B3. D6: re-formation time (summaries, 1 Hz resolution) ===")
# seconds from a phase switch until counts[GIỮ] first reaches its max within next 10 s
switches = probe["switches"]  # dict team -> [{tick, from, to}]
ALL_SW = [(team, sw["tick"], sw["from"], sw["to"])
          for team, sws in switches.items() for sw in sws]
by_team = defaultdict(list)
for s in summ:
    by_team[s["team"]].append(s)
out = defaultdict(list)
for team, tick, from_phase, to_phase in ALL_SW:
    ss = by_team[team]
    idx = bisect.bisect_left([s["tick"] for s in ss], tick)
    window = ss[idx:idx + 10]  # 10 s
    if not window:
        continue
    m = max(s["counts"].get("GIỮ", 0) for s in window)
    first = next((i for i, s in enumerate(window) if s["counts"].get("GIỮ", 0) >= m), None)
    if first is not None:
        out[to_phase].append(first)
for ph in sorted(out):
    vals = sorted(out[ph])
    n = len(vals)
    print(f"  -> {ph:24s} n={n:3d}  median={vals[n//2]}s  p25={vals[n//4]}s  p75={vals[3*n//4]}s  "
          f"never-reached-in-10s: {sum(1 for v in vals if v >= 10)}")

print("\n=== B4. D7: propagation delay — transitions after a phase switch (probe) ===")
sw_ticks = defaultdict(list)
for team, tick, from_phase, to_phase in ALL_SW:
    sw_ticks[team].append((tick, to_phase))
for team in sw_ticks:
    sw_ticks[team].sort()
delay_by_line = defaultdict(list)
for t in trans:
    team = t["team"]
    ts = sw_ticks[team]
    i = bisect.bisect_right([x[0] for x in ts], t["tick"]) - 1
    if i >= 0:
        delay_by_line[t["line"]].append((t["tick"] - ts[i][0]) / 30.0)
rows = []
for line, ds in delay_by_line.items():
    ds = sorted(ds)
    n = len(ds)
    rows.append((ds[n // 2], line, n, sum(1 for d in ds if d <= 1.0)))
print("median delay (s) from last switch to first transition of that line; "
      "share <=1s = how often the line reacts inside 1 s:")
for med, line, n, le1 in sorted(rows):
    print(f"  {line:14s} n={n:5d}  median={med:6.2f}s  <=1s: {100*le1/n:.0f}%")

print("\n=== B5. D8: active-vs-passive (proxy: delay of ALL transitions after last switch) ===")
all_delays = []
for t in trans:
    team = t["team"]
    ts = sw_ticks[team]
    i = bisect.bisect_right([x[0] for x in ts], t["tick"]) - 1
    if i >= 0:
        all_delays.append((t["tick"] - ts[i][0]) / 30.0)
buckets = Counter()
for d in all_delays:
    if d <= 1:
        buckets["0-1s"] += 1
    elif d <= 2:
        buckets["1-2s"] += 1
    elif d <= 5:
        buckets["2-5s"] += 1
    else:
        buckets[">5s"] += 1
tot = len(all_delays)
for b in ("0-1s", "1-2s", "2-5s", ">5s"):
    print(f"  {b:5s} {buckets[b]:6d} ({100*buckets[b]/tot:.1f}%)")
print(f"  n={tot} (W BLANK in design; this distribution is the proxy, not a W value)")

print("\n=== B6. Flicker (OF-4: no hysteresis, N=1 cycle) ===")
# transitions per line per match + flip-backs: a line returning to its previous
# state within <=5 s of leaving it
per_line = defaultdict(list)
for t in sorted(trans, key=lambda x: x["tick"]):
    per_line[(t["team"], t["line"])].append((t["tick"], t["from"], t["to"]))
flip = Counter()
ntrans = Counter()
for key, seq in per_line.items():
    ntrans[key[1]] += len(seq)
    for i in range(2, len(seq)):
        if seq[i][2] == seq[i - 2][2] and seq[i][0] - seq[i - 2][0] <= 150:
            flip[key[1]] += 1
print("top flicker lines (flip-back within 5 s, both teams):")
for line, n in flip.most_common(10):
    print(f"  {line:14s} flip-backs={n:4d}  (transitions {ntrans[line]})")
print(f"total flip-backs (both teams, all lines): {sum(flip.values())}")
print("transitions per line per team (seed 8, match total; home=MU, away=ARS):")
for line in sorted(set(t["line"] for t in trans)):
    mu = sum(1 for t in trans if t["line"] == line and t["team"] == "home")
    ar = sum(1 for t in trans if t["line"] == line and t["team"] == "away")
    print(f"  {line:14s} home={mu:5d} away={ar:5d} total={mu+ar:5d}")

# --- C. Timeline analysis (deployed seed-8 timeline + P1 backup) ----------------
TL = load(f"{ROOT}/viewer-3d/timelines/mu-ars-full-seed8-l5c.json")
TL0 = load(f"{CYC}/mu-ars-full-seed8-p1s7-live-backup-20261113.json")
frames = TL["frames"]


NUM2SLOT = {1: "GK", 2: "RB", 3: "DC", 4: "DC", 5: "LB", 6: "LDM", 7: "RDM",
            8: "CAM", 9: "LW", 10: "RW", 11: "ST"}
import unicodedata
def norm(s):
    s = unicodedata.normalize("NFKD", s)
    s = "".join(c for c in s if not unicodedata.combining(c))
    return s.lower().replace(" ", "").replace("-", "")


def home_xy(team, x, z):
    if team == "MU":
        return (x + 55, z + 34)
    return (55 - x, 34 - z)


# assign DC left/right per team from mean y (home frame): lower y = LCB
def assign_dc(frames):
    ys = defaultdict(list)
    for f in frames:
        for p in f["players"]:
            if int(p["id"].split("_")[1]) in (3, 4):
                hx, hy = home_xy(p["team"], p["x"], p["z"])
                ys[(p["team"], p["id"])].append(hy)
    out = {}
    for (team, pid), v in ys.items():
        out[(team, pid)] = "LCB" if sum(v) / len(v) < 34 else "RCB"
    return out


DC = assign_dc(frames)
print("\n=== C0. DC assignment (mean home-frame y) ===")
for k, v in sorted(DC.items()):
    print(f"  {k} -> {v}")


def slot(p):
    num = int(p["id"].split("_")[1])
    if num in (3, 4):
        return DC[(p["team"], p["id"])]
    return NUM2SLOT[num]


# attacking team per frame + set-piece flag
RESTART = {"free_kick", "corner", "throw_in", "goal_kick", "kickoff"}
ev_by_t = defaultdict(list)
for ev in TL.get("events", []):
    ev_by_t[round(ev["t"])].append(ev)
setpiece_t = set()
for ev in TL.get("events", []):
    if ev.get("action") in RESTART:
        for s in range(int(ev["t"]), int(ev["t"]) + 11):
            setpiece_t.add(s)
print(f"\n=== C0b. Set-piece windows (flagged, excluded from shape stats) ===")
print(f"restart events={sum(1 for e in TL.get('events',[]) if e.get('action') in RESTART)}  "
      f"flagged frames={len(setpiece_t)} / {len(frames)} ({100*len(setpiece_t)/len(frames):.1f}%)")
print(f"phase labels in timeline: {Counter(f['phase'] for f in frames)}")
print(f"events: {Counter(e.get('action') for e in TL.get('events', []))}")

# bucket frames: (role, phase) where role = attacking/defending, phase per frame label
# attacking team: ball x>0 -> MU attacks (MU attacks +x in frame coords)
buckets = defaultdict(list)  # (team, role, phase) -> list of (frame_idx)
for i, f in enumerate(frames):
    t = round(f["t"])
    if t in setpiece_t:
        continue
    att = "MU" if f["ball"]["x"] > 0 else "ARS"
    for team in ("MU", "ARS"):
        if team == att:
            buckets[(team, "attacking", f["phase"])].append(i)
        else:
            dphase = "defensive_transition" if f["phase"] == "attacking_transition" else "organised_defence"
            buckets[(team, "defending", dphase)].append(i)
print("\n=== C1. Frame counts per (team, role, phase) bucket, set-piece-excluded ===")
for k in sorted(buckets):
    print(f"  {k[0]} {k[1]:10s} {k[2]:24s} {len(buckets[k]):4d} frames ({len(buckets[k])/len(frames)*100:.1f}%)")

# --- P1: per-player mean position vs expected (§3 channels + x bands) ------------
EXPECTED = {
    # (role, phase): {slot: (expected channel, expected x-band home frame)}
    ("attacking", "build_up"): {
        "GK": ("G", (0, 15)), "LB": ("T", (35, 60)), "LCB": ("TG", (10, 30)),
        "RCB": ("PG", (10, 30)), "RB": ("P", (35, 60)), "LDM": ("G", (15, 30)),
        "RDM": ("PG", (30, 50)), "LW": ("T", (60, 85)), "CAM": ("G", (55, 80)),
        "RW": ("P", (60, 85)), "ST": ("G", (65, 90)),
    },
    ("attacking", "progression"): {
        "GK": ("G", (0, 15)), "LB": ("T", (30, 55)), "LCB": ("TG", (10, 30)),
        "RCB": ("PG", (10, 30)), "RB": ("P", (30, 55)), "LDM": ("TG", (35, 55)),
        "RDM": ("PG", (35, 55)), "LW": ("T", (60, 85)), "CAM": ("G", (55, 80)),
        "RW": ("P", (60, 85)), "ST": ("G", (65, 90)),
    },
    ("attacking", "organised_attack"): {
        "GK": ("G", (0, 15)), "LB": ("T", (40, 65)), "LCB": ("TG", (10, 30)),
        "RCB": ("PG", (10, 30)), "RB": ("P", (40, 65)), "LDM": ("TG", (30, 55)),
        "RDM": ("PG", (30, 55)), "LW": ("T", (60, 90)), "CAM": ("G", (60, 85)),
        "RW": ("P", (60, 90)), "ST": ("G", (70, 95)),
    },
    ("attacking", "attacking_transition"): {
        "GK": ("G", (0, 15)), "LB": ("T", (35, 60)), "LCB": ("TG", (10, 30)),
        "RCB": ("PG", (10, 30)), "RB": ("P", (35, 60)), "LDM": ("TG", (35, 60)),
        "RDM": ("PG", (35, 60)), "LW": ("T", (60, 95)), "CAM": ("G", (60, 90)),
        "RW": ("P", (60, 95)), "ST": ("G", (70, 100)),
    },
    ("defending", "organised_defence"): {
        "GK": ("G", (0, 15)), "LB": ("T", (15, 35)), "LCB": ("TG", (15, 35)),
        "RCB": ("PG", (15, 35)), "RB": ("P", (15, 35)), "LDM": ("TG", (35, 55)),
        "RDM": ("PG", (35, 55)), "LW": ("T", (35, 55)), "CAM": ("G", (50, 70)),
        "RW": ("P", (35, 55)), "ST": ("G", (55, 75)),
    },
    ("defending", "defensive_transition"): {  # §3.5: pivot positions are
        # BALL-RELATIVE (near presses, far holds) — no fixed TG/PG channel;
        # bucket-mean channel test does not apply, so expect G/G here.
        "GK": ("G", (0, 15)), "LB": ("T", (15, 40)), "LCB": ("TG", (15, 40)),
        "RCB": ("PG", (15, 40)), "RB": ("P", (15, 40)), "LDM": ("G", (35, 60)),
        "RDM": ("G", (35, 60)), "LW": ("T", (40, 70)), "CAM": ("G", (50, 75)),
        "RW": ("P", (40, 70)), "ST": ("G", (55, 80)),
    },
}
# per-player mean position + stand% + mean speed + speed rank per bucket
print("\n=== C2. P1: per-player mean home-frame position vs expected (§3, set-piece-excl.) ===")
print("format: slot meanX meanY chan(exp) |x-band exp| stand% meanSpeed | speed rank /11 | VERDICT")
for (team, role, phase), idxs in sorted(buckets.items()):
    if len(idxs) < 50:
        continue
    exp = EXPECTED[(role, phase)]
    pos = defaultdict(list)
    spd = defaultdict(list)
    stand = defaultdict(lambda: [0, 0])
    for i in idxs:
        f = frames[i]
        for p in f["players"]:
            if p["team"] != team:
                continue
            s = slot(p)
            hx, hy = home_xy(team, p["x"], p["z"])
            pos[s].append((hx, hy))
            spd[s].append(p.get("speed_m_s", 0))
            stand[s][0] += 1 if p.get("speed_m_s", 0) < 0.5 else 0
            stand[s][1] += 1
    meanspd = {s: sum(v) / len(v) for s, v in spd.items()}
    rank = {s: 1 + sum(1 for v in meanspd.values() if v > meanspd[s]) for s in meanspd}
    print(f"\n-- {team} {role} {phase} (n={len(idxs)} frames) --")
    for s in ["GK", "LB", "LCB", "RCB", "RB", "LDM", "RDM", "LW", "CAM", "RW", "ST"]:
        if s not in pos:
            print(f"  {s:4s} MISSING")
            continue
        mx = sum(p[0] for p in pos[s]) / len(pos[s])
        my = sum(p[1] for p in pos[s]) / len(pos[s])
        ec, xb = exp[s]
        ch_ok = chan(my) == ec
        x_ok = xb[0] <= mx <= xb[1]
        verdict = "OK" if (ch_ok and x_ok) else ("WRONG-CHANNEL" if not ch_ok else "WRONG-X")
        print(f"  {s:4s} x={mx:5.1f} y={my:5.1f} {chan(my)}(exp {ec}) xband {xb} "
              f"stand={100*stand[s][0]/stand[s][1]:4.1f}% v={meanspd[s]:.2f} m/s rank={rank[s]:2d}/11 {verdict}")

# --- D1/D2/D3 per bucket ---------------------------------------------------------
print("\n=== C3. D1/D2/D3 per bucket (set-piece-excluded) ===")
print("rest lengths (anchor distances, §1.1): " +
      ", ".join(f"{a}-{b}={dist(ANCHOR[a], ANCHOR[b]):.1f}" for a, b in LINES21))
RESTLEN = {f"{a}—{b}": dist(ANCHOR[a], ANCHOR[b]) for a, b in LINES21}
for (team, role, phase), idxs in sorted(buckets.items()):
    if len(idxs) < 50:
        continue
    lens = defaultdict(list)
    hulls, mpds, xspr, zspr = [], [], [], []
    shear = []
    for i in idxs:
        f = frames[i]
        pl = {}
        for p in f["players"]:
            if p["team"] == team:
                hx, hy = home_xy(team, p["x"], p["z"])
                pl[slot(p)] = (hx, hy)
        if len(pl) < 11:
            continue
        for a, b in LINES21:
            lens[f"{a}—{b}"].append(dist(pl[a], pl[b]))
        pts = list(pl.values())
        hulls.append(hull_area(pts))
        mpds.append(sum(dist(pts[j], pts[k]) for j in range(11) for k in range(j + 1, 11)) / 55)
        xspr.append(max(p[0] for p in pts) - min(p[0] for p in pts))
        zspr.append(max(p[1] for p in pts) - min(p[1] for p in pts))
        # D2: shear = angle of LDM-RDM line vs the x-axis (0deg = along x)
        shear.append(math.degrees(math.atan2(pl["RDM"][1] - pl["LDM"][1], pl["RDM"][0] - pl["LDM"][0])))
    def st(v):
        v = sorted(v)
        return f"mean={sum(v)/len(v):.1f} p5={v[len(v)//20]:.1f} p95={v[19*len(v)//20]:.1f}"
    print(f"\n-- {team} {role} {phase} (n={len(idxs)}) --")
    print(f"  hull area: {st(hulls)} m2 | mean pairwise: {st(mpds)} m | x-spread: {st(xspr)} m | z-spread: {st(zspr)} m")
    print(f"  D2 LDM-RDM shear angle: {st(shear)} deg (0 = longitudinal along x)")
    worst = []
    for ln, v in lens.items():
        m = sum(v) / len(v)
        worst.append((abs(m / RESTLEN[ln] - 1), ln, m, RESTLEN[ln]))
    worst.sort(reverse=True)
    print("  D1 worst line-length drift vs anchor rest length (top 6):")
    for d, ln, m, r in worst[:6]:
        print(f"    {ln:12s} mean={m:5.1f} rest={r:5.1f} ratio={m/r:.2f} drift={100*d:.0f}%")

# --- The frame Danny saw: t=2706s (45:06), organised_attack, ARS on ball -------
print("\n=== C4. The frame Danny saw: t=2706s (45:06), ARS attacking (organised_attack) ===")
f2706 = next(f for f in frames if round(f["t"]) == 2706)
print(f"phase={f2706['phase']} ball=({f2706['ball']['x']:.1f},{f2706['ball']['z']:.1f}) "
      f"score MU 0-1 ARS (Eze 8:39)")
for team in ("MU", "ARS"):
    pl = {}
    for p in f2706["players"]:
        if p["team"] == team:
            hx, hy = home_xy(team, p["x"], p["z"])
            pl[slot(p)] = (hx, hy, p.get("speed_m_s", 0), p.get("id"))
    print(f"\n-- {team} positions (home frame) --")
    for s in ["GK", "LB", "LCB", "RCB", "RB", "LDM", "RDM", "LW", "CAM", "RW", "ST"]:
        hx, hy, v, pid = pl[s]
        print(f"  {s:4s} {pid:14s} x={hx:5.1f} y={hy:5.1f} v={v:.2f} m/s")
    pts = [(v[0], v[1]) for v in pl.values()]
    print(f"  hull={hull_area(pts):.0f} m2  x-spread={max(p[0] for p in pts)-min(p[0] for p in pts):.1f} "
          f"z-spread={max(p[1] for p in pts)-min(p[1] for p in pts):.1f}")
    print("  line lengths vs rest:")
    for a, b in LINES21:
        ln = f"{a}—{b}"
        print(f"    {ln:12s} {dist(pl[a][:2], pl[b][:2]):5.1f} (rest {RESTLEN[ln]:5.1f}, ratio {dist(pl[a][:2], pl[b][:2])/RESTLEN[ln]:.2f})")
    print("  triangle areas vs rest:")
    for tri, ra in TRIANGLES.items():
        print(f"    {'-'.join(tri):18s} {tri_area(pl[tri[0]][:2], pl[tri[1]][:2], pl[tri[2]][:2]):6.1f} (rest {ra})")

# --- recvDisp / recvStatic from pass events -------------------------------------
print("\n=== C5. Receiver behaviour: recvDisp + recvStatic (vs real 2.3 m / 17.1%) ===")
NAME2ID = {}
for p in frames[0]["players"]:
    NAME2ID[norm(p["id"].split("_", 2)[2])] = p["id"]
# parse receiver names from pass notes
import re
recv_disp = []
recv_static = 0
recv_total = 0
recv_lead = []
for ev in TL.get("events", []):
    if ev.get("action") != "pass":
        continue
    note = ev.get("note", "")
    m = re.search(r"to (.+?) p=", note)
    lm = re.search(r"lead=\(([\d.-]+),([\d.-]+)\)", note)
    if not m:
        continue
    nm = m.group(1).strip()
    # find player id by surname = LAST word of the note name (diacritic-insensitive)
    pid = None
    nm_last = norm(nm.split()[-1])
    for k, v in NAME2ID.items():
        if norm(k) == nm_last:
            pid = v
            break
    if pid is None:
        continue
    t0 = ev["t"]
    # kick position = LAST frame strictly BEFORE the kick (1 Hz quantisation:
    # up to 1 s early; the receiver may already have started his run, so
    # recvDisp is an UPPER bound and lead is a LOWER bound — stated, not hidden)
    f0 = None
    for f in frames:
        if f["t"] < t0:
            f0 = f
        else:
            break
    if f0 is None:
        continue
    p0 = next((p for p in f0["players"] if p["id"] == pid), None)
    if p0 is None:
        continue
    # reception: first frame after kick where ball within 3.0 m of receiver (CONTROL_RADIUS)
    rec = None
    for f in frames:
        if f["t"] <= t0:
            continue
        pr = next((p for p in f["players"] if p["id"] == pid), None)
        if pr is None:
            continue
        d = math.hypot(f["ball"]["x"] - pr["x"], f["ball"]["z"] - pr["z"])
        if d <= 3.0:
            rec = (f, pr)
            break
        if f["t"] - t0 > 8:
            break
    if rec is None:
        continue
    f1, pr = rec
    disp = math.hypot(pr["x"] - p0["x"], pr["z"] - p0["z"])
    recv_disp.append(disp)
    recv_total += 1
    if pr.get("speed_m_s", 0) < 0.5:
        recv_static += 1
    if lm:
        lead = (float(lm.group(1)), float(lm.group(2)))
        recv_lead.append(math.hypot(lead[0] - (p0["x"] + 55), lead[1] - (p0["z"] + 34)))
print(f"  passes parsed: {recv_total} receptions found of 691 pass events "
      f"(reception = ball within 3.0 m of receiver within 8 s after kick)")
if recv_disp:
    s = sorted(recv_disp)
    print(f"  successful receptions measured: {recv_total}")
    print(f"  recvDisp median={s[len(s)//2]:.2f} m  mean={sum(s)/len(s):.2f} m  p90={s[9*len(s)//10]:.2f} m  (real median 2.3 m)")
    print(f"  recvStatic (v<0.5 at reception): {recv_static}/{recv_total} = {100*recv_static/recv_total:.1f}%  (real 17.1%)")
if recv_lead:
    s = sorted(recv_lead)
    print(f"  lead distance (kick pos -> lead point) median={s[len(s)//2]:.2f} m mean={sum(s)/len(s):.2f} m")

# --- New vs P1-backup timeline: same seed, orbit fix between them --------------
print("\n=== C6. New (line-hold T2) vs P1-backup timeline (same seed 8) ===")
f0 = TL0["frames"]
print(f"backup frames={len(f0)} events={len(TL0.get('events', []))} "
      f"score={TL0.get('score')} goals={[e for e in TL0.get('events', []) if e.get('action')=='goal']}")
print(f"new    frames={len(frames)} events={len(TL.get('events', []))} "
      f"score={TL.get('score')} goals={[e for e in TL.get('events', []) if e.get('action')=='goal']}")
diffs = []
for fa, fb in zip(frames, f0):
    for pa in fa["players"]:
        pb = next((p for p in fb["players"] if p["id"] == pa["id"]), None)
        if pb:
            diffs.append(math.hypot(pa["x"] - pb["x"], pa["z"] - pb["z"]))
diffs.sort()
print(f"mean |pos_new - pos_backup| per player-frame: {sum(diffs)/len(diffs):.2f} m "
      f"(median {diffs[len(diffs)//2]:.2f} m, p90 {diffs[9*len(diffs)//10]:.2f} m)")
print("NOTE: score change 3-1 -> 0-1 is the ORBIT FIX (between the two trees), not line-hold "
      "(A/B shows line-hold bit-identical to post-orbit baseline at g_pull=0).")

# --- Stand% whole-match per player (yardstick) ----------------------------------
print("\n=== C7. Stand% whole match per player (yardstick: real 7.5%) ===")
for team in ("MU", "ARS"):
    tot = Counter()
    st = Counter()
    vels = defaultdict(list)
    for f in frames:
        for p in f["players"]:
            if p["team"] == team:
                tot[p["id"]] += 1
                vels[p["id"]].append(p.get("speed_m_s", 0))
                if p.get("speed_m_s", 0) < 0.5:
                    st[p["id"]] += 1
    print(f"-- {team} --")
    for pid in sorted(tot):
        m = sum(vels[pid]) / len(vels[pid])
        print(f"  {pid:14s} stand={100*st[pid]/tot[pid]:5.1f}%  mean v={m:.2f} m/s")
    allv = [v for pid in tot for v in vels[pid]]
    allst = sum(st.values())
    alltot = sum(tot.values())
    print(f"  TEAM {team}: stand={100*allst/alltot:.1f}%  mean v={sum(allv)/len(allv):.2f} m/s")

# --- C8. Ball-swarm, stacks, pivot inversion (pattern behind the C4 frame) -----
print("\n=== C8. Ball-swarm / stacks / pivot inversion (whole match, 1 Hz frames) ===")
swarm = Counter()
stack_frames = 0
stack_pairs = Counter()
shear_angles = []
for f in frames:
    bx, bz = f["ball"]["x"], f["ball"]["z"]
    near = Counter()
    for p in f["players"]:
        if math.hypot(p["x"] - bx, p["z"] - bz) <= 3.0:
            near[p["team"]] += 1
    swarm[max(near.values(), default=0)] += 1
    # same-team pairs < 1 m apart (a "stack")
    for team in ("MU", "ARS"):
        pl = [p for p in f["players"] if p["team"] == team]
        found = False
        for i in range(len(pl)):
            for j in range(i + 1, len(pl)):
                if math.hypot(pl[i]["x"] - pl[j]["x"], pl[i]["z"] - pl[j]["z"]) < 1.0:
                    stack_pairs[(team, tuple(sorted((pl[i]["id"], pl[j]["id"]))))] += 1
                    found = True
        if found:
            stack_frames += 1
    # pivot shear: angle of LDM->RDM in home frame
    for team in ("MU", "ARS"):
        d = {}
        for p in f["players"]:
            if p["team"] == team:
                hx, hy = home_xy(team, p["x"], p["z"])
                d[slot(p)] = (hx, hy)
        if "LDM" in d and "RDM" in d:
            shear_angles.append(math.degrees(math.atan2(
                d["RDM"][1] - d["LDM"][1], d["RDM"][0] - d["LDM"][0])))
print("frames by max same-team players within 3 m of the ball:")
for k in sorted(swarm):
    print(f"  {k} players: {swarm[k]:4d} frames ({100*swarm[k]/len(frames):.1f}%)")
print(f"frames with >=1 same-team pair <1 m apart (a stack): {stack_frames} "
      f"({100*stack_frames/len(frames):.1f}%)")
print("most frequent stacked pairs:")
for (team, pair), n in stack_pairs.most_common(8):
    print(f"  {team} {pair[0].split('_',2)[2]} + {pair[1].split('_',2)[2]}: {n} frames")
inv = sum(1 for a in shear_angles if abs(a) > 90)
print(f"pivot shear: n={len(shear_angles)}  inverted (|angle|>90 deg, RDM behind LDM): "
      f"{inv} ({100*inv/len(shear_angles):.1f}%)  mean={sum(shear_angles)/len(shear_angles):.1f} deg")
import statistics
print(f"  shear angle p10={sorted(shear_angles)[len(shear_angles)//10]:.0f} "
      f"p50={sorted(shear_angles)[len(shear_angles)//2]:.0f} "
      f"p90={sorted(shear_angles)[9*len(shear_angles)//10]:.0f} deg")
