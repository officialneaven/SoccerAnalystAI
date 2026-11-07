#!/usr/bin/env python3
"""L8 baseline — timeline seed 8 LIVE (1 s/frame, cái viewer đang chiếu).
Nguồn: viewer-3d/timelines/mu-ars-full-seed8-l5c.json
  (engine L5b+§1, seed 8, 5401 frame; meta ghi SIMULATED_NOT_REAL_DATA).
Đo: speed_m_s theo frame (đã có sẵn trong timeline), heading_deg;
- |Δspeed| giữa 2 frame liên tiếp (1 s): phân phối + tỉ lệ nhảy > 2 / > 4 m/s
  trong 1 s (chữ ký "đạt tốc độ ngay").
- |Δheading| deg/s khi speed > 2 ở cả 2 frame.
- t_to_jog / t_to_sprint theo định nghĩa episode như 2 script kia,
  nhưng ở độ phân giải 1 s (chỉ thấy được bound trên: <= 1 s).
- peak speed_m_s / cầu thủ + sustained 1 s = chính speed_m_s đó.
CAVEAT: speed_m_s trong timeline là tốc độ exporter ghi (từ snapshot
1 s), KHÔNG phải per-tick vx/vy; số này chỉ để cross-check, số chính
là measure-l8-baseline.json (per-tick).
"""
import json, math, statistics

SRC = '/home/hatch/workspace/SoccerAnalystAI/viewer-3d/timelines/mu-ars-full-seed8-l5c.json'
OUT = '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l8-accel-ramp-2026-11-07/measure-l8-seed8-timeline.json'

def summ(xs):
    if not xs: return {"n": 0}
    s = sorted(xs); n = len(s)
    q = lambda p: s[min(n - 1, int(p * n))]
    return {"n": n, "mean": round(statistics.mean(s), 3), "p50": round(q(0.5), 3),
            "p90": round(q(0.9), 3), "p99": round(q(0.99), 3), "max": round(s[-1], 3)}

def wrap(d):
    while d > 180: d -= 360
    while d < -180: d += 360
    return d

d = json.load(open(SRC))
frames = d['frames']
print("meta:", d['meta'].get('title'), "| frames:", len(frames))
players = {}
for fr in frames:
    for p in fr['players']:
        players.setdefault(p['id'], []).append((fr['t'], p.get('speed_m_s', 0) or 0, p.get('heading_deg', 0) or 0))
print("players:", len(players))

all_dv, all_turn = [], []
all_tjog, all_tsprint, all_peak, all_dur = [], [], [], []
peaks = []
turn_gt90 = turn_gt180 = turn_n = 0
for pid, arr in players.items():
    arr.sort()
    peak = 0
    acc_open = False; acc_start = None; acc_peak = 0; acc_tjog = -1; acc_tsprint = -1
    prev_sp = 0; prev_hd = None
    for (t, sp, hd) in arr:
        if sp > peak: peak = sp
        all_dv.append(abs(sp - prev_sp))
        if prev_hd is not None and prev_sp > 2 and sp > 2:
            dd = abs(wrap(hd - prev_hd))
            all_turn.append(dd); turn_n += 1
            if dd > 90: turn_gt90 += 1
            if dd > 180: turn_gt180 += 1
        if sp < 0.5:
            if acc_open and acc_peak >= 4.5:
                all_dur.append(t - acc_start); all_peak.append(acc_peak)
                if acc_tjog >= 0: all_tjog.append(acc_tjog - acc_start)
                if acc_tsprint >= 0: all_tsprint.append(acc_tsprint - acc_start)
            acc_open = False; acc_start = t; acc_peak = 0; acc_tjog = -1; acc_tsprint = -1
        else:
            if not acc_open:
                acc_open = True; acc_peak = sp
                if acc_start is None: acc_start = t
                if sp >= 4.5: acc_tjog = t
                if sp >= 7.0: acc_tsprint = t
            else:
                if sp > acc_peak: acc_peak = sp
                if acc_tjog < 0 and sp >= 4.5: acc_tjog = t
                if acc_tsprint < 0 and sp >= 7.0: acc_tsprint = t
                if t - acc_start > 15:
                    acc_open = False; acc_peak = 0; acc_tjog = -1; acc_tsprint = -1
        prev_sp, prev_hd = sp, hd
    peaks.append(peak)

out = {
  "meta": {"date": "2026-11-07", "cycle": "cycle-l8-accel-ramp-2026-11-07",
           "source": "viewer-3d/timelines/mu-ars-full-seed8-l5c.json (engine L5b+§1, seed 8, 5401 frames @1s)",
           "caveat": "1 s resolution only: t_to_* are upper bounds in whole seconds; speed_m_s is the exporter's per-frame value, not per-tick vx/vy. Primary numbers are measure-l8-baseline.json."},
  "dvPerSecond_m_s": summ(all_dv),
  "dvPerSecondFrac": {"gt2": round(sum(1 for v in all_dv if v > 2) / max(len(all_dv), 1), 4),
                      "gt4": round(sum(1 for v in all_dv if v > 4) / max(len(all_dv), 1), 4)},
  "turn1s_degPerSec": summ(all_turn),
  "turn1sFrac": {"counted": turn_n, "fracGt90": round(turn_gt90 / max(turn_n, 1), 4), "fracGt180": round(turn_gt180 / max(turn_n, 1), 4)},
  "accelEpisodes1s": {"tToJog_s": summ(all_tjog), "tToSprint_s": summ(all_tsprint), "peak_m_s": summ(all_peak), "duration_s": summ(all_dur)},
  "peakSpeed_m_s": summ(peaks),
}
json.dump(out, open(OUT, 'w'), indent=2)
print(json.dumps(out, indent=2))
