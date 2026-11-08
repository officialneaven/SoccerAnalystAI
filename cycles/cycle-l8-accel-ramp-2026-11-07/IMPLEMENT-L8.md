# IMPLEMENT-L8 — accel ramp (DRAFT-L8 v8) — ☐ Not done: STOPPED at suite gate

- Date: 2026-11-07. Implementer: subagent (session b41808a5). Draft: `DRAFT-L8.md` v8
  (md5 `281358003ccc026bf4caf2cc868bc86a`, 515 lines). QC: `QC-DRAFT-L8-8.md` PASS 0 blocking.
- **Verdict: STOP — do not run A/B, do not run 10 seed, do not export/deploy, do not self-revert.**
  The L8 engine deadlocks: the first goal kick of a match stalls forever (taker orbits the
  dead ball and never reaches the 1.5 m pickup radius). Suite falls from 139/141 to
  150/164 (12 NEW failures). The failure is a **draft design bug** (turn cap + arrival
  braking cannot close on a nearby stationary point), not an implementation slip:
  the code implements §4.2 exactly as written, and the failing behaviour follows
  directly from the specified constants.

## 1. Files changed (md5 before → after)

| file | before (control) | after (L8) |
|---|---|---|
| `engine/src/sim.ts` | `cd3b734a059d6df78652caab9e54ecd4` | `a3c0faf3f45339f656311a645419d3a3` |
| `engine/src/pass.ts` | `0850f8c7a3eddc30e14cc9d4d2274e0a` | `cdc8186cb1447c8ecf10c2709905f153` |
| `engine/src/offball.ts` | `20d90a4bd13684d5a411aa0c7a9dd1ef` | unchanged |
| `engine/src/throwin.ts` | `3bf96fbb125b01a047ccf7a1117da685` | unchanged |

- Backup: `cycles/cycle-l8-accel-ramp-2026-11-07/backups-l8/*.ts` (all `engine/src/*.ts`,
  cp-first then md5-verified before any edit; backup md5s match the pre-L8 originals).
- Changed per §8: `pass.ts` += `accelTau`, `TAU_DEC`, `rampedAvgSpeed`,
  `rampedAvgSpeedClipped` (guards in draft order); `sim.ts` += 7 `SimPlayer` fields,
  constructor init (both pushes), `arrivalRecords` + test-only `disableVAllow`,
  `resetL8State` + calls at kickoff / penalty / free-kick wall, `episodeKey`,
  full `movePlayer` rewrite (ramp τ(acc), vTop asymptote, vAllow braking,
  turn cap, G-L8-4b hook, displacement along headingCurr, vCurr from true
  displacement), backstop §4.5 snap reset + vx/vy restore + stale-comment fix,
  `decide()` coupling (§6: vAvg1/vAvg2 two-phase + reachability via
  `rampedAvgSpeedClipped` with tFlight at the call site).
- One implementation fix during the work (not a design change): the local
  `const dist` in `movePlayer` shadowed the module-level `dist()` used by the
  pressing block → `TypeError: dist is not a function` on any step with a press.
  Renamed the local to `distToTarget` (all 8 uses); the 4 failing new tests then passed.
- New tests: `engine/test/l8-accel-ramp.test.ts` (19 tests), `engine/test/l8-ramp-coupling.test.ts`
  (3 tests: T-L8-06a, T-L8-06c + TAU_DEC export check).

## 2. Fail-check (new tests)

- On CONTROL (pre-L8 backup code): **4 pass / 16 fail** (`/tmp/failcheck-l8b.log`).
  Failing as designed: all 15 mechanism tests + coupling file failing to load
  (missing `TAU_DEC` export). Passing on control by design (guards asserting §10
  NOT-CHANGED invariants): T-L8-07a, T-L8-08a, T-L8-08b, T-L8-08c.
- On L8 code: **23 pass / 0 fail** (`/tmp/l8-tests-2.log`).
- Two test bugs fixed during fail-check (test-side, not draft): T-L8-03a passed
  vacuously on control (`turnedAt=Infinity >= 2.7` — fixed: assert finite +
  `maxTurnDps > 0`); T-L8-08a runner reached the target before tick 300
  (fixed: start at x=5).

## 3. Suite — BEFORE vs AFTER (the gate that stops the round)

- Before (control): **139 pass / 2 fail** (`/tmp/suite-baseline-l8.log`) — only the 2
  known d3-gk fails (GK recycle Part 3 deferred).
- After (L8): **150 pass / 14 fail** (`suite-after-l8.log`, SUITE-EXIT=1).
  Total tests 164 = 141 old + 23 new (all 23 new pass). **12 NEW failures.**

| # | failing test | file | measured | mechanism (see §4) |
|---|---|---|---|---|
| 1 | amend-D T6: CB build-up run, net ∈ (0, 10.5] | amend-d.test.ts:234 | **10.89 m** | curved-path overshoot (turn cap) |
| 2 | amend-D T6 recovery, net ∈ [-10.5, 0) | amend-d.test.ts:257 | **-10.87 m** | same |
| 3 | amend-D T8 shot: shot-tracking beats sweep | amend-d.test.ts:401 | GK y 34.00 → **33.11** (moved 0.89 m) | ramp delays initial response; threshold written for instant speed |
| 4 | no toGK attempt from final third (seed 42) | d3-gk.test.ts:54 | **0** toGK attempts remain | match dead (stall) |
| 5 | short own-third GK recycle survives (42,1,2) | d3-gk.test.ts:67 | **0** surviving | match dead (stall) |
| 6 | pass_failed carries kick-time tags + lead | d4-fields.test.ts:28 | **13** failed passes (expected "many") | match dead (stall) |
| 7 | foul carries intent mechanism fields | d4-fields.test.ts:65 | **6** fouls / 3 seeds | match dead (stall) |
| 8 | block events match block counters | sim.test.ts | blocks missing | match dead (stall) |
| 9 | blocked shots rebounding yield second balls | sim.test.ts | no blocks | match dead (stall) |
| 10 | no bare flags: outcomeFlag only w/ expectation | sim.test.ts | falsy (no flag events) | match dead (stall) |
| 11 | tackle wins AND losses both emit | sim.test.ts | **no won tackle** | match dead (stall) |
| 12 | wall target clamp fires, through-balls survive | sim.test.ts | **through = 0** | match dead (stall) |
| 13 | goal kicks lead to GK distribution, never stall | sim.test.ts | **8** goal kicks / 4×1800 s (expected > 12) | THE stall itself |
| 14 | injury stops play for dropped ball | sim.test.ts | injury tick 91800, no dropped_ball same tick | match dead (stall; restart already pending so no second stoppage) |

Failures 4–14 are all downstream of one root cause (§4). Failures 1–2 are a second,
smaller L8 side effect (curved path vs a straight-line cap). Failure 3 is a
threshold-vs-ramp mismatch. No other file was touched; nothing in §10 NOT-CHANGED
was modified.

## 4. Diagnosis — the goal-kick stall (PROVEN by trace, not hypothesised)

### 4.1 What happens (seed 42, `diag-l8-stall.ts` / `diag-l8-stall2.ts` / `diag-l8-gk.ts`)

- Full match, L8: **39 passes, 2 shots, 1 goal, 13 failed, 33 carries** vs control
  seed 42: **711 passes, 20 shots, 3 goals, 238 failed** (`measure-l8-control-ab.json`).
- The game is alive for the first ~312 s, then dies: ball frozen at **(5.5, 41.0)**,
  `carrier=null`, `flight=null`, **zero events for the remaining ~4,800 s**.
- Last events before death (tick 9354): `pass_failed to Bukayo Saka — ball out of play` →
  `goal_kick after pass out by William Saliba`. `restartPending = { kind: goal_kick,
  side: home, x: 5.5, y: 41, taker: Senne Lammens }`. Pickup fires only when
  `dist(taker, ball) < 1.5` (`sim.ts` ~1918–1921).
- The taker (GK Lammens) is 5.85 m from the ball, **sprinting at vCurr = 6.91 m/s**,
  heading **−10.66 rad** — i.e. he is moving, fast, in the wrong direction, and never
  arrives. 300 ticks later he is still 5.85 m away (position (0.1, 38.8), pinned
  against the goal line).

### 4.2 Tick-by-tick trace (ticks 9354–9470, `diag-l8-gk.ts`)

| tick | pos | heading | vCurr | dist to ball |
|---|---|---|---|---|
| 9354 | (2.98, 38.00) | 3.14 | 2.98 | 3.92 |
| 9360 | (2.35, 38.15) | 2.74 | 3.49 | 4.25 |
| 9370 | (1.40, 39.01) | 2.15 | 4.19 | 4.56 |
| 9380 | (1.00, 40.44) | 1.61 | 4.75 | 4.54 |
| 9395 | (1.88, 42.78) | 0.88 | 5.39 | 4.03 |
| 9410 | (4.23, 44.07) | 0.18 | 5.37 | 3.33 |
| 9425 | (6.69, 43.56) | −0.56 | 4.96 | 2.82 |
| 9440 | (8.03, 41.65) | −1.33 | 4.67 | 2.61 |
| 9455 | (7.63, 39.44) | −2.12 | 4.59 | 2.64 |
| 9470 | (5.75, 38.16) | −2.91 | 4.76 | 2.85 |

The ball is at (5.5, 41); the direction to it from the GK's start is ≈ 0.86 rad.
His heading starts at π (exactly away from the ball) and rotates monotonically
at ≈ −0.05 rad/tick (≈ −90°/s) — the turn cap at vCurr ≈ 5 m/s
(`TURN_RATE = 300/(1+5/2) ≈ 86°/s`). He describes a **circle of radius ≈ 2.6–4.6 m
around the ball**; distance oscillates 2.6–4.6 m and never drops below the 1.5 m
pickup radius. Heading after 116 ticks is −2.91 rad (a total rotation of ≈ −6 rad
from π) — the direction-to-ball itself rotates as he orbits, and his max turn rate
is below the orbit's angular rate, so the lag never closes.

### 4.3 Why the draft's constants cannot converge (arithmetic)

- Turning radius at speed v: r = v / ω, ω = TURN_RATE(v) = 300/(1+v/2) °/s.
  At v = 4.6 m/s: ω ≈ 91°/s = 1.6 rad/s → **r ≈ 2.9 m**.
- Arrival braking caps speed at vAllow = √(2·ABRAKE·d) = √(8d). At the pickup
  radius d = 1.5 m, vAllow = 3.46 m/s → ω ≈ 110°/s → **r ≈ 1.8 m > 1.5 m**.
  At d = 1.0 m: vAllow = 2.83 → r ≈ 1.3 m > 1.0 m. At d = 0.5 m: vAllow = 2.0 →
  r ≈ 0.76 m > 0.5 m. **The turning radius exceeds the remaining distance at every
  distance** — the orbit is a stable limit cycle, not a transient.
- The draft's free-pivot rule (vCurr < 0.5 m/s) never engages: vAllow never drives
  the player below ~3.5 m/s before the orbit establishes, and the decel branch
  (TAU_DEC = 0.25 s) only acts on vWantEff, which stays ≈ vAllow ≈ 3.5–4.6 m/s.
- Pre-L8 there was no heading state: the player ran straight at the target every
  tick, so a 1.5 m pickup always closed. L8 adds the heading state without any
  "slow down to turn" / "pivot when close" rule — the draft specifies none.
- The same geometry threatens every close-quarters arrival with a sharp turn:
  throw-in/corner takers walking to a dead ball, loose-ball pickups (1.5 m win
  radius), and any receiver whose lead point sits close with heading misaligned.
  Goal kick is simply the first one hit (t ≈ 312 s on seed 42); the match then
  stays dead because `restartPending` never clears and no other mechanism can
  re-start play (carrier/flight stay null; the 8 s GK rule does not apply —
  the GK never holds the ball).

### 4.4 What is NOT the cause (checked)

- `rampedAvgSpeed` / `rampedAvgSpeedClipped` in `pass.ts` match the draft §5/§6
  formulae exactly (verified line-by-line against DRAFT-L8.md:315–317, 342–346;
  the §6 step-3 reference numbers v1 = 4.24, vAvg2 = 4.28 reproduce). No NaN:
  all players finite at the stall; the coupling cannot stall a match by itself
  (it only moves lead points, and the stall occurs before any pass is kicked).
- `episodeKey` / the G-L8-4b hook are debug-only and cannot affect movement.
- `resetL8State` placements are correct (all 3 placement sites reset; kickoff /
  penalty / wall tests pass).
- The backstop snap reset (§4.5) is not involved: the taker's `runDecided = false`
  (restart override exempts the backstop) and `retreatHeld` is false for the taker.
- Control (pre-L8) does not stall: control-verify reproduction is digit-for-digit
  (see §5).

### 4.5 Secondary findings (for the fix round, not this report's decision)

- **T6 run overshoot (+0.39 m over the 10.5 m cap):** pre-L8 the step is capped by
  straight-line `dist` to a run target sitting exactly at runCapM, so the player
  stops exactly at 10.5 m. Under L8 the player moves along `headingCurr`, not at
  the target: each step closes `stepLen·cos(lag)` toward the target while the path
  length from `runStart` grows by the full `stepLen`, and the cap check granularity
  lets the net displacement pass 10.5 m. Same sign both directions (10.89 / −10.87).
  Hypothesis, high confidence; exact check granularity not traced.
- **T8 GK response (0.89 m in the test window):** the ramp (τ ≈ 1.2–1.4 s) delays
  the first second of displacement vs the instant-speed assumption the test was
  written under. Threshold-vs-ramp mismatch, not a stall.
- **Q-OPEN-1 / Q-OPEN-2 (draft watch items):** not reached — no A/B was run.
  The §4.5 snap branch is cause-blind per the draft (R-new-02) as specified.

## 5. Baseline verification (control scripts reproduce — the measurement chain is sound)

Control-verify chain (copies in this cycle dir, OUT paths redirected; L5c originals
untouched) reproduced the recorded baselines **digit-for-digit**:
`measure-l8-control-verify-v2.json` = `measure-l8-baseline-v2.json` on every aggregate
(t_to_jog p50 0.067, decelJog p50 4.4, turn05s p90 264.774, peakClean median 8.34,
snapTicks 553); v2b identical (accelFrac tJog≤0.1 s 0.657); L5c AB perMatch/perSeed
identical (pass% **0.776**, stand 28.8%, recvStatic 20.7%, mean lead per seed
6.52/6.20/6.23); lead reproduction `digitForDigit: [true, true, true]`.
**Discrepancy to flag:** the task text says L5c "pass 79.3%" but the recorded
`measure-l5c-ab.json` says **0.776** (matching draft §9.2's 77.6%); the gate is
pass% ≥ 75.6% either way — the JSON is the source of truth used here.

## 6. What was NOT done (per the decision rule)

- **No A/B run.** The A/B scripts are built and syntax-checked but NOT executed:
  `measure-l8-ab-headline.ts`, `measure-l8-ab-lead.ts`, `measure-l8-ab-v2.ts`,
  `measure-l8-ab-v2b.ts` (faithful copies of the verified control scripts, OUT paths
  redirected to `measure-l8-ab-*.json`), `measure-l8-ab.ts` (new: G-L8-4, G-L8-4b
  from `arrivalRecords`, decel sprint 7.0→2.5, D-GK, D-CAR, snap/match).
  Running them on a stalling engine would only re-measure dead matches.
- **No 10-seed run, no export seed 8, no deploy, no curl-verify.**
- **No self-revert.** Engine is left in the L8 state (md5s in §1) for the parent /
  Architect to decide the fix direction.
- **N7-02 noted (per task):** the "~90 tick" restriction window assumes the taker
  delivers at the next `decide()`; unverified whether `decide()` forces delivery.
  It affects only the estimate, not the guard; the draft was not changed. It is
  unrelated to the stall (the stall is a movement-convergence failure, visible in
  the trace before any decide() delivery question arises).

## 7. Recommended next step (for parent / Architect — NOT implemented here)

The draft needs a convergence rule for near targets before L8 can pass the suite,
e.g. one of: (a) a "slow-to-turn" coupling — cap vCurr by turn radius vs distance
so the player can always turn onto the target (turn rate rises as speed falls);
(b) a close-range pivot — below some distance-to-target (e.g. 2–3 m) allow heading
to snap or rotate much faster, extending the existing < 0.5 m/s free-pivot rule to
a distance-based one; (c) raise TURN_MAX / TURN_K so the turning radius at
vAllow-bound speeds stays below the 1.5 m pickup radius (needs r < 1.5 at
v = 3.46 → ω > 132°/s at 3.46 m/s, vs 110°/s now). Any of these is a **draft
change** (v9 + re-QC), not an implementer-side tweak — the task forbids changing
the design, so no fix was attempted. The T6 cap and T8 threshold should be
re-decided in the same round (curved-path overshoot vs a straight-line cap;
ramp-aware response thresholds).

## 8. Evidence paths

- Cycle dir: `cycles/cycle-l8-accel-ramp-2026-11-07/`
- This report: `IMPLEMENT-L8.md`; draft `DRAFT-L8.md`; QC `QC-DRAFT-L8-8.md`;
  baseline `BASELINE-L8.md`, `measure-l8-baseline-v2.json`, `measure-l8-baseline-v2b.json`
- Backups: `backups-l8/*.ts`
- Suite logs: `/tmp/suite-baseline-l8.log` (139/141), `suite-after-l8.log` (150/164)
- New-test logs: `/tmp/failcheck-l8b.log` (control 4/16), `/tmp/l8-tests-2.log` (L8 23/23)
- Control-verify: `measure-l8-control-verify-v2*.json`, `measure-l8-control-ab.json`,
  `measure-l8-control-lead.json`
- Stall diagnostics (scripts + quoted traces in §4): `diag-l8-match.ts`,
  `diag-l8-stall.ts`, `diag-l8-stall2.ts`, `diag-l8-gk.ts`
- A/B scripts (built, NOT run): `measure-l8-ab.ts`, `measure-l8-ab-headline.ts`,
  `measure-l8-ab-lead.ts`, `measure-l8-ab-v2.ts`, `measure-l8-ab-v2b.ts`
