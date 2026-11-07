"""Vong 06: convert GSR window 12000..12500 (half 1, ~8:00-8:20) to timeline format.
Same conventions as soccertrack-data/convert_to_timeline.py (centre-origin
metric, viewer_x=GSR_x, viewer_z=GSR_y, speed over +/-12 GSR-frame window,
10 fps resampling, no interpolation), except: no CROSS in this window, so
phase label: build_up throughout (provisional label only; window is a
continuation of the left-team possession from vong 04, PASS 11511 onward).
Label only; measurement uses positions and speed_m_s, not phase.
Ball from ball-117093-1st.npz as in vong 01.
"""
import json
import math

import numpy as np

GSR_START, GSR_END = 12000, 12500
N_OUT = int((GSR_END - GSR_START) / 25.0 * 10) + 1  # 201 frames, t 0.0..20.0
OUT_PATH = "vong06-timeline.json"

gsr = json.load(open("vong06-gsr-window.json"))
frames = {int(k): v for k, v in gsr["frames"].items()}
ball = np.load("/home/hatch/workspace/SoccerAnalystAI/soccertrack-data/ball-117093-1st.npz")
bx, by, bs = ball["x"], ball["y"], ball["status"]
bas = json.load(open("/home/hatch/workspace/SoccerAnalystAI/soccertrack-data/bas-117093.json"))["actions"]

roster = {}
for recs in frames.values():
    for r in recs:
        roster.setdefault((r["team"], r["jersey"]),
                          {"team": r["team"], "jersey": r["jersey"],
                           "role": r["role"], "track": r["track"],
                           "player_id": r["player_id"]})
players = []
for (team, jersey) in sorted(roster.keys()):
    info = roster[(team, jersey)]
    tid = ("LEFT" if team == "left" else "RIGHT") + "_" + str(jersey)
    players.append({"id": tid, "team": "LEFT" if team == "left" else "RIGHT",
                    "jersey": jersey, "role": info["role"],
                    "track_id": info["track"], "player_id": info["player_id"]})
pid_to_tid = {str(p["player_id"]): p["id"] for p in players}

pos = {}
for f, recs in frames.items():
    pos[f] = {("LEFT" if r["team"] == "left" else "RIGHT") + "_" + str(r["jersey"]): (r["x"], r["y"])
              for r in recs}


def motion_at(g):
    g0 = max(GSR_START, g - 12)
    g1 = min(GSR_END, g + 12)
    dt = (g1 - g0) / 25.0
    out = {}
    for tid in pos[g]:
        if tid not in pos.get(g0, {}) or tid not in pos.get(g1, {}):
            out[tid] = (0.0, None)
            continue
        x0, y0 = pos[g0][tid]
        x1, y1 = pos[g1][tid]
        dist = math.hypot(x1 - x0, y1 - y0)
        out[tid] = (dist / dt if dt > 0 else 0.0,
                    math.degrees(math.atan2(y1 - y0, x1 - x0)) % 360.0 if dist >= 0.5 else None)
    return out


events = []
for a in bas:
    fr = a.get("frame")
    if fr is None or not (GSR_START <= fr <= GSR_END):
        continue
    if not str(a["gameTime"]).startswith("1 -"):
        continue
    events.append({"gsr_frame": fr, "t": round((fr - GSR_START) / 25.0, 2),
                   "gameTime": a["gameTime"], "label": a["label"],
                   "team": a["team"], "player_id": a.get("player_id"),
                   "tid": pid_to_tid.get(str(a.get("player_id")))})
events.sort(key=lambda e: e["gsr_frame"])
print("events in window:", len(events))
for e in events:
    print(" ", e["gameTime"], "fr", e["gsr_frame"], "t", e["t"], e["label"], "->", e["tid"])

out_frames = []
prev_heading = {}
for k in range(N_OUT):
    t = round(k * 0.1, 1)
    g = GSR_START + int(k * 2.5 + 0.5)
    mot = motion_at(g)
    bi = g - 1
    ball_known = bool(bs[bi] != 0)
    ball_obj = {"x": round(float(bx[bi]), 2), "y": 0.16,
                "z": round(float(by[bi]), 2)} if ball_known else None
    plist = []
    for p in players:
        tid = p["id"]
        if tid not in pos[g]:
            continue
        x, y = pos[g][tid]
        speed, heading = mot[tid]
        if heading is None:
            heading = prev_heading.get(tid, 0.0)
        else:
            prev_heading[tid] = heading
        plist.append({"id": tid, "team": p["team"], "x": round(x, 2),
                      "z": round(y, 2), "speed_m_s": round(speed, 2),
                      "heading_deg": round(heading, 1)})
    out_frames.append({"t": t, "gsr_frame": g, "phase": "build_up",
                       "ball": ball_obj, "ball_known": ball_known,
                       "ball_status": int(bs[bi]), "players": plist})

out_events = []
for e in events:
    fi = next(i for i, f in enumerate(out_frames) if f["t"] >= e["t"] - 1e-9)
    out_events.append({"t": e["t"], "player": e["tid"], "action": e["label"].lower(),
                       "bas_gameTime": e["gameTime"], "bas_frame": e["gsr_frame"],
                       "frame_index": fi,
                       "note": f"{e['label']} phut {e['gameTime']} (BAS, {e['team']})"})

meta = {"version": "timeline-v1", "kind": "REAL_TRACKING_SOC CERTRACK_NOT_SAMPLE",
        "source": "SoccerTrack-v2, match 117093, half 1, GSR frames 12000..12500, BAS half-1 actions",
        "gsr_frame_range": [GSR_START, GSR_END], "tick_hz": 10,
        "duration_s": 20.0, "gsr_fps": 25,
        "note": "Vong 06 window; same conventions as vong 01/02/03/04 converter; phase label build_up throughout is provisional, not used in measurement."}
doc = {"meta": meta, "players": players, "events": out_events, "frames": out_frames}
with open(OUT_PATH, "w") as fh:
    json.dump(doc, fh)
print("wrote", OUT_PATH, "| frames:", len(out_frames), "| players:", len(players), "| events:", len(out_events))
