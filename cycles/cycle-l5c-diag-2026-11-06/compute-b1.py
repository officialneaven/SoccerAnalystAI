# B1 computation for AMEND-D fix (QC-1 B1): run the two-phase lead function on
# recorded L5b flights from diag-l5b-raw.json.
#
# Carrier recovery (exact, no sim re-run):
#  - Passes fly straight (spin=0, aim=target). The ball position B at an
#    in-flight snapshot tick s lies exactly on segment C->P (C=carrier at
#    kick, P=lead point). |B-C| = D_ball(s-kickTick), the deterministic
#    along-track distance from stepBall (mirrored here, Euler dt=1/30).
#  - Hence |P-C| = |P-B| + D_ball(s-kickTick) and
#    C = P - unit(P-B) * |P-C|.
#  - Validation: for non-edge flights the one-speed fixed point demands
#    L == exec * |P-C| / 20 (up to the 0.1 m iteration tolerance).
#    Residuals of this identity measure the reconstruction error.
#  - Fallback for flights with no in-flight snapshot: carrier position
#    extrapolated from 1 s snapshots (pos + velocity x dt); validated
#    by the same identity, else the flight's L' is bounded by
#    [L * r_min, L] with r_min = (1-exec/20)/(1-jog/20).
#
# Two-phase lead (draft AMEND-D §1.2): D(t) = exec*min(t,t0) +
# jog*max(0,t-t0), t0 = |R-C|/20; fixed point t <- |pointAt(t)-C|/20,
# max 8 iters, stop |dLead| < 0.1; pointAt has the two-phase edge stop
# (mirror of taperPoint, L5b fix1 snap).
import json, math, statistics, collections

CYC = '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l5c-diag-2026-11-06'
RAW = CYC + '/diag-l5b-raw.json'
PITCH_L, PITCH_W = 110.0, 68.0
PASS_SPEED = 20.0
G, BALL_R, DRAG_K, REST, FRIC = 9.81, 0.11, 0.012, 0.62, 0.85

# ---------- ball travel (mirror of ball-physics.ts stepBall) ----------
def step_ball(s, dt=1/30):
    x, y, z, vx, vy, vz, spin = s
    ax = -DRAG_K * vx; ay = -G - DRAG_K * vy; az = -DRAG_K * vz
    vx += ax * dt; vy += ay * dt; vz += az * dt
    x += vx * dt; y += vy * dt; z += vz * dt
    if y < BALL_R:
        y = BALL_R
        if abs(vy) > 0.5:
            vy = -vy * REST; vx *= FRIC; vz *= FRIC; spin *= 0.7
        else:
            vy = 0.0
    return (x, y, z, vx, vy, vz, spin)

def ball_dist_table(nmax=200):
    el = math.radians(3)
    s = (0.0, BALL_R, 0.0, 20 * math.cos(el), 20 * math.sin(el), 0.0, 0.0)
    out = [0.0]
    for _ in range(nmax):
        s = step_ball(s)
        out.append(s[0])
    return out
DBALL = ball_dist_table()

# ---------- speed helpers (mirror of pass.ts, AMEND-C: true m/s) ----------
def jog_ms(pace, energy, injured=False):
    ef = (0.55 + 0.45 * energy / 100.0) * (0.5 if injured else 1.0)
    return (0.073 + (pace / 20.0) * 0.102) * ef * 30.0
def sprint_ms(pace, energy, injured=False):
    return jog_ms(pace, energy, injured) * 1.8

def dist(a, b):
    return math.hypot(a[0] - b[0], a[1] - b[1])

# ---------- two-phase pointAt with edge stop (mirror of taperPoint) ----------
def point_at_two_phase(R, dirv, t, t0, exec_, jog_):
    # displacement along dir at time t
    def D(tt):
        return exec_ * min(tt, t0) + jog_ * max(0.0, tt - t0)
    # edge time per axis on the two-phase trajectory
    def edge_time(axis):
        # axis 0=x (bounds 0..110), 1=y (bounds 0..68)
        lo, hi = (0.0, PITCH_L) if axis == 0 else (0.0, PITCH_W)
        r = R[axis]; d = dirv[axis]
        if abs(d) < 1e-12:
            return None
        bound = hi if d > 0 else lo
        # position at t0 on this axis
        p0 = r + d * exec_ * t0
        v1 = d * exec_; v2 = d * jog_
        # hit before t0?
        if v1 != 0:
            tc1 = (bound - r) / v1
            if 0 <= tc1 <= t0:
                return (tc1, bound)
        # hit after t0?
        if v2 != 0:
            tc2 = t0 + (bound - p0) / v2
            if tc2 > t0:
                return (tc2, bound)
        return None
    eff_t = t
    snap_axis, snap_val = None, None
    for ax in (0, 1):
        e = edge_time(ax)
        if e and e[0] >= 0 and e[0] < eff_t:
            eff_t = e[0]; snap_axis, snap_val = ax, e[1]
    dd = D(eff_t)
    pt = [R[0] + dirv[0] * dd, R[1] + dirv[1] * dd]
    if snap_axis is not None and eff_t == edge_time(snap_axis)[0]:
        pt[snap_axis] = snap_val
    return (pt[0], pt[1])

def two_phase_lead(R, dirv, C, t0, exec_, jog_):
    # fixed point t <- |pointAt(t) - C| / 20, max 8 iters, stop |dLead| < 0.1
    t = t0
    lx, ly = point_at_two_phase(R, dirv, t, t0, exec_, jog_)
    for _ in range(8):
        nt = math.hypot(lx - C[0], ly - C[1]) / PASS_SPEED
        nx, ny = point_at_two_phase(R, dirv, nt, t0, exec_, jog_)
        dl = math.hypot(nx - lx, ny - ly)
        lx, ly, t = nx, ny, nt
        if dl < 0.1:
            break
    return math.hypot(lx - R[0], ly - R[1])

def main():
    with open(RAW) as f:
        raw = json.load(f)

    # ---- snapshot index per seed: tick -> ball pos, carrier name, players ----
    snaps = {}
    for rec in raw['l5b']:
        seed = rec['seed']
        by_tick = {}
        for r in rec['diag']['standRows']:
            t = r['tick']
            e = by_tick.setdefault(t, {'players': {}, 'carrier': r['carrier'], 'ball': (r['ballX'], r['ballY'])})
            e['players'][r['name']] = (r['x'], r['y'])
        snaps[seed] = by_tick

    # ---- per-flight reconstruction ----
    rows = []
    for rec in raw['l5b']:
        seed = rec['seed']
        by_tick = snaps[seed]
        for fl in rec['flightRows']:
            if fl['outcome'] != 'SUCCESS':
                continue
            R = (fl['recvX'], fl['recvY']); P = (fl['leadX'], fl['leadY'])
            L = fl['leadDist']
            if L < 1e-9:
                rows.append({**fl, 'method': 'zero', 'L2': 0.0, 'C': R, 't0': 0.0, 'resid': 0.0})
                continue
            dirv = ((P[0] - R[0]) / L, (P[1] - R[1]) / L)
            pace, energy = fl['recvPace'], fl['recvEnergy']
            is_sprint = bool(fl['liveRun']) and fl['runSpeed'] == 'sprint'
            jog = jog_ms(pace, energy, False)
            exec_ = sprint_ms(pace, energy, False) if is_sprint else jog
            edge = (fl['leadX'] in (0, PITCH_L) or fl['leadY'] in (0, PITCH_W))
            # --- method 1: ball-based C from in-flight snapshots ---
            c_ball_list = []
            k, r_ = fl['kickTick'], fl['resolveTick']
            s = (k // 30 + 1) * 30
            while s < r_:
                e = by_tick.get(s)
                if e:
                    B = e['ball']
                    dPB = dist(P, B)
                    if dPB > 2.0:
                        dBC = DBALL[s - k] if (s - k) < len(DBALL) else None
                        if dBC is not None:
                            dPC = dPB + dBC
                            ux, uy = (P[0] - B[0]) / dPB, (P[1] - B[1]) / dPB
                            c_ball_list.append((P[0] - ux * dPC, P[1] - uy * dPC))
                s += 30
            # --- method 2: carrier extrapolation from snapshots ---
            s0 = (k // 30) * 30
            e0, e1 = by_tick.get(s0), by_tick.get(s0 + 30)
            C_snap = None
            if e0 and e1 and e0['carrier']:
                car = e0['carrier']
                if car in e0['players'] and car in e1['players']:
                    p0, p1 = e0['players'][car], e1['players'][car]
                    vx, vy = p1[0] - p0[0], p1[1] - p0[1]
                    f = (k - s0) / 30.0
                    C_snap = (p0[0] + vx * f, p0[1] + vy * f)
            # choose C: ball method preferred (exact); snap if no ball snaps
            if c_ball_list:
                C = c_ball_list[-1]
                spread = max((dist(a, b) for i, a in enumerate(c_ball_list) for b in c_ball_list[i+1:]), default=0.0)
                method = 'ball'
            elif C_snap is not None:
                C = C_snap; spread = None; method = 'snap'
            else:
                C = None; spread = None; method = 'none'
            rows.append({**fl, 'method': method, 'C': C, 'spread': spread,
                         'exec': exec_, 'jog': jog, 'is_sprint': is_sprint,
                         'edge': edge, 'dir': dirv, 'R': R, 'P': P})

    print(f'SUCCESS flights: {len(rows)}')
    print('method counts:', collections.Counter(r['method'] for r in rows))
    spreads = [r['spread'] for r in rows if r['method'] == 'ball' and r['spread'] is not None]
    if spreads:
        print(f'ball-method multi-snapshot spread: n={len(spreads)} median={statistics.median(spreads):.3f}m p90={sorted(spreads)[int(0.9*len(spreads))]:.3f}m max={max(spreads):.3f}m')

    # ---- identity validation on clean non-edge flights (L == exec*|P-C|/20) ----
    def identity_resid(r, injured):
        if r['C'] is None:
            return None
        pace, energy = r['recvPace'], r['recvEnergy']
        ex = sprint_ms(pace, energy, injured) if r['is_sprint'] else jog_ms(pace, energy, injured)
        return ex * dist(r['P'], r['C']) / PASS_SPEED - r['leadDist']
    clean = [r for r in rows if r['method'] in ('ball', 'snap') and not r['edge'] and r['leadDist'] > 0.01]
    res0 = [(r, identity_resid(r, False)) for r in clean]
    res0 = [(r, v) for r, v in res0 if v is not None]
    vals = [v for _, v in res0]
    print(f'identity check (injured=False, clean non-edge, n={len(vals)}): '
          f'median={statistics.median(vals):+.3f}m mean={statistics.mean(vals):+.3f}m '
          f'p10={sorted(vals)[len(vals)//10]:+.3f} p90={sorted(vals)[int(0.9*len(vals))]:+.3f} '
          f'|res|<0.15: {sum(1 for v in vals if abs(v) < 0.15)}/{len(vals)}')
    # injured retry for large residuals
    bad = [(r, v) for r, v in res0 if abs(v) > 0.5]
    fixed_inj = 0
    for r, v in bad:
        v2 = identity_resid(r, True)
        if v2 is not None and abs(v2) < 0.15:
            fixed_inj += 1
            r['injured'] = True
            r['exec'] = sprint_ms(r['recvPace'], r['recvEnergy'], True) if r['is_sprint'] else jog_ms(r['recvPace'], r['recvEnergy'], True)
            r['jog'] = jog_ms(r['recvPace'], r['recvEnergy'], True)
    print(f'large residuals |res|>0.5: {len(bad)}; explained by injured=True: {fixed_inj}')
    bad2 = [(r, v) for r, v in res0 if abs(v) > 0.5 and not r.get('injured')]
    print(f'remaining unexplained large residuals: {len(bad2)}')
    if bad2:
        print('  by method:', collections.Counter(r['method'] for r, _ in bad2),
              '| by effType:', collections.Counter(r['effType'] for r, _ in bad2),
              '| by runState:', collections.Counter(r['runState'] for r, _ in bad2))

    # ---- two-phase lead per flight ----
    for r in rows:
        if r['method'] == 'zero':
            continue
        if r['C'] is None:
            r['L2'] = None; continue
        t0 = dist(r['R'], r['C']) / PASS_SPEED
        ex = r['exec']; jg = r['jog']
        # ratio bound (geometry-free): L' in [L*r_min, L]
        rmin = (1 - ex / PASS_SPEED) / (1 - jg / PASS_SPEED) if ex > jg else 1.0
        r['rmin'] = rmin
        r['L2'] = two_phase_lead(r['R'], r['dir'], r['C'], t0, ex, jg)
        r['t0'] = t0
    good = [r for r in rows if r.get('L2') is not None]
    print(f'two-phase computed: {len(good)}/{len(rows)}')
    # per-seed means + pooled
    for seed in (42, 1, 2):
        g = [r for r in good if r['seed'] == seed]
        m1 = statistics.mean(r['leadDist'] for r in g)
        m2 = statistics.mean(r['L2'] for r in g)
        print(f'  seed {seed}: n={len(g)} mean lead L5b={m1:.2f}m -> two-phase={m2:.2f}m '
              f'(ratio {m2/m1:.3f})')
    m1 = statistics.mean(r['leadDist'] for r in good)
    m2 = statistics.mean(r['L2'] for r in good)
    print(f'POOLED: n={len(good)} mean lead L5b={m1:.2f}m -> two-phase={m2:.2f}m (ratio {m2/m1:.3f})')
    med2 = statistics.median(r['L2'] for r in good)
    print(f'  two-phase lead median={med2:.2f}m (L5b median {statistics.median(r["leadDist"] for r in good):.2f}m)')
    for rs in ('sprint-run', 'jog-run', 'no-live-run'):
        g = [r for r in good if r['runState'] == rs]
        print(f'  {rs}: n={len(g)} lead {statistics.mean(r["leadDist"] for r in g):.2f} -> {statistics.mean(r["L2"] for r in g):.2f}m')
    # ratio distribution + geometry mix (s = cos angle between R->C and dir)
    ratios = [r['L2'] / r['leadDist'] for r in good if r['leadDist'] > 0.01]
    print(f'  L2/L ratio: mean={statistics.mean(ratios):.3f} median={statistics.median(ratios):.3f} '
          f'p10={sorted(ratios)[len(ratios)//10]:.3f} p90={sorted(ratios)[int(0.9*len(ratios))]:.3f}')
    ss = []
    for r in good:
        if r['leadDist'] <= 0.01 or r['C'] is None:
            continue
        ux, uy = (r['C'][0] - r['R'][0]), (r['C'][1] - r['R'][1])
        n = math.hypot(ux, uy)
        if n < 1e-9:
            continue
        ss.append((ux / n) * r['dir'][0] + (uy / n) * r['dir'][1])
    print(f'  geometry s=cos(R->C, dir): n={len(ss)} mean={statistics.mean(ss):+.3f} '
          f'away(s<0)={sum(1 for v in ss if v < 0)}/{len(ss)} toward(s>0)={sum(1 for v in ss if v > 0)}/{len(ss)}')
    # sensitivity: shift C +-1m along ball line (approx: along P-C) and recompute mean
    for dshift in (-1.0, 1.0):
        tot = 0.0; n = 0
        for r in good:
            if r['leadDist'] <= 0.01:
                tot += 0.0; n += 1; continue
            ux, uy = (r['P'][0] - r['C'][0]), (r['P'][1] - r['C'][1])
            nn = math.hypot(ux, uy) or 1.0
            C2 = (r['C'][0] + ux / nn * dshift, r['C'][1] + uy / nn * dshift)
            t0 = dist(r['R'], C2) / PASS_SPEED
            tot += two_phase_lead(r['R'], r['dir'], C2, t0, r['exec'], r['jog']); n += 1
        print(f'  sensitivity C shifted {dshift:+.0f}m along ball line: mean L2={tot/n:.2f}m')
    # uncomputed flights: bound their contribution
    missing = [r for r in rows if r.get('L2') is None]
    print(f'missing L2: {len(missing)} flights')
    if missing:
        lo = sum(r['leadDist'] * ((1 - (sprint_ms(r['recvPace'], r['recvEnergy'], False) if r['is_sprint'] else jog_ms(r['recvPace'], r['recvEnergy'], False)) / PASS_SPEED) / (1 - jog_ms(r['recvPace'], r['recvEnergy'], False) / PASS_SPEED) if r['is_sprint'] else 1.0) for r in missing)
        hi = sum(r['leadDist'] for r in missing)
        tot_lo = sum(r['L2'] for r in good) + lo
        tot_hi = sum(r['L2'] for r in good) + hi
        print(f'  overall mean interval (validated + bounded missing): [{tot_lo/len(rows):.2f}, {tot_hi/len(rows):.2f}]m')
    # save per-flight results for the draft record
    out = [{'seed': r['seed'], 'receiver': r['receiver'], 'runState': r['runState'],
            'leadDist': r['leadDist'], 'L2': r.get('L2'), 'method': r['method'],
            'injured': r.get('injured', False)} for r in rows]
    with open(CYC + '/compute-b1-out.json', 'w') as f:
        json.dump(out, f)
    print('wrote compute-b1-out.json')

if __name__ == '__main__':
    main()
