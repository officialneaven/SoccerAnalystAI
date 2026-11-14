#!/usr/bin/env python3
"""Supplementary checks for MEASURE-REAL-CARRIER (do not re-run the main
measurement; this only adds three verifications):

1. t=2706 spot check (engine): who had the ball, counts per team within
   5/8/10/15 m - reconciles T3 finding 2 (5 MU players stacked on 1 point)
   with the frame-share metric.
2. Defender direction after receipt: do DEFENDERS close on the ball in the
   3 s after a receipt (real vs engine, split by window)? The main script
   measured only the carrier's MATES - this is the direct test of
   "defenders converge on the ball".
3. Mate distance distribution at receipt: median mate distance to ball,
   share of mates > 25 m / > 30 m - checks whether the engine's larger
   mean distance is a stretched shape or a tail effect.

Loads the carrier machine / loaders from measure-real-carrier.py.
"""
import importlib.util
import json
import math
import os
import sys
from collections import Counter

import numpy as np

BASE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location(
    "mrc", os.path.join(BASE, "measure-real-carrier.py"))
mrc = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mrc)


def dist(ax, ay, bx, by):
    return math.hypot(ax - bx, ay - by)


def extra_real(data):
    fps = 25
    pos, carrier, ball_at = data["pos"], data["carrier"], data["ball_at"]
    team = {t: v["team"] for t, v in data["roster"].items()}
    gks = data["gks"]
    # segments -> receipts (same definition as main script)
    segs = []
    cur, st = None, None
    for f in sorted(pos):
        c = carrier.get(f)
        if c != cur:
            if cur is not None:
                segs.append((cur, st, f - 1))
            cur, st = c, f
    if cur is not None:
        segs.append((cur, st, data["fmax"]))
    receipts = [(c, st) for (c, st, en) in segs
                if c is not None and en - st + 1 >= 25]
    out = {"receipts": len(receipts), "mate_median_d0": [],
           "mate_gt25": 0, "mate_gt30": 0, "mate_n": 0,
           "def_dir": Counter(), "def_dir_n": 0,
           "def_mean_d": {0: [], 3: []}}
    for (c, st) in receipts:
        if st + 75 > data["fmax"]:
            continue
        pt = team[c]
        mates = [t for t in pos[st]
                 if team[t] == pt and t != c and t not in gks]
        defs = [t for t in pos[st]
                if team[t] != pt and t not in gks]
        b0, b3 = ball_at(st), ball_at(st + 75)
        if b0 is None:
            continue
        ds0 = sorted(dist(pos[st][m][0], pos[st][m][1], b0[0], b0[1])
                     for m in mates if m in pos[st])
        if ds0:
            out["mate_median_d0"].append(float(np.median(ds0)))
            out["mate_gt25"] += sum(1 for d in ds0 if d > 25)
            out["mate_gt30"] += sum(1 for d in ds0 if d > 30)
            out["mate_n"] += len(ds0)
        if b3 is None:
            continue
        d0s, d3s = [], []
        for d in defs:
            if d in pos[st] and d in pos[st + 75]:
                d0s.append(dist(pos[st][d][0], pos[st][d][1], b0[0], b0[1]))
                d3s.append(dist(pos[st + 75][d][0],
                                pos[st + 75][d][1], b3[0], b3[1]))
        if d0s:
            out["def_mean_d"][0].append(float(np.mean(d0s)))
            out["def_mean_d"][3].append(float(np.mean(d3s)))
            for a, b in zip(d0s, d3s):
                if b - a < -1.0:
                    out["def_dir"]["closing"] += 1
                elif b - a > 1.0:
                    out["def_dir"]["spreading"] += 1
                else:
                    out["def_dir"]["hold"] += 1
            out["def_dir_n"] += len(d0s)
    out["mate_median_d0"] = round(float(np.median(out["mate_median_d0"])), 2) \
        if out["mate_median_d0"] else None
    out["mate_gt25_pct"] = round(100 * out["mate_gt25"] / out["mate_n"], 1) \
        if out["mate_n"] else None
    out["mate_gt30_pct"] = round(100 * out["mate_gt30"] / out["mate_n"], 1) \
        if out["mate_n"] else None
    out["def_mean_d"] = {k: round(float(np.mean(v)), 2) if v else None
                         for k, v in out["def_mean_d"].items()}
    n = out["def_dir_n"]
    out["def_dir_pct"] = {k: round(100 * v / n, 1) if n else None
                          for k, v in out["def_dir"].items()}
    out["def_dir"] = dict(out["def_dir"])
    return out


def extra_engine(data):
    pos, carrier, ball = data["pos"], data["carrier"], data["ball"]
    team = data["teams"]
    gks = data["gks"]
    tmin, tmax = data["tmin"], data["tmax"]
    segs = []
    cur, st = None, None
    for t in sorted(pos):
        c = carrier.get(t)
        if c != cur:
            if cur is not None:
                segs.append((cur, st, t - 1))
            cur, st = c, t
    if cur is not None:
        segs.append((cur, st, tmax))
    receipts = [(c, st) for (c, st, en) in segs
                if c is not None and en - st + 1 >= 2]
    out = {"receipts": len(receipts), "mate_median_d0": [],
           "mate_gt25": 0, "mate_gt30": 0, "mate_n": 0,
           "def_dir": Counter(), "def_dir_n": 0,
           "def_mean_d": {0: [], 3: []}}
    for (c, st) in receipts:
        if st + 3 > tmax:
            continue
        pt = team[c]
        mates = [t for t in pos[st]
                 if team[t] == pt and t != c and t not in gks]
        defs = [t for t in pos[st]
                if team[t] != pt and t not in gks]
        b0, b3 = ball[st], ball[st + 3]
        ds0 = sorted(dist(pos[st][m][0], pos[st][m][1], b0[0], b0[1])
                     for m in mates if m in pos[st])
        if ds0:
            out["mate_median_d0"].append(float(np.median(ds0)))
            out["mate_gt25"] += sum(1 for d in ds0 if d > 25)
            out["mate_gt30"] += sum(1 for d in ds0 if d > 30)
            out["mate_n"] += len(ds0)
        d0s, d3s = [], []
        for d in defs:
            if d in pos[st] and d in pos[st + 3]:
                d0s.append(dist(pos[st][d][0], pos[st][d][1], b0[0], b0[1]))
                d3s.append(dist(pos[st + 3][d][0],
                                pos[st + 3][d][1], b3[0], b3[1]))
        if d0s:
            out["def_mean_d"][0].append(float(np.mean(d0s)))
            out["def_mean_d"][3].append(float(np.mean(d3s)))
            for a, b in zip(d0s, d3s):
                if b - a < -1.0:
                    out["def_dir"]["closing"] += 1
                elif b - a > 1.0:
                    out["def_dir"]["spreading"] += 1
                else:
                    out["def_dir"]["hold"] += 1
            out["def_dir_n"] += len(d0s)
    out["mate_median_d0"] = round(float(np.median(out["mate_median_d0"])), 2) \
        if out["mate_median_d0"] else None
    out["mate_gt25_pct"] = round(100 * out["mate_gt25"] / out["mate_n"], 1) \
        if out["mate_n"] else None
    out["mate_gt30_pct"] = round(100 * out["mate_gt30"] / out["mate_n"], 1) \
        if out["mate_n"] else None
    out["def_mean_d"] = {k: round(float(np.mean(v)), 2) if v else None
                         for k, v in out["def_mean_d"].items()}
    n = out["def_dir_n"]
    out["def_dir_pct"] = {k: round(100 * v / n, 1) if n else None
                          for k, v in out["def_dir"].items()}
    out["def_dir"] = dict(out["def_dir"])
    return out


def spot_t2706(data):
    pos, carrier, ball = data["pos"], data["carrier"], data["ball"]
    team = data["teams"]
    t = 2706
    b = ball[t]
    c = carrier[t]
    res = {"t": t, "ball": [round(b[0], 1), round(b[1], 1)],
           "carrier": c, "carrier_team": team[c] if c else None,
           "phase": data["phase"][t]}
    for r in (5.0, 8.0, 10.0, 15.0):
        res[f"within_{int(r)}m"] = {
            tm: sorted([tid for tid, (x, y) in pos[t].items()
                        if team[tid] == tm
                        and dist(x, y, b[0], b[1]) <= r])
            for tm in ("MU", "ARS")}
    # distances of the 5 stacked MU players named by T3
    for tid in ("MU_5_Shaw", "MU_3_deLigt", "MU_6_Baleba",
                "MU_7_Mainoo", "MU_2_Mazraoui"):
        if tid in pos[t]:
            x, y = pos[t][tid]
            res.setdefault("named_mu_dist_to_ball_m", {})[tid] = \
                round(dist(x, y, b[0], b[1]), 2)
    return res


def main():
    real = mrc.load_real()
    eng = mrc.load_engine()
    out = {"extra_real": extra_real(real),
           "extra_engine": extra_engine(eng),
           "t2706": spot_t2706(eng)}
    print(json.dumps(out, indent=1, ensure_ascii=False))
    with open(os.path.join(BASE, "MEASURE-REAL-CARRIER-EXTRA.json"),
              "w") as fh:
        json.dump(out, fh, ensure_ascii=False)
    print("saved MEASURE-REAL-CARRIER-EXTRA.json")


if __name__ == "__main__":
    main()
