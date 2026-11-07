#!/usr/bin/env python3
"""L8 baseline THẬT — accel / decel / turn-rate từ SoccerTrack GSR.
Nguồn: cycles/cycle-press-gsr-2026-11-07/gsr-window-press-10min.json
  (match 117093, hiệp 1, frame 1500-16500 = phút 1:00-11:00, 25 fps,
  22 track, x/y mét, gốc giữa sân — cùng cửa sổ với DIAG-PRESS-GSR).
Phương pháp (ghi trước khi đo):
- Vận tốc: sai phân trung tâm ±6 frame (0.48 s), như DIAG-PRESS-GSR
  dùng ±12 frame nhưng thu hẹp để còn thấy được tăng tốc. Lưới lượng
  tử hoá ~1.05x0.68 m nên KHÔNG BAO GIỜ dùng frame-to-frame.
  -> Làm mịn này làm thời gian tăng tốc đo được DÀI HƠN thật ~0.24 s
  (nửa cửa sổ); ghi rõ bias, không trừ bias khỏi số báo cáo.
- Cùng ngưỡng với script engine để so được: jog 4.5, sprint 7.0,
  đứng yên < 0.5 m/s; accel episode: từ tick cuối < 0.5 tới khi lại
  < 0.5 (timeout 15 s, bỏ); decel: từ tick cuối >= 7.0 / >= 4.5 tới
  tick đầu < 0.5; turn: |d heading| deg/s khi speed > 2 ở cả 2 đầu
  (heading từ vận tốc đã làm mịn), + turn 0.5 s.
- Chỉ tính frame có đủ 22 track (DIAG đã kiểm chứng 22/22 mọi frame).
- GK tách riêng trong breakdown (role goalkeeper).
- Peak: max vận tốc làm mịn + max displacement 1 s (25 frame).
Output: measure-l8-real-gsr.json + in stdout.
Chạy: python3 measure-l8-real-gsr.py
"""
import json, math, statistics

SRC = '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-press-gsr-2026-11-07/gsr-window-press-10min.json'
OUT = '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l8-accel-ramp-2026-11-07/measure-l8-real-gsr.json'
FPS = 25
HALF = 6  # central-difference half-window (frames)

def summ(xs):
    if not xs:
        return {"n": 0}
    s = sorted(xs)
    n = len(s)
    q = lambda p: s[min(n - 1, int(p * n))]
    return {"n": n, "mean": round(statistics.mean(s), 3), "p50": round(q(0.5), 3),
            "p90": round(q(0.9), 3), "p99": round(q(0.99), 3), "max": round(s[-1], 3)}

def wrap(d):
    while d > 180: d -= 360
    while d < -180: d += 360
    return d

d = json.load(open(SRC))
frames = d['frames']
fids = sorted(int(k) for k in frames.keys())
print(f"frames {fids[0]}..{fids[-1]} n={len(fids)}")
# tracks: {track: {role, team, [(frame,x,y)...]}}
tracks = {}
for fid in fids:
    for r in frames[str(fid)]:
        tracks.setdefault(r['track'], {'role': r['role'], 'team': r['team'], 'pts': {}})[ 'pts'][fid] = (r['x'], r['y'])
print(f"tracks: {len(tracks)} roles: {[(t, tracks[t]['role']) for t in sorted(tracks)]}")

# velocity series per track (central difference +-HALF frames)
series = {}  # track -> list of (frame, speed, heading_deg or None)
for t, info in tracks.items():
    pts = info['pts']
    arr = []
    for fid in fids:
        if fid - HALF in pts and fid + HALF in pts:
            x0, y0 = pts[fid - HALF]; x1, y1 = pts[fid + HALF]
            dt = (2 * HALF) / FPS
            vx, vy = (x1 - x0) / dt, (y1 - y0) / dt
            sp = math.hypot(vx, vy)
            hd = math.degrees(math.atan2(vy, vx)) if sp > 0.5 else None
            arr.append((fid, sp, hd))
    series[t] = arr

all_jog, all_sprint, all_peak, all_dur = [], [], [], []
all_dec_s, all_dec_j = [], []
all_turn, all_turn05 = [], []
all_dv = []
turn_gt90 = turn_gt180 = turn_gt360 = turn_n = 0
peaks_smooth, peaks_1s = [], []
by_role = {}
for t, arr in series.items():
    role = tracks[t]['role']
    acc_open = False; acc_start = None; acc_peak = 0; acc_tjog = -1; acc_tsprint = -1
    dec_s = -1; dec_j = -1
    prev_sp = 0; prev_hd = None
    head_hist, sp_hist = [], []
    peak = 0
    for idx, (fid, sp, hd) in enumerate(arr):
        dv = sp - prev_sp
        all_dv.append(abs(dv))
        if sp > peak: peak = sp
        # turn (per-frame step = 1/25 s)
        if hd is not None and prev_hd is not None and prev_sp > 2 and sp > 2:
            ddeg = abs(wrap(hd - prev_hd)) * FPS
            all_turn.append(ddeg); turn_n += 1
            if ddeg > 90: turn_gt90 += 1
            if ddeg > 180: turn_gt180 += 1
            if ddeg > 360: turn_gt360 += 1
        if hd is not None:
            head_hist.append(hd); sp_hist.append(sp)
            if len(head_hist) > 13: head_hist.pop(0); sp_hist.pop(0)  # 0.5 s = 12.5 frames
            if len(head_hist) == 13 and all(v > 2 for v in sp_hist):
                all_turn05.append(abs(wrap(hd - head_hist[0])) / 0.5)
        else:
            head_hist, sp_hist = [], []
        # accel episode (frames; start = last frame < 0.5)
        if sp < 0.5:
            if acc_open and acc_peak >= 4.5:
                dur = (fid - acc_start) / FPS
                all_dur.append(dur); all_peak.append(acc_peak)
                if acc_tjog >= 0: all_jog.append((acc_tjog - acc_start) / FPS)
                if acc_tsprint >= 0: all_sprint.append((acc_tsprint - acc_start) / FPS)
            acc_open = False; acc_start = fid; acc_peak = 0; acc_tjog = -1; acc_tsprint = -1
        else:
            if not acc_open:
                acc_open = True; acc_peak = sp
                if acc_start is None: acc_start = fid  # series began while moving; start = first frame
                if sp >= 4.5: acc_tjog = fid
                if sp >= 7.0: acc_tsprint = fid
            else:
                if sp > acc_peak: acc_peak = sp
                if acc_tjog < 0 and sp >= 4.5: acc_tjog = fid
                if acc_tsprint < 0 and sp >= 7.0: acc_tsprint = fid
                if fid - acc_start > 15 * FPS:
                    acc_open = False; acc_peak = 0; acc_tjog = -1; acc_tsprint = -1
        # decel episode
        if sp >= 7.0: dec_s = fid
        if sp >= 4.5: dec_j = fid
        if sp < 0.5:
            if dec_s >= 0: all_dec_s.append((fid - dec_s) / FPS); dec_s = -1
            if dec_j >= 0: all_dec_j.append((fid - dec_j) / FPS); dec_j = -1
        prev_sp, prev_hd = sp, hd
    peaks_smooth.append(peak)
    by_role.setdefault(role, []).append(peak)
    # 1 s sustained peak: displacement over 25-frame windows
    pts = tracks[t]['pts']
    best1 = 0
    for fid in fids:
        if fid in pts and fid + 25 in pts:
            x0, y0 = pts[fid]; x1, y1 = pts[fid + 25]
            best1 = max(best1, math.hypot(x1 - x0, y1 - y0))
    peaks_1s.append(best1)

out = {
  "meta": {
    "date": "2026-11-07", "cycle": "cycle-l8-accel-ramp-2026-11-07",
    "source": "SoccerTrack match 117093 H1, GSR window frames 1500-16500 (10 min, 25 fps), file cycles/cycle-press-gsr-2026-11-07/gsr-window-press-10min.json",
    "method": "velocity = central difference +-6 frames (0.48 s); same thresholds as engine script (stand <0.5, jog 4.5, sprint 7.0 m/s); turn counted only when speed>2 both ends",
    "bias": "Smoothing widens measured accel/decel times by ~0.24 s (half window); reported numbers NOT bias-corrected. Amateur match (SoccerTrack) — NOT pro level; peak speeds expected below pro.",
    "n_tracks": len(tracks),
  },
  "accelEpisodes": {"tToJog_s": summ(all_jog), "tToSprint_s": summ(all_sprint), "peak_m_s": summ(all_peak), "duration_s": summ(all_dur)},
  "decelSprint_s": summ(all_dec_s),
  "decelJog_s": summ(all_dec_j),
  "turn_degPerSec": summ(all_turn),
  "turn05s_degPerSec": summ(all_turn05),
  "turnFrac": {"counted": turn_n, "fracGt90": round(turn_gt90 / max(turn_n, 1), 4), "fracGt180": round(turn_gt180 / max(turn_n, 1), 4), "fracGt360": round(turn_gt360 / max(turn_n, 1), 4)},
  "dvPerFrame_m_s": summ(all_dv),
  "peakSpeedSmoothed_m_s": summ(peaks_smooth),
  "peakSpeed1sWindow_m_s": summ(peaks_1s),
  "peakByRole": {r: summ(v) for r, v in by_role.items()},
}
json.dump(out, open(OUT, 'w'), indent=2)
print(json.dumps(out, indent=2))
