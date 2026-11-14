// Reconstruct the STEP-7 engine tree (before FIX-STEP7 edits) from the
// current working tree, by reverse-applying the 4 fix edits.
// Usage: node rebuild-step7-tree.mjs <srcEngineDir> <dstEngineDir>
import { cpSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
const [src, dst] = process.argv.slice(2);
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

// --- perception.ts: drop PITCH consts ---
mustReplace(perc,
`// Pitch 110 x 68 m (same world fact as sim.ts/pass.ts, which keep
// their own copies — perception.ts is a pure module and imports
// neither, so the constants live here too).
export const PITCH_LENGTH_M = 110;
export const PITCH_WIDTH_M = 68;
`, "", "perc-R5 pitch consts");

// --- perception.ts: restore linear estimatedPosition ---
{
  const s = readFileSync(perc, "utf8");
  const start = s.indexOf("// Estimated position + velocity at read time (FIX-STEP7 F3 —");
  const end = s.indexOf("// --- Visibility classification");
  if (start < 0 || end < 0 || end <= start) throw new Error("perc-R6 markers not found");
  const oldFn = `// Estimated position at read time: last observed position advanced
// by the observed velocity. No noise added (R1).
export function estimatedPosition(track: PerceivedTrack, tick: number): { x: number; y: number } {
  const dt = Math.max(0, (tick - track.lastSeenTick) / TICKS_PER_SECOND);
  return { x: track.lastX + track.vx * dt, y: track.lastY + track.vy * dt };
}

`;
  writeFileSync(perc, s.slice(0, start) + oldFn + s.slice(end));
  console.log("ok perc-R6 linear estimatedPosition");
}

// --- sim.ts: drop BLANK_OPEN_CAP_M const ---
mustReplace(sim,
`
// FIX-STEP7 F2: cap on the effective distance of a BLANK nearest
// opponent in nearestOpponentAtPerceived — 10 m, the midpoint of
// the openness scale [0, 20] m, so a BLANK nearest opponent yields
// open ≤ 0.5, never 1.0. PROVISIONAL prior (see FIX-STEP7.md).
const BLANK_OPEN_CAP_M = 10;`, "", "sim-R3 cap const");

// --- sim.ts: SUPPORT call back to 2-arg ---
mustReplace(sim,
`      // FIX-STEP7 F3: estimatedPosition now takes the track
      // half-life (velocity decay) — the ball track's.
      const est = estimatedPosition(bt, tick, halfLifeSeconds("ball", true, this.flight !== null));`,
`      const est = estimatedPosition(bt, tick);`, "sim-R4 SUPPORT call");

// --- sim.ts: perceivedMate back to linear + raw velocity + near from estimate ---
mustReplace(sim,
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
    }`,
`    if (track) {
      const est = estimatedPosition(track, tick);
      const near = dist(est.x, est.y, c.x, c.y) < 15;
      if (!isBlank(track, tick, halfLifeSeconds("mate", near, this.flight !== null))) {
        // estimatedPosition returns {x, y} only; the perceived
        // velocity is the track's last observed velocity (R1: no
        // velocity decay model — the estimate advances by it).
        return { x: est.x, y: est.y, vx: track.vx, vy: track.vy, blank: false };
      }
    }`, "sim-R1 perceivedMate");

// --- sim.ts: nearestOpponentAtPerceived — drop F2 comment block ---
mustReplace(sim,
`  //
  // FIX-STEP7 F2: a BLANK nearest opponent must not yield open=1.0.
  // Measured mechanism (QC-B-01): nearest-opp perceived 20.0 m vs
  // true 1.2 m → open 1.0 vs 0.06, inflating every outfielder
  // (top 0.547 → 0.733) past the GK (0.467). The cap below is the
  // fix: when the nearest opponent is BLANK, its effective
  // distance is capped at BLANK_OPEN_CAP_M = 10 m — the midpoint
  // of the openness scale [0, 20] — so open ≤ 0.5: unknown is
  // half-open, neither certainly marked (0) nor certainly free
  // (1.0). The cap applies here, inside this function, so BOTH
  // consumers (scoring openness AND kick-time pressure) treat an
  // unknown opponent the same way. PROVISIONAL prior, not a
  // measurement — see FIX-STEP7.md. The \`blank\` flag is returned
  // so callers/tests can tell a capped distance from a measured one.
`, "", "sim-R2a F2 comment");

// --- sim.ts: nearestOpponent signature back ---
mustReplace(sim,
`  ): { player: SimPlayer; distance: number; blank: boolean } | null {
    let best: SimPlayer | null = null;
    let bestD = Infinity;
    let bestBlank = false;`,
`  ): { player: SimPlayer; distance: number } | null {
    let best: SimPlayer | null = null;
    let bestD = Infinity;`, "sim-R2b signature");

// --- sim.ts: nearestOpponent est/near block back ---
mustReplace(sim,
`      let ox: number;
      let oy: number;
      let blank: boolean;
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
          blank = false;
        } else {
          [ox, oy] = this.adjustedAnchor(o);
          blank = true;
        }
      } else {
        [ox, oy] = this.adjustedAnchor(o);
        blank = true;
      }`,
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
      }`, "sim-R2c est block");

// --- sim.ts: nearestOpponent return back ---
mustReplace(sim,
`      if (d < bestD) {
        bestD = d;
        best = o;
        bestBlank = blank;
      }
    }
    if (!best) return null;
    const distance = bestBlank ? Math.min(bestD, BLANK_OPEN_CAP_M) : bestD;
    return { player: best, distance, blank: bestBlank };`,
`      if (d < bestD) {
        bestD = d;
        best = o;
      }
    }
    return best ? { player: best, distance: bestD } : null;`, "sim-R2d return");
console.log("rebuild done");
