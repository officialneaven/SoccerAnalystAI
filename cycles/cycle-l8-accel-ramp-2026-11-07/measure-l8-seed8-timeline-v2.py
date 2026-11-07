#!/usr/bin/env python3
"""L8 baseline — timeline seed 8 v2: tốc độ TÍNH LẠI từ vị trí (x,z),
không dùng trường speed_m_s (nhiễm teleport/reset artifact: max 60.6 m/s).
- speed 1 s = displacement giữa 2 frame liên tiếp.
- LOẠI player-second có displacement > 12 m (teleport) + giây ngay sau đó
  (heading sau teleport vô nghĩa). Đếm được 47/118800 player-second.
- Cùng định nghĩa episode/turn như script v1, ở độ phân giải 1 s.
"""
import json, math, statistics

SRC = '/home/hatch/workspace/SoccerAnalystAI/viewer-3d/timelines/mu-ars-full-seed8-l5c.json'
OUT = '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l8-accel-ramp-2026-11-07/measure-l8-seed8-timeline-v2.json'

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
frames = sorted(d['frames'], key=lambda f: f['t'])
players = {}
for fr in frames:
    for p in fr['players']:
        players.setdefault(p['id'], []).append((fr['t'], p['x'], p['z']))
print("players:", len(players), "frames:", len(frames))

all_dv, all_turn = [], []
all_tjog, all_tsprint, all_peak, all_dur = [], [], [], []
peaks, peaks_sust = [], []
turn_gt90 = turn_gt180 = turn_n = 0
teleports = 0
for pid, arr in players.items():
    arr.sort()
    # build per-second speed from displacement; mark teleports
    seq = []  # (t, speed, heading or None, teleport_flag)
    for i in range(1, len(arr)):
        t0, x0, z0 = arr[i - 1]; t1, x1, z1 = arr[i]
        dt = t1 - t0
        if dt != 1: continue
        dx, dz = x1 - x0, z1 - z0
        sp = math.hypot(dx, dz)
        tele = sp > 12
        if tele: teleports += 1
        hd = math.degrees(math.atan2(dz, dx)) if sp > 0.5 and not tele else None
        seq.append((t1, sp if not tele else None, hd, tele))
    peak = 0
    acc_open = False; acc_start = None; acc_peak = 0; acc_tjog = -1; acc_tsprint = -1
    prev_sp = 0; prev_hd = None; prev_tele = False
    for (t, sp, hd, tele) in seq:
        if tele or sp is None:
            prev_sp, prev_hd, prev_tele = 0, None, True
            continue
        if sp > peak: peak = sp
        if not prev_tele:
            all_dv.append(abs(sp - prev_sp))
        if hd is not None and prev_hd is not None and prev_sp > 2 and sp > 2 and not prev_tele:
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
        prev_sp, prev_hd, prev_tele = sp, hd, False
    peaks.append(peak)

out = {
  "meta": {"date": "2026-11-07", "cycle": "cycle-l8-accel-ramp-2026-11-07",
           "source": "viewer-3d/timelines/mu-ars-full-seed8-l5c.json (engine L5b+§1, seed 8, 5401 frames @1s)",
           "method": "speed recomputed from (x,z) displacement per second; teleport player-seconds (disp>12m) excluded + following second excluded; same episode/turn definitions as per-tick script but 1 s resolution (t_to_* are whole-second upper bounds)",
           "teleportsExcluded": teleports},
  "dvPerSecond_m_s": summ(all_dv),
  "dvPerSecondFrac": {"gt2": round(sum(1 for v in all_dv if v > 2) / max(len(all_dv), 1), 4),
                      "gt4": round(sum(1 for v in all_dv if v > 4) / max(len(all_dv), 1), 4)},
  "turn1s_degPerSec": summ(all_turn),
  "turn1sFrac": {"counted": turn_n, "fracGt90": round(turn_gt90 / max(turn_n, 1), 4), "fracGt180": round(turn_gt180 / max(turn_n, 1), 4)},
  "accelEpisodes1s": {"tToJog_s": summ(all_tjog), "tToSprint_s": summ(all_tsprint), "peak_m_s": summ(all_peak), "duration_s": summ(all_dur)},
  "peakSpeed1s_m_s": summ(peaks),
}
json.dump(out, open(OUT, 'w'), indent=2)
print(json.dumps(out, indent=2))
