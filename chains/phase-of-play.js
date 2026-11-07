// phase-of-play.js — PHASE OF PLAY (the lens every other layer
// reads the situation through), under Danny's 5 phase laws
// (2026-10-31, overriding all earlier phase assumptions):
//
//   LAW 1 — NO INVERSE INFERENCE. One team defending does NOT imply
//     the other is attacking. A team's state is identified from THAT
//     team's own data (its players' positions, its ball contacts, its
//     loss/regain times, its restart role) — never by negating the
//     other team's label. In particular: a defensive state is keyed
//     to the team's OWN loss time, not to the opponent's phase.
//   LAW 2 — NO DUPLICATE STATES. The two teams are NEVER in the same
//     phase state at the same time (never both defending, never both
//     attacking — a duplicate is impossible). Phase is therefore
//     modeled at MATCH level as an ASYMMETRIC PAIR (state_A,
//     state_B) with state_A != state_B ALWAYS. The catalog's unit is
//     the pair (PAIR_CATALOG), not the per-team label. The detector
//     ENFORCES this: detectMatchPhase throws on an equal non-null
//     pair instead of emitting it — a duplicate is a detector bug,
//     fixed by changing the identification rules, never by shipping
//     the duplicate. (BLANK is not a state: a (null, null) pair means
//     "unknown", not "same state", and is allowed.)
//   LAW 3 — THROW-IN INTO PLAY = BUILD-UP FIRST, THEN SWITCH. A
//     throw-in that puts the ball in play makes the throwing team's
//     phase build_up FIRST; only afterwards does it switch to
//     another state. Build-up is the ENTRY state after a throw-in,
//     not the destination. The chain is: restart -> build-up ->
//     next state. Never a jump straight from throw-in to
//     final-third/progression/attacking_transition.
//   LAW 4 — GOALKEEPER DISTRIBUTION = BUILD-UP. A goal kick follows
//     the same law as a throw-in: the kicking team enters build_up
//     first, then switches. (Same for any restart: kickoff, free
//     kick, corner — the restart team enters build_up first.)
//   LAW 5 — FOOTBALL IS MORE THAN A BINARY ATTACK/DEFENCE MODEL.
//     The catalog is NOT closed by armchair logic and forced onto
//     data. States must be LEARNED from real matches, including
//     states that have no name yet. Hard cases are resolved by match
//     evidence, not reasoning: a loose ball / contest is NOT "both
//     teams contesting" (that would violate Law 2) — it is modeled
//     as an asymmetric pair (contest_press, contest_shield)
//     identified from closing/distances, or, when the evidence does
//     not separate the teams, as an UNNAMED OBSERVATION (evidence
//     recorded, no label forced). Named states here are PROVISIONAL
//     until established by N=3 independent real-match segments
//     (file 56 rule); the contest pair is provisional from ONE
//     segment (SoccerTrack 117093) and is marked as such.
//
// SUPERSEDED (old model, do not use): the old "set_piece for BOTH
// teams" dead-ball label (violates Law 2 — it is now the asymmetric
// restart pair), and the old "mirror lens" (the non-possession team's
// phase derived by mirroring the possession team — violates Law 1).
// The string 'set_piece' is kept ONLY as a legacy lens entry so old
// phase strings still resolve to "scripted" instead of crashing;
// detection NEVER produces it anymore.
//
// What detection uses, in order, for one team at time t:
//   1. Dead ball? (last event is a restart, no open-play action
//      since) -> restart pair (taking team vs defending team).
//   2. Ball null at the moment's frame? -> BLANK (never carried
//      across a blind gap).
//   3. Post-restart window? (latest event is the first open-play
//      action after a restart) -> taking team = build_up (Law 3/4),
//      other team = defensive_organization (a stoppage resets
//      transition windows — the counterpress clock does not survive
//      a dead ball).
//   4. Contest? (ball open after a defensive action, nobody within
//      control reach, >= 0.5 s since the action) -> contest pair
//      or BLANK + unnamed observation.
//   5. Open play: carrier team (STABLE possession rule, see below)
//      -> possession-side state (transition window + zone); other
//      team -> defensive-side state keyed to its OWN loss time.
//
// STABLE POSSESSION RULE (replaces nearest-body-every-frame, which
// flickered during ball flight and flipped phases frame to frame):
// possessionTeam(t) = the team of the last player observed within
// CONTROL_REACH_M (3.0 m) of the ball as the nearest body, carried
// forward across ball flight and ball-null frames until the OTHER
// team gets a player within reach as nearest body. A pass in flight
// is possession-in-transit (possession persists); a tackle/header
// clearance opens a contest (step 4). Possession changes ONLY on a
// within-reach contact, never on a nearest-body flicker.

import {
  frameAt,
  playersOf,
  nearestPlayer,
  attackDir,
  attackX,
  zoneOf,
  normAction,
  dist2D,
  CONTROL_REACH_M,
} from '../analysis-modules/common.js';

// Transition window after a regain/loss. File 61: 150 ticks @30Hz
// = 5 s, PROVISIONAL (sim has lastPossessionTick but does not emit
// ticksSinceRegain; the window itself has precedent in the sim).
export const TRANSITION_WINDOW_S = 5.0;
// Forward progress that counts as "advancing" for transition
// detection. PROVISIONAL: 2 m clears one GSR grid cell (~1.05 m),
// so sub-grid noise does not fake a transition.
export const TRANSITION_ADVANCE_M = 2.0;
// File 61 zone edges on the 110 m attackX scale (see the GSR 105 m
// caveat in DEFINITIONS.md — same scale as the analysis modules).
export const ZONE_EDGES = { own: 36.7, mid: 73.3 };

// Restart vocabulary — split in two, because a restart has TWO
// moments and conflating them was a bug (a throw-in event was
// treated as another stoppage instead of the ball going back in
// play):
//   STOPPAGE_ACTIONS: the ball goes DEAD (out / goal). From one of
//     these until the restart execution, the match is in a dead-ball
//     restart pair.
//   RESTART_EXECUTION_ACTIONS: the ball goes back IN PLAY (throw in
//     / corner / penalty / goal kick / free kick — the execution
//     event itself). An execution event ENDS the dead ball and OPENS
//     the post-restart build-up window (Law 3/4). A lone execution
//     event with no recorded stoppage before it (e.g. a free kick
//     after an unrecorded foul) still opens the window; the dead
//     ball before it is simply invisible in the data (limitation,
//     recorded in DEFINITIONS.md).
// RESTART_ACTIONS is the union, kept for compatibility.
export const STOPPAGE_ACTIONS = new Set(['out', 'goal']);
export const RESTART_EXECUTION_ACTIONS = new Set(['throw in', 'corner', 'penalty', 'goal kick', 'free kick']);
export const RESTART_ACTIONS = new Set([...STOPPAGE_ACTIONS, ...RESTART_EXECUTION_ACTIONS]);
// Open-play actions: the first of these after a restart ends the
// dead-ball pair and OPENS the post-restart build-up window.
export const OPEN_PLAY_ACTIONS = new Set([
  'pass', 'high pass', 'cross', 'dribble', 'drive', 'shot', 'header',
  'tackle', 'player successful tackle', 'ball player block', 'press',
  'receive', 'control', 'goalkeeper',
]);
// Defensive actions that OPEN a contest: after one of these, if the
// ball is loose (nobody within reach) and enough time has passed,
// the ball is up for contest rather than possession-in-transit.
export const DEFENSIVE_OPEN_ACTIONS = new Set(['header', 'player successful tackle', 'ball player block']);
// Delay after a defensive-open action before the ball counts as
// "open" (the immediate follow-through still belongs to the action).
// PROVISIONAL: 0.5 s — no tracking source states a contest delay.
export const CONTEST_OPEN_DELAY_S = 0.5;
// Contest separation: the closer team's lead must be at least this
// big to call it the pressing team on distance alone. PROVISIONAL:
// 1.0 m (one GSR grid cell) — smaller leads are noise.
export const CONTEST_SEPARATION_M = 1.0;
// Contest closing: a team's min-distance to the ball must shrink by
// at least this much over the closing window to count as "closing".
// PROVISIONAL: 0.5 m over 0.3 s.
export const CONTEST_CLOSING_M = 0.5;
export const CONTEST_CLOSING_WINDOW_S = 0.3;

// State vocabulary (per-team components). The CATALOG's unit is the
// pair (PAIR_CATALOG below) — a lone per-team label is never a
// complete phase description; the runner always prints the pair.
export const PHASES = [
  {
    id: 'build_up',
    lens: 'possession',
    definition: 'Possession team circulating the ball in its own third to establish play — including, by Law 3/4, the entry state after any restart.',
    identification: 'Carrier team known AND ball attackX (possession scale) < 36.7 AND not in transition window, OR post-restart build-up window (first open-play action after a restart, until the next event).',
  },
  {
    id: 'progression',
    lens: 'possession',
    definition: 'Possession team moving the ball through the middle third.',
    identification: 'Carrier team known AND 36.7 <= ball attackX < 73.3 AND not in transition window AND not in post-restart window.',
  },
  {
    id: 'final_third',
    lens: 'possession',
    definition: 'Possession team attacking in the final third (settled attack, not transition).',
    identification: 'Carrier team known AND ball attackX >= 73.3 AND not in transition window AND not in post-restart window.',
  },
  {
    id: 'attacking_transition',
    lens: 'possession',
    definition: 'Possession team within 5 s of an OPEN-PLAY regain AND advancing — the counter window. Restarts never open this window (file 61).',
    identification: 'Time since open-play regain <= 5 s AND ball attackX now > ball attackX at regain + 2 m. In-window but NOT advancing -> zone phase, not transition (file 61 rule).',
  },
  {
    id: 'defensive_transition',
    lens: 'defensive',
    definition: 'Team that just lost the ball, within 5 s of its OWN loss — the counterpress window. Keyed to the team\'s own loss time (Law 1), not to the opponent\'s label.',
    identification: 'Team without possession AND time since its own loss <= 5 s.',
  },
  {
    id: 'defensive_organization',
    lens: 'defensive',
    definition: 'Team without possession, settled shape (own loss more than 5 s ago, or no loss observed, or post-restart — a stoppage resets transition windows).',
    identification: 'Team without possession AND (own loss > 5 s ago OR no loss observed OR post-restart window).',
  },
  {
    id: 'contest_press',
    lens: 'contest',
    definition: 'Team first to a loose ball: closer to it, and/or closing on it, after a defensive action opened the contest. PROVISIONAL (one real segment so far — needs N=3 to establish, file 56).',
    identification: 'Ball open (nobody within 3.0 m) after a defensive-open action, >= 0.5 s since the action, and this team leads on distance (>= 1.0 m) or is the only team closing (>= 0.5 m over 0.3 s).',
  },
  {
    id: 'contest_shield',
    lens: 'contest',
    definition: 'The other team in a loose-ball contest: goal-side / holding shape while the opponent presses the ball. PROVISIONAL (same N=3 caveat as contest_press).',
    identification: 'The team that is NOT contest_press in a contest moment (identified by the same evidence, from the other side).',
  },
  {
    id: 'restart_taking',
    lens: 'dead-ball',
    definition: 'Team taking the restart during a dead ball (throw-in / goal kick / free kick / corner / penalty / kickoff).',
    identification: 'Restart event\'s team: event actor\'s team for throw in / corner / penalty / goal kick / free kick; opposite of the OUT actor\'s team for out (PROVISIONAL: BAS OUT actor = last toucher); opposite of the scorer\'s team for goal (conceding team kicks off).',
  },
  {
    id: 'restart_defending',
    lens: 'dead-ball',
    definition: 'Team defending the restart during a dead ball: setting up while the opponent takes it.',
    identification: 'The team that is NOT restart_taking in a dead-ball moment (identified from the restart event itself — a match-level situation, not by negating the other team\'s open-play label).',
  },
];

// PAIR CATALOG (Law 2): the legal match-level asymmetric pairs.
// Each entry names the two sides by ROLE, not by team — either team
// may occupy either side. Pairs NOT listed here are impossible or
// forbidden: (attacking_transition, defensive_organization) is
// impossible by the window definitions (if the defence has been
// settled > 5 s, the attacker's counter window has also expired);
// (X, X) for any named X is FORBIDDEN by Law 2; the old
// (set_piece, set_piece) pair is SUPERSEDED (see header).
export const PAIR_CATALOG = [
  { sides: ['build_up', 'defensive_organization'], definition: 'Settled build-up against a settled defence.' },
  { sides: ['build_up', 'defensive_transition'], definition: 'Build-up while the opponent still counterpresses (recent loss).' },
  { sides: ['progression', 'defensive_organization'], definition: 'Midfield progression against a settled defence.' },
  { sides: ['progression', 'defensive_transition'], definition: 'Midfield progression while the opponent still counterpresses.' },
  { sides: ['final_third', 'defensive_organization'], definition: 'Settled final-third attack against a settled defence.' },
  { sides: ['final_third', 'defensive_transition'], definition: 'Final-third attack while the opponent still counterpresses.' },
  { sides: ['attacking_transition', 'defensive_transition'], definition: 'Counter vs counterpress — the same 5 s window, opposite decisions. Both sides are "transition" but the STATES differ, so Law 2 holds.' },
  { sides: ['contest_press', 'contest_shield'], definition: 'Loose-ball contest: one team first to the ball, the other goal-side. PROVISIONAL (N=3 pending).' },
  { sides: ['restart_taking', 'restart_defending'], definition: 'Dead ball: one team takes the restart, the other sets up. Either team may take.' },
];

// The lens: how each state changes interpretation. risk_acceptance:
// low / medium / high / highest / scripted. These are READING rules
// (how to weigh options), not physics — gates do not change with
// phase (a tackle reach is a tackle reach in every phase).
export const PHASE_LENS = {
  build_up: {
    risk_acceptance: 'low',
    pass_guidance: 'safety first — backward/sideways acceptable, forward only through an open lane',
    press_guidance: 'as the pressed team: play through or over the press, not into it',
    tackle_guidance: 'avoid diving in — hold shape',
    notes: 'A lateral pass here reads as circulation (sterile by design, not a failure). After a restart this is the ENTRY state (Law 3/4), not a destination.',
  },
  progression: {
    risk_acceptance: 'medium',
    pass_guidance: 'forward when a lane is open, recycle when it is not',
    press_guidance: 'press the ball side, cut the return lane',
    tackle_guidance: 'committed challenges weighable in midfield',
    notes: 'The phase where progression vs circulation is decided per pass.',
  },
  final_third: {
    risk_acceptance: 'high',
    pass_guidance: 'low-percentage final balls are weighable — a failed through ball is acceptable',
    press_guidance: 'high press on GK/CB distribution is the trigger set',
    tackle_guidance: 'committed challenges weighable; foul risk in the box area noted',
    notes: 'A lateral pass here under pressure RECLASSIFIES to escape (survival), not circulation — T1 decided 2026-10-31 by Danny, see reclassifyPassClass.',
  },
  attacking_transition: {
    risk_acceptance: 'highest',
    pass_guidance: 'forward first, speed over safety — the counter window closes in seconds',
    press_guidance: 'not applicable — team has the ball',
    tackle_guidance: 'not applicable',
    notes: 'The only phase where speed outranks safety by definition.',
  },
  defensive_transition: {
    risk_acceptance: 'high',
    pass_guidance: 'not applicable — team does not have the ball',
    press_guidance: 'counterpress immediately — the trigger IS the loss (0 s delay)',
    tackle_guidance: 'a tactical foul to stop the counter is weighable as an option (the Laws judge the foul itself, not the intent)',
    notes: 'Press trigger differs from defensive_organization: immediate, not conditional. Keyed to the team\'s OWN loss time (Law 1).',
  },
  defensive_organization: {
    risk_acceptance: 'low',
    pass_guidance: 'not applicable — team does not have the ball',
    press_guidance: 'conditional triggers only: wide trap, bad touch, back-pass under pressure',
    tackle_guidance: 'containment over diving in — do not get beaten',
    notes: 'Press trigger differs from defensive_transition: cues, not the loss itself.',
  },
  contest_press: {
    risk_acceptance: 'high',
    pass_guidance: 'not applicable — no possession yet; first win the ball',
    press_guidance: 'first to the ball — close the distance, win the contest',
    tackle_guidance: 'committed challenge weighable — this IS the contest',
    notes: 'PROVISIONAL state (Law 5): identified from closing/distances after a defensive action opened the ball. Not "both teams contesting" — the pair is asymmetric by construction.',
  },
  contest_shield: {
    risk_acceptance: 'medium',
    pass_guidance: 'not applicable — no possession yet; shape first',
    press_guidance: 'hold goal-side shape while the opponent presses the ball — do not dive past it',
    tackle_guidance: 'containment — stay goal-side of the ball',
    notes: 'PROVISIONAL state (Law 5): the other side of the contest pair.',
  },
  restart_taking: {
    risk_acceptance: 'scripted',
    pass_guidance: 'routine — the restart delivery follows a set routine (routines are not in tracking data)',
    press_guidance: 'not applicable — play is stopped',
    tackle_guidance: 'not applicable',
    notes: 'Dead ball (Law 2 pair with restart_defending). By Law 3/4 the taking team enters build_up when the ball goes back in play — never straight to a zone/transition phase.',
  },
  restart_defending: {
    risk_acceptance: 'scripted',
    pass_guidance: 'not applicable — play is stopped',
    press_guidance: 'set-piece marking / zonal duties (not measurable from tracking)',
    tackle_guidance: 'not applicable',
    notes: 'Dead ball (Law 2 pair with restart_taking). A stoppage resets transition windows for both teams.',
  },
  // LEGACY — SUPERSEDED, never produced by detection since the phase
  // laws of 2026-10-31 (dead ball is now the restart pair). Kept so
  // an old 'set_piece' string still resolves to "scripted" instead
  // of crashing a lens lookup; it is NOT in PHASES or PAIR_CATALOG.
  set_piece: {
    risk_acceptance: 'scripted',
    pass_guidance: 'SUPERSEDED — use restart_taking / restart_defending',
    press_guidance: 'SUPERSEDED',
    tackle_guidance: 'not applicable',
    notes: 'LEGACY label, superseded by the restart pair (Law 2). Detection never returns this.',
  },
};

export function phaseLens(phase) {
  return PHASE_LENS[phase] || null;
}

// --- helpers -------------------------------------------------------

export function teamsFromTimeline(timeline) {
  const teams = [];
  for (const f of timeline.frames || []) {
    for (const p of f.players || []) if (!teams.includes(p.team)) teams.push(p.team);
  }
  return teams;
}

function sortedEvents(timeline) {
  return [...(timeline.events || [])].sort((a, b) => a.t - b.t);
}

function teamOfPlayer(timeline, playerId) {
  if (!playerId) return null;
  for (const f of timeline.frames || []) {
    for (const p of f.players || []) {
      if (p.id === playerId) return p.team;
    }
  }
  return null;
}

function oppositeTeam(timeline, team) {
  const teams = teamsFromTimeline(timeline);
  const others = teams.filter((x) => x !== team);
  return others.length === 1 ? others[0] : null;
}

// STABLE POSSESSION TIMELINE (Law 1 + flicker fix): possession
// changes ONLY when a player gets within CONTROL_REACH_M of the ball
// as the nearest body. Returns [{t, team, ball_x, ball_z}] in order.
// NOTE: the FIRST entry is the initial observation (whoever is
// first seen with the ball), NOT a regain — lastRegain skips it.
// Treating it as a regain would fake a transition window at every
// timeline start (and, worse, after every restart whose flip was
// filtered out of the open-play list).
export function possessionTimeline(timeline) {
  const frames = [...(timeline.frames || [])].sort((a, b) => a.t - b.t);
  const changes = [];
  let current = null;
  for (const f of frames) {
    if (!f.ball) continue;
    const hit = nearestPlayer(f, f.ball.x, f.ball.z);
    if (!hit || hit.dist_m > CONTROL_REACH_M) continue;
    if (hit.player.team !== current) {
      current = hit.player.team;
      changes.push({ t: f.t, team: current, ball_x: f.ball.x, ball_z: f.ball.z });
    }
  }
  return changes;
}

export function carrierTeamAt(changes, t) {
  let team = null;
  for (const c of changes) {
    if (c.t > t) break;
    team = c.team;
  }
  return team;
}

// Last open-play regain by `team` at or before t (a change whose new
// team is `team`), or null. Index 0 is skipped: the first timeline
// entry is an initial observation, not a regain (see
// possessionTimeline note).
function lastRegain(changes, team, t) {
  let regain = null;
  for (let i = 1; i < changes.length; i++) {
    const c = changes[i];
    if (c.t > t) break;
    if (c.team === team) regain = c;
  }
  return regain;
}

// Last loss BY `team` at or before t: the change where possession
// moved FROM `team` to the other team. This is the team's OWN loss
// event (Law 1) — it is read from the possession timeline, never
// from the opponent's phase label.
function lastLoss(changes, team, t) {
  let loss = null;
  for (let i = 1; i < changes.length; i++) {
    if (changes[i].t > t) break;
    if (changes[i - 1].team === team && changes[i].team !== team) {
      loss = changes[i];
    }
  }
  return loss;
}

// Restart state at time t, from the event sequence alone:
//   { kind: 'dead_ball', restart_event, taking_team, restart_type }
//   { kind: 'post_restart', restart_event, taking_team, first_open_play_event }
//   { kind: 'open_play' }
// Taking-team rules (from the restart event itself, Law 1):
//   throw in / corner / penalty / goal kick / free kick -> the
//     event actor's team (the taker).
//   out -> the OPPOSITE of the OUT actor's team (PROVISIONAL: BAS
//     OUT actor = the last toucher who put it out, so the other
//     team restarts — whether goal kick or throw-in, the taker is
//     the team that did NOT put it out).
//   goal -> the OPPOSITE of the scorer's team (conceding team kicks
//     off).
// A taking team that cannot be identified -> taking_team null (the
// dead-ball pair is then BLANK, never guessed).
export function restartStateAt(timeline, t) {
  const events = sortedEvents(timeline);
  let state = { kind: 'open_play' };
  for (const ev of events) {
    if (ev.t > t) break;
    const a = normAction(ev.action);
    if (STOPPAGE_ACTIONS.has(a)) {
      // Ball goes DEAD. Taking team (for the dead-ball pair):
      // out -> opposite of the OUT actor (PROVISIONAL: BAS OUT actor
      // = last toucher); goal -> opposite of the scorer (conceding
      // team kicks off).
      let taking = null;
      if (a === 'out') {
        const actorTeam = teamOfPlayer(timeline, ev.player);
        taking = actorTeam ? oppositeTeam(timeline, actorTeam) : null;
      } else if (a === 'goal') {
        const scorerTeam = teamOfPlayer(timeline, ev.player);
        taking = scorerTeam ? oppositeTeam(timeline, scorerTeam) : null;
      }
      state = { kind: 'dead_ball', restart_event: ev, taking_team: taking, restart_type: a };
    } else if (RESTART_EXECUTION_ACTIONS.has(a)) {
      // Ball goes back IN PLAY. The execution event ENDS the dead
      // ball (if any) and OPENS the post-restart build-up window
      // (Law 3/4). Taking team = the actual taker (execution actor),
      // which overrides the stoppage-derived taking team if they
      // ever disagree — the execution is observed, the stoppage
      // derivation is inferred.
      state = {
        kind: 'post_restart',
        restart_event: state.kind === 'dead_ball' ? state.restart_event : ev,
        taking_team: teamOfPlayer(timeline, ev.player),
        restart_type: a,
        first_open_play_event: ev,
      };
    } else if (OPEN_PLAY_ACTIONS.has(a)) {
      if (state.kind === 'dead_ball') {
        // First open-play action after a stoppage with NO recorded
        // execution event (e.g. the throw-in was not labeled): the
        // action itself IS the restart — it opens the window, and
        // its team is the taking team.
        state = {
          kind: 'post_restart',
          restart_event: state.restart_event,
          taking_team: teamOfPlayer(timeline, ev.player),
          restart_type: state.restart_type,
          first_open_play_event: ev,
        };
      } else if (state.kind === 'post_restart') {
        state = { kind: 'open_play' };
      }
      // kind 'open_play' stays open_play.
    }
    // Other actions (unknown classes) do not change restart state.
  }
  return state;
}

// Open-play possession changes: possessionTimeline filtered to
// changes that happened while the match was in OPEN PLAY (not in a
// dead-ball window, not in a post-restart window). Regain/loss times
// for transition windows MUST use this filtered list, not the raw
// one: a carrier flip caused by a restart action (e.g. the throw-in
// frame shows the throwing team within reach) is NOT an open-play
// regain — file 61: restarts do not open the transition window —
// and the team that put the ball out did not "lose" it in open play
// at the restart frame. Without this filter, a throw-in deep in the
// final third would fake an attacking_transition (regain + advancing)
// instead of the Law 3/4 build-up -> zone switch.
export function openPlayPossessionChanges(timeline, changes) {
  const all = changes || possessionTimeline(timeline);
  return all.filter((c) => restartStateAt(timeline, c.t).kind === 'open_play');
}

// Contest check at time t (frame must have a known ball). Returns
// null when this is not a contest moment; { press_team, shield_team }
// when the evidence separates the teams; { blank: true,
// unnamed_observation } when the ball is open but the evidence does
// NOT separate them (Law 5: record the observation, force no label).
function contestAt(timeline, t, frame) {
  if (!frame || !frame.ball) return null;
  const nearest = nearestPlayer(frame, frame.ball.x, frame.ball.z);
  if (!nearest || nearest.dist_m <= CONTROL_REACH_M) return null; // someone has it
  const events = sortedEvents(timeline);
  let lastDef = null;
  for (const ev of events) {
    if (ev.t > t) break;
    const a = normAction(ev.action);
    // Header is in both sets: it OPENS a contest (first branch wins)
    // and it also counts as an open-play action elsewhere. Here only
    // the contest meaning matters. A stoppage or a restart execution
    // also resets the anchor — a loose ball after a throw-in is not
    // anchored on a header from before the stoppage.
    if (DEFENSIVE_OPEN_ACTIONS.has(a)) lastDef = ev;
    else if (OPEN_PLAY_ACTIONS.has(a) || STOPPAGE_ACTIONS.has(a) || RESTART_EXECUTION_ACTIONS.has(a)) lastDef = null;
  }
  if (!lastDef || t - lastDef.t < CONTEST_OPEN_DELAY_S) return null;
  // Per-team min distance to the ball now, and 0.3 s ago (closing).
  const teams = teamsFromTimeline(timeline);
  if (teams.length !== 2) return null;
  const minDistAt = (tm, frameArg) => {
    let best = Infinity;
    for (const p of playersOf(frameArg, tm)) {
      const d = dist2D(p.x, p.z, frame.ball.x, frame.ball.z);
      if (d < best) best = d;
    }
    return best;
  };
  const now = {};
  for (const tm of teams) now[tm] = minDistAt(tm, frame);
  // Closing = the team's players moving toward where the ball is
  // NOW: min distance from the past frame's players to the CURRENT
  // ball position vs min distance from the current players to the
  // current ball. Using the same ball position for both measurements
  // isolates PLAYER movement — measuring against each frame's own
  // ball would credit a static player when the ball rolls toward
  // them, which is ball movement, not closing.
  const pastFrame = frameAt(timeline.frames || [], t - CONTEST_CLOSING_WINDOW_S);
  const past = {};
  if (pastFrame && pastFrame.ball) {
    for (const tm of teams) {
      let best = Infinity;
      for (const p of playersOf(pastFrame, tm)) {
        const d = dist2D(p.x, p.z, frame.ball.x, frame.ball.z);
        if (d < best) best = d;
      }
      past[tm] = best;
    }
  }
  const closing = {};
  for (const tm of teams) {
    closing[tm] = past[tm] !== undefined && past[tm] - now[tm] >= CONTEST_CLOSING_M;
  }
  const [a, b] = teams;
  let press = null;
  if (Math.abs(now[a] - now[b]) >= CONTEST_SEPARATION_M) {
    press = now[a] < now[b] ? a : b;
  } else if (closing[a] && !closing[b]) {
    press = a;
  } else if (closing[b] && !closing[a]) {
    press = b;
  }
  if (!press) {
    return {
      blank: true,
      unnamed_observation: {
        t,
        kind: 'contest_unseparated',
        note: 'Ball open after a defensive action, but neither team leads on distance (>= 1.0 m) nor is the only team closing — no contest label forced (Law 5).',
        min_dist_m: { [a]: Math.round(now[a] * 100) / 100, [b]: Math.round(now[b] * 100) / 100 },
        closing,
        last_defensive_action: { action: lastDef.action, player: lastDef.player, t: lastDef.t },
      },
    };
  }
  const shield = press === a ? b : a;
  return { press_team: press, shield_team: shield };
}

// LAW 2 ENFORCEMENT. `pair` is { team: phase|null }. Throws when two
// teams hold the same NON-NULL state — a detector bug, never an
// output. BLANK (null) is not a state and never triggers this.
export function assertAsymmetricPair(pair, context = '') {
  const seen = new Map();
  for (const [team, phase] of Object.entries(pair)) {
    if (phase === null || phase === undefined) continue;
    if (seen.has(phase)) {
      throw new Error(
        `PHASE PAIR VIOLATION (Law 2): teams ${seen.get(phase)} and ${team} both in state '${phase}'${context ? ` (${context})` : ''} — this is a detector bug, not a match state. Fix the identification rules; never emit a duplicate pair.`,
      );
    }
    seen.set(phase, team);
  }
  return true;
}

// Detect the phase FOR ONE TEAM at time t, from that team's own data
// (Law 1) — the pair is assembled by detectMatchPhase, which then
// enforces Law 2. Returns { phase, ...detail } or { phase: null,
// blank_reason, unnamed_observation? }.
export function detectPhaseForTeam(timeline, t, team) {
  const meta = timeline.meta || {};
  const frame = frameAt(timeline.frames || [], t);
  if (!frame) return { phase: null, blank_reason: 'no frame at this time' };

  // 1. Dead ball: restart pair (match-level situation, identified
  //    from the restart event itself — not by negating a label).
  const rs = restartStateAt(timeline, t);
  if (rs.kind === 'dead_ball') {
    if (!rs.taking_team) {
      return { phase: null, blank_reason: `dead ball (restart ${rs.restart_type} at t=${rs.restart_event.t}) but the taking team cannot be identified from the event — pair BLANK, never guessed` };
    }
    if (team === rs.taking_team) {
      return {
        phase: 'restart_taking',
        perspective: 'dead-ball',
        possession_team: null,
        restart_type: rs.restart_type,
        restart_t: rs.restart_event.t,
        detail: `dead ball: ${team} takes the ${rs.restart_type} (restart at t=${rs.restart_event.t})`,
      };
    }
    return {
      phase: 'restart_defending',
      perspective: 'dead-ball',
      possession_team: null,
      restart_type: rs.restart_type,
      restart_t: rs.restart_event.t,
      detail: `dead ball: ${team} defends the ${rs.restart_type} taken by ${rs.taking_team}`,
    };
  }

  // 2. Ball unknown at the moment -> BLANK (never carried across a
  //    blind gap). The snapshot layer may fall back to the frame's
  //    phase label for display and records that source — detection
  //    BLANK is never silently replaced by a label.
  if (!frame.ball) {
    return { phase: null, blank_reason: 'ball = null in the frame at this time — possession at this moment cannot be determined' };
  }

  // 3. Post-restart window (Law 3/4): the first open-play action
  //    after a restart put the ball back in play. The taking team
  //    enters BUILD_UP first; the other team is in settled defensive
  //    shape (a stoppage resets transition windows — the counterpress
  //    clock does not survive a dead ball). The window lasts until
  //    the next event, at which point normal rules resume (the
  //    "switch"). Truncation caveat: if the timeline ends inside the
  //    window with no next event, build_up extends to the end of the
  //    observed frames — a data limit, not a claim that play stayed
  //    in build-up.
  if (rs.kind === 'post_restart') {
    if (team === rs.taking_team) {
      return {
        phase: 'build_up',
        perspective: 'possession',
        possession_team: team,
        restart_type: rs.restart_type,
        restart_t: rs.restart_event.t,
        post_restart: true,
        detail: `restart -> build-up (Law 3/4): ${team} put the ball back in play with ${rs.first_open_play_event.action} at t=${rs.first_open_play_event.t}; build-up is the ENTRY state, switching at the next event`,
      };
    }
    return {
      phase: 'defensive_organization',
      perspective: 'defensive',
      possession_team: rs.taking_team,
      restart_type: rs.restart_type,
      restart_t: rs.restart_event.t,
      post_restart: true,
      detail: `post-restart: ${team} in settled defensive shape — the stoppage reset transition windows`,
    };
  }

  // 4. Contest (Law 5): ball open after a defensive action.
  const contest = contestAt(timeline, t, frame);
  if (contest) {
    if (contest.blank) {
      return { phase: null, blank_reason: 'ball open after a defensive action but contest evidence does not separate the teams — no label forced (Law 5)', unnamed_observation: contest.unnamed_observation };
    }
    if (team === contest.press_team) {
      return {
        phase: 'contest_press',
        perspective: 'contest',
        possession_team: null,
        detail: `loose ball after a defensive action: ${team} first to the ball (closer and/or closing)`,
      };
    }
    return {
      phase: 'contest_shield',
      perspective: 'contest',
      possession_team: null,
      detail: `loose ball after a defensive action: ${team} goal-side while ${contest.press_team} presses the ball`,
    };
  }

  // 5. Open play, from the team's own data.
  const changes = possessionTimeline(timeline);
  const carrier = carrierTeamAt(changes, t);
  if (!carrier) {
    return { phase: null, blank_reason: 'no carrier observed at or before this time — possession cannot be determined' };
  }
  const dir = attackDir(carrier, meta);
  if (dir === null) {
    return { phase: null, blank_reason: `attack direction unknown for team ${carrier}` };
  }
  const ballAX = attackX(frame.ball.x, dir);
  const zone = zoneOf(ballAX);

  if (team === carrier) {
    // Transition windows use OPEN-PLAY regains only (see
    // openPlayPossessionChanges — restart flips are excluded).
    const regain = lastRegain(openPlayPossessionChanges(timeline, changes), team, t);
    const timeSinceRegain = regain ? t - regain.t : null;
    if (regain && timeSinceRegain !== null && timeSinceRegain <= TRANSITION_WINDOW_S) {
      const regainAX = attackX(regain.ball_x, dir);
      if (ballAX > regainAX + TRANSITION_ADVANCE_M) {
        return {
          phase: 'attacking_transition',
          perspective: 'possession',
          possession_team: carrier,
          ball_zone: zone,
          ball_attackX: Math.round(ballAX * 100) / 100,
          time_since_regain_s: Math.round(timeSinceRegain * 100) / 100,
          detail: `regained at t=${regain.t}, ball advanced from ${Math.round(regainAX * 100) / 100} to ${Math.round(ballAX * 100) / 100} attackX within ${TRANSITION_WINDOW_S} s`,
        };
      }
      // In window but NOT advancing -> zone phase (file 61 rule).
    }
    const phase = zone === 'own' ? 'build_up' : zone === 'mid' ? 'progression' : 'final_third';
    return {
      phase,
      perspective: 'possession',
      possession_team: carrier,
      ball_zone: zone,
      ball_attackX: Math.round(ballAX * 100) / 100,
      time_since_regain_s: timeSinceRegain === null ? null : Math.round(timeSinceRegain * 100) / 100,
      detail: timeSinceRegain !== null && timeSinceRegain <= TRANSITION_WINDOW_S
        ? `in regain window (${timeSinceRegain.toFixed(1)} s) but not advancing — zone phase, not transition`
        : `settled possession, ball in ${zone} third`,
    };
  }
  // Team without possession: keyed to its OWN loss time (Law 1).
  // The possession timeline is a match fact; the loss event belongs
  // to this team — this is not "the opponent attacks, therefore we
  // defend". Open-play losses only (restart flips excluded, as above).
  const loss = lastLoss(openPlayPossessionChanges(timeline, changes), team, t);
  if (loss && t - loss.t <= TRANSITION_WINDOW_S) {
    return {
      phase: 'defensive_transition',
      perspective: 'defensive',
      possession_team: carrier,
      ball_zone: zone,
      ball_attackX: Math.round(ballAX * 100) / 100,
      time_since_loss_s: Math.round((t - loss.t) * 100) / 100,
      detail: `lost possession at t=${loss.t}, ${(t - loss.t).toFixed(1)} s ago — counterpress window (own loss time)`,
    };
  }
  return {
    phase: 'defensive_organization',
    perspective: 'defensive',
    possession_team: carrier,
    ball_zone: zone,
    ball_attackX: Math.round(ballAX * 100) / 100,
    time_since_loss_s: loss ? Math.round((t - loss.t) * 100) / 100 : null,
    detail: loss ? `lost possession ${(t - loss.t).toFixed(1)} s ago — settled shape` : 'no loss observed — settled defensive shape',
  };
}

// Match-level phase at t: the asymmetric PAIR (Law 2), enforced.
// possession_team is the open-play carrier (null during a dead ball
// or a contest — nobody possesses the ball then). A violation throws
// (detector bug) — it is never returned as data.
export function detectMatchPhase(timeline, t) {
  const teams = teamsFromTimeline(timeline);
  const phases = {};
  for (const team of teams) phases[team] = detectPhaseForTeam(timeline, t, team);
  const pair = {};
  for (const team of teams) pair[team] = phases[team].phase;
  assertAsymmetricPair(pair, `detectMatchPhase t=${t}`);
  const rs = restartStateAt(timeline, t);
  const frame = frameAt(timeline.frames || [], t);
  const contest = frame && frame.ball ? contestAt(timeline, t, frame) : null;
  const changes = possessionTimeline(timeline);
  const carrier = carrierTeamAt(changes, t);
  const unnamed = [];
  for (const det of Object.values(phases)) {
    if (det && det.unnamed_observation) unnamed.push(det.unnamed_observation);
  }
  return {
    t,
    // During a dead ball, any contest (separated or not), or a
    // ball-null frame, nobody possesses the ball AT THIS MOMENT —
    // possession_team is null, not the stale last carrier. (The
    // stale carrier is still available via carrierTeamAt for callers
    // that explicitly want "last known carrier", but the match
    // phase display must not present it as current possession.)
    possession_team: rs.kind === 'dead_ball' || contest || !frame || !frame.ball ? null : carrier,
    restart_kind: rs.kind,
    restart_team: rs.kind === 'dead_ball' || rs.kind === 'post_restart' ? rs.taking_team : null,
    contest: contest && !contest.blank ? { press_team: contest.press_team, shield_team: contest.shield_team } : null,
    phases,
    pair,
    asymmetric_ok: true,
    unnamed_observations: unnamed,
  };
}

// PHASE RECLASSIFICATION — DECIDED 2026-10-31 by Danny (T1
// resolved, overriding the earlier reading-only implementation).
// Principle: a pass's class must reflect its FUNCTION in the phase
// situation it was played in — survival vs chance creation vs
// shape-keeping vs counter opening — not just its zone. The file-61
// base class (analysis-modules/pass-classifier.js) is UNCHANGED and
// is always preserved as class_file61 for audit/comparability;
// reclassification lives ONLY here, in the brain layer, where phase
// lives. Upstream adoption into file 61 itself is a SEPARATE
// decision, not made here.
//
// reclassifyPassClass is the SINGLE OWNER of the mapping (an
// ordered rule table, first match wins). readPassThroughPhase calls
// it and adds the human-readable reading + risk acceptance. No other
// module may implement its own phase-class mapping.
// Inputs are measured only: file61Class (file-61 base), underPressure
// (nearest opponent <= 3 m, file-61 input), advancing (progress
// >= 10 m, file 50). Undefined pressure/advancing is treated as
// NOT measured (fail-closed: survival/counter rules need a true
// measurement, never an assumed false).
const PHASE_ZONE_OF_BASE = { 'build-up': 'build_up', progression: 'progression', 'final-third': 'final_third' };

export function reclassifyPassClass({ file61Class, underPressure, advancing }, phase) {
  const base = file61Class || null;
  const pressed = underPressure === true;
  const adv = advancing === true;
  const keep = (reason) => ({ class: base, class_file61: base, reclassified: false, reclass_reason: reason });
  const to = (cls, reason) => ({ class: cls, class_file61: base, reclassified: true, reclass_reason: reason });
  // 1. No base measured -> nothing to reclassify (never guess).
  if (!base) return { class: null, class_file61: null, reclassified: false, reclass_reason: 'no file-61 base class measured — nothing to reclassify' };
  // 2. Restart phases: dead-ball delivery is routine, not open-play function.
  if (phase === 'restart_taking' || phase === 'restart_defending' || phase === 'set_piece') {
    return keep('restart delivery — routine, class unchanged (dead ball, not open-play function)');
  }
  // 3. Contest phases: no possession yet, no phase class applies.
  if (phase === 'contest_press' || phase === 'contest_shield') {
    return keep('contest moment — no possession phase class applies, class unchanged');
  }
  // 4. Defensive phases on a pass event: the phase label itself is
  // wrong (a pass implies possession) — flag the mismatch, do NOT
  // reclassify on top of a bad label.
  if (phase === 'defensive_transition' || phase === 'defensive_organization') {
    return keep('mismatch: pass implies possession — defensive phase label is a detection mismatch, flag it, do not reclassify');
  }
  // 5. Phase unknown -> cannot reframe without a phase.
  if (!phaseLens(phase)) {
    return keep('phase unknown — cannot reframe without a phase, base preserved');
  }
  // 6. T1 ANCHOR (Danny's example, mandatory): non-advancing
  // final-third pass under pressure functions as SURVIVAL, not
  // chance creation — whatever its zone base was. Functional
  // classes (transition = window, escape = already survival) are
  // already function-determined and are not overridden.
  if (phase === 'final_third' && pressed && !adv && base !== 'transition' && base !== 'escape') {
    return to('escape', 'T1 anchor (Danny 2026-10-31): non-advancing final-third pass under pressure functions as survival, not chance creation');
  }
  // 7. Counter window: an advancing pass functions as a counter
  // opening, whatever its zone class. (The file-61 classifier never
  // emits transition for timeline data — no regain info in the
  // format — so chains phase knowledge is the more informed source
  // here; the base is still preserved as class_file61.)
  if (phase === 'attacking_transition' && adv && base !== 'transition' && base !== 'escape') {
    return to('transition', 'counter window: advancing pass functions as counter opening, whatever its zone class');
  }
  // 8. Non-advancing pass in the counter window does not open the counter.
  if (phase === 'attacking_transition' && !adv) {
    return keep('non-advancing pass in the counter window does not open the counter — base function preserved');
  }
  // 9. Advancing final-third pass attempts penetration — pressure
  // does not turn an advancing pass into survival.
  if (phase === 'final_third' && adv) {
    return keep('advancing final-third pass attempts penetration, not survival — base preserved');
  }
  // 10. Non-advancing final-third pass WITHOUT pressure is probing /
  // keeping, not survival — survival requires pressure.
  if (phase === 'final_third' && !adv && !pressed) {
    return keep('non-advancing final-third pass without pressure is probing/keeping, not survival — base preserved');
  }
  // 11. Transition is a window class (regain window), not a zone
  // class — a settled phase zone does not override it.
  if (base === 'transition') {
    return keep('transition is a window class, not a zone class — phase zone does not override it');
  }
  // 12. Escape is already survival (own-half pressed non-advancing
  // measured by file 61) — phase-independent, never overridden.
  if (base === 'escape') {
    return keep('escape is already survival measured by file 61 — phase-independent, base preserved');
  }
  // 13. Build-up circulation keeps shape, sterile by design.
  if (phase === 'build_up' && base === 'circulation') {
    return keep('build-up lateral pass keeps shape, sterile by design — not a failure, not an escape');
  }
  // 14. Own-third function agrees with build-up phase.
  if (phase === 'build_up' && base === 'build-up') {
    return keep('own-third function agrees with build-up phase');
  }
  // 15. Midfield advancing function agrees with progression phase.
  if (phase === 'progression' && base === 'progression') {
    return keep('midfield advancing function agrees with progression phase');
  }
  // 16. Non-advancing midfield pass recycles / keeps shape.
  if (phase === 'progression' && base === 'circulation') {
    return keep('non-advancing midfield pass recycles / keeps shape — base preserved');
  }
  // 17. Zone/phase disagreement: the file-61 zone scale (110 m) and
  // the chains phase scale (GSR 105 m, edges shifted up to 2.5 m)
  // disagree near zone edges. That is a scale artifact, not a
  // function change — the base measurement is preserved and the
  // disagreement is recorded, not resolved by guessing.
  if (PHASE_ZONE_OF_BASE[base] && PHASE_ZONE_OF_BASE[base] !== phase) {
    return keep(`zone/phase disagreement (${base} base vs ${phase} phase) near zone edges is a scale artifact (110 m vs 105 m) — base preserved, disagreement recorded`);
  }
  // 18. Fallback: no rule fires — base preserved, never guessed.
  return keep('no reclassification rule fires for this (base x phase x pressure x advancing) combination — base preserved');
}

// Read a pass through a phase lens. Returns BOTH classes: `class`
// is the PHASE-ADJUSTED class (THE pass class in chains outputs)
// and `class_file61` is the preserved base (audit/comparability).
// `reading` is the human-readable interpretation: the adjusted class
// in open play, or routine/unclassified/mismatch for the special
// phases. `reclassified` + `reclass_reason` record which rule fired.
export function readPassThroughPhase({ file61Class, underPressure, advancing }, phase) {
  const lens = phaseLens(phase);
  const r = reclassifyPassClass({ file61Class, underPressure, advancing }, phase);
  let reading;
  if (phase === 'restart_taking' || phase === 'restart_defending' || phase === 'set_piece') reading = 'routine';
  else if (phase === 'contest_press' || phase === 'contest_shield') reading = 'unclassified';
  else if (phase === 'defensive_transition' || phase === 'defensive_organization') reading = 'mismatch';
  else reading = r.class || 'unclassified';
  return {
    class: r.class,
    class_file61: r.class_file61,
    phase,
    risk_acceptance: lens ? lens.risk_acceptance : null,
    reading,
    reclassified: r.reclassified,
    reclass_reason: r.reclass_reason,
    explanation: r.reclassified
      ? `PHASE RECLASSIFIED (T1 decided 2026-10-31): ${r.class_file61} -> ${r.class}. ${r.reclass_reason}. Base preserved as class_file61.`
      : `class preserved (${r.class_file61}). ${r.reclass_reason}.`,
  };
}

// Phase transition chain, at PAIR level (Law 2): the allowed moves
// of the match pair + the measurable signal for each. '*' = either
// side unchanged. Signals are DERIVED from the same data (zone
// crossings, possession changes, events, window expiry, contest
// open/resolve), not observed directly.
export const PHASE_TRANSITIONS = [
  { from_pair: '(build_up, defensive_*)', signal: 'ball attackX crosses 36.7 upward (possession side)', to_pair: '(progression, defensive_*)' },
  { from_pair: '(progression, defensive_*)', signal: 'ball attackX crosses 73.3 upward (possession side)', to_pair: '(final_third, defensive_*)' },
  { from_pair: '(progression, defensive_*)', signal: 'ball attackX crosses 36.7 downward (possession side)', to_pair: '(build_up, defensive_*)' },
  { from_pair: '(final_third, defensive_*)', signal: 'ball attackX crosses 73.3 downward (possession side)', to_pair: '(progression, defensive_*)' },
  { from_pair: '(*, defensive_organization)', signal: 'open-play regain + advancing within 5 s (possession side)', to_pair: '(attacking_transition, defensive_transition)' },
  { from_pair: '(attacking_transition, defensive_transition)', signal: 'transition window expires (> 5 s)', to_pair: '(build_up | progression | final_third by zone, defensive_organization)' },
  { from_pair: '(build_up | progression | final_third, defensive_organization)', signal: 'possession lost (open play)', to_pair: '(defensive_transition, build_up | progression | final_third by zone) — sides flip: the loser enters its counterpress window' },
  { from_pair: '(defensive_transition, *)', signal: 'transition window expires (> 5 s)', to_pair: '(defensive_organization, *)' },
  { from_pair: 'any open-play pair', signal: 'stoppage event (out / goal)', to_pair: '(restart_taking, restart_defending) — dead ball, sides by restart role' },
  { from_pair: '(restart_taking, restart_defending)', signal: 'restart execution event (throw in / corner / penalty / goal kick / free kick) OR first open-play action when no execution was recorded (Law 3/4)', to_pair: '(build_up, defensive_organization) — restart -> build-up FIRST, never straight to a zone/transition phase' },
  { from_pair: '(build_up, defensive_organization) [post-restart]', signal: 'next event after the restart action (the switch)', to_pair: '(build_up | progression | final_third by zone, defensive_*) if retained; (defensive_transition, *) if lost immediately' },
  { from_pair: 'any open-play pair', signal: 'ball opened by a defensive action (header / tackle / block) + nobody within 3.0 m for >= 0.5 s', to_pair: '(contest_press, contest_shield) — loose ball, sides by closing/distances' },
  { from_pair: '(contest_press, contest_shield)', signal: 'a player gets within 3.0 m of the ball as nearest body (carrier established)', to_pair: '(build_up | progression | final_third | attacking_transition by zone+window, defensive_transition | defensive_organization by own loss time)' },
];

// Validate the Law 2 constraint over EVERY frame of a timeline (not
// just event times): returns counts, any violations (a violation is
// a detector bug — the run must report it, never hide it), and any
// unnamed observations (Law 5 learning log).
export function validatePairsOverTimeline(timeline) {
  const frames = [...(timeline.frames || [])].sort((a, b) => a.t - b.t);
  const pairCounts = {};
  const violations = [];
  const unnamed = [];
  let blankFrames = 0;
  for (const f of frames) {
    let match;
    try {
      match = detectMatchPhase(timeline, f.t);
    } catch (err) {
      violations.push({ t: f.t, error: String(err && err.message ? err.message : err) });
      continue;
    }
    const key = JSON.stringify(match.pair);
    pairCounts[key] = (pairCounts[key] || 0) + 1;
    if (Object.values(match.pair).every((p) => p === null)) blankFrames += 1;
    for (const o of match.unnamed_observations || []) unnamed.push(o);
  }
  return {
    frames_checked: frames.length,
    violations,
    violation_count: violations.length,
    pair_counts: pairCounts,
    blank_frames: blankFrames,
    unnamed_observations: unnamed,
  };
}

// Observed phase transitions across a timeline, sampled at each
// event time, at PAIR level. Each entry carries the signal inferred
// from the data change. A possession change between samples is
// reported AS a possession change — comparing two different teams'
// phases as a "zone crossing" was wrong (an earlier draft did
// exactly that) and is fixed here.
export function detectPhaseTransitions(timeline) {
  const events = sortedEvents(timeline);
  const out = [];
  let prev = null;
  for (const ev of events) {
    const match = detectMatchPhase(timeline, ev.t);
    const curKey = JSON.stringify(match.pair);
    if (prev !== null && curKey !== prev.key) {
      const prevPair = prev.pair;
      const curPair = match.pair;
      const prevVals = Object.values(prevPair);
      const curVals = Object.values(curPair);
      const prevBlank = prevVals.every((v) => v === null);
      const curBlank = curVals.every((v) => v === null);
      let signal;
      if (curBlank) signal = 'ball unknown at this moment — phase BLANK (blind gap, not a phase change)';
      else if (curVals.includes('restart_taking')) signal = 'stoppage/restart event';
      else if (prevVals.includes('restart_taking') && curVals.includes('build_up')) signal = 'restart -> build-up (Law 3/4): first open-play action after the restart';
      else if (prevVals.includes('restart_taking')) signal = 'first open-play action after restart';
      else if (curVals.includes('contest_press')) signal = 'ball opened after a defensive action — contest';
      else if (prevVals.includes('contest_press')) signal = 'contest resolved — carrier established';
      else if (match.possession_team !== prev.possession_team) signal = `possession change to ${match.possession_team} (pair ${JSON.stringify(prevPair)} -> ${JSON.stringify(curPair)})`;
      else if (!prevBlank && curVals.includes('defensive_transition') && prevVals.includes('defensive_organization')) signal = 'defensive side re-entered transition — a loss occurred between event samples (carrier flipped and flipped back between events; the event-time samples alone do not show when)';
      else if (prevVals.includes('attacking_transition') || prevVals.includes('defensive_transition')) signal = 'transition window expired';
      else if (curVals.includes('attacking_transition')) signal = 'possession regained + advancing within 5 s';
      else signal = 'ball zone crossing';
      out.push({ t: ev.t, from_pair: prevPair, to_pair: curPair, signal, signal_inference: 'derived from pair samples at event times' });
    }
    prev = { key: curKey, pair: match.pair, possession_team: match.possession_team, t: ev.t };
  }
  return out;
}
