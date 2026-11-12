// Apply ONE fix variant (f2 or f3) onto a pristine step-7 engine tree.
// Usage: node apply-fix-variant.mjs <f2|f3> <srcEngineDir> <dstEngineDir>
import { cpSync, readFileSync, writeFileSync } from "node:fs";
const [variant, src, dst] = process.argv.slice(2);
if (!["f2", "f3"].includes(variant)) throw new Error("variant must be f2 or f3");
cpSync(src, dst, { recursive: true });
function mustReplace(path, oldText, newText, label) {
  const s = readFileSync(path, "utf8");
  const n = s.split(oldText).length - 1;
  if (n !== 1) throw new Error(`${label}: found ${n} occurrences in ${path}`);
  writeFileSync(path, s.replace(oldText, newText));
  console.log(`ok ${label}`);
}
const sim = `${dst}/src/sim.ts`;
const perc = `${dst}/src/perception.ts`;

if (variant === "f2") {
  // (a) cap const
  mustReplace(sim,
`export const PITCH_LENGTH = 110;
export const PITCH_WIDTH = 68;`,
`export const PITCH_LENGTH = 110;
export const PITCH_WIDTH = 68;

// FIX-STEP7 F2: cap on the effective distance of a BLANK nearest
// opponent in nearestOpponentAtPerceived — 10 m, the midpoint of
// the openness scale [0, 20] m, so a BLANK nearest opponent yields
// open ≤ 0.5, never 1.0. PROVISIONAL prior (see FIX-STEP7.md).
const BLANK_OPEN_CAP_M = 10;`, "f2 const");
  // (b) nearestOpponentAtPerceived: blank tracking + cap, est/near UNCHANGED (linear)
  mustReplace(sim,
`  ): { player: SimPlayer; distance: number } | null {
    let best: SimPlayer | null = null;
    let bestD = Infinity;`,
`  ): { player: SimPlayer; distance: number; blank: boolean } | null {
    let best: SimPlayer | null = null;
    let bestD = Infinity;
    let bestBlank = false;`, "f2 signature");
  mustReplace(sim,
`      let ox: number;
      let oy: number;
      if (track) {
        const est = estimatedPosition(track, tick);
        const near = dist(est.x, est.y, viewer.x, viewer.y) < 15;
        if (!isBlank(track, tick, halfLifeSeconds("opp", near, this.flight !== null))) {
          ox = est.x;
          oy = est.y;
        } else {
          [ox, oy] = this.adjustedAnchor(o);
        }
      } else {
        [ox, oy] = this.adjustedAnchor(o);
      }`,
`      let ox: number;
      let oy: number;
      let blank: boolean;
      if (track) {
        const est = estimatedPosition(track, tick);
        const near = dist(est.x, est.y, viewer.x, viewer.y) < 15;
        if (!isBlank(track, tick, halfLifeSeconds("opp", near, this.flight !== null))) {
          ox = est.x;
          oy = est.y;
          blank = false;
        } else {
          [ox, oy] = this.adjustedAnchor(o);
          blank = true;
        }
      } else {
        [ox, oy] = this.adjustedAnchor(o);
        blank = true;
      }`, "f2 est block");
  mustReplace(sim,
`      if (d < bestD) {
        bestD = d;
        best = o;
      }
    }
    return best ? { player: best, distance: bestD } : null;
  }

  // Atomic core (2026-10-30): fatigue is defined ONCE in`,
`      if (d < bestD) {
        bestD = d;
        best = o;
        bestBlank = blank;
      }
    }
    if (!best) return null;
    const distance = bestBlank ? Math.min(bestD, BLANK_OPEN_CAP_M) : bestD;
    return { player: best, distance, blank: bestBlank };
  }

  // Atomic core (2026-10-30): fatigue is defined ONCE in`, "f2 return");
}

if (variant === "f3") {
  // perception.ts: copy the FIXED version (F3-only file by construction)
  // — done by the caller via cp; here we take it from the live tree.
  // (This script is run with src=<step7 tree>; the fixed perception.ts
  // is read from the live working tree path passed via env.)
  const fixedPerc = process.env.FIXED_PERCEPTION;
  if (!fixedPerc) throw new Error("F3 variant needs FIXED_PERCEPTION env = path to fixed perception.ts");
  writeFileSync(perc, readFileSync(fixedPerc, "utf8"));
  console.log("ok f3 perception.ts copied");
  // sim.ts: perceivedMate block (F3)
  mustReplace(sim,
`    if (track) {
      const est = estimatedPosition(track, tick);
      const near = dist(est.x, est.y, c.x, c.y) < 15;
      if (!isBlank(track, tick, halfLifeSeconds("mate", near, this.flight !== null))) {
        // estimatedPosition returns {x, y} only; the perceived
        // velocity is the track's last observed velocity (R1: no
        // velocity decay model — the estimate advances by it).
        return { x: est.x, y: est.y, vx: track.vx, vy: track.vy, blank: false };
      }
    }`,
`    if (track) {
      // FIX-STEP7 F3: "near" is judged from the LAST OBSERVED
      // position (the observation), not the prediction — the
      // prediction now depends on the half-life, so judging near
      // from it would be circular. The half-life is the same one
      // the BLANK check uses, and it drives the velocity decay in
      // estimatedPosition.
      const near = dist(track.lastX, track.lastY, c.x, c.y) < 15;
      const halfLife = halfLifeSeconds("mate", near, this.flight !== null);
      const est = estimatedPosition(track, tick, halfLife);
      if (!isBlank(track, tick, halfLife)) {
        // FIX-STEP7 F3: the perceived velocity is the DECAYED
        // velocity from estimatedPosition (supersedes the step-7
        // fix, which took the raw last-observed velocity — a stale
        // track no longer lends a full-speed lead).
        return { x: est.x, y: est.y, vx: est.vx, vy: est.vy, blank: false };
      }
    }`, "f3 perceivedMate");
  // sim.ts: nearestOpponent est block (F3 only — no blank tracking, no cap)
  mustReplace(sim,
`      let ox: number;
      let oy: number;
      if (track) {
        const est = estimatedPosition(track, tick);
        const near = dist(est.x, est.y, viewer.x, viewer.y) < 15;
        if (!isBlank(track, tick, halfLifeSeconds("opp", near, this.flight !== null))) {
          ox = est.x;
          oy = est.y;
        } else {
          [ox, oy] = this.adjustedAnchor(o);
        }
      } else {
        [ox, oy] = this.adjustedAnchor(o);
      }`,
`      let ox: number;
      let oy: number;
      if (track) {
        // FIX-STEP7 F3: "near" from the last observed position
        // (see perceivedMate — the prediction now depends on the
        // half-life, so judging near from it would be circular).
        const near = dist(track.lastX, track.lastY, viewer.x, viewer.y) < 15;
        const halfLife = halfLifeSeconds("opp", near, this.flight !== null);
        const est = estimatedPosition(track, tick, halfLife);
        if (!isBlank(track, tick, halfLife)) {
          ox = est.x;
          oy = est.y;
        } else {
          [ox, oy] = this.adjustedAnchor(o);
        }
      } else {
        [ox, oy] = this.adjustedAnchor(o);
      }`, "f3 nearestOpponent est");
  // sim.ts: SUPPORT call
  mustReplace(sim,
`      const est = estimatedPosition(bt, tick);`,
`      // FIX-STEP7 F3: estimatedPosition now takes the track
      // half-life (velocity decay) — the ball track's.
      const est = estimatedPosition(bt, tick, halfLifeSeconds("ball", true, this.flight !== null));`, "f3 SUPPORT call");
}
console.log("apply done");
