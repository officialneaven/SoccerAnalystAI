#!/usr/bin/env python3
"""MEASURE-REAL-CARRIER: when one player has the ball, do REAL teammates move
the way the ENGINE's teammates move? (Danny, 2026-11-14 10:02)

Method (T4 supplement from Tactics chat, spacing-vs-ball-crowding-t4.md):
- Radii R in {5, 8, 10, 15} m. X is NOT pre-chosen: the measurement decides
  which radius separates real from engine best (10 m is the tactics
  candidate, 8 m the tight variant; 5 m too small, 15 m too loose).
- TWO windows, never merged: (a) 0-8 s after a possession change
  (counter-press burst - high crowding here is LEGITIMATE); (b) settled
  play (> 8 s after last possession change - high crowding here is the
  ball-chasing ERROR).
- Open play ONLY: exclude set pieces (+5 s after restart), +/-10 s around
  kickoff, goalmouth scramble (ball within 16.5 m of the goal line AND
  carrier None = loose ball in the box).
- NO real benchmark exists for this metric (BLANK in the knowledge base):
  this measurement IS the benchmark. The Tactics chat's qualitative
  expectation ("low, single-digit % in settled play") is an expectation,
  NOT a gate.
- Companion metric (already measured, DIAG-PRESS-GSR): defender distance
  inside press radius - real 14.8% vs engine 38% (pre-L5 INTENSITY CHECK).
  This script ALSO computes it on the live engine timeline (1 Hz, caveat
  stated) as a secondary check.
- Overarching principle to test against: HOLD SHAPE IS DEFAULT, PRESSING
  IS EXCEPTION (1-2 nearest press; rest-defence core never goes up; far
  wing holds width; front line stays high).

Real data: SoccerTrack match 117093 half 1, frames 1500-16500 (10 min,
15,001 frames @25 fps), file cycles/cycle-press-gsr-2026-11-07/
gsr-window-press-10min.json + soccertrack-data/ball-117093-1st.npz +
soccertrack-data/bas-117093.json. Carrier machine v2 copied from
cycles/cycle-press-gsr-2026-11-07/measure_press_gsr.py (sticky K=6,
BAS-anchored) - see DIAG-PRESS-GSR.md SS3.1 for why v1 (raw nearest)
flickered and was rejected.

Engine data: viewer-3d/timelines/mu-ars-full-seed8-l5c.json (live T2,
seed 8, MU 0-1 Arsenal, 5,401 frames @1 Hz). Carrier = nearest player
<= 2.5 m to the ball; receipt = carrier changes AND persists >= 2 s.

CAVEAT (stated in the report): real tracking is ~10 min of ONE match at
university/amateur level (SoccerTrack-v2) - sample sizes are reported
plainly; do NOT globalize ratios to all football / to the Premier League.

Usage: python3 measure-real-carrier.py
Writes: MEASURE-REAL-CARRIER.json next to this script.
"""
import json
import math
import os
import sys
from collections import Counter, defaultdict

import numpy as np

BASE = os.path.dirname(os.path.abspath(__file__))          # cycle dir
ROOT = os.path.dirname(os.path.dirname(BASE))              # SoccerAnalystAI
PRESS = os.path.join(ROOT, "cycles", "cycle-press-gsr-2026-11-07")

RADII = (5.0, 8.0, 10.0, 15.0)
CARRIER_MAX_DIST = 2.5
BURST_S = 8.0          # (a) window: 0-8 s after possession change
SETPIECE_EXCL_S = 5.0  # exclude 5 s after a restart event
KICKOFF_EXCL_S = 10.0
BOX_DEPTH_M = 16.5     # goalmouth: ball within this of the goal line
ZONE_T = 17.5
RECEIPT_MIN_SEG_S_REAL = 1.0
HOLD_BAND_M = 1.0      # |d3-d0| <= 1 m counts as HOLD


def dist(ax, ay, bx, by):
    return math.hypot(ax - bx, ay - by)


# ---------------------------------------------------------------- real data
def load_real():
    gsr = json.load(open(os.path.join(PRESS, "gsr-window-press-10min.json")))
    w0, w1 = gsr["window"]
    frames = {int(k): v for k, v in gsr["frames"].items()}
    fmin, fmax = min(frames), max(frames)
    pos, roster = {}, {}
    for f, recs in frames.items():
        pos[f] = {}
        for r in recs:
            tid = ("LEFT" if r["team"] == "left" else "RIGHT") + "_" + str(r["jersey"])
            roster.setdefault(tid, {"team": "LEFT" if r["team"] == "left" else "RIGHT",
                                    "role": r["role"], "track": r["track"],
                                    "jersey": r["jersey"], "player_id": r["player_id"]})
            pos[f][tid] = (r["x"], r["y"])
    gks = {t for t, p in roster.items() if p["role"] == "goalkeeper"}
    ball = np.load(os.path.join(ROOT, "soccertrack-data", "ball-117093-1st.npz"))
    bx, by, bs = ball["x"], ball["y"], ball["status"]

    def ball_at(f):
        return (float(bx[f - 1]), float(by[f - 1])) if bs[f - 1] != 0 else None

    bas = json.load(open(os.path.join(ROOT, "soccertrack-data",
                                      "bas-117093.json")))["actions"]
    bas_win = [a for a in bas
               if str(a["gameTime"]).startswith("1 -") and w0 <= a["frame"] <= w1]
    bas_by_frame = defaultdict(list)
    for a in bas_win:
        bas_by_frame[a["frame"]].append(a)

    # ---- carrier machine v2 (copied logic, measure_press_gsr.py) ----
    LEAVES_FOOT = {"PASS", "HIGH PASS", "CROSS", "SHOT", "HEADER",
                   "OUT", "GOAL", "FREE KICK", "THROW IN"}
    TAKES_BALL = {"DRIVE", "PLAYER SUCCESSFUL TACKLE", "BALL PLAYER BLOCK"}
    K = 6
    pid2tid = {}
    for recs in frames.values():
        for r in recs:
            if "player_id" in r:
                pid2tid[str(r["player_id"])] = (
                    "LEFT" if r["team"] == "left" else "RIGHT") + "_" + str(r["jersey"])
    carrier = {}
    cur_c = None
    cand, cand_n = None, 0
    none_n = 0
    for f in sorted(frames):
        for a in bas_by_frame.get(f, []):
            lab = a["label"]
            if lab in LEAVES_FOOT:
                cur_c, cand, cand_n, none_n = None, None, 0, 0
            elif lab in TAKES_BALL:
                actor = pid2tid.get(str(a.get("player_id")))
                b0 = ball_at(f)
                if actor is not None and b0 is not None and actor in pos[f] \
                        and dist(pos[f][actor][0], pos[f][actor][1],
                                 b0[0], b0[1]) <= CARRIER_MAX_DIST:
                    cur_c, cand, cand_n, none_n = actor, None, 0, 0
        b = ball_at(f)
        if b is None:
            none_n += 1
            if none_n >= K:
                cur_c, cand, cand_n = None, None, 0
            carrier[f] = cur_c
            continue
        best, bestd = None, 1e9
        for tid, (x, y) in pos[f].items():
            dd = dist(x, y, b[0], b[1])
            if dd < bestd:
                bestd, best = dd, tid
        nearest = best if bestd <= CARRIER_MAX_DIST else None
        if nearest is None:
            none_n += 1
            if none_n >= K:
                cur_c, cand, cand_n = None, None, 0
        else:
            none_n = 0
            if nearest == cur_c:
                cand, cand_n = None, 0
            elif nearest == cand:
                cand_n += 1
                if cand_n >= K:
                    cur_c, cand, cand_n = cand, None, 0
            else:
                cand, cand_n = nearest, 1
        carrier[f] = cur_c
    return {"fps": 25, "frames": frames, "pos": pos, "roster": roster,
            "gks": gks, "ball_at": ball_at, "carrier": carrier,
            "bas_by_frame": bas_by_frame, "fmin": fmin, "fmax": fmax,
            "w0": w0, "w1": w1,
            "half_len": 52.5, "setpiece_labels": {"FREE KICK", "THROW IN",
                                                  "GOAL", "OUT"}}


# ---------------------------------------------------------------- engine data
def load_engine():
    d = json.load(open(os.path.join(
        ROOT, "viewer-3d", "timelines", "mu-ars-full-seed8-l5c.json")))
    frames = d["frames"]
    events = d["events"]
    pos = {}
    ball = {}
    phase = {}
    for fr in frames:
        t = int(fr["t"])
        pos[t] = {p["id"]: (p["x"], p["z"]) for p in fr["players"]}
        ball[t] = (fr["ball"]["x"], fr["ball"]["z"])
        phase[t] = fr["phase"]
    teams = {}
    for fr in frames:
        for p in fr["players"]:
            teams[p["id"]] = p["team"]
    gks = {p["id"] for fr in frames[:1] for p in fr["players"]
           if p["role"] == "Goalkeeper"}
    tmin, tmax = min(pos), max(pos)
    # attack direction from GK mean x per half (same method as press script)
    gk = next(iter(gks))
    h1 = [pos[t][gk][0] for t in range(tmin, 2700) if gk in pos[t]]
    h2 = [pos[t][gk][0] for t in range(2700, tmax + 1) if gk in pos[t]]
    mu_h1 = float(np.mean(h1))
    # MU defends the goal its GK stands near: GK x < 0 -> MU attacks +x in H1
    mu_attacks_plus_h1 = mu_h1 < 0
    # carrier: nearest <= 2.5 m (2D)
    carrier = {}
    for t in sorted(pos):
        b = ball[t]
        best, bestd = None, 1e9
        for tid, (x, z) in pos[t].items():
            dd = dist(x, z, b[0], b[1])
            if dd < bestd:
                bestd, best = dd, tid
        carrier[t] = best if bestd <= CARRIER_MAX_DIST else None
    ev_by_t = defaultdict(list)
    for e in events:
        ev_by_t[int(e["t"])].append(e)
    return {"fps": 1, "frames": frames, "pos": pos, "ball": ball,
            "phase": phase, "teams": teams, "gks": gks, "carrier": carrier,
            "ev_by_t": ev_by_t, "tmin": tmin, "tmax": tmax,
            "half_len": 55.0,
            "setpiece_actions": {"free_kick", "throw_in", "goal_kick",
                                 "corner"},
            "mu_attacks_plus_h1": mu_attacks_plus_h1,
            "gk_mu_mean_x_h1": round(mu_h1, 1)}


# ---------------------------------------------------------------- shared helpers
def zone_of(attacks_plus, x):
    u = x if attacks_plus else -x
    return "own" if u < -ZONE_T else ("final" if u > ZONE_T else "mid")


def measure(data, side):
    """Core measurement, same code path for real (25 fps) and engine (1 Hz).
    Returns dict of results."""
    fps = data["fps"]
    pos = data["pos"]
    carrier = data["carrier"]
    roster_team = ({t: v["team"] for t, v in data["roster"].items()}
                   if side == "real" else data["teams"])
    gks = data["gks"]
    half_len = data["half_len"]
    tmin = data["fmin"] if side == "real" else data["tmin"]
    tmax = data["fmax"] if side == "real" else data["tmax"]
    if side == "real":
        ball_at = data["ball_at"]
        is_setpiece = lambda f: any(
            a["label"] in data["setpiece_labels"]
            for a in data["bas_by_frame"].get(f, []))
    else:
        ball_at = lambda t: data["ball"][t]
        is_setpiece = lambda t: any(
            e["action"] in data["setpiece_actions"]
            for e in data["ev_by_t"].get(t, []))

    # ---- open-play exclusion masks ----
    excl = {}   # frame -> reason
    sp_frames = [f for f in sorted(pos) if is_setpiece(f)]
    for f in sp_frames:
        for g in range(f, min(tmax, f + int(SETPIECE_EXCL_S * fps)) + 1):
            excl.setdefault(g, "setpiece+5s")
    for f in sorted(pos):
        if side == "real":
            if f < data["w0"] + int(KICKOFF_EXCL_S * fps):
                excl.setdefault(f, "kickoff+-10s")
        else:
            if f < KICKOFF_EXCL_S:
                excl.setdefault(f, "kickoff+-10s")
    # goalmouth scramble: ball within BOX_DEPTH_M of goal line AND no carrier
    for f in sorted(pos):
        b = ball_at(f)
        if b is not None and abs(b[0]) > half_len - BOX_DEPTH_M \
                and carrier.get(f) is None:
            excl.setdefault(f, "goalmouth-scramble")

    # ---- possession-change times (carrier team changes) ----
    change_times = []   # (frame, new_team)
    prev_team = None
    for f in sorted(pos):
        c = carrier.get(f)
        if c is None:
            continue
        tm = roster_team[c]
        if prev_team is not None and tm != prev_team:
            change_times.append((f, tm))
        prev_team = tm

    def secs_since_change(f):
        last = None
        for cf, _ in change_times:
            if cf <= f:
                last = cf
            else:
                break
        return None if last is None else (f - last) / fps

    def window_of(f):
        s = secs_since_change(f)
        if s is None:
            return "b_settled"     # window starts 1:00 in, no change seen yet
        return "a_burst" if s <= BURST_S else "b_settled"

    def counts_at(f):
        """(poss_team_count, def_team_count, poss_team) within each R."""
        b = ball_at(f)
        c = carrier.get(f)
        if b is None or c is None:
            return None
        pt = roster_team[c]
        out = {}
        for r in RADII:
            pc = sum(1 for tid, (x, y) in pos[f].items()
                     if roster_team[tid] == pt and dist(x, y, b[0], b[1]) <= r)
            dc = sum(1 for tid, (x, y) in pos[f].items()
                     if roster_team[tid] != pt and dist(x, y, b[0], b[1]) <= r)
            out[r] = (pc, dc)
        return out, pt

    def attacks_plus_for(team, f):
        if side == "real":
            return team == "LEFT"   # LEFT attacks +x (verified DIAG SS2)
        # engine: MU attacks +x in H1, -x in H2 (halves switch)
        half1 = f < 2700
        mu_plus = data["mu_attacks_plus_h1"] if half1 \
            else not data["mu_attacks_plus_h1"]
        return mu_plus if team == "MU" else not mu_plus

    # ---- frame-share metric ----
    share = {w: {"n": 0, "poss_ge5": {r: 0 for r in RADII},
                 "def_ge5": {r: 0 for r in RADII},
                 "either_ge5": {r: 0 for r in RADII},
                 "poss_mean": {r: [] for r in RADII},
                 "def_mean": {r: [] for r in RADII},
                 "poss_median": {}, "def_median": {}}
             for w in ("a_burst", "b_settled")}
    zone_share = defaultdict(lambda: {"n": 0, "poss_ge5_10": 0,
                                      "def_ge5_10": 0})
    phase_share = defaultdict(lambda: {"n": 0, "poss_ge5_10": 0,
                                       "def_ge5_10": 0})
    for f in sorted(pos):
        if f in excl:
            continue
        cc = counts_at(f)
        if cc is None:
            continue
        out, pt = cc
        w = window_of(f)
        s = share[w]
        s["n"] += 1
        for r in RADII:
            pc, dc = out[r]
            s["poss_mean"][r].append(pc)
            s["def_mean"][r].append(dc)
            if pc >= 5:
                s["poss_ge5"][r] += 1
            if dc >= 5:
                s["def_ge5"][r] += 1
            if pc >= 5 or dc >= 5:
                s["either_ge5"][r] += 1
        b = ball_at(f)
        z = zone_of(attacks_plus_for(pt, f), b[0])
        zs = zone_share[(w, z)]
        zs["n"] += 1
        if out[10.0][0] >= 5:
            zs["poss_ge5_10"] += 1
        if out[10.0][1] >= 5:
            zs["def_ge5_10"] += 1
        if side == "engine":
            ps = phase_share[(w, data["phase"][f])]
            ps["n"] += 1
            if out[10.0][0] >= 5:
                ps["poss_ge5_10"] += 1
            if out[10.0][1] >= 5:
                ps["def_ge5_10"] += 1
    for w in share:
        for r in RADII:
            pm = share[w]["poss_mean"][r]
            dm = share[w]["def_mean"][r]
            share[w]["poss_mean"][r] = round(float(np.mean(pm)), 2) if pm else None
            share[w]["def_mean"][r] = round(float(np.mean(dm)), 2) if dm else None
            share[w]["poss_median"][r] = round(float(np.median(pm)), 1) if pm else None
            share[w]["def_median"][r] = round(float(np.median(dm)), 1) if dm else None
        for k in ("poss_ge5", "def_ge5", "either_ge5"):
            for r in RADII:
                n = share[w]["n"]
                share[w][k][r] = {"n": share[w][k][r],
                                  "pct": round(100 * share[w][k][r] / n, 1)
                                  if n else None}

    # ---- receipts: teammates of the carrier over 0-3 s ----
    # carrier segments
    segs = []
    cur, st = None, None
    for f in sorted(pos):
        c = carrier.get(f)
        if c != cur:
            if cur is not None:
                segs.append((cur, st, f - 1))
            cur, st = c, f
    if cur is not None:
        segs.append((cur, st, tmax))
    receipts = []
    for (c, st, en) in segs:
        if c is None:
            continue
        if side == "real":
            if en - st + 1 < int(RECEIPT_MIN_SEG_S_REAL * fps):
                continue
        else:
            if en - st + 1 < 2:   # must persist >= 2 s
                continue
        if st in excl:
            continue
        if st + 3 * fps > tmax:
            continue
        receipts.append((c, st))
    traj = {w: {"n": 0, "mean_d": {0: [], 1: [], 2: [], 3: []},
                "count_in": {r: {0: [], 1: [], 2: [], 3: []} for r in RADII},
                "direction": Counter()}
            for w in ("a_burst", "b_settled")}
    for (c, st) in receipts:
        w = window_of(st)
        t = traj[w]
        t["n"] += 1
        pt = roster_team[c]
        mates = [tid for tid in pos[st]
                 if roster_team[tid] == pt and tid != c and tid not in gks]
        for off in (0, 1, 2, 3):
            f = st + off * fps
            b = ball_at(f)
            if b is None:
                continue
            ds = [dist(pos[f][m][0], pos[f][m][1], b[0], b[1])
                  for m in mates if m in pos[f]]
            if not ds:
                continue
            t["mean_d"][off].append(float(np.mean(ds)))
            for r in RADII:
                t["count_in"][r][off].append(sum(1 for d in ds if d <= r))
        # direction over 3 s per mate
        b0, b3 = ball_at(st), ball_at(st + 3 * fps)
        if b0 is None or b3 is None:
            continue
        for m in mates:
            if m not in pos[st] or m not in pos[st + 3 * fps]:
                continue
            d0 = dist(pos[st][m][0], pos[st][m][1], b0[0], b0[1])
            d3 = dist(pos[st + 3 * fps][m][0],
                      pos[st + 3 * fps][m][1], b3[0], b3[1])
            if d3 - d0 < -HOLD_BAND_M:
                t["direction"]["closing"] += 1
            elif d3 - d0 > HOLD_BAND_M:
                t["direction"]["spreading"] += 1
            else:
                t["direction"]["hold"] += 1
    for w in traj:
        for off in (0, 1, 2, 3):
            v = traj[w]["mean_d"][off]
            traj[w]["mean_d"][off] = round(float(np.mean(v)), 2) if v else None
            for r in RADII:
                vv = traj[w]["count_in"][r][off]
                traj[w]["count_in"][r][off] = round(float(np.mean(vv)), 2) \
                    if vv else None
        n_dir = sum(traj[w]["direction"].values())
        traj[w]["direction_n"] = n_dir
        traj[w]["direction_pct"] = {
            k: round(100 * v / n_dir, 1) if n_dir else None
            for k, v in traj[w]["direction"].items()}
        traj[w]["direction"] = dict(traj[w]["direction"])

    # ---- engine-only secondary: pressDist share on the live timeline ----
    pressdist = None
    if side == "engine":
        tot, inside = 0.0, 0.0
        prev = {}
        for f in sorted(pos):
            c = carrier.get(f)
            for tid, (x, y) in pos[f].items():
                if tid in prev:
                    mv = dist(x, y, prev[tid][0], prev[tid][1])
                    if tid not in gks and c is not None \
                            and roster_team[tid] != roster_team[c]:
                        tot += mv
                        if dist(x, y, ball_at(f)[0], ball_at(f)[1]) < 25.0:
                            inside += mv
                prev[tid] = (x, y)
        pressdist = {"press_dist_share_pct_1hz":
                     round(100 * inside / tot, 1) if tot else None,
                     "defender_total_m": round(tot, 1),
                     "defender_inside25_m": round(inside, 1),
                     "caveat": "1 Hz straight-line segments underestimate "
                               "true path length (both num. and denom.); "
                               "ratio approx. comparable, NOT identical to "
                               "the 25 fps GSR figure."}

    return {"side": side,
            "frames_total": len(pos),
            "frames_excluded": len(excl),
            "excluded_by_reason": dict(Counter(excl.values())),
            "frames_ball_known": sum(1 for f in sorted(pos)
                                     if ball_at(f) is not None),
            "frames_carrier_known": sum(1 for f in sorted(pos)
                                        if carrier.get(f) is not None),
            "possession_changes": len(change_times),
            "receipts_n": len(receipts),
            "share": share,
            "zone_share_10m": {f"{w}|{z}": {"n": v["n"],
                                            "poss_ge5_pct":
                                                round(100 * v["poss_ge5_10"] / v["n"], 1)
                                                if v["n"] else None,
                                            "def_ge5_pct":
                                                round(100 * v["def_ge5_10"] / v["n"], 1)
                                                if v["n"] else None}
                               for (w, z), v in sorted(zone_share.items())},
            "phase_share_10m": {f"{w}|{p}": {"n": v["n"],
                                             "poss_ge5_pct":
                                                 round(100 * v["poss_ge5_10"] / v["n"], 1)
                                                 if v["n"] else None,
                                             "def_ge5_pct":
                                                 round(100 * v["def_ge5_10"] / v["n"], 1)
                                                 if v["n"] else None}
                                for (w, p), v in sorted(phase_share.items())},
            "traj": traj,
            "pressdist_live": pressdist}


def main():
    print("== REAL (SoccerTrack 117093, frames 1500-16500, 10 min @25fps) ==")
    real = measure(load_real(), "real")
    print(json.dumps(real, indent=1, ensure_ascii=False))
    print("== ENGINE (live T2 timeline, seed 8, MU 0-1 ARS, 5401 frames @1Hz) ==")
    eng = measure(load_engine(), "engine")
    print(json.dumps(eng, indent=1, ensure_ascii=False))
    out = os.path.join(BASE, "MEASURE-REAL-CARRIER.json")
    with open(out, "w") as fh:
        json.dump({"real": real, "engine": eng}, fh, ensure_ascii=False)
    print(f"saved {out}")


if __name__ == "__main__":
    main()
