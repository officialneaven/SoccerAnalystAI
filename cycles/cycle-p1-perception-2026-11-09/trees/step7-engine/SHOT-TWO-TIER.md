# Shot two-tier (Stage H, 2026-10-31)

OpenFootManager-inspired, reimplemented (Apache/GPL ideas only, no
repo code). The old single `pGoal` is replaced, where it fits, by
two rolls: **accuracy** (does the shot go on target?) then
**conversion** (does it beat the GK?). Penalties keep their own
single roll (taker-only — GK-factor gap, see below).

## Tier 1 — Accuracy (at kick time, in `decide()`)

| Shot | pOnTarget formula | Clamp | xG scale |
|---|---|---|---|
| Box | `q × 0.75 × fin × energy × chain × relStrength × (1 − turnPen)`, `fin = 0.5 + finishing/20 × 0.5` | [0.20, 0.85] | `q × 0.045` (Stage H, was 0.22) |
| Long | same pattern, `longFin = 0.5 + long_shots/20 × 0.5` | [0.15, 0.70] | `q × 0.10` |
| Header (corner) | `0.30 + head × 0.45`, `head = (heading + jumping_reach)/40` | [0.30, 0.80] | `q × 0.22` |
| Free kick | `(0.30 + long_shots/20 × 0.40) × (1 − pressure × 0.3)` | [0.20, 0.70] | `q × 0.10` (long scale) |

`q = shotQualityEst(distance, angle, pressure)` =
`logistic(1.9 − 0.09×dist + 0.012×angle − 1.1×pressure)`.
It is a quality index, NOT Opta xG — never label it Opta.
On-target target = goal mouth centre ±3 m; off-target = wide of
the post ±(4.5–9) m (2D has no "over the bar" — height is ballH,
not a target coordinate; high misses fold into wide misses).

## Tier 2 — Conversion (at arrival, in `resolveShotFlight()`)

Order: **block** (Stage E: defender < 2.5 m from target, roll
`0.30 + (tackling+marking)/40 × 0.50`, [0.30, 0.80]) → **GK
contest** (`gkSaveProb` in `gk.ts`: base 0.83, −0.18 per metre
beyond reach, +handling nudge, [0.05, 0.90]) → **catch/parry**
(`gkCatchProb`: `0.35 + handling/20 × 0.55`). Blocked shots never
reach the GK; caught saves hold the ball (no second ball);
parried saves rebound in play (Take Ball window, second ball) or
go behind for a corner (25% of parries, 30% of stretched/near-post
saves deflect to corner). Corner headers skip the block check
(instant-style — documented gap). 1v1 at kick time → GK Coming Out
(`isOneOnOne`: nearest defender > 5 m AND dist to goal < 16 m;
reaction = one_on_ones when Coming Out, else reflexes).

## Consistency check (10 seeds × 90 min, 2026-10-31)

xG (recorded expectation) should approximate the realized goal
rate per type: `P(goal) = P(not blocked) × P(onTarget) ×
(1 − saveProb)`. Measured BEFORE the box rescale:

| Type | n | mean xG | goal rate | ratio |
|---|---|---|---|---|
| Box | 231 | 0.159 | 0.030 | 5.26 (OVER) |
| Long | 44 | 0.039 | 0.068 | 0.58 (under, noisy) |
| Header | 17 | 0.073 | 0.118 | 0.62 (under, noisy) |
| Free kick | 65 | 0.048 | 0.138 | 0.35 (under — mechanism gap, see below) |

Actions: **box rescaled 0.22 → 0.045** (n=231, solid; mean xG
0.159 → ~0.032, matching the 0.030 rate). Long/header NOT
rescaled (n=44/17 — noise-chasing; re-measure with more seeds
before touching). FK NOT rescaled: its 13.8% conversion is
inflated by the instant-style gap (no wall, no GK set — the GK
contests from wherever they stood), so rescaling UP would bake
in the gap; the gap is reported, not hidden.

## Known findings (not changed this round — goals are in target)

- **Box on-target is low** (~0.27 implied by the two-tier
  product, vs real ~0.50): the `q × 0.75 × fin` compounding
  crushes it. Fixing accuracy would raise goals and reopen GK
  calibration — a joint accuracy+GK round, not a solo tweak.
- **FK frequency is high** (6.5/match): every in-range FK shoots
  (real teams cross/pass many). FK routine needs a cross/pass
  option before FK xG can be trusted per-type.
- **Penalty gap**: penalties use taker skill only
  (`0.55 + penalty_taking/20 × 0.30`); no GK contest. A penalty
  save model (GK attrs) is a future refinement.
- **xG scales are regime-calibrated**: if blocks, save rates, or
  on-target rates change, re-run `measure-xg-consistency.ts`
  and re-derive the scales. xG is a recording — rescaling never
  changes behaviour.
