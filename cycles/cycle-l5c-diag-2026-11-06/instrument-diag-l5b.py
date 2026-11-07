#!/usr/bin/env python3
"""DIAG-L5b stand-rows instrumentation (scratch builds ONLY — never the live engine).

Adds per-snapshot player state for Q4 stand decomposition, on top of the
DIAG-L5 instrumentation (instrument-diag-l5.py, already applied).
Read-only logging: no RNG calls, no logic changes, no mutation of state
the sim reads. One row per player per snapshot (1/s).
Usage: instrument-diag-l5b.py <scratch-sim.ts>
"""
import sys

path = sys.argv[1]
with open(path) as f:
    s = f.read()
orig = s
applied: list[str] = []


def rep(old: str, new: str, name: str) -> None:
    global s
    n = s.count(old)
    assert n == 1, f"{name}: anchor found {n}x (expected 1): {old[:90]!r}"
    s = s.replace(old, new, 1)
    applied.append(name)


# Field declaration (after the DIAG-L5 diagLastPossGain field).
rep(
    "  private diagLastPossGain: { tick: number; reason: string; side: TeamSide } | null = null;",
    """  private diagLastPossGain: { tick: number; reason: string; side: TeamSide } | null = null;
  // DIAG-L5b (scratch): per-snapshot player state for Q4 stand decomposition (read-only).
  private diagStandRows: any[] = [];""",
    "S1-field",
)

# Push rows at the end of snapshot() (after this.snapshots.push({...})).
rep(
    """        role: p.teamRole ?? undefined,
      })),
    });
  }""",
    """        role: p.teamRole ?? undefined,
      })),
    });
    // DIAG-L5b (scratch): per-snapshot player state (read-only; pure reads).
    {
      const ph = this.phaseAt(tick, null);
      for (const p of this.players) {
        this.diagStandRows.push({
          tick, name: p.input.name, side: p.side, pos: p.input.position,
          role: p.teamRole ?? null,
          x: +p.x.toFixed(2), y: +p.y.toFixed(2),
          runKind: (p as any).runKind ?? null, runSpeed: (p as any).runSpeed ?? "jog",
          effort: p.effort, pressing: p.pressing,
          possession: this.possession,
          carrier: this.carrier ? this.carrier.input.name : null,
          ballX: +this.ballX.toFixed(2), ballY: +this.ballY.toFixed(2),
          phase: ph,
        });
      }
    }
  }""",
    "S2-snapshot-rows",
)

# Expose in run() return diag object.
rep(
    """        shots: this.diagShots,
        decides: this.diagDecides,
      },""",
    """        shots: this.diagShots,
        decides: this.diagDecides,
        standRows: this.diagStandRows,
      },""",
    "S3-return-diag",
)

assert s != orig
with open(path, "w") as f:
    f.write(s)
print(f"OK: {len(applied)} patches applied to {path}")
for a in applied:
    print("  ", a)
print(f"bytes: {len(orig)} -> {len(s)} (+{len(s) - len(orig)})")
