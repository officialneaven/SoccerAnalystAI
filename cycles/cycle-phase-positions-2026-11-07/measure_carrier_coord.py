#!/usr/bin/env python3
"""Carrier coordination measurement: 10 dribble phases, 3s window after the
carrier starts moving. Nearest 3 teammates classified (a)-(e) + OTHER.
Definitions fixed BEFORE counting (see DIAG report §5).
"""
import json, math, statistics
from collections import Counter

ROOT = "/home/hatch/workspace/SoccerAnalystAI"
TL = ROOT + "/viewer-3d/timelines/mu-ars-full-seed8-l5c.json"
OUT = ROOT + "/cycles/cycle-phase-positions-2026-11-07/measure_carrier_coord.json"

FIX = {'MU_1_Lammens':'GK','MU_2_Mazraoui':'DR','MU_3_deLigt':'DC','MU_4_Yoro':'DC','MU_5_Shaw':'DL',
       'MU_6_Baleba':'DM','MU_7_Mainoo':'MC','MU_8_Fernandes':'AMC','MU_9_Rashford':'AML','MU_10_Amad':'AMR','MU_11_Sesko':'STC',
       'ARS_1_Raya':'GK','ARS_2_Timber':'DR','ARS_3_Saliba':'DC','ARS_4_Gabriel':'DC','ARS_5_Calafiori':'DL',
       'ARS_6_Zubimendi':'DM','ARS_7_Rice':'MC','ARS_8_Eze':'AMC','ARS_9_Tzolis':'AML','ARS_10_Saka':'AMR','ARS_11_Havertz':'STC'}
ATT_DIR = {'MU': +1, 'ARS': -1}  # attack direction in viewer x

d = json.load(open(TL))
frames = {round(f['t']): f for f in d['frames']}
events = d['events']

def pos(f, pid):
    p = next(q for q in f['players'] if q['id'] == pid)
    return (p['x'], p['z'])

def nearest_opp_dist(f, pid):
    team = pid[:3] if pid.startswith('ARS') else pid.split('_')[0]
    px, pz = pos(f, pid)
    return min(math.hypot(q['x']-px, q['z']-pz) for q in f['players'] if q['team'] != team)

def classify(tm_disp, tm_fwd, angle_deg, conv, opp_approach, open0, open3, z3, dx_carrier3):
    """Return class letter. Priority: (d) -> (e) -> (b) -> (a) -> (c) -> OTHER."""
    mag = math.hypot(*tm_disp)
    if mag < 1.5:
        return 'd'
    if mag >= 3 and angle_deg is not None and angle_deg < 45 and conv:
        return 'e'
    if mag >= 3 and opp_approach >= 2.0:
        return 'b'
    if mag >= 3 and tm_fwd >= 2.0 and open3 >= open0 - 0.5:
        return 'a'
    if mag < 3 and (abs(z3) >= 15 or abs(dx_carrier3) >= 12):
        return 'c'
    return 'o'

# ---- select 10 dribble phases: one per ~9-min block, carrier moves >=5m in 3s ----
dribbles = [e for e in events if e['action'] == 'dribble' and e.get('player')]
selected = []
for b in range(10):
    lo, hi = b*540, (b+1)*540
    cands = [e for e in dribbles if lo <= e['t'] < hi and round(e['t'])+3 <= 5400]
    # prefer the earliest candidate in the block whose carrier really moves
    pick = None
    for e in cands:
        t0 = round(e['t']); cid = e['player']
        if t0 not in frames or t0+3 not in frames: continue
        c0 = pos(frames[t0], cid); c3 = pos(frames[t0+3], cid)
        if math.hypot(c3[0]-c0[0], c3[1]-c0[1]) >= 5:
            pick = (e, t0); break
    if pick is None and cands:
        pick = (cands[0], round(cands[0]['t']))
    if pick: selected.append(pick)

results = []
for (e, t0) in selected:
    cid = e['player']; team = cid.split('_')[0]
    f0, f3 = frames[t0], frames[t0+3]
    c0 = pos(f0, cid); c3 = pos(f3, cid)
    cvec = (c3[0]-c0[0], c3[1]-c0[1]); cmag = math.hypot(*cvec)
    # 3 nearest teammates at t0
    mates = sorted([p for p in f0['players'] if p['team']==team and p['id']!=cid],
                   key=lambda p: math.hypot(p['x']-c0[0], p['z']-c0[1]))[:3]
    team_rows = []
    for m in mates:
        mid = m['id']
        m0 = pos(f0, mid); m3 = pos(f3, mid)
        disp = (m3[0]-m0[0], m3[1]-m0[1]); mag = math.hypot(*disp)
        fwd = disp[0]*ATT_DIR[team]
        angle = None
        if mag >= 3 and cmag >= 5:
            cosang = (disp[0]*cvec[0]+disp[1]*cvec[1])/(mag*cmag)
            angle = math.degrees(math.acos(max(-1, min(1, cosang))))
        d0 = math.hypot(m0[0]-c0[0], m0[1]-c0[1]); d3 = math.hypot(m3[0]-c3[0], m3[1]-c3[1])
        conv = (d3 <= d0 + 1.0)
        # max approach by any opponent toward this teammate
        opp_approach = 0.0
        for q in f0['players']:
            if q['team'] == team: continue
            a0 = math.hypot(q['x']-m0[0], q['z']-m0[1])
            q3 = next(r for r in f3['players'] if r['id']==q['id'])
            a3 = math.hypot(q3['x']-m3[0], q3['z']-m3[1])
            opp_approach = max(opp_approach, a0-a3)
        open0 = nearest_opp_dist(f0, mid); open3 = nearest_opp_dist(f3, mid)
        cls = classify(disp, fwd, angle, conv, opp_approach, open0, open3, m3[1], m3[0]-c3[0])
        team_rows.append({'id': mid, 'role': FIX[mid], 'class': cls,
                          'disp_m': round(mag,1), 'fwd_m': round(fwd,1),
                          'angle_deg': round(angle,0) if angle is not None else None,
                          'dist_to_carrier_0': round(d0,1), 'dist_to_carrier_3': round(d3,1),
                          'open_0': round(open0,1), 'open_3': round(open3,1),
                          'opp_approach_m': round(opp_approach,1)})
    classes = [r['class'] for r in team_rows]
    if sum(1 for c in classes if c=='a') >= 1 and sum(1 for c in classes if c=='b') >= 1:
        verdict = 'COORDINATED'
    elif all(c in ('d','e') for c in classes):
        verdict = 'WATCHING'
    else:
        verdict = 'PARTIAL'
    # does the carrier still have the ball at t0+3?
    ball = f3['ball']
    nearest_to_ball = min(f3['players'], key=lambda p: math.hypot(p['x']-ball['x'], p['z']-ball['z']))
    results.append({'t0': t0, 'phase': f0['phase'], 'carrier': cid, 'carrier_role': FIX[cid],
                    'carrier_disp_m': round(cmag,1), 'carrier_has_ball_at_t3': nearest_to_ball['id']==cid,
                    'mates': team_rows, 'classes': classes, 'verdict': verdict})

out = {'n_phases': len(results),
       'verdicts': dict(Counter(r['verdict'] for r in results)),
       'class_totals': dict(Counter(c for r in results for c in r['classes'])),
       'phases': results}
json.dump(out, open(OUT,'w'), ensure_ascii=False, indent=1)
print('WROTE', OUT)
print('verdicts:', out['verdicts'])
print('class totals (of %d mate-slots):' % sum(out['class_totals'].values()), out['class_totals'])
for r in results:
    mates_txt = ' | '.join(m['id'] + '(' + m['role'] + '):' + m['class'] + ' d=' + str(m['disp_m']) + 'm' for m in r['mates'])
    print('t=%d (%d:%02d) %s carrier %s disp=%sm ball@3s=%s -> %s | %s' % (
        r['t0'], r['t0']//60, r['t0']%60, r['phase'], r['carrier'], r['carrier_disp_m'],
        r['carrier_has_ball_at_t3'], r['verdict'], mates_txt))
