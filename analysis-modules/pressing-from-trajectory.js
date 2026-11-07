// pressing-from-trajectory.js — pressing episodes from trajectories,
// per file 34 (effective vs bypassed, solo vs coordinated).
//
// Episode rule (file 34): an episode begins when a defender enters the
// pressing radius of the ball carrier and ends when he leaves it.
// Outcome rules (file 34):
//   - EFFECTIVE: the episode ends with the pressing team regaining the
//     ball AND the new carrier is the pressing player himself (counted
//     once, for the new carrier only — never for the whole pressing team).
//   - BYPASSED: the opponent passes while this player is pressing, and
//     this player is the NEAREST presser (counted once, never 11 times).
//   - COORDINATED: at episode start, at least one other presser is
//     within 5 m of the carrier (file 34's deliberately tight test).
//     Otherwise SOLO.
// Adaptations for trajectory data (all labeled PROVISIONAL):
//   - Episode radius = 5 m. File 34's sim radius (15-35 m) makes nearly
//     every frame an episode on trajectory data, so it cannot
//     discriminate; 5 m matches file 34's own coordinated test.
//   - Bypassed is marked on a pass ATTEMPT while pressed (nearest
//     presser only). File 34 requires a SUCCESSFUL pass, but pass
//     success is the pass-classifier's output; modules must not
//     compute the same thing twice, so consumers join bypassed
//     episodes to pass-classifier success by event time.
//   - Approach shape needs >= 5 frames (0.5 s at 10 fps); shorter
//     windows give approach/deceleration = UNKNOWN (task rule).
//   - Straight vs curved: path length / start-to-end displacement
//     <= 1.15 -> straight, else curved (PROVISIONAL threshold).
//   - Decelerated: mean speed in the second half of the episode
//     < 70% of the first half (PROVISIONAL threshold).
//   - Committed: min carrier distance < 1.5 m or a tackle anim during
//     the episode; otherwise containment.
// Ball = null anywhere breaks episodes: with no ball there is no
// carrier, so no episode can be judged. A timeline with no ball at
// all yields the whole module BLANK with the reason.
//
// Containment spells (C2 fix, dossier learning-full-match-city-liv.md
// contradiction C2 + learning L1 + window W1): episodes alone make
// containment invisible. W1 shows Liverpool in MID-BLOCK CONTAINMENT:
// goal-side, mid-block shape, NO presser within ~5 m of the carrier
// across all frames — deliberate tactical behavior, not "no pressing".
// A spell is therefore detected ALONGSIDE episodes, never merged into
// episode counts (episode totals are untouched by spell detection).
// Spell rule (all thresholds PROVISIONAL, sources below):
//   - Defender is GOAL-SIDE of the carrier: in the defending team's
//     attack coordinates, defender_u < carrier_u (defender between
//     carrier and his own goal). Judged from the defender's own data
//     only, never inferred from the opponent.
//   - Distance band: 5 m < dist <= 15 m. The inner edge is the episode
//     radius (inside it, the defender is pressing, not containing).
//     The outer edge 15 m is file 34's sim pressing radius lower bound:
//     beyond it the defender is not engaged with this carrier.
//   - Sustained: >= 10 frames (~1 s at 10 fps, twice the episode
//     approach minimum) so a momentary gap between episode entries is
//     not a spell.
//   - NEVER closes within 5 m: if the defender enters the episode
//     radius, the spell candidate is DISCARDED (it was an approach,
//     not containment). A spell is containment that never resolves
//     into an episode.
//   - NOT a goalmouth player: goalkeepers (id suffix GK, or within 6 m
//     of their own goal — GK proxy, since the demo format has no role
//     field) are excluded, or every final-third carrier would mint a
//     false "spell" from the keeper standing in goal.
//   - NOT far-away idle: outside 15 m, or not goal-side, no spell.
//   Spells carry no effectiveness outcome: containment is a posture,
//   not a success/failure, so the summary reports counts, solo /
//   coordinated shares, and durations only (file 62 denominators).
//   If attack direction cannot be resolved for a team, goal-side
//   cannot be judged and that team's defenders mint no spells; the
//   summary note says so (empty spells then mean "not measurable",
//   not "no containment").

import {
  attackDir,
  dist2D,
  isGK,
  median,
  nearestPlayer,
  normAction,
} from './common.js';

const EPISODE_RADIUS_M = 5.0; // PROVISIONAL, see header.
const COORDINATED_RADIUS_M = 5.0; // File 34.
const COMMIT_RADIUS_M = 1.5; // PROVISIONAL tackle range.
const CURVE_RATIO = 1.15; // PROVISIONAL.
const DECEL_RATIO = 0.7; // PROVISIONAL.
const MIN_FRAMES_FOR_APPROACH = 5;
const SPELL_INNER_M = EPISODE_RADIUS_M; // Spell band starts where episodes end.
const SPELL_OUTER_M = 15.0; // PROVISIONAL: file 34 sim pressing radius lower bound.
const MIN_SPELL_FRAMES = 10; // PROVISIONAL: ~1 s at 10 fps.
const GOALMOUTH_EXCLUDE_M = 6.0; // PROVISIONAL: GK proxy radius around own goal.

export function analyzePressing(timeline) {
  const frames = timeline.frames || [];
  const events = [...(timeline.events || [])].sort((a, b) => a.t - b.t);
  const passTimes = events.filter((e) => normAction(e.action) === 'pass').map((e) => e.t);

  if (frames.length === 0 || !frames.some((f) => f.ball)) {
    return {
      module: 'pressing-from-trajectory',
      blank: true,
      blank_reason: 'no ball position in any frame, so no carrier and no pressing episode or containment spell can be judged (ball = null is never invented)',
      episodes: [],
      spells: [],
      summary: null,
    };
  }

  const episodes = [];
  const open = new Map(); // defender id -> episode builder
  let prevCarrier = null;

  const closeEpisode = (builder, endFrame, outcome, detail) => {
    builder.end_t = endFrame.t;
    builder.frames_n = builder.positions.length;
    builder.outcome = outcome;
    builder.outcome_detail = detail;
    episodes.push(finishEpisode(builder));
    open.delete(builder.defender);
  };

  for (const f of frames) {
    if (!f.ball) {
      // Ball gap: every open episode ends unresolved.
      for (const b of [...open.values()]) {
        closeEpisode(b, f, 'unresolved', 'ball position gap (ball = null)');
      }
      prevCarrier = null;
      continue;
    }
    const carrierHit = nearestPlayer(f, f.ball.x, f.ball.z);
    if (!carrierHit) {
      prevCarrier = null;
      continue;
    }
    const carrier = carrierHit.player;

    // Carrier change -> recovery outcomes for the previous carrier's pressers.
    if (prevCarrier && carrier.id !== prevCarrier.id) {
      for (const b of [...open.values()]) {
        if (b.defender === carrier.id) {
          closeEpisode(b, f, 'effective', 'new carrier is the pressing player himself (file 34)');
        } else if (b.carrier_team !== carrier.team) {
          // This episode pressed the old carrier; the ball changed teams.
          closeEpisode(b, f, 'unresolved', 'ball changed teams but the new carrier is not this presser (file 34 counts effective only for the new carrier)');
        }
      }
    }

    // Pass events at this frame: nearest presser -> bypassed, episode closes.
    // Nearest is judged on CURRENT frame positions (not the episode's
    // stored last position, which lags one frame).
    const passHere = passTimes.some((t) => Math.abs(t - f.t) < 1e-9);
    let bypassedDefender = null;
    if (passHere) {
      let bestD = Infinity;
      for (const b of open.values()) {
        const cur = f.players.find((p) => p.id === b.defender);
        if (!cur) continue;
        const d = dist2D(cur.x, cur.z, carrier.x, carrier.z);
        if (d < bestD) {
          bestD = d;
          bypassedDefender = b.defender;
        }
      }
      if (bypassedDefender) {
        const b = open.get(bypassedDefender);
        closeEpisode(b, f, 'bypassed', 'pass attempt while this nearest presser pressed (success joined downstream from pass-classifier output)');
      }
    }

    // Update episodes for current defenders.
    const defenders = f.players.filter((p) => p.team !== carrier.team);
    const present = new Set();
    for (const d of defenders) {
      const dist = dist2D(d.x, d.z, carrier.x, carrier.z);
      if (dist > EPISODE_RADIUS_M) continue;
      present.add(d.id);
      let b = open.get(d.id);
      if (!b) {
        const others = defenders.filter(
          (o) => o.id !== d.id && dist2D(o.x, o.z, carrier.x, carrier.z) <= COORDINATED_RADIUS_M,
        );
        b = {
          defender: d.id,
          team: d.team,
          carrier_team: carrier.team,
          start_t: f.t,
          positions: [],
          speeds: [],
          anims: [],
          min_dist_m: Infinity,
          coordinated: others.length > 0,
          lastPos: null,
        };
        open.set(d.id, b);
      }
      b.positions.push({ x: d.x, z: d.z });
      if (typeof d.speed_m_s === 'number') b.speeds.push(d.speed_m_s);
      if (d.anim) b.anims.push(String(d.anim));
      if (dist < b.min_dist_m) b.min_dist_m = dist;
      b.lastPos = { x: d.x, z: d.z };
    }
    // Defenders that left the radius: episode ends unresolved.
    for (const b of [...open.values()]) {
      if (!present.has(b.defender)) {
        closeEpisode(b, f, 'unresolved', 'defender left the pressing radius with no recovery and no pass while nearest');
      }
    }
    prevCarrier = carrier;
  }
  // Timeline end: remaining open episodes are unresolved.
  const lastFrame = frames[frames.length - 1];
  for (const b of [...open.values()]) {
    closeEpisode(b, lastFrame, 'unresolved', 'timeline ended with the episode still open');
  }

  // Containment spells: a SEPARATE pass over the same frames. It never
  // touches episodes, so episode totals cannot change. A spell is a
  // defender holding goal-side + band posture without ever closing
  // within the episode radius (see header).
  const meta = timeline.meta || {};
  const spells = [];
  const openSpells = new Map(); // defender id -> spell builder
  let attackDirUnknown = false;

  const isGoalmouth = (d) => {
    const dir = attackDir(d.team, meta);
    if (dir === null) return false; // cannot judge; id check below still applies
    return dist2D(d.x, d.z, -55 * dir, 0) < GOALMOUTH_EXCLUDE_M;
  };
  const isGoalSide = (d, carrier) => {
    const dir = attackDir(d.team, meta);
    if (dir === null) {
      attackDirUnknown = true;
      return null;
    }
    return dir * d.x < dir * carrier.x;
  };
  const closeSpell = (c, endFrame) => {
    if (c.frames_n >= MIN_SPELL_FRAMES) {
      spells.push({
        defender: c.defender,
        team: c.team,
        carrier_team: c.carrier_team,
        start_t: c.start_t,
        end_t: endFrame.t,
        frames_n: c.frames_n,
        duration_s: round2(endFrame.t - c.start_t),
        min_dist_m: round2(c.min_dist_m),
        max_dist_m: round2(c.max_dist_m),
        coordinated: c.coordinated,
      });
    }
    openSpells.delete(c.defender);
  };

  for (const f of frames) {
    if (!f.ball) {
      // Ball gap: posture during the gap is unknown, so every open
      // spell closes here (emitted only if already sustained).
      for (const c of [...openSpells.values()]) closeSpell(c, f);
      continue;
    }
    const carrierHit = nearestPlayer(f, f.ball.x, f.ball.z);
    if (!carrierHit) continue; // mirror the episode loop: keep candidates open
    const carrier = carrierHit.player;
    const defenders = f.players.filter((p) => p.team !== carrier.team);
    const inSpell = new Map(); // defender id -> { d, dist }
    for (const d of defenders) {
      if (isGK(d.id) || isGoalmouth(d)) continue;
      if (isGoalSide(d, carrier) !== true) continue;
      const dist = dist2D(d.x, d.z, carrier.x, carrier.z);
      if (dist > SPELL_INNER_M && dist <= SPELL_OUTER_M) inSpell.set(d.id, { d, dist });
    }
    for (const [id, { d, dist }] of inSpell) {
      let c = openSpells.get(id);
      if (!c) {
        // Coordinated: another same-team defender also in spell
        // posture this frame (mirrors the episode coordinated test).
        const others = [...inSpell.values()].some((o) => o.d.id !== id && o.d.team === d.team);
        c = {
          defender: id,
          team: d.team,
          carrier_team: carrier.team,
          start_t: f.t,
          frames_n: 0,
          min_dist_m: Infinity,
          max_dist_m: 0,
          coordinated: others,
        };
        openSpells.set(id, c);
      }
      c.frames_n += 1;
      if (dist < c.min_dist_m) c.min_dist_m = dist;
      if (dist > c.max_dist_m) c.max_dist_m = dist;
    }
    for (const c of [...openSpells.values()]) {
      if (inSpell.has(c.defender)) continue;
      // Posture ended. If the defender closed within the episode
      // radius, this was an approach, not containment: discard.
      const cur = f.players.find((p) => p.id === c.defender);
      if (cur && dist2D(cur.x, cur.z, carrier.x, carrier.z) <= SPELL_INNER_M) {
        openSpells.delete(c.defender);
        continue;
      }
      closeSpell(c, f);
    }
  }
  for (const c of [...openSpells.values()]) closeSpell(c, lastFrame);

  const eff = episodes.filter((e) => e.outcome === 'effective').length;
  const byp = episodes.filter((e) => e.outcome === 'bypassed').length;
  const unr = episodes.filter((e) => e.outcome === 'unresolved').length;
  const coord = episodes.filter((e) => e.coordinated).length;
  const summary = {
    episodes: episodes.length,
    effective: eff,
    bypassed: byp,
    unresolved: unr,
    effectiveness_all: episodes.length > 0 ? round3(eff / episodes.length) : null,
    effectiveness_resolved: eff + byp > 0 ? round3(eff / (eff + byp)) : null,
    bypass_rate: eff + byp > 0 ? round3(byp / (eff + byp)) : null,
    coordinated: coord,
    solo: episodes.length - coord,
    coordinated_share: episodes.length > 0 ? round3(coord / episodes.length) : null,
    denominators_note: 'effectiveness_all uses all episodes; effectiveness_resolved and bypass_rate use effective + bypassed only (file 34)',
    // Containment spells (C2 fix): reported alongside episodes, never
    // merged into them. Spells carry no effectiveness rate: containment
    // is a posture, not a success/failure. Durations use spells as
    // their own denominator.
    spells: spells.length,
    spells_coordinated: spells.filter((s) => s.coordinated).length,
    spells_solo: spells.filter((s) => !s.coordinated).length,
    spell_median_duration_s: spells.length > 0
      ? round2(median(spells.map((s) => s.duration_s)))
      : null,
    spell_total_duration_s: spells.length > 0
      ? round2(spells.reduce((a, s) => a + s.duration_s, 0))
      : null,
    spells_note: 'spell = goal-side + 5 m < dist <= 15 m + >= 10 frames, never closing within 5 m (C2 fix; thresholds PROVISIONAL, see header)'
      + (attackDirUnknown ? '; WARNING: attack direction unresolvable for at least one team, so that team mints no spells — empty spells then mean "not measurable", not "no containment"' : ''),
  };
  return { module: 'pressing-from-trajectory', episodes, spells, summary };
}

function finishEpisode(b) {
  const n = b.positions.length;
  let approach = 'UNKNOWN';
  let approach_note = null;
  let decelerated = 'UNKNOWN';
  let decel_note = null;
  if (n >= MIN_FRAMES_FOR_APPROACH) {
    const first = b.positions[0];
    const last = b.positions[n - 1];
    const straight = dist2D(first.x, first.z, last.x, last.z);
    let path = 0;
    for (let i = 1; i < n; i++) {
      path += dist2D(b.positions[i - 1].x, b.positions[i - 1].z, b.positions[i].x, b.positions[i].z);
    }
    if (straight < 1.0) {
      approach_note = 'defender barely moved (<1 m displacement); no approach shape to judge';
    } else {
      approach = path / straight <= CURVE_RATIO ? 'straight' : 'curved';
    }
    if (b.speeds.length >= MIN_FRAMES_FOR_APPROACH) {
      const half = Math.floor(b.speeds.length / 2);
      const firstMean = b.speeds.slice(0, half).reduce((a, v) => a + v, 0) / half;
      const secondMean = b.speeds.slice(half).reduce((a, v) => a + v, 0) / (b.speeds.length - half);
      decelerated = firstMean > 0 && secondMean < DECEL_RATIO * firstMean;
    } else {
      decel_note = 'no per-frame speed data in this episode';
    }
  } else {
    approach_note = `episode shorter than ${MIN_FRAMES_FOR_APPROACH} frames (0.5 s at 10 fps); approach cannot be judged`;
    decel_note = approach_note;
  }
  const hasTackleAnim = b.anims.some((a) => a.toLowerCase().includes('tackle'));
  return {
    defender: b.defender,
    team: b.team,
    carrier_team: b.carrier_team,
    start_t: b.start_t,
    end_t: b.end_t,
    frames_n: n,
    approach,
    approach_note,
    decelerated,
    decel_note,
    commitment: b.min_dist_m < COMMIT_RADIUS_M || hasTackleAnim ? 'committed' : 'containment',
    min_dist_m: round2(b.min_dist_m),
    coordinated: b.coordinated,
    outcome: b.outcome,
    outcome_detail: b.outcome_detail,
  };
}

function round2(v) {
  return v === null || v === undefined ? null : Math.round(v * 100) / 100;
}
function round3(v) {
  return v === null || v === undefined ? null : Math.round(v * 1000) / 1000;
}
