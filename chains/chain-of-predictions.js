// chain-of-predictions.js — CHAIN OF PREDICTIONS (the third chain).
//
// For EVERY option the thought step evaluated, this module builds a
// PREDICTION CHAIN: a sequence of predicted states, not a single
// prediction. Each option gets TWO branches:
//   success_branch: states if the option's expectation is met.
//   failure_branch: states if it is not.
// Each branch has at most 2 states (DEPTH_LIMIT): the option's
// immediate outcome, then the next situation that follows from it.
// Deeper chains compound uncertainty without new evidence, so the
// depth limit is a stated rule, not a tuning choice.
//
// NO NUMERIC PROBABILITIES anywhere. There is no calibrated model
// behind a number, so a number would be invented precision. Branch
// credibility comes from the thought's viability verdict + the
// conditions verdict (used by the evaluation module), never from a
// made-up percentage. Every predicted state is INFERRED.
//
// Predicted states are built ONLY from the CURRENT snapshot (plus
// the option's expectation) — never from future frames. A prediction
// that peeked at the next event would not be a prediction. The
// predicted receiver for a pass is the nearest teammate to the actor
// (PROVISIONAL assumption, stated on the state) — the thought step
// does not identify a receiver, so the prediction step must state
// its assumption instead of hiding it.

import { dist2D, round2, CONTROL_REACH_M } from './common.js';

// Maximum states per branch. PROVISIONAL depth rule: outcome state +
// next-situation state. A third state would be a prediction about a
// prediction about a prediction — uncertainty compounds, evidence does not.
export const DEPTH_LIMIT = 2;

function state(step, description, actor, team, requires, note) {
  return { step, state: description, actor: actor || null, team: team || null, requires, note: note || '', epistemic: 'INFERRED' };
}

// Receiver pressure NOW (from the current frame): nearest opponent
// distance to a given teammate position. Used for the predicted next
// situation after a successful pass — a current-frame measurement,
// not a future read.
function pressureAt(snapshot, x, z) {
  let best = null;
  for (const o of snapshot.opponents) {
    const d = dist2D(x, z, o.x, o.z);
    if (best === null || d < best) best = d;
  }
  return best === null ? null : round2(best);
}

function predictForOption(option, snapshot) {
  const actor = snapshot.actor;
  const team = actor ? actor.team : null;
  const zone = snapshot.zone || 'unknown-zone';
  const receiver = snapshot.nearestTeammate
    ? { id: snapshot.nearestTeammate.player.id, x: snapshot.nearestTeammate.player.x, z: snapshot.nearestTeammate.player.z }
    : null;
  const receiverPressure = receiver ? pressureAt(snapshot, receiver.x, receiver.z) : null;
  const common = {
    option: option.action,
    expectation: option.expectation,
    viability: option.viability,
    phase: snapshot.phase || null,
    epistemic: 'INFERRED',
    epistemic_note: 'predicted states are reconstructions from the current snapshot, not future reads; no numeric probabilities (no calibrated model)',
  };

  switch (option.action) {
    case 'pass': {
      const recvNote = receiver
        ? `predicted receiver = nearest teammate ${receiver.id} (PROVISIONAL assumption — thought does not identify a receiver)`
        : 'no teammate in frame — predicted receiver unknown';
      return {
        ...common,
        success_chain: [
          state(1, 'ball reaches a teammate within control reach', actor ? actor.id : null, team, ['has_ball', 'receiver_exists'], `expectation met: ball within ${CONTROL_REACH_M} m of a teammate. ${recvNote}`),
          state(2, receiver ? `receiver ${receiver.id} becomes carrier in ${zone} (pressure now ${receiverPressure === null ? 'unknown' : receiverPressure + ' m'})` : 'a teammate becomes carrier', receiver ? receiver.id : null, team, ['receiver_exists'], 'next situation: new carrier, new thought loop starts here'),
        ],
        failure_chain: [
          state(1, 'pass cut or intercepted — ball nearest an opponent', null, null, ['has_ball'], 'expectation missed: ball does not reach a teammate'),
          state(2, 'opponent becomes carrier — possession changes, passer team phase flips to defensive_transition (if within 5 s)', null, null, ['carrier_is_opponent'], 'next situation: defending team must counterpress or organize'),
        ],
      };
    }
    case 'dribble':
    case 'drive': {
      return {
        ...common,
        success_chain: [
          state(1, 'carrier keeps the ball within control reach and acts next', actor ? actor.id : null, team, ['has_ball'], 'expectation met (PROVISIONAL dribble expectation)'),
          state(2, `carrier advances in ${zone} with the initiative`, actor ? actor.id : null, team, ['space_ahead'], 'next situation: carrier again, one step further'),
        ],
        failure_chain: [
          state(1, 'tackled or dispossessed — ball nearest an opponent', null, null, ['has_ball'], 'expectation missed'),
          state(2, 'tackler out of the play is NOT the story here — the carrier is beaten and the opponent team has the ball', null, null, [], 'next situation: possession lost'),
        ],
      };
    }
    case 'cross': {
      return {
        ...common,
        success_chain: [
          state(1, 'ball reaches a teammate in the box', null, team, ['has_ball'], 'expectation met (file 54 early-cross main flag)'),
          state(2, 'teammate in the box becomes carrier — shot opportunity situation', null, team, ['teammates_in_box'], 'next situation: chance creation, not buildup'),
        ],
        failure_chain: [
          state(1, 'cleared by a defender or claimed by the GK', null, null, ['has_ball'], 'expectation missed'),
          state(2, 'ball with the defending team — phase flips for the crossing team', null, null, [], 'next situation: defending team builds or counters'),
        ],
      };
    }
    case 'shot': {
      return {
        ...common,
        success_chain: [
          state(1, 'shot quality meets the model (xGoT >= xG) — HYPOTHETICAL: quality is unmeasurable from tracking', actor ? actor.id : null, team, ['has_ball'], 'expectation met by construction of the branch — NOT a measured claim (no xG/xGoT in data)'),
          state(2, 'GK save / goal / rebound situation', null, null, [], 'next situation: set piece or open play from the rebound, depending on the outcome'),
        ],
        failure_chain: [
          state(1, 'shot off target or blocked — quality below the model', actor ? actor.id : null, team, ['has_ball'], 'expectation missed'),
          state(2, 'ball dead or with the defending team (goal kick / clearance)', null, null, [], 'next situation: defending team restarts'),
        ],
      };
    }
    case 'tackle': {
      return {
        ...common,
        success_chain: [
          state(1, 'tackler himself becomes the carrier within 1.0 s', actor ? actor.id : null, team, ['ball_within_tackle_reach', 'carrier_is_opponent'], 'expectation met (file 34 effective definition)'),
          state(2, 'tackling team in possession — attacking_transition if advancing within 5 s', actor ? actor.id : null, team, [], 'next situation: counter window opens'),
        ],
        failure_chain: [
          state(1, 'tackle missed — tackler beaten, out of the play for 1–3 beats', actor ? actor.id : null, team, ['ball_within_tackle_reach'], 'expectation missed'),
          state(2, 'carrier continues — space opens behind the beaten tackler', null, null, [], 'next situation: defending team must cover'),
        ],
      };
    }
    case 'press': {
      return {
        ...common,
        success_chain: [
          state(1, 'presser himself wins the ball', actor ? actor.id : null, team, ['carrier_within_press_radius', 'carrier_is_opponent'], 'expectation met (file 34 effective definition)'),
          state(2, 'pressing team in possession high up the pitch', actor ? actor.id : null, team, [], 'next situation: high regain, immediate attack'),
        ],
        failure_chain: [
          state(1, 'pressed past — carrier plays through the press', null, null, ['carrier_within_press_radius'], 'expectation missed (bypassed: nearest presser only, file 34)'),
          state(2, 'space behind the bypassed presser', null, null, [], 'next situation: cover or second presser must act'),
        ],
      };
    }
    case 'header': {
      return {
        ...common,
        success_chain: [
          state(1, 'ball reaches a teammate or clears danger', actor ? actor.id : null, team, ['ball_within_head_reach'], 'expectation met (PROVISIONAL header expectation — no flag definition)'),
          state(2, 'teammate carrier or ball cleared to safety', null, team, [], 'next situation: possession kept or danger cleared'),
        ],
        failure_chain: [
          state(1, 'header falls to an opponent', null, null, ['ball_within_head_reach'], 'expectation missed'),
          state(2, 'opponent becomes carrier — possession changes', null, null, [], 'next situation: defending team must react'),
        ],
      };
    }
    case 'receive':
    case 'control': {
      return {
        ...common,
        success_chain: [
          state(1, 'ball controlled within control reach', actor ? actor.id : null, team, ['ball_incoming'], 'expectation met (PROVISIONAL)'),
          state(2, 'receiver becomes carrier', actor ? actor.id : null, team, [], 'next situation: new carrier, new thought loop'),
        ],
        failure_chain: [
          state(1, 'heavy touch — ball loose and contested', actor ? actor.id : null, team, ['ball_incoming'], 'expectation missed'),
          state(2, 'loose ball — nearest body decides possession', null, null, [], 'next situation: duel for the loose ball'),
        ],
      };
    }
    case 'goalkeeper_hold':
    case 'goalkeeper_come_out': {
      return {
        ...common,
        success_chain: [
          state(1, option.action === 'goalkeeper_hold' ? 'GK stays set and claims or parries the next ball into the box' : 'GK reaches the ball before any attacker', actor ? actor.id : null, team, ['is_goalkeeper'], 'expectation met (PROVISIONAL GK expectation)'),
          state(2, 'GK in possession — distribution situation', actor ? actor.id : null, team, [], 'next situation: GK distribution, build-up restarts'),
        ],
        failure_chain: [
          state(1, option.action === 'goalkeeper_hold' ? 'cross unclaimed — ball drops in the box' : 'beaten GK leaves an open goal', actor ? actor.id : null, team, ['is_goalkeeper'], 'expectation missed'),
          state(2, 'goalmouth danger — defenders must cover', null, null, [], 'next situation: emergency defending'),
        ],
      };
    }
    case 'contain': {
      return {
        ...common,
        success_chain: [
          state(1, 'carrier does not advance past the defender', actor ? actor.id : null, team, [], 'expectation met (PROVISIONAL containment expectation, unmeasured)'),
          state(2, 'shape held — carrier forced sideways or backward', null, team, [], 'next situation: contained attack, no breakthrough'),
        ],
        failure_chain: [
          state(1, 'carrier beats the defender', null, null, [], 'expectation missed'),
          state(2, 'defender beaten — cover must arrive', null, null, [], 'next situation: broken line, recovery run'),
        ],
      };
    }
    default: {
      // Generic fallback for options without a specific template
      // (run_into_space, hold_shape, ...): chains still built, but
      // marked generic so they are never mistaken for a modeled chain.
      return {
        ...common,
        success_chain: [
          state(1, `option ${option.action} meets its expectation`, actor ? actor.id : null, team, [], 'generic template — no option-specific model exists yet'),
          state(2, 'situation continues from the option outcome', null, team, [], 'generic next situation'),
        ],
        failure_chain: [
          state(1, `option ${option.action} misses its expectation`, actor ? actor.id : null, team, [], 'generic template'),
          state(2, 'situation continues from the missed outcome', null, null, [], 'generic next situation'),
        ],
      };
    }
  }
}

// Build prediction chains for every option in a thought. Blocked and
// unknown-viability options still get chains (marked with their
// viability) — the EVALUATION step decides they are not chosen;
// the prediction step does not hide them.
export function buildPredictionsForThought(thought, snapshot) {
  const predictions = (thought.evaluate || []).map((option) => {
    const pred = predictForOption(option, snapshot);
    for (const branch of [pred.success_chain, pred.failure_chain]) {
      if (branch.length > DEPTH_LIMIT) branch.length = DEPTH_LIMIT;
    }
    return pred;
  });
  return { module: 'chain-of-predictions', actor: thought.actor, t: thought.t, phase: snapshot.phase || null, predictions, depth_limit: DEPTH_LIMIT };
}
