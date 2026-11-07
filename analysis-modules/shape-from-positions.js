// shape-from-positions.js — team shape per phase, from player positions.
// Law: formation is a function of phase (file 55: Shape(phase)).
// This module reads ONLY frame positions. It never invents a formation
// label, never uses a nominal lineup, and never claims a shape for a
// phase with no frames.
//
// Method (documented, deterministic):
//   - Per frame, per team: outfield players (GK excluded by id; if no
//     GK id matches, all 11 are used and the fact is noted).
//   - Attack coordinate u = attackDir * x (common.js). Lines = the
//     outfield u-values split at the two largest gaps (gapSplitLines),
//     ordered deepest -> highest: DEF, MID, ATT.
//   - Width = max z - min z (outfield). Depth = max u - min u.
//     Compactness = mean distance of outfield players to the team
//     centroid in (x, z) metres.
//   - Rest defence (attacking team only): for the team in possession
//     (carrier = nearest player to the ball that frame), players with
//     u behind the ball's u. For the defending team the same count is
//     meaningless, so it is BLANK with the reason instead of a number.
//     Needs a ball position; frames with ball = null are skipped and
//     counted, never faked.
//   - Per (phase, team): MEDIANS across that phase's frames, so one
//     odd frame cannot set the shape. frames_n is always reported
//     (file 62 test 2: every rate/shape carries its denominator).
//   - Attack direction: meta.teams home/away or left/right (common.js).
//     When it cannot be resolved, lines/width/depth are still reported
//     in raw x (direction-agnostic) and every attack-relative field
//     (formation, rest defence) is BLANK with the reason.

import {
  attackDir,
  attackCoord,
  dist2D,
  gapSplitLines,
  isGK,
  median,
  mean,
  nearestPlayer,
  outfieldOf,
  playersOf,
} from './common.js';

function frameShape(frame, team, dir, carrierTeam) {
  const out = outfieldOf(frame, team);
  const us = out.map((p) => attackCoord(p.x, dir)).sort((a, b) => a - b);
  const lines = gapSplitLines(us);
  // lines are ascending in u: [deepest, ..., highest].
  const counts = lines.map((l) => l.length);
  // Pad to 3 lines (DEF, MID, ATT) when fewer clusters exist.
  while (counts.length < 3) counts.push(0);
  const zs = out.map((p) => p.z);
  const cx = mean(out.map((p) => p.x));
  const cz = mean(out.map((p) => p.z));
  const compact = mean(out.map((p) => dist2D(p.x, p.z, cx, cz)));
  const width = Math.max(...zs) - Math.min(...zs);
  const depth = us[us.length - 1] - us[0];
  // Rest defence is an attacking-team concept: only the carrier's team
  // gets a count. Any other team gets null here and a BLANK upstream.
  let restCount = null;
  if (frame.ball && team === carrierTeam) {
    const ballU = attackCoord(frame.ball.x, dir);
    restCount = out.filter((p) => attackCoord(p.x, dir) < ballU).length;
  }
  return { counts, width, depth, compact, restCount };
}

export function analyzeShapes(timeline) {
  const frames = timeline.frames || [];
  const meta = timeline.meta || {};
  const teams = [...new Set(frames.flatMap((f) => playersOf(f).map((p) => p.team)))];
  const phases = {};
  const carrierFramesPerPhase = {};
  const notes = [];
  let ballNullFrames = 0;

  for (const f of frames) {
    if (!f.ball) ballNullFrames += 1;
    const phase = f.phase || 'unknown';
    phases[phase] = phases[phase] || {};
    // Carrier team this frame (nearest player to the ball); null when
    // the ball is missing. Rest defence is measured only for this team.
    const carrierTeam = f.ball
      ? (nearestPlayer(f, f.ball.x, f.ball.z)?.player.team ?? null)
      : null;
    if (carrierTeam) {
      carrierFramesPerPhase[phase] = carrierFramesPerPhase[phase] || {};
      carrierFramesPerPhase[phase][carrierTeam] =
        (carrierFramesPerPhase[phase][carrierTeam] || 0) + 1;
    }
    for (const team of teams) {
      const dir = attackDir(team, meta);
      const entry = (phases[phase][team] = phases[phase][team] || {
        phase,
        team,
        frames_n: 0,
        outfield_n: null,
        line_counts_median: null,
        formation: null,
        formation_note: null,
        width_m: null,
        depth_m: null,
        compactness_m: null,
        rest_defence: null,
        _rows: [],
      });
      entry.frames_n += 1;
      const out = outfieldOf(f, team);
      if (entry.outfield_n === null) entry.outfield_n = out.length;
      if (out.length === 0) continue;
      if (dir === null) {
        // Direction-agnostic fallback: width/depth/compactness only.
        const zs = out.map((p) => p.z);
        const xs = out.map((p) => p.x);
        const cx = mean(xs);
        const cz = mean(zs);
        entry._rows.push({
          counts: null,
          width: Math.max(...zs) - Math.min(...zs),
          depth: Math.max(...xs) - Math.min(...xs),
          compact: mean(out.map((p) => dist2D(p.x, p.z, cx, cz))),
          restCount: null,
        });
        continue;
      }
      entry._rows.push(frameShape(f, team, dir, carrierTeam));
    }
  }

  for (const phase of Object.keys(phases)) {
    for (const team of Object.keys(phases[phase])) {
      const e = phases[phase][team];
      const rows = e._rows;
      if (rows.length === 0) {
        e.formation = null;
        e.formation_note = 'BLANK: no outfield players in this phase';
        delete e._rows;
        continue;
      }
      const med = (pick) => median(rows.map(pick));
      e.width_m = round2(med((r) => r.width));
      e.depth_m = round2(med((r) => r.depth));
      e.compactness_m = round2(med((r) => r.compact));
      const withCounts = rows.filter((r) => r.counts !== null);
      if (withCounts.length === 0) {
        e.formation = null;
        e.formation_note =
          'BLANK: attack direction unknown for this team, so DEF/MID/ATT lines cannot be assigned (width/depth/compactness are direction-agnostic and still reported)';
      } else {
        const medCounts = [0, 1, 2].map((i) => med((r) => r.counts[i]));
        e.line_counts_median = medCounts.map((v) => round2(v));
        const rounded = medCounts.map((v) => Math.round(v));
        e.formation = rounded.join('-');
        const sum = rounded.reduce((a, b) => a + b, 0);
        if (sum !== e.outfield_n) {
          e.formation_note = `median line counts rounded to ${e.formation} sum to ${sum}, not ${e.outfield_n} outfield players; use line_counts_median for the unrounded shape`;
        }
      }
      const restRows = rows.map((r) => r.restCount).filter((v) => v !== null);
      if (restRows.length === 0) {
        const hasBall = rows.some((r) => r !== undefined) && frames.some((f) => (f.phase || 'unknown') === phase && f.ball);
        e.rest_defence = {
          count_median: null,
          blank_reason: hasBall
            ? 'team not in possession in this phase: rest defence is an attacking-team concept and is not measured for the defending team'
            : 'no frame in this phase has a ball position (ball = null), so rest defence cannot be measured',
        };
      } else {
        e.rest_defence = { count_median: round2(median(restRows)), frames_with_ball_n: restRows.length };
      }
      delete e._rows;
    }
  }

  for (const [phase, counts] of Object.entries(carrierFramesPerPhase)) {
    const teamsWithCarrier = Object.keys(counts);
    if (teamsWithCarrier.length > 1) {
      const parts = teamsWithCarrier.map((t) => `${t} ${counts[t]}`).join(' / ');
      notes.push(`phase ${phase}: carrier frames split (${parts}) — rest-defence medians cover only each team's own carrier frames, not the whole phase (carrier attribution follows the ball, so a drifting ball splits possession)`);
    }
  }
  if (ballNullFrames > 0) {
    notes.push(`${ballNullFrames}/${frames.length} frames have ball = null; rest-defence counts skip those frames`);
  }
  const gkMissing = teams.filter(
    (t) => !frames.some((f) => playersOf(f, t).some((p) => isGK(p.id))),
  );
  if (gkMissing.length > 0) {
    notes.push(`no GK-suffixed id found for team(s) ${gkMissing.join(', ')}; outfield = all 11 players for those teams`);
  }
  return { module: 'shape-from-positions', phases, notes };
}

function round2(v) {
  return v === null || v === undefined ? null : Math.round(v * 100) / 100;
}
