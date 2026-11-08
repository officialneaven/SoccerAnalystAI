#!/usr/bin/env python3
"""Mo phong trung thuc co che draft L8 v3/v4 §4.2 de hieu chuan G-L8-4b (QC3 C-3-01).

Co che (dung tung buoc draft):
  dist = khoang cach toi target (dau tick)
  vAllow = sqrt(2 * ABRAKE * dist); vWantEff = min(vWant, vAllow)
  tang toc: vCurr += (vTop - vCurr) * (1 - exp(-dt/TAU_ACC)), roi clip min(vCurr, vWantEff)
  giam toc: vCurr += (vWantEff - vCurr) * (1 - exp(-dt/TAU_DEC))
  deadband (chi nhanh tang toc, chi effort sprint): |vCurr - vTop| < 5% vTop -> vTop
  hook G-L8-4b: ghi vCurr SAU ramp, TRUOC displacement, o tick dau tien dist < 1.0
  displacement = min(vCurr*dt, dist); sau do vCurr = displacement that / dt (buoc 4 §4.2)
  prevDist doc A (literal): luu dist DAU tick vao cuoi tick.
  prevDist doc B (tinh lai sau displacement): luu dist SAU displacement vao cuoi tick.

Hang so: vTop = 8.07, TAU_ACC = 1.35, TAU_DEC = 0.25, ABRAKE = 4.0, dt = 1/30.
"""
import math

VTOP = 8.07
TAU_ACC = 1.35
TAU_DEC = 0.25
ABRAKE = 4.0
DT = 1 / 30
VWANT = {"walk": 2.0, "jog": 4.5, "sprint": 8.07}


def simulate(approach, effort, v0, prev_mode="A"):
    """Tra ve (gia tri ghi, dist luc ghi, vAllow luc ghi, lag) hoac None neu hook ko kich hoat."""
    vWant = VWANT[effort]
    vCurr = v0
    dist = float(approach)
    prevDist = dist  # init = dist o tick dau cua run (draft §9.1)
    prevTarget = "T"  # target khong doi trong mo phong nay
    for _ in range(20000):
        dist_start = dist
        vAllow = math.sqrt(2 * ABRAKE * dist_start) if dist_start > 0 else 0.0
        vWantEff = min(vWant, vAllow)
        # --- ramp (buoc 3 §4.2) ---
        if vWantEff > vCurr:
            vCurr += (VTOP - vCurr) * (1 - math.exp(-DT / TAU_ACC))
            if effort == "sprint" and abs(vCurr - VTOP) < 0.05 * VTOP:
                vCurr = VTOP
            vCurr = min(vCurr, vWantEff)
        elif vWantEff < vCurr:
            vCurr += (vWantEff - vCurr) * (1 - math.exp(-DT / TAU_DEC))
        # --- hook: sau ramp, truoc displacement ---
        if prevDist >= 1.0 and dist_start < 1.0:
            return vCurr, dist_start, vAllow, vCurr - vAllow
        # --- displacement + buoc 4: vCurr = displacement that / dt ---
        disp = min(vCurr * DT, dist_start)
        dist = dist_start - disp
        if disp > 0:
            vCurr = disp / DT
        # --- cap nhat prevDist cuoi tick ---
        if prev_mode == "A":
            prevDist = dist_start  # dist DAU tick (bien dist §4.2 buoc 2)
        else:  # doc B: tinh lai sau displacement
            prevDist = dist
        prevTarget = "T"
        if dist <= 1e-12:
            return None
    return None


def main():
    print("== C-3-01: gia tri ghi G-L8-4b, doc A (prevDist = dist dau tick) ==")
    print(f"{'tiep can':>8} {'jog dung yen':>12} {'sprint dung yen':>15} {'walk':>8} "
          f"{'jog dang chay':>14} {'sprint dang chay':>17}")
    for d in (2, 3, 5, 10, 20):
        row = []
        for effort, v0 in (("jog", 0.0), ("sprint", 0.0), ("walk", 0.0),
                           ("jog", VWANT["jog"]), ("sprint", VWANT["sprint"])):
            r = simulate(d, effort, v0, "A")
            row.append(f"{r[0]:.2f}" if r else "None")
        print(f"{d:>7}m {row[0]:>12} {row[1]:>15} {row[2]:>8} {row[3]:>14} {row[4]:>17}")

    print("\n== M3-01 doc B (prevDist = dist SAU displacement): hook kich hoat? ==")
    none_count = 0
    total = 0
    for d in (2, 3, 5, 10, 20):
        for effort, v0 in (("jog", 0.0), ("sprint", 0.0), ("walk", 0.0),
                           ("jog", VWANT["jog"]), ("sprint", VWANT["sprint"])):
            total += 1
            r = simulate(d, effort, v0, "B")
            if r is None:
                none_count += 1
            print(f"  {d}m {effort} v0={v0}: {r[0] if r else None}")
    print(f"  -> doc B cho None {none_count}/{total} ca (hook khong bao gio kich hoat).")

    print("\n== Lag tai tick ghi (doc A, tu dung yen) ==")
    for d in (2, 3, 5, 10, 20):
        for effort in ("jog", "sprint"):
            r = simulate(d, effort, 0.0, "A")
            print(f"  {d}m {effort}: ghi={r[0]:.2f} dist={r[1]:.3f} "
                  f"vAllow={r[2]:.2f} lag={r[3]:.2f}")

    print("\n== Kiem chung phep tinh QC2/FIX §2.4 (tien de sai) ==")
    vAllow_127 = math.sqrt(2 * 4 * 1.27)
    k = 1 - math.exp(-DT / TAU_DEC)
    print(f"  vAllow(1.27m) = {vAllow_127:.2f}; sau 1 tick decel: "
          f"{vAllow_127 - k * (vAllow_127 - math.sqrt(8)):.2f} (so hoc dung, tien de sai: "
          f"vCurr khong dung san o vAllow)")

    print("\n== R3-01: coupling bo qua vAllow (v0=7, vCap=4.5, T=1, TAU_DEC=0.25) ==")
    def ramped_avg(v0, vA, tau, T):
        return vA + (v0 - vA) * (tau / T) * (1 - math.exp(-T / tau))
    guard = ramped_avg(7, 4.5, TAU_DEC, 1)
    true_2m = ramped_avg(7, math.sqrt(2 * 4 * 2), TAU_DEC, 1)   # vAllow(2m)=4.0
    true_1m = ramped_avg(7, math.sqrt(2 * 4 * 1), TAU_DEC, 1)   # vAllow(1m)=2.83
    print(f"  guard (decel ve vCap=4.5): {guard:.2f} m/s")
    print(f"  that voi vAllow(2m)=4.00: {true_2m:.2f} (lech {guard - true_2m:.2f})")
    print(f"  that voi vAllow(1m)=2.83: {true_1m:.2f} (lech {guard - true_1m:.2f} m/s ~ 1.3 m lead o t0=1s)")

    print("\n== R3-03: spread tau (bias he thong 0.07s, so GSR 1.2 / 3.0 s) ==")
    c_jog = -math.log(1 - 4.5 / 8.07)   # t(4,5) = c * tau
    c_spr = -math.log(1 - 7.0 / 8.07)   # t(7,0) = c * tau
    d_jog = 1.2 / c_jog - 1.13 / c_jog
    d_spr = 3.0 / c_spr - 2.93 / c_spr
    print(f"  c_jog={c_jog:.3f} c_spr={c_spr:.3f}")
    print(f"  spread tau: jog {d_jog:.3f} s, sprint {d_spr:.3f} s -> 0,03-0,09 s")
    print(f"  tuong duong t_to_jog: {d_jog * c_jog:.3f} s (~0,07 s)")
    d_jog_old = 1.2 / c_jog - 0.96 / c_jog
    d_spr_old = 3.0 / c_spr - 2.76 / c_spr
    print(f"  (doi chieu bias cu 0.24s: jog {d_jog_old:.3f}, sprint {d_spr_old:.3f} "
          f"-> dai 0,15-0,28 cu la so cua bias cu)")

    print("\n== ABRAKE tuong duong (sau khi tru lag) ==")
    print("  Band ghi moi [2,0, 4,2]; lag tai tick ghi ~0,9-1,3 -> vAllow ~ ghi - lag.")
    for rec in (2.0, 4.2):
        for lag in (0.9, 1.3):
            va = rec - lag
            print(f"  ghi={rec:.1f} lag={lag:.1f} -> vAllow={va:.2f} -> ABRAKE={va * va / 2:.2f}")


if __name__ == "__main__":
    main()
