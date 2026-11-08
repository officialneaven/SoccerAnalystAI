"""Scratch calc for L8 draft v2 (C-02) — mirrors measure-l8-real-gsr.py
episode logic EXACTLY (decel start = last frame >= threshold before the
episode ends), adds INTERIOR crossings on the SAME episode set as
decel-to-walk (n=1111 in the verified JSON):
 - t 4.5 -> 2.5 and 4.5 -> 3.0 within a jog decel episode (ends < 2.0)
 - t 7.0 -> 2.5 within a sprint decel episode (ends < 2.0)
 - accel interior: t <0.5 -> 4.05 (90% of jog cap) and -> 4.275 (95%),
   on the same accel-episode set (peak >= 4.5).
Velocity = central difference +-6 frames @25fps. Bias +0.24 s as in baseline.
"""
import json, math, statistics
SRC='/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-press-gsr-2026-11-07/gsr-window-press-10min.json'
FPS=25.0; HALF=6
d=json.load(open(SRC)); frames=d['frames']; fids=sorted(int(k) for k in frames)
tracks={}
for fid in fids:
    for r in frames[str(fid)]:
        tracks.setdefault(r['track'],{})[fid]=(r['x'],r['y'])
series={}
for t,pts in tracks.items():
    arr=[]
    for fid in fids:
        if fid-HALF in pts and fid+HALF in pts:
            x0,y0=pts[fid-HALF]; x1,y1=pts[fid+HALF]
            dt=(2*HALF)/FPS
            arr.append((fid, math.hypot(x1-x0,y1-y0)/dt))
    series[t]=arr
def pct(a,q):
    a=sorted(a)
    if not a: return None
    i=(len(a)-1)*q; lo=int(i); hi=min(lo+1,len(a)-1); f=i-lo
    return a[lo]*(1-f)+a[hi]*f
def summ(name,vals):
    vals=[v for v in vals if v is not None]
    print(f"{name}: n={len(vals)} mean={statistics.mean(vals):.2f} p50={pct(vals,0.5):.2f} p90={pct(vals,0.9):.2f} p99={pct(vals,0.99):.2f} max={max(vals):.2f}")
# decel: mirror original — dec_j = last frame >= 4.5; episode ends at first < 2.0
dec_j_25, dec_j_30, dec_s_25 = [], [], []
for t,arr in series.items():
    dec_j=-1; dec_s=-1
    cross25=None; cross30=None; crossS25=None
    for fid,sp in arr:
        if sp>=7.0: dec_s=fid; crossS25=None
        if sp>=4.5: dec_j=fid; cross25=None; cross30=None
        if dec_j>=0 and cross30 is None and sp<3.0: cross30=fid
        if dec_j>=0 and cross25 is None and sp<2.5: cross25=fid
        if dec_s>=0 and crossS25 is None and sp<2.5: crossS25=fid
        if sp<2.0:
            if dec_j>=0:
                if cross30 is not None: dec_j_30.append((cross30-dec_j)/FPS)
                if cross25 is not None: dec_j_25.append((cross25-dec_j)/FPS)
                dec_j=-1
            if dec_s>=0:
                if crossS25 is not None: dec_s_25.append((crossS25-dec_s)/FPS)
                dec_s=-1
summ("REAL decel jog 4.5->3.0 (same eps as decel-to-walk)", dec_j_30)
summ("REAL decel jog 4.5->2.5 (same eps as decel-to-walk)", dec_j_25)
summ("REAL decel sprint 7.0->2.5 (same eps)", dec_s_25)
# accel interior: mirror original accel episode; record first crossing of 4.05/4.275
acc90, acc95 = [], []
for t,arr in series.items():
    acc_open=False; acc_start=None; acc_peak=0; t90=-1; t95=-1
    for fid,sp in arr:
        if sp<0.5:
            if acc_open and acc_peak>=4.5:
                if t90>=0: acc90.append((t90-acc_start)/FPS)
                if t95>=0: acc95.append((t95-acc_start)/FPS)
            acc_open=False; acc_start=fid; acc_peak=0; t90=-1; t95=-1
        else:
            if not acc_open:
                acc_open=True; acc_peak=sp
                if acc_start is None: acc_start=fid
                if sp>=4.05: t90=fid
                if sp>=4.275: t95=fid
            else:
                if sp>acc_peak: acc_peak=sp
                if t90<0 and sp>=4.05: t90=fid
                if t95<0 and sp>=4.275: t95=fid
                if fid-acc_start>15*FPS:
                    acc_open=False; acc_peak=0; t90=-1; t95=-1
summ("REAL accel <0.5 -> 4.05 (90% jog cap)", acc90)
summ("REAL accel <0.5 -> 4.275 (95% jog cap)", acc95)
