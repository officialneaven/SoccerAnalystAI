// chain-of-evaluation.js — EVALUATION (the bridge between
// predictions and actions).
//
// Danny's pipeline order forbids jumping from predictions straight
// to actions: every option's predicted outcome must be EVALUATED
// against its expectation (file 54) first, and the evaluation must
// be written down. This module is that written step.
//
// What evaluation judges per option:
//   (a) credibility — is the success branch believable from current
//       evidence? From thought viability + conditions verdict:
//         high   = viability viable + gates GO
//         medium = viability viable + gates UNKNOWN, OR viability
//                  risky + gates GO
//         low    = viability risky + gates UNKNOWN, OR viability
//                  blocked, OR gates BLOCKED
//         (viability unknown -> unranked: cannot judge, BLANK ranking)
//   (b) phase fit — does the phase's risk acceptance favor this
//       option? Risky options fit high/highest phases and are
//       AGAINST low phases; safe (viable) options are neutral
//       everywhere; in set_piece no open-play option fits (routines
//       rule — every open-play option is 'mismatch').
//   (c) expectation check — the success branch BY CONSTRUCTION
//       meets the option's expectation (that is what the branch
//       means); what evaluation records is whether that success is
//       credible (a) and phase-fitting (b), NOT a second copy of
//       the expectation.
// Ranking (deterministic, stable within a tier = thought order):
//   tier 1: credibility high + fit fits/neutral
//   tier 2: credibility medium + fit fits/neutral
//   tier 3: credibility high/medium + fit against
//   tier 4: credibility low (any fit)
//   unranked: viability unknown (BLANK ranking, never chosen)
// The chosen action is the first ranked option; if none ranks,
// chosen is null with the reason. Phase fit moves a risky option
// between tiers 2 and 3 — it never overrides credibility (a risky
// option in the final third still ranks below a viable option;
// the phase promotes it past the low-phase penalty only).
// Divergence: when the thought carries a RECORDED choice (a real
// event), evaluation compares its chosen action with the recorded
// one. Agreement is recorded; DIVERGENCE is recorded and never
// hidden ("the model prefers X, the player chose Y" — the player
// is not declared wrong; the model may be wrong, or the player
// saw something the data does not show).

import { phaseLens } from './phase-of-play.js';

function credibilityOf(viability, gatesVerdict) {
  if (viability === 'unknown') return 'unranked';
  if (viability === 'viable' && gatesVerdict === 'GO') return 'high';
  if ((viability === 'viable' && gatesVerdict === 'UNKNOWN') || (viability === 'risky' && gatesVerdict === 'GO')) return 'medium';
  return 'low';
}

function phaseFitOf(option, phase) {
  const lens = phaseLens(phase);
  if (!lens) return 'neutral'; // phase unknown: no fit judgment either way
  // Dead-ball states are scripted (restart pair, or the legacy
  // 'set_piece' string): no open-play option fits there — routines rule.
  if (lens.risk_acceptance === 'scripted') return 'mismatch';
  const risk = lens.risk_acceptance;
  if (option.viability === 'risky') {
    if (risk === 'high' || risk === 'highest') return 'fits';
    if (risk === 'low') return 'against';
    return 'neutral';
  }
  return 'neutral'; // viable/blocked/unknown options are phase-neutral here
}

function tierOf(credibility, fit) {
  if (credibility === 'unranked') return null;
  if (credibility === 'high' && (fit === 'fits' || fit === 'neutral')) return 1;
  if (credibility === 'medium' && (fit === 'fits' || fit === 'neutral')) return 2;
  if ((credibility === 'high' || credibility === 'medium') && fit === 'against') return 3;
  if (fit === 'mismatch') return 4;
  return 4; // credibility low, any fit
}

export function evaluatePredictions(predictionSet, thought, gatesVerdict, recordedAction) {
  const phase = predictionSet.phase || null;
  const records = predictionSet.predictions.map((pred, index) => {
    const credibility = credibilityOf(pred.viability, gatesVerdict);
    const fit = phaseFitOf(pred, phase);
    const tier = tierOf(credibility, fit);
    return {
      option: pred.option,
      expectation: pred.expectation,
      viability: pred.viability,
      gates_verdict: gatesVerdict,
      credibility,
      phase,
      phase_fit: fit,
      tier,
      ranked: tier !== null,
      predicted_success: pred.success_chain[0] ? pred.success_chain[0].state : null,
      predicted_failure: pred.failure_chain[0] ? pred.failure_chain[0].state : null,
      rank_reason: tier === null
        ? 'unranked: viability unknown — success cannot be judged credible or not (BLANK ranking, never chosen)'
        : `tier ${tier}: credibility ${credibility} + phase fit ${fit}`,
      thought_order: index,
      epistemic: 'INFERRED',
    };
  });
  const ranked = records.filter((r) => r.ranked).sort((a, b) => (a.tier - b.tier) || (a.thought_order - b.thought_order));
  const chosen = ranked.length ? ranked[0].option : null;
  const chosenReason = ranked.length
    ? `chosen: ${ranked[0].option} (${ranked[0].rank_reason})`
    : 'no rankable option — no action chosen by evaluation (hold / wait is the implied outcome, not a chosen action)';
  const recorded = recordedAction || (thought && thought.decide ? thought.decide.choice : null);
  const divergence = recorded
    ? (chosen === null
      ? { type: 'no-choice', note: `evaluation chose nothing; recorded action was ${recorded}` }
      : chosen === recorded
        ? { type: 'agree', note: `evaluation agrees with the recorded action (${recorded})` }
        : { type: 'diverge', note: `evaluation prefers ${chosen}; recorded action was ${recorded} — model and player disagree here; the player is NOT declared wrong (the model may be wrong, or the player saw something the data does not show)` })
    : null;
  return {
    module: 'chain-of-evaluation',
    actor: predictionSet.actor,
    t: predictionSet.t,
    phase,
    options: records,
    chosen,
    chosen_reason: chosenReason,
    recorded_action: recorded || null,
    divergence,
    epistemic: 'INFERRED',
    epistemic_note: 'evaluation is a reconstruction: it ranks predicted branches by stated rules, it does not measure the player\'s real deliberation',
  };
}
