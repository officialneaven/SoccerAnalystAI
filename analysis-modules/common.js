// common.js — pure helpers shared by the analysis modules.
// No I/O, no module state, no timeline mutation. Every function here is
// geometry or convention only, so no metric is ever computed twice in
// two different modules (architecture law: one concern = one module).
//
// Coordinate convention (demo timeline format, meta.coord):
//   x = pitch length, -55..55 (110 m); z = pitch width, -34.5..34.5.
//   A team's attack coordinate u = attackDir * x, so u grows toward the
//   opponent goal. attackX = u + 55, in 0..110 (file 61 zones).
//   0 = own goal line, 110 = opponent goal line, 55 = halfway line.

// Pitch thirds per file 61 (on a 110 m pitch, attackX scale).
export const ZONE_EDGES = { own: 36.7, mid: 73.3 };
// Ball-control reach, metres. PROVISIONAL: engine pass calibration
// (control reach 2.5 -> 3.0 m). Used only as a stated expectation
// threshold, never as a measured fact.
export const CONTROL_REACH_M = 3.0;
// Nearest-opponent distance that counts as "under pressure".
// File 61 / file 50 standard (NOT the sim's looser 10 m breaksPress).
export const PRESSURE_RADIUS_M = 3.0;
// Attack progress that counts as "progressive" (file 50 via file 61).
export const PROGRESSIVE_M = 10.0;
// Opponent box: 16.5 m deep, 40.32 m wide (standard dimensions).
// PROVISIONAL for timeline geometry: the demo pitch is 110 x 68.95 m,
// the box numbers are the Laws-of-the-Game standard, not measured here.
export const BOX = { depth: 16.5, halfWidth: 20.16 };

export function dist2D(ax, az, bx, bz) {
  return Math.hypot(ax - bx, az - bz);
}

// Attack direction for a team: +1 attacks toward +x, -1 toward -x.
// Resolution order: explicit meta.attackDir map, then meta.teams
// home/away, then team-name left/right. Returns null when unknown —
// callers must emit BLANK, never assume a direction.
export function attackDir(team, meta = {}) {
  if (meta.attackDir && Object.prototype.hasOwnProperty.call(meta.attackDir, team)) {
    const d = meta.attackDir[team];
    return d === 1 || d === -1 ? d : null;
  }
  const role = meta.teams ? meta.teams[team] : undefined;
  if (role === 'home') return 1;
  if (role === 'away') return -1;
  const low = String(team).toLowerCase();
  if (low === 'left') return 1;
  if (low === 'right') return -1;
  return null;
}

export function attackCoord(x, dir) {
  return dir * x;
}

// attackX in 0..110 for the attacking team (file 61 zone scale).
export function attackX(x, dir) {
  return dir * x + 55;
}

export function zoneOf(ax) {
  if (ax < ZONE_EDGES.own) return 'own';
  if (ax < ZONE_EDGES.mid) return 'mid';
  return 'final';
}

// True when the (x, z) point lies inside the opponent box for a team
// attacking in direction dir. Ball/box geometry only; no outcome claim.
export function isInBox(x, z, dir) {
  const ax = attackX(x, dir);
  return ax >= 110 - BOX.depth && Math.abs(z) <= BOX.halfWidth;
}

// Frame whose t is closest to target t. Returns null when no frames.
export function frameAt(frames, t) {
  if (!frames || frames.length === 0) return null;
  let best = frames[0];
  let bestD = Math.abs(frames[0].t - t);
  for (const f of frames) {
    const d = Math.abs(f.t - t);
    if (d < bestD) {
      best = f;
      bestD = d;
    }
  }
  return best;
}

export function playersOf(frame, team) {
  if (!frame || !Array.isArray(frame.players)) return [];
  return team === undefined
    ? frame.players
    : frame.players.filter((p) => p.team === team);
}

// Goalkeeper by id convention (sample: MU_GK, BOU_GK). SoccerTrack
// timelines carry role in the source GSR but the demo format only has
// id/team, so the converter must keep a GK-suffixed id for this to work;
// when no id matches, callers fall back to all 11 players and note it.
export function isGK(playerId) {
  return /(^|_)GK$/i.test(String(playerId));
}

export function outfieldOf(frame, team) {
  const ps = playersOf(frame, team);
  const out = ps.filter((p) => !isGK(p.id));
  return out.length > 0 ? out : ps;
}

// Nearest player to (x, z), optionally restricted to one team.
// Returns { player, dist_m } or null when no candidate exists.
export function nearestPlayer(frame, x, z, team) {
  const ps = playersOf(frame, team);
  if (ps.length === 0) return null;
  let best = null;
  let bestD = Infinity;
  for (const p of ps) {
    const d = dist2D(p.x, p.z, x, z);
    if (d < bestD) {
      best = p;
      bestD = d;
    }
  }
  return { player: best, dist_m: bestD };
}

// Nearest opponent to a player object within a frame.
export function nearestOpponent(frame, player) {
  const ps = playersOf(frame).filter((p) => p.team !== player.team);
  if (ps.length === 0) return null;
  let best = null;
  let bestD = Infinity;
  for (const p of ps) {
    const d = dist2D(p.x, p.z, player.x, player.z);
    if (d < bestD) {
      best = p;
      bestD = d;
    }
  }
  return { player: best, dist_m: bestD };
}

// Split sorted ascending values into at most 3 clusters at the two
// largest gaps. Deterministic, no iteration, no fitted parameters.
// Used for formation lines (shape module) and opponent line clusters
// (pass lineBroken derivation). Clusters are returned ascending.
export function gapSplitLines(sortedAsc) {
  const vals = [...sortedAsc].sort((a, b) => a - b);
  if (vals.length <= 1) return vals.map((v) => [v]);
  if (vals.length <= 3) return vals.map((v) => [v]);
  const gaps = [];
  for (let i = 0; i < vals.length - 1; i++) {
    gaps.push({ i, gap: vals[i + 1] - vals[i] });
  }
  gaps.sort((a, b) => b.gap - a.gap);
  const cuts = gaps.slice(0, 2).map((g) => g.i).sort((a, b) => a - b);
  const clusters = [];
  let start = 0;
  for (const c of cuts) {
    clusters.push(vals.slice(start, c + 1));
    start = c + 1;
  }
  clusters.push(vals.slice(start));
  return clusters;
}

export function median(nums) {
  if (!nums || nums.length === 0) return null;
  const s = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 === 1 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

export function mean(nums) {
  if (!nums || nums.length === 0) return null;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

// Normalize an event action label: 'Pass', 'pass', ' pass ' all -> 'pass'.
// The demo format uses lowercase; BAS labels arrive capitalized.
export function normAction(action) {
  return String(action || '').trim().toLowerCase();
}

// Minimum ball-to-teammate distance over frames in [t0, t1] for a team,
// excluding one player id (typically the passer/dribbler himself).
// Returns null when no frame in the window has a ball position.
// Shared by pass-classifier (success) and action-flags (outcomes) so
// the same measurement is never implemented twice.
export function segmentMinTeammateDist(frames, t0, t1, team, excludeId) {
  let best = Infinity;
  for (const f of frames) {
    if (f.t < t0 || f.t > t1 || !f.ball) continue;
    for (const p of playersOf(f, team)) {
      if (p.id === excludeId) continue;
      const d = dist2D(p.x, p.z, f.ball.x, f.ball.z);
      if (d < best) best = d;
    }
  }
  return best === Infinity ? null : best;
}

// PROVISIONAL geometric derivation of lineBroken (see pass-classifier
// header): the ball's end attack coordinate passes the centroid of the
// nearest opponent line-cluster ahead of the start ball. File 54's
// lineBroken is a sim event tag with no geometric definition, so this
// adaptation is labeled PROVISIONAL wherever it appears. Returns null
// when no opponent line exists ahead of the start ball.
export function deriveLineBroken(startFrame, team, dir, startBall, endBall) {
  const oppOut = outfieldOf(startFrame).filter((p) => p.team !== team);
  if (oppOut.length === 0) return null;
  const startU = attackCoord(startBall.x, dir);
  const endU = attackCoord(endBall.x, dir);
  const clusters = gapSplitLines(oppOut.map((p) => attackCoord(p.x, dir)));
  const ahead = clusters
    .map((c) => c.reduce((a, b) => a + b, 0) / c.length)
    .filter((cent) => cent > startU)
    .sort((a, b) => a - b);
  if (ahead.length === 0) return false;
  return endU > ahead[0];
}
