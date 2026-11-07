# B1 follow-up: per-seed intervals, sprint-run gate numbers, L2 median bounds,
# geometry mix among sprint-run, canonical-case check of two_phase_lead.
import json, math, statistics, collections
CYC = '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l5c-diag-2026-11-06'
RAW = CYC + '/diag-l5b-raw.json'
exec(open(CYC + '/compute-b1.py').read().split('def main()')[0])  # reuse helpers

with open(RAW) as f:
    raw = json.load(f)
# rebuild the per-flight table by re-running compute-b1's main logic quietly:
# (import the rows from compute-b1-out.json + recompute L2 via a fresh pass)
# Simpler: re-run the same reconstruction here by exec'ing main's body is messy;
# instead recompute from scratch with the same functions.
snaps = {}
for rec in raw['l5b']:
    by_tick = {}
    for r in rec['diag']['standRows']:
        e = by_tick.setdefault(r['tick'], {'players': {}, 'carrier': r['carrier'], 'ball': (r['ballX'], r['ballY'])})
        e['players'][r['name']] = (r['x'], r['y'])
    snaps[rec['seed']] = by_tick

rows = []
for rec in raw['l5b']:
    seed = rec['seed']; by_tick = snaps[seed]
    for fl in rec['flightRows']:
        if fl['outcome'] != 'SUCCESS':
            continue
        R = (fl['recvX'], fl['recvY']); P = (fl['leadX'], fl['leadY']); L = fl['leadDist']
        if L < 1e-9:
            rows.append({**fl, 'L2': 0.0, 'method': 'zero'}); continue
        dirv = ((P[0]-R[0])/L, (P[1]-R[1])/L)
        pace, energy = fl['recvPace'], fl['recvEnergy']
        is_sprint = bool(fl['liveRun']) and fl['runSpeed'] == 'sprint'
        jog = jog_ms(pace, energy, False)
        ex = sprint_ms(pace, energy, False) if is_sprint else jog
        edge = (fl['leadX'] in (0, 110) or fl['leadY'] in (0, 68))
        c_ball = []
        k, r_ = fl['kickTick'], fl['resolveTick']
        s = (k//30+1)*30
        while s < r_:
            e = by_tick.get(s)
            if e:
                B = e['ball']; dPB = dist(P, B)
                if dPB > 2.0:
                    dPC = dPB + DBALL[s-k]
                    ux, uy = (P[0]-B[0])/dPB, (P[1]-B[1])/dPB
                    c_ball.append((P[0]-ux*dPC, P[1]-uy*dPC))
            s += 30
        if c_ball:
            C = c_ball[-1]; method = 'ball'
        else:
            C = None; method = 'none'
        rmin = (1-ex/20.0)/(1-jog/20.0) if ex > jog else 1.0
        L2 = None
        if C is not None:
            t0 = dist(R, C)/20.0
            L2 = two_phase_lead(R, dirv, C, t0, ex, jog)
        rows.append({**fl, 'L2': L2, 'method': method, 'exec': ex, 'jog': jog,
                     'is_sprint': is_sprint, 'rmin': rmin, 'edge': edge,
                     'dir': dirv, 'R': R, 'P': P, 'C': C})

def interval(rs):
    # mean L2 over rs: computed where known, bounded [L*rmin, L] where missing
    lo = sum((r['L2'] if r['L2'] is not None else r['leadDist']*r['rmin']) for r in rs)
    hi = sum((r['L2'] if r['L2'] is not None else r['leadDist']) for r in rs)
    return lo/len(rs), hi/len(rs)

print('=== per-seed overall mean lead interval (validated + bounded missing) ===')
for seed in (42, 1, 2):
    g = [r for r in rows if r['seed'] == seed]
    lo, hi = interval(g)
    m0 = statistics.mean(r['leadDist'] for r in g)
    print(f'  seed {seed}: n={len(g)} L5b mean={m0:.2f}m -> two-phase [{lo:.2f}, {hi:.2f}]m')
lo, hi = interval(rows)
print(f'POOLED: L5b mean={statistics.mean(r["leadDist"] for r in rows):.2f}m -> two-phase [{lo:.2f}, {hi:.2f}]m')

print('=== sprint-run mean lead interval ===')
for seed in (42, 1, 2):
    g = [r for r in rows if r['seed'] == seed and r['runState'] == 'sprint-run']
    lo, hi = interval(g)
    m0 = statistics.mean(r['leadDist'] for r in g)
    print(f'  seed {seed}: n={len(g)} L5b sprint mean={m0:.2f}m -> two-phase [{lo:.2f}, {hi:.2f}]m')
g = [r for r in rows if r['runState'] == 'sprint-run']
lo, hi = interval(g)
print(f'POOLED sprint-run: n={len(g)} L5b mean={statistics.mean(r["leadDist"] for r in g):.2f}m -> two-phase [{lo:.2f}, {hi:.2f}]m')

print('=== L2 median bounds (full SUCCESS set) ===')
# median with missing at low end vs high end
known = sorted(r['L2'] for r in rows if r['L2'] is not None)
miss = [r for r in rows if r['L2'] is None]
lo_vals = sorted([r['L2'] for r in rows if r['L2'] is not None] + [r['leadDist']*r['rmin'] for r in miss])
hi_vals = sorted([r['L2'] for r in rows if r['L2'] is not None] + [r['leadDist'] for r in miss])
print(f'  L2 median in [{statistics.median(lo_vals):.2f}, {statistics.median(hi_vals):.2f}]m (L5b median {statistics.median(r["leadDist"] for r in rows):.2f}m)')
print(f'  missing flights: n={len(miss)} lead mean={statistics.mean(r["leadDist"] for r in miss):.2f}m max={max(r["leadDist"] for r in miss):.2f}m; by runState: {collections.Counter(r["runState"] for r in miss)}')

print('=== geometry mix among sprint-run (ball-method flights) ===')
ss = []
for r in rows:
    if r['method'] != 'ball' or r['runState'] != 'sprint-run' or r['C'] is None or r['leadDist'] <= 0.01:
        continue
    ux, uy = r['C'][0]-r['R'][0], r['C'][1]-r['R'][1]
    n = math.hypot(ux, uy)
    if n < 1e-9: continue
    ss.append((ux/n)*r['dir'][0] + (uy/n)*r['dir'][1])
print(f'  sprint-run s: n={len(ss)} mean={statistics.mean(ss):+.3f} away(s<0)={sum(1 for v in ss if v<0)} ({100*sum(1 for v in ss if v<0)/len(ss):.0f}%) '
      f'strong-away(s<-0.5)={sum(1 for v in ss if v<-0.5)} toward(s>0)={sum(1 for v in ss if v>0)}')
ss_all = []
for r in rows:
    if r['method'] != 'ball' or r['C'] is None or r['leadDist'] <= 0.01:
        continue
    ux, uy = r['C'][0]-r['R'][0], r['C'][1]-r['R'][1]
    n = math.hypot(ux, uy)
    if n < 1e-9: continue
    ss_all.append((ux/n)*r['dir'][0] + (uy/n)*r['dir'][1])
print(f'  all-runState s: n={len(ss_all)} away={sum(1 for v in ss_all if v<0)} ({100*sum(1 for v in ss_all if v<0)/len(ss_all):.0f}%) toward={sum(1 for v in ss_all if v>0)}')

print('=== canonical-case check of two_phase_lead (draft §1.2) ===')
# away geometry, carrier-receiver 20m, sprint pace 15 (exec 8.073, jog 4.485)
R = (55.0, 34.0); C = (35.0, 34.0); dirv = (1.0, 0.0)
t0 = 20.0/20.0
L2 = two_phase_lead(R, dirv, C, t0, 8.073, 4.485)
print(f'  canonical away pace15: two-phase lead={L2:.2f}m (draft hand calc: 10.41m; one-speed 13.54m)')
# toward geometry: receiver runs TOWARD the carrier (dir +1: from 55 toward 75).
# (N8 fix, QC-2: the old setup dir=(-1,0) was actually AWAY — receiver at 55
# running toward 35, away from the carrier at 75 — and the function rightly
# returned 10.38m for it. The true toward case is dir=(+1,0).)
R2 = (55.0, 34.0); C2 = (75.0, 34.0); dirv2 = (1.0, 0.0)
L2b = two_phase_lead(R2, dirv2, C2, t0, 8.073, 4.485)
print(f'  canonical toward pace15: two-phase lead={L2b:.2f}m (expect == one-speed: exec*t0/(1+exec/20) = {8.073*1.0/(1+8.073/20):.2f}m)')
# lateral geometry: receiver runs perpendicular to the carrier line
R3 = (55.0, 34.0); C3 = (35.0, 34.0); dirv3 = (0.0, 1.0)
L2c = two_phase_lead(R3, dirv3, C3, t0, 8.073, 4.485)
print(f'  canonical lateral pace15: two-phase lead={L2c:.2f}m (one-speed lead = 8.82m)')
# t<=t0 identity: two-phase pointAt must equal one-speed taperPoint for short flights
pt = point_at_two_phase(R, dirv, 0.5, t0, 8.073, 4.485)
print(f'  pointAt(t=0.5<=t0) = ({pt[0]:.2f}, {pt[1]:.2f}) (expect R + dir*exec*0.5 = ({55+8.073*0.5:.2f}, 34.00))')
