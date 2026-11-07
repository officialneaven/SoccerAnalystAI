"""Sakura shot_quality_est v0.1 — PROVISIONAL, NOT Opta xG.

Use: from a simulated (or hand-entered) shot, compute a 0-1 estimate
that a shot becomes a goal, from its characteristics.

Inputs (all required for a real xG model; see 11-xg-calculation.md):
  distance_m: metres from shot position to goal centre.
  angle_deg: angle subtended by the two goal posts at the shot position.
  body_part: 'foot' | 'head' | 'other'
  assist_type: 'open_play' | 'cross' | 'through_ball' | 'set_piece' | 'rebound' | 'self_created'
  pressure: 'low' | 'medium' | 'high'  (nearest defender / GK pressure)

Coefficients below are PROVISIONAL placeholders so the simulator and
fixtures can run now. They are NOT Opta coefficients, NOT fitted to
real shot data, and MUST be refitted when real shot-by-shot data is
available. Until calibration passes, call the output
'shot_quality_est', never 'Opta xG'.
"""
import math

BODY_ADJ = {"foot": 0.0, "head": -0.55, "other": -0.30}
ASSIST_ADJ = {
    "open_play": 0.0,
    "cross": -0.15,
    "through_ball": 0.25,
    "set_piece": -0.10,
    "rebound": 0.35,
    "self_created": 0.10,
}
PRESSURE_ADJ = {"low": 0.0, "medium": -0.35, "high": -0.80}


def estimate_shot_quality(distance_m, angle_deg, body_part="foot",
                          assist_type="open_play", pressure="low"):
    """Return a 0-1 shot_quality_est for one shot."""
    if distance_m < 0 or not (0 < angle_deg <= 180):
        raise ValueError("distance_m >= 0 and 0 < angle_deg <= 180 required")
    z = (
        1.20
        - 0.11 * distance_m
        + 0.028 * angle_deg
        + BODY_ADJ[body_part]
        + ASSIST_ADJ[assist_type]
        + PRESSURE_ADJ[pressure]
    )
    return 1.0 / (1.0 + math.exp(-z))


def team_shot_quality(shots):
    """Sum of per-shot estimates = expected goals for a team/player set."""
    return sum(estimate_shot_quality(**s) for s in shots)


if __name__ == "__main__":
    examples = [
        ("Close central, foot, low pressure",
         dict(distance_m=8, angle_deg=35, body_part="foot",
              assist_type="through_ball", pressure="low")),
        ("Edge of box, foot, medium pressure",
         dict(distance_m=18, angle_deg=18, body_part="foot",
              assist_type="open_play", pressure="medium")),
        ("Long range, foot, high pressure",
         dict(distance_m=30, angle_deg=10, body_part="foot",
              assist_type="open_play", pressure="high")),
        ("Header from cross, medium pressure",
         dict(distance_m=10, angle_deg=28, body_part="head",
              assist_type="cross", pressure="medium")),
        ("Rebound close, foot, low pressure",
         dict(distance_m=5, angle_deg=45, body_part="foot",
              assist_type="rebound", pressure="low")),
    ]
    for label, shot in examples:
        print(f"{label}: shot_quality_est = "
              f"{estimate_shot_quality(**shot):.3f}  (PROVISIONAL v0.1)")
    print("Team total for the 5 example shots:",
          f"{team_shot_quality([s for _, s in examples]):.3f} (PROVISIONAL)")
