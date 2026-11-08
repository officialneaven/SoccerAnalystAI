"""Scratch for L8 draft v2: does t(4.5) depend on episode peak?
Mirror measure-l8-real-gsr.py accel episodes; split by peak:
 - jog-only episodes: 4.5 <= peak < 7.0 -> t(4.5)
 - sprint episodes: peak >= 7.0 -> t(4.5) AND t(7.0)
If t(4.5) is ~equal in both groups, the accel curve is effort-
independent up to 4.5 (supports virtual-asymptote design E).
Also: peak p50 of sprint episodes.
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
    print(f"{name}: n={len(vals)} mean={statistics.mean(vals):.2f} p50={pct(vals,0.5):.2f} p90={pct(vals,0.9):.2f}")
jog_t45, spr_t45, spr_t70, spr_peak = [], [], [], []
for t,arr in series.items():
    acc_open=False; acc_start=None; acc_peak=0; t45=-1; t70=-1
    for fid,sp in arr:
        if sp<0.5:
            if acc_open and acc_peak>=4.5:
                if acc_peak<7.0:
                    if t45>=0: jog_t45.append((t45-acc_start)/FPS)
                else:
                    if t45>=0: spr_t45.append((t45-acc_start)/FPS)
                    if t70>=0: spr_t70.append((t70-acc_start)/FPS)
                    spr_peak.append(acc_peak)
            acc_open=False; acc_start=fid; acc_peak=0; t45=-1; t70=-1
        else:
            if not acc_open:
                acc_open=True; acc_peak=sp
                if acc_start is None: acc_start=fid
                if sp>=4.5: t45=fid
                if sp>=7.0: t70=fid
            else:
                if sp>acc_peak: acc_peak=sp
                if t45<0 and sp>=4.5: t45=fid
                if t70<0 and sp>=7.0: t70=fid
                if fid-acc_start>15*FPS:
                    acc_open=False; acc_peak=0; t45=-1; t70=-1
summ("REAL t(4.5) jog-only eps (peak 4.5-7)", jog_t45)
summ("REAL t(4.5) sprint eps (peak>=7)", spr_t45)
summ("REAL t(7.0) sprint eps (peak>=7)", spr_t70)
summ("REAL peak sprint eps", spr_peak)
