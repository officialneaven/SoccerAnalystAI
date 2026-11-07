#!/usr/bin/env python3
"""Measure pressing from SoccerTrack GSR (all 22 players) + ball npz + BAS.

Definitions (see cycles/cycle-press-gsr-2026-11-07/CYCLE.md + DIAG §1;
all thresholds PROVISIONAL, sources cited there):
  - Carrier: nearest player to ball (ball status != 0), dist <= 2.5 m.
  - Episode (file 34): defender within 5.0 m of carrier; min 0.5 s to count.
  - Committed press: episode + mean closing velocity >= 1.0 m/s OR min dist < 1.5 m.
  - Coordinated: another presser within 5 m at episode start.
  - Outcome within 3 s after end: REGAIN (team; EFFECTIVE if new carrier
    is the presser), FORCED_PASS (BAS pass-type while pressed, nearest
    presser only), BEATEN (same team keeps ball, carrier moves > 5 m),
    UNRESOLVED (none of the above).
  - Containment spell (file 34): goal-side, 5-15 m band, >= 1 s, never < 5 m.
  - Engine-definition counters (like-for-like): press events = first entry
    within 10 m of carrier; episodes = first entry within 15/25/35 m;
    pressDist share = distance moved while inside 25 m radius.
  - Speeds: central difference over +/-12 frames (0.96 s) — grid
    quantization forbids frame-to-frame steps (see convert script).

Usage:
  ~/tools/venv-doc/bin/python measure_press_gsr.py GSR_JSON OUT_JSON
"""
import json
import math
import os
import sys

BASE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(BASE))  # ~/workspace/SoccerAnalystAI

import numpy as np

GSR_FPS = 25
WIN_HALF = 12  # +/-12 frames for speed/closing velocity (0.96 s)
EPISODE_RADIUS = 5.0
MIN_EPISODE_FRAMES = 12  # 0.5 s at 25 fps
COMMIT_CLOSE_VEL = 1.0  # m/s mean closing velocity
COMMIT_MIN_DIST = 1.5
CARRIER_MAX_DIST = 2.5
COORD_RADIUS = 5.0
SPELL_INNER = 5.0
SPELL_OUTER = 15.0
MIN_SPELL_FRAMES = 25  # 1 s at 25 fps
GOALMOUTH_EXCLUDE = 6.0
OUTCOME_WINDOW_S = 3.0
BEATEN_MOVE_M = 5.0
PASS_LABELS = {"PASS", "HIGH PASS", "CROSS"}
# Engine-definition radii (sim.ts: pressRadius = 15 + pressIntensity*20,
# default pressIntensity 0.5 -> 25 m; range 15-35 m)
ENGINE_EVENT_RADIUS = 10.0
ENGINE_EPISODE_RADII = (15.0, 25.0, 35.0)


def dist(ax, ay, bx, by):
    return math.hypot(ax - bx, ay - by)


def main():
    gsr_path, out_path = sys.argv[1], sys.argv[2]
    gsr = json.load(open(gsr_path))
    w0, w1 = gsr["window"]
    frames = {int(k): v for k, v in gsr["frames"].items()}
    fmin, fmax = min(frames), max(frames)

    # ---- roster: tid -> {team, role, track, jersey, player_id} ----
    roster = {}
    for recs in frames.values():
        for r in recs:
            tid = ("LEFT" if r["team"] == "left" else "RIGHT") + "_" + str(r["jersey"])
            roster.setdefault(tid, {"team": "LEFT" if r["team"] == "left" else "RIGHT",
                                    "role": r["role"], "track": r["track"],
                                    "jersey": r["jersey"], "player_id": r["player_id"]})
    gks = {t for t, p in roster.items() if p["role"] == "goalkeeper"}
    print(f"roster: {len(roster)} players, GKs: {sorted(gks)}")

    # ---- positions: frame -> tid -> (x, y) ----
    pos = {}
    for f, recs in frames.items():
        pos[f] = {}
        for r in recs:
            tid = ("LEFT" if r["team"] == "left" else "RIGHT") + "_" + str(r["jersey"])
            pos[f][tid] = (r["x"], r["y"])

    # ---- ball ----
    ball = np.load(os.path.join(ROOT, "soccertrack-data/ball-117093-1st.npz"))
    bx, by, bs = ball["x"], ball["y"], ball["status"]

    def ball_at(f):
        return (float(bx[f - 1]), float(by[f - 1])) if bs[f - 1] != 0 else None

    # ---- BAS half-1 actions in window ----
    bas = json.load(open(os.path.join(ROOT, "soccertrack-data/bas-117093.json")))["actions"]
    bas_win = [a for a in bas
               if str(a["gameTime"]).startswith("1 -") and w0 <= a["frame"] <= w1]
    bas_by_frame = {}
    for a in bas_win:
        bas_by_frame.setdefault(a["frame"], []).append(a)
    print(f"BAS actions in window: {len(bas_win)}")

    # ---- attack direction check: GOAL ball x + GK mean x ----
    for a in bas:
        if str(a["gameTime"]).startswith("1 -") and a["label"] == "GOAL":
            fr = a["frame"]
            print(f"GOAL {a['gameTime']} team={a['team']} frame={fr} "
                  f"ball=({bx[fr-1]:.1f},{by[fr-1]:.1f}) status={bs[fr-1]}")
    # LEFT attacks +x, RIGHT attacks -x (timeline meta); verify via GK means
    for tid in sorted(gks):
        xs = [pos[f][tid][0] for f in sorted(pos) if tid in pos[f]]
        print(f"GK {tid} mean x = {np.mean(xs):.1f} (own goal: LEFT -52.5, RIGHT +52.5)")

    def attack_coord(team, x):
        return x if team == "LEFT" else -x

    def zone_of(team, x):
        u = attack_coord(team, x)
        return "own" if u < -17.5 else ("final" if u > 17.5 else "mid")

    # ---- speed via +/-12 frame central window ----
    def speed_at(tid, f):
        g0 = max(fmin, f - WIN_HALF)
        g1 = min(fmax, f + WIN_HALF)
        if g1 - g0 < 6 or tid not in pos.get(g0, {}) or tid not in pos.get(g1, {}):
            return 0.0, None
        x0, y0 = pos[g0][tid]
        x1, y1 = pos[g1][tid]
        dt = (g1 - g0) / GSR_FPS
        d = math.hypot(x1 - x0, y1 - y0)
        h = math.degrees(math.atan2(y1 - y0, x1 - x0)) % 360.0 if d >= 0.5 else None
        return d / dt, h

    # ---- carrier: sticky + BAS-anchored possession state machine ----
    # v1 (raw nearest <= 2.5 m per frame) FLICKERED: 551 segments / 10 min,
    # median 0.2 s, 379 < 0.5 s — the ball in flight passes nearest to
    # several players in turn, and carrier <-> presser jostle alternates.
    # Ball speed at carrier changes: median 7.08 m/s (69% > 5 m/s), so
    # most changes are flights, not possession changes. A carrier must
    # therefore be POSSESSION, not proximity:
    #   * a new carrier needs K = 6 straight frames (0.24 s) as nearest
    #     (<= 2.5 m) before the switch counts;
    #   * BAS pass-type events (ball leaves the foot) set carrier = None
    #     at the event frame — flight begins, nobody possesses the ball;
    #   * BAS DRIVE / TACKLE / BLOCK events set the actor as carrier at
    #     once (actor within 2.5 m of the ball);
    #   * ball-unknown, or nearest > 2.5 m, for K straight frames also
    #     clears the carrier (loose ball / dead ball / tracking gap).
    # LEAVES_FOOT / TAKES_BALL label sets are the full BAS vocabulary;
    # only 6/2252 BAS actions lack player_id (2 DRIVE + 4 PASS) — those
    # still trigger the LEAVES_FOOT clear via their label.
    LEAVES_FOOT = {"PASS", "HIGH PASS", "CROSS", "SHOT", "HEADER",
                   "OUT", "GOAL", "FREE KICK", "THROW IN"}
    TAKES_BALL = {"DRIVE", "PLAYER SUCCESSFUL TACKLE", "BALL PLAYER BLOCK"}
    CARRIER_CONFIRM_FRAMES = 6
    pid2tid = {}
    for recs in frames.values():
        for r in recs:
            if "player_id" in r:
                pid2tid[str(r["player_id"])] = (
                    "LEFT" if r["team"] == "left" else "RIGHT") + "_" + str(r["jersey"])
    carrier = {}   # frame -> tid or None
    carrier_d = {}  # frame -> dist of nearest player to ball
    cur_c = None
    cand, cand_n = None, 0
    none_n = 0
    for f in sorted(frames):
        # BAS overrides at this frame (before the nearest-based update)
        bas_here = bas_by_frame.get(f, [])
        for a in bas_here:
            lab = a["label"]
            if lab in LEAVES_FOOT:
                cur_c, cand, cand_n, none_n = None, None, 0, 0
            elif lab in TAKES_BALL:
                actor = pid2tid.get(str(a.get("player_id")))
                b0 = ball_at(f)
                if actor is not None and b0 is not None \
                        and actor in pos[f] \
                        and dist(pos[f][actor][0], pos[f][actor][1],
                                 b0[0], b0[1]) <= CARRIER_MAX_DIST:
                    cur_c, cand, cand_n, none_n = actor, None, 0, 0
        b = ball_at(f)
        if b is None:
            none_n += 1
            if none_n >= CARRIER_CONFIRM_FRAMES:
                cur_c, cand, cand_n = None, None, 0
            carrier[f] = cur_c
            carrier_d[f] = None
            continue
        best, bestd = None, 1e9
        for tid, (x, y) in pos[f].items():
            dd = dist(x, y, b[0], b[1])
            if dd < bestd:
                bestd, best = dd, tid
        carrier_d[f] = bestd
        nearest = best if bestd <= CARRIER_MAX_DIST else None
        if nearest is None:
            none_n += 1
            if none_n >= CARRIER_CONFIRM_FRAMES:
                cur_c, cand, cand_n = None, None, 0
        else:
            none_n = 0
            if nearest == cur_c:
                cand, cand_n = None, 0
            elif nearest == cand:
                cand_n += 1
                if cand_n >= CARRIER_CONFIRM_FRAMES:
                    cur_c, cand, cand_n = cand, None, 0
            else:
                cand, cand_n = nearest, 1
        carrier[f] = cur_c

    n_known = sum(1 for f in sorted(frames) if ball_at(f) is not None)
    n_carrier = sum(1 for f in sorted(frames) if carrier[f] is not None)
    print(f"frames: {len(frames)} ({(len(frames))/GSR_FPS/60:.1f} min), "
          f"ball known {n_known} ({n_known/len(frames)*100:.1f}%), "
          f"carrier known {n_carrier} ({n_carrier/len(frames)*100:.1f}%)")
    # carrier segment stats (possession stability check)
    _segs = []
    _cur, _st = None, None
    for f in sorted(frames):
        c = carrier[f]
        if c != _cur:
            if _cur is not None:
                _segs.append((_cur, _st, f - 1, f - _st))
            _cur, _st = c, f
    if _cur is not None:
        _segs.append((_cur, _st, sorted(frames)[-1],
                      sorted(frames)[-1] - _st + 1))
    print(f"carrier segments: {len(_segs)}, median "
          f"{float(np.median([s[3] for s in _segs])) / GSR_FPS:.2f} s, "
          f"<0.5 s: {sum(1 for s in _segs if s[3] < 12)}")

    # ---- carrier-change frames (receipt proxy) ----
    carrier_change = set()
    prev = None
    for f in sorted(frames):
        c = carrier[f]
        if c is not None and prev is not None and c != prev:
            carrier_change.add(f)
        if c is not None:
            prev = c

    # ---- episode detection ----
    episodes = []
    touches = []  # < 0.5 s entries, reported separately
    open_ep = {}  # defender tid -> builder

    def dist_to_carrier(tid, f):
        c = carrier[f]
        if c is None:
            return None
        x, y = pos[f][tid]
        cx, cy = pos[f][c]
        return dist(x, y, cx, cy)

    def close_ep(b, f, outcome, detail):
        b["end_frame"] = f
        b["end_t"] = (f - w0) / GSR_FPS
        b["frames_n"] = len(b["dists"])
        b["duration_s"] = round(b["frames_n"] / GSR_FPS, 2)
        b["min_dist_m"] = round(min(b["dists"]), 2) if b["dists"] else None
        b["mean_close_vel"] = round(float(np.mean(b["close_vels"])), 2) \
            if b["close_vels"] else None
        b["outcome"] = outcome
        b["outcome_detail"] = detail
        # outcome window: 3 s after end
        b["outcome_window"] = (f, min(fmax, f + int(OUTCOME_WINDOW_S * GSR_FPS)))
        (episodes if b["frames_n"] >= MIN_EPISODE_FRAMES else touches).append(b)
        open_ep.pop(b["defender"], None)

    for f in sorted(frames):
        c = carrier[f]
        # BAS pass-type events at this frame close the nearest open presser
        # as forced_pass (file 34) — BEFORE the carrier-None close,
        # because the carrier machine sets carrier = None at the pass
        # frame itself (flight begins), so the old order made this branch
        # dead code. Nearest presser is measured to the BALL (still at
        # the passer's feet at launch); fallback = previous carrier pos.
        for a in bas_by_frame.get(f, []):
            if a["label"] in PASS_LABELS and open_ep:
                bpos = ball_at(f)
                if bpos is None and f > fmin and carrier.get(f - 1) is not None:
                    pc = carrier[f - 1]
                    bpos = pos[f - 1][pc]
                if bpos is not None:
                    best, bestd = None, 1e9
                    for b in open_ep.values():
                        dd = dist(pos[f][b["defender"]][0],
                                  pos[f][b["defender"]][1], bpos[0], bpos[1])
                        if dd < bestd:
                            bestd, best = dd, b["defender"]
                    if best is not None:
                        close_ep(open_ep[best], f, "forced_pass",
                                 f"BAS {a['label']} while pressed (nearest presser only)")
        if c is None:
            for b in list(open_ep.values()):
                close_ep(b, f, "unresolved",
                         "carrier unknown (ball unknown or nearest > 2.5 m)")
            prev_carrier = None
            continue
        cteam = roster[c]["team"]
        # carrier change: effective if new carrier IS the presser;
        # unresolved for others if team changed; same-team change keeps open
        prev_c = carrier.get(f - 1)
        if prev_c is not None and prev_c != c:
            for b in list(open_ep.values()):
                if b["defender"] == c:
                    close_ep(b, f, "regain_effective",
                             "new carrier is the pressing player himself (file 34)")
                elif b["carrier_team"] != cteam:
                    close_ep(b, f, "unresolved",
                             "ball changed teams but new carrier is not this presser")
        # update episodes for current defenders (exclude GKs as pressers)
        defenders = [t for t in pos[f] if roster[t]["team"] != cteam and t not in gks]
        present = set()
        for tid in defenders:
            dd = dist_to_carrier(tid, f)
            if dd is None or dd > EPISODE_RADIUS:
                continue
            present.add(tid)
            b = open_ep.get(tid)
            if b is None:
                others = [o for o in defenders
                          if o != tid and dist_to_carrier(o, f) is not None
                          and dist_to_carrier(o, f) <= COORD_RADIUS]
                cx, cy = pos[f][c]
                # trigger context at start
                csp, _ = speed_at(c, f)
                mates = [o for o in pos[f]
                         if roster[o]["team"] == cteam and o != c]
                nearest_mate = min((dist(pos[f][o][0], pos[f][o][1], cx, cy)
                                    for o in mates), default=None)
                near_def = sum(1 for o in defenders
                               if dist_to_carrier(o, f) is not None
                               and dist_to_carrier(o, f) <= 15.0)
                # cover: presser's teammate goal-side of presser within 10 m
                px, py = pos[f][tid]
                pteam = roster[tid]["team"]
                pu = attack_coord(pteam, px)
                cover = any(
                    attack_coord(pteam, pos[f][o][0]) < pu
                    and dist(pos[f][o][0], pos[f][o][1], px, py) <= 10.0
                    for o in pos[f]
                    if roster[o]["team"] == pteam and o != tid and o not in gks)
                # time since carrier received (frames since carrier id changed)
                since = 0
                g = f
                while g > fmin and carrier.get(g - 1) == c:
                    since += 1
                    g -= 1
                b = {"defender": tid, "team": pteam, "carrier": c,
                     "carrier_team": cteam, "start_frame": f,
                     "start_t": round((f - w0) / GSR_FPS, 2),
                     "dists": [], "close_vels": [],
                     "coordinated": len(others) > 0,
                     "pressers_at_start": len(others) + 1,
                     "trigger": {"zone": zone_of(cteam, cx),
                                 "carrier_speed": round(csp, 2),
                                 "frames_since_receipt": since,
                                 "carrier_nearest_mate_m":
                                     round(nearest_mate, 2)
                                     if nearest_mate is not None else None,
                                 "cover_behind": bool(cover),
                                 "defenders_within_15m": near_def}}
                open_ep[tid] = b
            b["dists"].append(dd)
            # closing velocity at f: -(d(f+12) - d(f-12)) / 0.96
            g0 = max(fmin, f - WIN_HALF)
            g1 = min(fmax, f + WIN_HALF)
            if (g1 - g0 >= 6 and carrier.get(g0) is not None
                    and carrier.get(g1) is not None):
                d0 = dist(pos[g0][tid][0], pos[g0][tid][1],
                          pos[g0][carrier[g0]][0], pos[g0][carrier[g0]][1])
                d1 = dist(pos[g1][tid][0], pos[g1][tid][1],
                          pos[g1][carrier[g1]][0], pos[g1][carrier[g1]][1])
                b["close_vels"].append(-(d1 - d0) / ((g1 - g0) / GSR_FPS))
        for b in list(open_ep.values()):
            if b["defender"] not in present:
                close_ep(b, f, "unresolved", "defender left the pressing radius")
    for b in list(open_ep.values()):
        close_ep(b, fmax, "unresolved", "window ended with episode still open")

    # ---- post-hoc outcome resolution (3 s window after end) ----
    for b in episodes:
        if b["outcome"] in ("regain_effective", "forced_pass"):
            continue
        f0, f1 = b["outcome_window"]
        # team regain? carrier becomes pressing team within window
        regained = None
        for f in range(f0, f1 + 1):
            cc = carrier.get(f)
            if cc is not None and roster[cc]["team"] == b["team"]:
                regained = f
                break
        if regained is not None:
            b["outcome"] = "regain_team"
            b["outcome_detail"] = f"pressing team carrier at frame {regained}"
            continue
        # beaten? same-team carrier moves > 5 m from end position, no pass
        end_c = b["carrier"]
        if end_c in pos.get(f0, {}) and end_c in pos.get(f1, {}):
            moved = dist(pos[f0][end_c][0], pos[f0][end_c][1],
                         pos[f1][end_c][0], pos[f1][end_c][1])
            same_team_kept = all(
                carrier.get(f) is None or roster[carrier[f]]["team"] == b["carrier_team"]
                for f in range(f0, f1 + 1) if carrier.get(f) is not None)
            if moved >= BEATEN_MOVE_M and same_team_kept:
                b["outcome"] = "beaten"
                b["outcome_detail"] = f"carrier carried {moved:.1f} m, no pass/regain in 3 s"
                continue
        # stays unresolved (defender left radius / ball gap / window end)
        if b["outcome"] == "unresolved" and b["outcome_detail"].startswith("defender left"):
            b["outcome_detail"] += " (no regain/pass/beaten in 3 s)"

    # ---- committed flag ----
    for b in episodes:
        b["committed"] = bool(
            (b["mean_close_vel"] is not None and b["mean_close_vel"] >= COMMIT_CLOSE_VEL)
            or (b["min_dist_m"] is not None and b["min_dist_m"] < COMMIT_MIN_DIST))

    # ---- containment spells (file 34) ----
    spells = []
    open_sp = {}

    def close_sp(c, f):
        if c["frames_n"] >= MIN_SPELL_FRAMES:
            spells.append(c)
        open_sp.pop(c["defender"], None)

    for f in sorted(frames):
        c = carrier[f]
        if c is None:
            for cc in list(open_sp.values()):
                close_sp(cc, f)
            continue
        b = ball_at(f)
        cteam = roster[c]["team"]
        cx, cy = pos[f][c]
        for tid in pos[f]:
            if roster[tid]["team"] == cteam or tid in gks:
                continue
            x, y = pos[f][tid]
            dd = dist(x, y, cx, cy)
            # goal-side: defender's attack coord < carrier's (own goal behind)
            pteam = roster[tid]["team"]
            goal_side = attack_coord(pteam, x) < attack_coord(pteam, cx)
            # goalmouth: within 6 m of own goal
            own_goal_x = -52.5 if pteam == "LEFT" else 52.5
            goalmouth = dist(x, y, own_goal_x, 0) < GOALMOUTH_EXCLUDE
            if goal_side and SPELL_INNER < dd <= SPELL_OUTER and not goalmouth:
                cc = open_sp.get(tid)
                if cc is None:
                    others = [o for o in pos[f]
                              if roster[o]["team"] == pteam and o != tid
                              and o not in gks
                              and SPELL_INNER < dist(pos[f][o][0], pos[f][o][1], cx, cy) <= SPELL_OUTER
                              and attack_coord(pteam, pos[f][o][0]) < attack_coord(pteam, cx)]
                    cc = {"defender": tid, "team": pteam, "carrier_team": cteam,
                          "start_frame": f, "start_t": round((f - w0) / GSR_FPS, 2),
                          "frames_n": 0, "min_dist_m": 1e9, "max_dist_m": 0,
                          "coordinated": len(others) > 0}
                    open_sp[tid] = cc
                cc["frames_n"] += 1
                cc["min_dist_m"] = min(cc["min_dist_m"], dd)
                cc["max_dist_m"] = max(cc["max_dist_m"], dd)
            elif tid in open_sp:
                # entered episode radius -> discard (was an approach, not containment)
                open_sp.pop(tid, None)
    for cc in list(open_sp.values()):
        close_sp(cc, fmax)
    for cc in spells:
        cc["end_t"] = round(cc["start_t"] + cc["frames_n"] / GSR_FPS, 2)
        cc["duration_s"] = round(cc["frames_n"] / GSR_FPS, 2)
        cc["min_dist_m"] = round(cc["min_dist_m"], 2)
        cc["max_dist_m"] = round(cc["max_dist_m"], 2)

    # ---- engine-definition counters (like-for-like) ----
    # Mirror of sim.ts movePlayer press block (verified 2026-11-07):
    #   * the block runs ONLY when a carrier exists; during flight
    #     (carrier null) pressing / pressCloseEmitted are NOT reset —
    #     the state FREEZES. v1 wrongly reset inside-state on every
    #     carrier-None frame, re-firing an event for every defender
    #     already inside 10/15/25 m at each receipt (842 events — 4.7x).
    #   * episode = entry into press radius R (15/25/35 m); the 10 m
    #     event fires ONCE per R-episode (pressCloseEmitted resets only
    #     on exit from R, not on exit from 10 m).
    #   * pressDist = distance moved while inside 25 m of the carrier
    #     (default pressIntensity 0.5 -> 15 + 0.5*20 = 25 m).
    eng = {"events": {r: 0 for r in ENGINE_EPISODE_RADII},
           "episodes": {r: 0 for r in ENGINE_EPISODE_RADII},
           "press_dist_m": 0.0, "total_dist_m": 0.0, "gk_press_frames": 0}
    inside = {t: {r: False for r in ENGINE_EPISODE_RADII} for t in roster}
    emitted = {t: {r: False for r in ENGINE_EPISODE_RADII} for t in roster}
    prev_pos = {}
    for f in sorted(frames):
        c = carrier[f]
        for tid in pos[f]:
            x, y = pos[f][tid]
            if tid in prev_pos:
                moved = dist(x, y, prev_pos[tid][0], prev_pos[tid][1])
                eng["total_dist_m"] += moved
                if c is not None and roster[tid]["team"] != roster[c]["team"] \
                        and tid not in gks:
                    cx, cy = pos[f][c]
                    if dist(x, y, cx, cy) < 25.0:
                        eng["press_dist_m"] += moved
            prev_pos[tid] = (x, y)
        if c is None:
            continue  # state freezes — exactly like sim.ts in flight
        cx, cy = pos[f][c]
        cteam = roster[c]["team"]
        for tid in pos[f]:
            if roster[tid]["team"] == cteam:
                continue
            dd = dist(pos[f][tid][0], pos[f][tid][1], cx, cy)
            if tid in gks and dd <= 5.0:
                eng["gk_press_frames"] += 1
            if tid in gks:
                continue
            for r in ENGINE_EPISODE_RADII:
                if dd < r:
                    if not inside[tid][r]:
                        eng["episodes"][r] += 1
                        inside[tid][r] = True
                        emitted[tid][r] = False
                    if dd < ENGINE_EVENT_RADIUS and not emitted[tid][r]:
                        eng["events"][r] += 1
                        emitted[tid][r] = True
                else:
                    inside[tid][r] = False
                    emitted[tid][r] = False

    # ---- summary ----
    dur_min = len(frames) / GSR_FPS / 60
    known_min = n_carrier / GSR_FPS / 60
    import collections
    oc = collections.Counter(b["outcome"] for b in episodes)
    summary = {
        "window_frames": [w0, w1],
        "window_minutes": round(dur_min, 2),
        "carrier_known_minutes": round(known_min, 2),
        "ball_known_pct": round(n_known / len(frames) * 100, 1),
        "carrier_known_pct": round(n_carrier / len(frames) * 100, 1),
        "bas_actions_in_window": len(bas_win),
        "episodes_n": len(episodes),
        "episodes_per_min_wall": round(len(episodes) / dur_min, 2),
        "episodes_per_min_carrier_known": round(len(episodes) / known_min, 2) if known_min else None,
        "touches_lt_0p5s": len(touches),
        "outcomes": dict(oc),
        "committed_n": sum(1 for b in episodes if b["committed"]),
        "committed_pct": round(100 * sum(1 for b in episodes if b["committed"]) / max(len(episodes), 1), 1),
        "coordinated_n": sum(1 for b in episodes if b["coordinated"]),
        "coordinated_pct": round(100 * sum(1 for b in episodes if b["coordinated"]) / max(len(episodes), 1), 1),
        "pressers_at_start_dist": dict(collections.Counter(b["pressers_at_start"] for b in episodes)),
        "duration_s_mean": round(float(np.mean([b["duration_s"] for b in episodes])), 2) if episodes else None,
        "duration_s_median": round(float(np.median([b["duration_s"] for b in episodes])), 2) if episodes else None,
        "min_dist_median": round(float(np.median([b["min_dist_m"] for b in episodes])), 2) if episodes else None,
        "mean_close_vel_median": round(float(np.median([b["mean_close_vel"] for b in episodes if b["mean_close_vel"] is not None])), 2) if episodes else None,
        "spells_n": len(spells),
        "spells_duration_mean": round(float(np.mean([s["duration_s"] for s in spells])), 2) if spells else None,
        "carrier_segments_n": len(_segs),
        "carrier_segment_median_s": round(float(np.median([s[3] for s in _segs])) / GSR_FPS, 2) if _segs else None,
        "carrier_segments_lt_0p5s": sum(1 for s in _segs if s[3] < 12),
        "engine_def": {
            # primary like-for-like vs engine INTENSITY CHECK (default
            # pressIntensity 0.5 -> radius 25 m): 17.8 events/min,
            # 130.3 episodes/player/match, 38% pressDist share
            "press_events_10m_per_radius": {str(r): eng["events"][r] for r in ENGINE_EPISODE_RADII},
            "press_events_10m_25m": eng["events"][25.0],
            "press_events_per_min_wall_25m": round(eng["events"][25.0] / dur_min, 2),
            "press_events_per_min_carrier_known_25m": round(eng["events"][25.0] / known_min, 2) if known_min else None,
            "episodes_per_radius": {str(r): eng["episodes"][r] for r in ENGINE_EPISODE_RADII},
            "episodes_per_player_per_match_25m": round(eng["episodes"][25.0] / 20 * 9, 1),
            "press_dist_share_pct": round(100 * eng["press_dist_m"] / max(eng["total_dist_m"], 1), 1),
            "gk_press_frames": eng["gk_press_frames"],
        },
    }
    print(json.dumps(summary, indent=1, ensure_ascii=False))
    with open(out_path, "w") as fh:
        json.dump({"summary": summary, "episodes": episodes, "touches": touches,
                   "spells": spells, "roster": roster}, fh, ensure_ascii=False)
    print(f"saved {out_path}")


if __name__ == "__main__":
    main()
