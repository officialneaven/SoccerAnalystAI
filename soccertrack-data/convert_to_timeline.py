"""Convert SoccerTrack-v2 match 117093 half-1 window to demo timeline format.

Inputs (all in this folder):
  - gsr-window-117093-1st.json : GSR object records, frames 1589..1975
  - ball-117093-1st.npz         : per-frame ball x/y/status, frames 1..67625
  - bas-117093.json             : BAS actions (Drive mirror schema)

Output:
  ../viewer-3d/timelines/soccertrack-117093-real-cross-header-shot.json

Conventions (documented in the output file header too):
  - Viewer x = GSR x (pitch length, metres, centre origin); viewer z = GSR y
    (pitch width). Mirror caveat: GSR y grows to the top of the panoramic
    view; the viewer has no broadcast camera to match, so the mapping is
    self-consistent but may appear mirrored against the panoramic video.
  - Positions are grid-quantized (~1.05 m x 0.68 m cells, i.e. a 100x100
    grid over 105x68 m). Speed/heading therefore use a +/-12 GSR-frame
    (0.96 s) central window, never frame-to-frame steps.
  - heading_deg = atan2(dz, dx) in degrees, matching the sample file's
    convention (verified: sample +x movement -> heading 0).
  - Ball: used only when ball status != 0. Status 0 frames (ball not
    reliably located, incl. (0,0) placeholders and stale repeats) get
    ball=null + ball_known=false; the patched demo hides the ball there.
    The exact meaning of status codes 1/2/3 is NOT documented in the repo;
    they are treated as "position provided" and the code is preserved per
    frame. Ball height is not in the data -> y = 0.16 (ground ball).
  - Anim: speed-derived locomotion (Idle <0.5, WALK 0.5-2.0, RUN >2.0 m/s)
    overridden at BAS events: Pass -> Soccer Pass 1.0 s, Drive -> Dribble
    until next BAS event or +3 s, Header -> Header 0.5 s. Shot/Cross/Out
    get NO clip override (no matching open-play clip; Penalty Kick is
    banned as a generic-shot substitute by the atlas). Derived anims are
    NOT measured motion.
  - Phase: build_up before the CROSS event, final_third from CROSS onward
    (BAS-anchored: the cross marks the final-third attack; all 8 events
    occur at x > 30 m in the attacking third).
  - BAS half trap: the BAS file mixes half 1 and half 2 actions, and half-2
    frame numbers collide with half-1 frame numbers. Only actions whose
    gameTime starts with "1 -" and whose frame falls in the window are used.
"""
import json
import math

import numpy as np

GSR_START, GSR_END = 1589, 1975
OUT_PATH = "../viewer-3d/timelines/soccertrack-117093-real-cross-header-shot.json"

gsr = json.load(open("gsr-window-117093-1st.json"))
frames = {int(k): v for k, v in gsr["frames"].items()}
ball = np.load("ball-117093-1st.npz")
bx, by, bs = ball["x"], ball["y"], ball["status"]
bas = json.load(open("bas-117093.json"))["actions"]

# ---- player roster: stable identity (team, jersey) -> timeline id ----
roster = {}
for recs in frames.values():
    for r in recs:
        key = (r["team"], r["jersey"])
        roster.setdefault(key, {"team": r["team"], "jersey": r["jersey"],
                                "role": r["role"], "track": r["track"],
                                "player_id": r["player_id"]})
players = []
for (team, jersey) in sorted(roster.keys()):
    info = roster[(team, jersey)]
    tid = ("LEFT" if team == "left" else "RIGHT") + "_" + str(jersey)
    players.append({"id": tid, "team": "LEFT" if team == "left" else "RIGHT",
                    "jersey": jersey, "role": info["role"],
                    "track_id": info["track"], "player_id": info["player_id"]})
pid_to_tid = {}
for p in players:
    pid_to_tid[str(p["player_id"])] = p["id"]

# position lookup: frame -> tid -> (x, y)
pos = {}
for f, recs in frames.items():
    d = {}
    for r in recs:
        tid = ("LEFT" if r["team"] == "left" else "RIGHT") + "_" + str(r["jersey"])
        d[tid] = (r["x"], r["y"])
    pos[f] = d


def motion_at(g):
    """speed + heading per player at GSR frame g via +/-12 frame window."""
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
        dx, dy = x1 - x0, y1 - y0
        dist = math.hypot(dx, dy)
        speed = dist / dt if dt > 0 else 0.0
        heading = math.degrees(math.atan2(dy, dx)) % 360.0 if dist >= 0.5 else None
        out[tid] = (speed, heading)
    return out


# ---- BAS events in window (half 1 only!) ----
events = []
for a in bas:
    fr = a.get("frame")
    if fr is None or not (GSR_START <= fr <= GSR_END):
        continue
    if not str(a["gameTime"]).startswith("1 -"):
        continue
    tid = pid_to_tid.get(str(a.get("player_id")))
    events.append({"gsr_frame": fr, "t": round((fr - GSR_START) / 25.0, 2),
                   "gameTime": a["gameTime"], "label": a["label"],
                   "team": a["team"], "player_id": a.get("player_id"),
                   "tid": tid})
events.sort(key=lambda e: e["gsr_frame"])
print("events in window:", len(events))
for e in events:
    print(" ", e["gameTime"], "fr", e["gsr_frame"], "t", e["t"], e["label"], "->", e["tid"])

# ---- anim overrides per player: list of (t_start, t_end, clip) ----
ACTION_CLIP = {"PASS": ("Soccer Pass.fbx", 1.0),
               "DRIVE": ("Dribble.fbx", None),  # until next event or +3 s
               "HEADER": ("Header.fbx", 0.5)}
overrides = {}  # tid -> [(t0, t1, clip)]
unmapped = []
for i, e in enumerate(events):
    if e["label"] not in ACTION_CLIP or e["tid"] is None:
        if e["tid"] is None:
            unmapped.append(e)
        continue
    clip, dur = ACTION_CLIP[e["label"]]
    if dur is None:  # DRIVE: until next BAS event or +3 s
        nxt = events[i + 1]["t"] if i + 1 < len(events) else e["t"] + 3.0
        t1 = min(nxt, e["t"] + 3.0)
    else:
        t1 = e["t"] + dur
    overrides.setdefault(e["tid"], []).append((e["t"], t1, clip))
print("unmapped events (no actor in GSR):", unmapped)

# ---- build output frames at 10 fps ----
cross_t = next(e["t"] for e in events if e["label"] == "CROSS")
out_frames = []
prev_heading = {}
for k in range(0, 155):  # t = 0.0 .. 15.4 s
    t = round(k * 0.1, 1)
    g = GSR_START + int(k * 2.5 + 0.5)
    mot = motion_at(g)
    bi = g - 1  # ball npz is 1-indexed: frame f -> index f-1
    ball_known = bool(bs[bi] != 0)
    ball_obj = {"x": round(float(bx[bi]), 2), "y": 0.16,
                "z": round(float(by[bi]), 2)} if ball_known else None
    plist = []
    for p in players:
        tid = p["id"]
        x, y = pos[g][tid]
        speed, heading = mot[tid]
        if heading is None:
            heading = prev_heading.get(tid, 0.0)
        else:
            prev_heading[tid] = heading
        if speed < 0.5:
            anim = "Idle.fbx"
        elif speed <= 2.0:
            anim = "WALK IN PLACE.fbx"
        else:
            anim = "RUN IN PLACE.fbx"
        for t0, t1, clip in overrides.get(tid, []):
            if t0 - 1e-9 <= t <= t1 + 1e-9:
                anim = clip
                break
        plist.append({"id": tid, "team": p["team"], "x": round(x, 2),
                      "z": round(y, 2), "speed_m_s": round(speed, 2),
                      "heading_deg": round(heading, 1), "anim": anim})
    out_frames.append({"t": t, "gsr_frame": g,
                       "phase": "build_up" if t < cross_t else "final_third",
                       "ball": ball_obj, "ball_known": ball_known,
                       "ball_status": int(bs[bi]),
                       "players": plist})

out_events = []
for e in events:
    clip = ACTION_CLIP.get(e["label"], (None, None))[0]
    # frame_index: first output frame with t >= event t (demo shows the
    # event from that frame onward). bas_frame is the exact GSR frame.
    fi = next(i for i, f in enumerate(out_frames) if f["t"] >= e["t"] - 1e-9)
    out_events.append({"t": e["t"], "player": e["tid"], "action": e["label"].lower(),
                       "anim": clip, "bas_gameTime": e["gameTime"],
                       "bas_frame": e["gsr_frame"], "frame_index": fi,
                       "note": f"{e['label']} phut {e['gameTime']} (BAS, {e['team']})"})

meta = {
    "version": "timeline-v1",
    "kind": "REAL_TRACKING_SOC CERTRACK_NOT_SAMPLE",
    "source": "SoccerTrack-v2, match 117093, half 1, GSR frames 1589..1975, BAS half-1 actions",
    "source_links": [
        "https://atomscott.github.io/SoccerTrack-v2/",
        "https://github.com/AtomScott/SoccerTrack-v2",
        "https://drive.google.com/drive/folders/1N2Qx2qkFgRtpbHitl2Vh6sLVYGgqkWwn",
    ],
    "license": "CC BY 4.0 (dataset) + MIT (code). Attribution: Scott et al., SoccerTrack v2 (arXiv:2508.01802).",
    "attribution": "Data: Atom Scott et al., SoccerTrack v2. Used with attribution under CC BY 4.0.",
    "pitch_m": {"length": 105, "width": 68},
    "coord": "GSR system: centre-origin metric; x grows toward the right side of the panoramic view (goal lines at x=+-52.5, pitch length 105 m); y grows toward the top of the view (sidelines at y=+-34.0, pitch width 68 m). Mapping applied: viewer_x = GSR_x (NO sign change), viewer_z = GSR_y (NO sign change, NO axis swap). Positions outside the 105x68 rectangle occur (out-of-play areas, edge cells) and are kept as recorded, never clipped. Mirror caveat: the viewer has no broadcast camera to match, so the mapping is self-consistent but may appear mirrored against the panoramic video.",
    "interpolation": "NONE. No position is interpolated. Each output frame copies verbatim the GSR values of its sampled source frame (rounded to 2 decimals for file size only). Output frame k uses GSR frame 1589 + int(k*2.5+0.5); the per-frame gsr_frame field states exactly which source frame was used. Speed/heading are the ONLY derived quantities (0.96 s window, see quantization) and are marked derived by this header.",
    "identity": "Player identity = team_side + jersey, kept stable across the whole segment (verified: 22 tracks in the 387 source frames, zero team/jersey/role changes). Timeline id = LEFT_<jersey> / RIGHT_<jersey>; track_id and player_id are preserved per player in the players list, so the combination step can join each player's trajectory across frames by track_id, jersey, or player_id.",
    "event_anchor": "Each event carries bas_frame (exact GSR frame of the BAS action), t (exact BAS time in seconds from window start), and frame_index (first output frame with t >= event t; the demo shows the event from that frame onward). Events trace to exact timeline frames; no event was moved to fit the grid.",
    "quantization": "GSR positions sit on a ~1.05 m x 0.68 m grid (100x100 cells over 105x68 m). Speed/heading are therefore computed over a +/-12 GSR-frame (0.96 s) central window, never frame-to-frame; speeds are coarse (~1.1 m/s steps).",
    "tick_hz": 10,
    "duration_s": 15.4,
    "gsr_fps": 25,
    "gsr_frame_range": [GSR_START, GSR_END],
    "resampling": "output frame k (t=k*0.1 s) uses GSR frame 1589 + int(k*2.5+0.5) (nearest-frame resampling 25 fps -> 10 fps).",
    "ball": "Ball positions come from the Drive mirror's ball/117093_1st_ball.npz (per-frame x/y, same centre-origin metric system). ball_known=false exactly when ball status == 0 (ball not reliably located: (0,0) placeholders and stale repeats occur at status 0). Status codes 1/2/3 are NOT documented in the repo; they are treated as 'position provided' and the code is preserved per frame as ball_status. Ball height is not in the data, so y = 0.16 (ground ball). GSR itself contains NO ball entity; BAS contains NO coordinates. Never snap the ball to a foot.",
    "ball_status_note": "status 0 = not reliably located (excluded). Codes 1/2/3: meaning unverified from repo docs; positions used as provided, code preserved per frame.",
    "anim_rules": "Base anim from speed over the 0.96 s window: <0.5 m/s Idle.fbx, 0.5-2.0 WALK IN PLACE.fbx, >2.0 RUN IN PLACE.fbx. BAS overrides: Pass -> Soccer Pass.fbx 1.0 s; Drive -> Dribble.fbx until next BAS event or +3 s; Header -> Header.fbx 0.5 s. Shot/Cross/Out get NO clip override (no matching open-play clip in the 24; Penalty Kick is banned as a generic-shot substitute by the atlas). Derived anims are NOT measured motion.",
    "phase_rule": "build_up before the CROSS event (t=1.0 s), final_third from CROSS onward (BAS-anchored: the cross marks the final-third attack; all 8 events occur at x > 30 m in the attacking third).",
    "bas_half_trap": "The BAS file mixes half-1 and half-2 actions, and half-2 frame numbers collide with half-1 frame numbers. Only actions with gameTime starting '1 -' and frame inside the window were used. Half-2 actions in the same frame range were excluded.",
    "gk_note": "Left GK (jersey 51) is recorded near its own goal at kickoff (-47.25 m) and near midfield (-21.00 m) during this window, while the left team attacks the +x end; right GK (99) is recorded at +37.80 m at kickoff and near its goal (+51.45 m) in the window. Positions are reported as recorded (amateur match, advanced GK positioning); do not use GK tracks as goalkeeping-position references without checking.",
    "actor_ball_check": "At live-status (nonzero) BAS events, ball-to-actor distance is 0.68-1.72 m (1-2 grid cells), consistent with grid quantization, not tracking error. At the CROSS event the ball is status 0 (unknown) at the corner (52.50,-34.00); at the OUT event the ball is status 0 (unknown).",
    "amateur_caveat": "University amateur level. MOTION/TRACKING reference only. DO NOT mix into any professional player-stats database (file 62: do not mix sources of different meaning).",
    "teams": {"LEFT": "SoccerTrack team 'left' (match 117093 team B1 per matches.json)",
              "RIGHT": "SoccerTrack team 'right' (match 117093 team B2 per matches.json)"},
    "team_colors_demo_only": "Demo kit colors for LEFT/RIGHT are placeholders (real kits unknown); they are NOT the teams' real kits.",
    "unmapped_events": unmapped,
}

doc = {"meta": meta, "players": players, "events": out_events, "frames": out_frames}
with open(OUT_PATH, "w") as fh:
    json.dump(doc, fh)
print("wrote", OUT_PATH, "| frames:", len(out_frames), "| players:", len(players), "| events:", len(out_events))
import os
print("size bytes:", os.path.getsize(OUT_PATH))
