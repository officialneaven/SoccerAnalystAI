#!/usr/bin/env python3
"""Phase-position measurement: seed 8 (engine L5b+§1), timeline mu-ars-full-seed8-l5c.json.
MEASUREMENT ONLY. Definitions are fixed BEFORE counting (see DIAG report §1).
Outputs JSON + prints tables to stdout.
"""
import json, math, statistics
from collections import Counter, defaultdict

ROOT = "/home/hatch/workspace/SoccerAnalystAI"
TL = ROOT + "/viewer-3d/timelines/mu-ars-full-seed8-l5c.json"
OUT = ROOT + "/cycles/cycle-phase-positions-2026-11-07/measure_phase_positions.json"

FIX = {'MU_1_Lammens':'GK','MU_2_Mazraoui':'DR','MU_3_deLigt':'DC','MU_4_Yoro':'DC','MU_5_Shaw':'DL',
       'MU_6_Baleba':'DM','MU_7_Mainoo':'MC','MU_8_Fernandes':'AMC','MU_9_Rashford':'AML','MU_10_Amad':'AMR','MU_11_Sesko':'STC',
       'ARS_1_Raya':'GK','ARS_2_Timber':'DR','ARS_3_Saliba':'DC','ARS_4_Gabriel':'DC','ARS_5_Calafiori':'DL',
       'ARS_6_Zubimendi':'DM','ARS_7_Rice':'MC','ARS_8_Eze':'AMC','ARS_9_Tzolis':'AML','ARS_10_Saka':'AMR','ARS_11_Havertz':'STC'}
GROUP = {'GK':'GK','DR':'DF','DC':'DF','DL':'DF','DM':'MF','MC':'MF','AMC':'FW','AML':'FW','AMR':'FW','STC':'FW'}
ATT_ROLES = {'Attack','Progress','BuildUp'}
OWN_GOAL_X = {'MU': -55.0, 'ARS': 55.0}
THIRD = 110.0 / 3.0  # 36.67m

d = json.load(open(TL))
frames = d['frames']
events = d['events']
N = len(frames)

def third_of(team, x):
    own = OWN_GOAL_X[team]; opp = -own
    if abs(x - own) <= THIRD: return 'own'
    if abs(x - opp) <= THIRD: return 'final'
    return 'mid'

def poss_team(f):
    # the team holding Attack/Progress/BuildUp roles (verified: never both teams)
    mu = any(p['team']=='MU' and p['role'] in ATT_ROLES for p in f['players'])
    return 'MU' if mu else 'ARS'

def left_sign(team):
    # team's left flank in viewer z: MU attacks +x -> left = -z; ARS attacks -x -> left = +z
    return -1 if team == 'MU' else +1

# ---- restart windows (10s after a restart event) for W4 split ----
RESTART_ACTIONS = {'kickoff','goal_kick','throw_in','corner','free_kick','goal'}
restart_times = sorted(e['t'] for e in events if e['action'] in RESTART_ACTIONS)
def post_restart(t):
    return any(0 <= t - rt < 10 for rt in restart_times)

res = {}
res['n_frames'] = N
res['phases'] = dict(Counter(f['phase'] for f in frames))
# possession share
res['possession_frames'] = dict(Counter(poss_team(f) for f in frames))

# ---- per phase per team: thirds, mean pos by role, static by role, spread ----
per_phase = {}
for ph in sorted(res['phases']):
    fs = [f for f in frames if f['phase'] == ph]
    per_phase[ph] = {'n': len(fs)}
    for team in ('MU','ARS'):
        thirds = Counter()
        static_by_group = Counter(); tot_by_group = Counter()
        pos_by_role = defaultdict(list)
        xs_all, zs_all = [], []
        for f in fs:
            for p in f['players']:
                if p['team'] != team: continue
                thirds[third_of(team, p['x'])] += 1
                g = GROUP[FIX[p['id']]]
                tot_by_group[g] += 1
                if p['speed_m_s'] < 0.5: static_by_group[g] += 1
                pos_by_role[FIX[p['id']]].append((p['x'], p['z']))
                if FIX[p['id']] != 'GK':
                    xs_all.append(p['x']); zs_all.append(p['z'])
        per_phase[ph][team] = {
            'thirds': dict(thirds),
            'static_by_group': {g: [static_by_group[g], tot_by_group[g]] for g in sorted(tot_by_group)},
            'mean_pos_by_role': {r: [round(statistics.mean([q[0] for q in v]),1),
                                      round(statistics.mean([q[1] for q in v]),1)] for r, v in sorted(pos_by_role.items())},
            'spread': {'std_x': round(statistics.pstdev(xs_all),1), 'std_z': round(statistics.pstdev(zs_all),1),
                       'len_x': round(max(xs_all)-min(xs_all),1), 'wid_z': round(max(zs_all)-min(zs_all),1)},
        }
res['per_phase'] = per_phase

# ---- overall stand ----
tot = sum(1 for f in frames for p in f['players'])
stat = sum(1 for f in frames for p in f['players'] if p['speed_m_s'] < 0.5)
res['stand_overall'] = {'static': stat, 'total': tot, 'pct': round(100*stat/tot,1)}
for ph in sorted(res['phases']):
    fs = [f for f in frames if f['phase']==ph]
    t2 = sum(1 for f in fs for p in f['players']); s2 = sum(1 for f in fs for p in f['players'] if p['speed_m_s']<0.5)
    res.setdefault('stand_by_phase', {})[ph] = [s2, t2, round(100*s2/t2,1)]
for g in ('GK','DF','MF','FW'):
    t2 = sum(1 for f in frames for p in f['players'] if GROUP[FIX[p['id']]]==g)
    s2 = sum(1 for f in frames for p in f['players'] if GROUP[FIX[p['id']]]==g and p['speed_m_s']<0.5)
    res.setdefault('stand_by_group', {})[g] = [s2, t2, round(100*s2/t2,1)]

# ---- W1 DEF-HIGH / W2 FWD-DEEP (per frame flags) ----
# ---- W5 GK-FAR ---- W6 WRONG-FLANK (wide players) ----
w1, w2, w5, w6, w6b = Counter(), Counter(), Counter(), Counter(), Counter()
w1_by_block, w2_by_block, w5_by_block, w6_by_block = Counter(), Counter(), Counter(), Counter()
weird_per_frame = []  # (t, phase, count of W1+W2+W5+W6 flags)
for f in frames:
    t = f['t']; ph = f['phase']; poss = poss_team(f)
    block = int(t // 300)
    n = 0
    for p in f['players']:
        pid, team, x, z = p['id'], p['team'], p['x'], p['z']
        role = FIX[pid]
        if team == poss:
            if role in ('DC','DL','DR') and third_of(team, x) == 'final':
                w1[(ph, team)] += 1; w1_by_block[block] += 1; n += 1
            if role in ('STC','AMC','AML','AMR') and third_of(team, x) == 'own':
                w2[(ph, team)] += 1; w2_by_block[block] += 1; n += 1
        if role == 'GK':
            dist_goal = abs(x - OWN_GOAL_X[team])
            ball = f['ball']
            ball_own_half = (ball['x'] < 0) if team=='MU' else (ball['x'] > 0)
            if dist_goal > 10 and ball_own_half:
                w5[(ph, team)] += 1; w5_by_block[block] += 1; n += 1
        if role in ('AML','AMR') and abs(z) > 10:
            want_left = (role == 'AML')
            is_left = (z * left_sign(team)) > 0
            if want_left != is_left:
                w6[(ph, team)] += 1; w6_by_block[block] += 1; n += 1
        if role in ('DL','DR') and abs(z) > 10:
            want_left = (role == 'DL')
            is_left = (z * left_sign(team)) > 0
            if want_left != is_left:
                w6b[(ph, team)] += 1; n += 1
    weird_per_frame.append((t, ph, n))
res['W1_def_high'] = {'by_phase_team': {f"{k[0]}|{k[1]}": v for k, v in sorted(w1.items())}, 'total': sum(w1.values())}
res['W2_fwd_deep'] = {'by_phase_team': {f"{k[0]}|{k[1]}": v for k, v in sorted(w2.items())}, 'total': sum(w2.values())}
res['W5_gk_far'] = {'by_phase_team': {f"{k[0]}|{k[1]}": v for k, v in sorted(w5.items())}, 'total': sum(w5.values())}
res['W6_winger_wrong_flank'] = {'by_phase_team': {f"{k[0]}|{k[1]}": v for k, v in sorted(w6.items())}, 'total': sum(w6.values())}
res['W6b_fullback_wrong_flank'] = {'by_phase_team': {f"{k[0]}|{k[1]}": v for k, v in sorted(w6b.items())}, 'total': sum(w6b.values())}
# per-frame weird ranking (top 10)
res['weirdest_frames'] = sorted(weird_per_frame, key=lambda r: -r[2])[:10]
# per 5-min block totals (player-frames)
def block_tot(counter):
    return {str(b): counter.get(b, 0) for b in range(18)}
res['W_by_block'] = {'W1': block_tot(w1_by_block), 'W2': block_tot(w2_by_block),
                     'W5': block_tot(w5_by_block), 'W6': block_tot(w6_by_block)}
# W6 share: frames where each winger is wrong-flank (of frames where |z|>10)
for pid in ['MU_9_Rashford','MU_10_Amad','ARS_9_Tzolis','ARS_10_Saka']:
    team = pid.split('_')[0]; role = FIX[pid]
    wide = wrong = 0
    for f in frames:
        p = next(q for q in f['players'] if q['id']==pid)
        if abs(p['z']) > 10:
            wide += 1
            want_left = (role=='AML'); is_left = (p['z']*left_sign(team)) > 0
            if want_left != is_left: wrong += 1
    res.setdefault('W6_per_player', {})[pid] = [wrong, wide, round(100*wrong/wide,1) if wide else None]
for pid in ['MU_2_Mazraoui','MU_5_Shaw','ARS_2_Timber','ARS_5_Calafiori']:
    team = pid.split('_')[0]; role = FIX[pid]
    wide = wrong = 0
    for f in frames:
        p = next(q for q in f['players'] if q['id']==pid)
        if abs(p['z']) > 10:
            wide += 1
            want_left = (role=='DL'); is_left = (p['z']*left_sign(team)) > 0
            if want_left != is_left: wrong += 1
    res.setdefault('W6b_per_player', {})[pid] = [wrong, wide, round(100*wrong/wide,1) if wide else None]

# ---- W3 CLUSTER: teammate pairs within 2m, episodes >3s ----
pair_run = defaultdict(int)   # (id1,id2) -> current run length in frames
episodes = []  # (id1, id2, start_t, end_t, len)
pair_seconds = Counter()
for f in frames:
    t = f['t']
    seen = set()
    for team in ('MU','ARS'):
        ps = [p for p in f['players'] if p['team']==team]
        for i in range(len(ps)):
            for j in range(i+1, len(ps)):
                a, b = ps[i], ps[j]
                if math.hypot(a['x']-b['x'], a['z']-b['z']) <= 2.0:
                    key = tuple(sorted((a['id'], b['id'])))
                    seen.add(key)
                    pair_seconds[key] += 1
    # update runs
    for key in list(pair_run.keys()):
        if key not in seen:
            if pair_run[key] > 3:
                episodes.append((key[0], key[1], t - pair_run[key], t - 1, pair_run[key]))
            del pair_run[key]
    for key in seen:
        pair_run[key] += 1
res['W3_cluster'] = {'episodes_gt3s': len(episodes),
                     'top_pairs_by_seconds': [[k[0], k[1], v] for k, v in pair_seconds.most_common(10)],
                     'longest_episodes': sorted(episodes, key=lambda e: -e[4])[:10]}

# ---- W4 STATIC-LONG: static runs >=6 consecutive frames (5s+), split open-play vs post-restart ----
static_run = defaultdict(int)
w4_open, w4_restart = [], []
for f in frames:
    t = f['t']
    for p in f['players']:
        pid = p['id']
        if p['speed_m_s'] < 0.5:
            static_run[pid] += 1
        else:
            if static_run[pid] >= 6:
                ep = (pid, t - static_run[pid], t - 1, static_run[pid])
                (w4_restart if post_restart(t - static_run[pid]) else w4_open).append(ep)
            static_run[pid] = 0
res['W4_static_long'] = {'open_play_episodes': len(w4_open), 'post_restart_episodes': len(w4_restart),
    'by_group_open': dict(Counter(GROUP[FIX[e[0]]] for e in w4_open)),
    'by_group_restart': dict(Counter(GROUP[FIX[e[0]]] for e in w4_restart)),
    'longest_open': sorted(w4_open, key=lambda e: -e[3])[:10],
    'mean_len_open': round(statistics.mean([e[3] for e in w4_open]),1) if w4_open else None}

json.dump(res, open(OUT, 'w'), ensure_ascii=False, indent=1)
print('WROTE', OUT)
print('phases:', res['phases'])
print('possession:', res['possession_frames'])
print('stand overall:', res['stand_overall'])
print('stand by phase:', res['stand_by_phase'])
print('stand by group:', res['stand_by_group'])
print('W1 total:', res['W1_def_high']['total'], '| W2 total:', res['W2_fwd_deep']['total'],
      '| W5 total:', res['W5_gk_far']['total'], '| W6 total:', res['W6_winger_wrong_flank']['total'],
      '| W6b total:', res['W6b_fullback_wrong_flank']['total'])
print('W6 per player:', res['W6_per_player'])
print('W6b per player:', res['W6b_per_player'])
print('W3 episodes>3s:', res['W3_cluster']['episodes_gt3s'])
print('W4 open:', len(w4_open), 'restart:', len(w4_restart), 'by group open:', res['W4_static_long']['by_group_open'])
print('weirdest frames:', res['weirdest_frames'][:5])
