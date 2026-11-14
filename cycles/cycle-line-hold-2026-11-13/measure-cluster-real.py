#!/usr/bin/env python3
"""Real-match cluster baseline for T4 F-A7 (supplement).

Question: in a REAL match, how often do 5+ players of ONE team sit within
r metres of the ball?  (Engine at t=0:47 live v2: 9 players of both teams in
one knot around the centre circle; most labels "Chay" toward the ball.)

Source: SoccerTrack match 117093, half 1, frames 1500-16500 (10 min, 25 fps)
  - GSR player positions: cycles/cycle-press-gsr-2026-11-07/gsr-window-press-10min.json
  - Ball positions: soccertrack-data/ball-117093-1st.npz (status != 0 = known)
  - Same coordinate system + frame indexing as measure_press_gsr.py
    (carrier = nearest player to ball, dist <= 2.5 m; press episode = 5.0 m).
  - Ball known 75.4% of the window; frames with unknown ball are EXCLUDED
    (not counted as 0) and reported.

Metric (F-A7): a frame counts as CLUSTERED(r) iff max over the two teams of
(# players of that team within r m of the ball) >= 5. All 11 players per
team counted (GK included; GK almost never contributes outside the box).

Output: cluster-real-10min.json (same dir).
"""
import json
import math
import os

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))  # SoccerAnalystAI
GSR = os.path.join(ROOT, "cycles/cycle-press-gsr-2026-11-07/gsr-window-press-10min.json")
BALL = os.path.join(ROOT, "soccertrack-data/ball-117093-1st.npz")
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "cluster-real-10min.json")

RADII = [5.0, 8.0, 10.0, 15.0, 20.0, 25.0]
THRESH = 5

import numpy as np


def main():
    gsr = json.load(open(GSR))
    w0, w1 = gsr["window"]
    frames = {int(k): v for k, v in gsr["frames"].items()}
    ball = np.load(BALL)
    bx, by, bs = ball["x"], ball["y"], ball["status"]

    n_ball_known = 0
    n_ball_unknown = 0
    # per radius: frames clustered, max count seen
    clustered = {r: 0 for r in RADII}
    maxcount = {r: 0 for r in RADII}
    # histogram of per-frame max count (either team) at each radius
    hist = {r: {} for r in RADII}
    # per-team clustered frames
    clustered_team = {r: {"LEFT": 0, "RIGHT": 0} for r in RADII}

    for f in sorted(frames):
        if not (w0 <= f <= w1):
            continue
        if bs[f - 1] == 0:
            n_ball_unknown += 1
            continue
        n_ball_known += 1
        b = (float(bx[f - 1]), float(by[f - 1]))
        counts = {"LEFT": {r: 0 for r in RADII}, "RIGHT": {r: 0 for r in RADII}}
        for rec in frames[f]:
            team = "LEFT" if rec["team"] == "left" else "RIGHT"
            d = math.hypot(rec["x"] - b[0], rec["y"] - b[1])
            for r in RADII:
                if d <= r:
                    counts[team][r] += 1
        for r in RADII:
            m = max(counts["LEFT"][r], counts["RIGHT"][r])
            maxcount[r] = max(maxcount[r], m)
            hist[r][m] = hist[r].get(m, 0) + 1
            if m >= THRESH:
                clustered[r] += 1
                if counts["LEFT"][r] >= THRESH:
                    clustered_team[r]["LEFT"] += 1
                if counts["RIGHT"][r] >= THRESH:
                    clustered_team[r]["RIGHT"] += 1

    result = {
        "source": "SoccerTrack match 117093 half 1, frames 1500-16500 (10 min @25fps); "
                  "GSR gsr-window-press-10min.json + ball-117093-1st.npz; same coords as measure_press_gsr.py",
        "window": [w0, w1],
        "frames_ball_known": n_ball_known,
        "frames_ball_unknown_excluded": n_ball_unknown,
        "threshold_players_one_team": THRESH,
        "per_radius": {},
    }
    for r in RADII:
        result["per_radius"][str(r)] = {
            "clustered_frames": clustered[r],
            "clustered_pct": round(100.0 * clustered[r] / n_ball_known, 3) if n_ball_known else None,
            "max_count_one_team": maxcount[r],
            "clustered_by_team": clustered_team[r],
            "hist_max_count": {str(k): v for k, v in sorted(hist[r].items())},
        }
    json.dump(result, open(OUT, "w"), indent=1)
    print(json.dumps(result, indent=1))


if __name__ == "__main__":
    main()
