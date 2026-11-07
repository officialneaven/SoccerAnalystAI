// pipeline.js — THE AI BRAIN PIPELINE (Danny's order, no shortcuts).
//
//   definitions → conditions met → situation defined (framed by
//   phase of play) → prediction chains + options → EVALUATION →
//   actions → whole evaluation state → LOOP back into the next
//   situation.
//
// The four official chains, in order:
//   (1) chain of conditions — which conditions hold right now.
//   (2) chain of thought — from the met conditions, the situation
//       defined (framed by phase of play) and reasoned about.
//   (3) chain of predictions — each option gets a prediction CHAIN
//       of subsequent states (success branch + failure branch),
//       never a single prediction.
//   (4) chain of actions — from the EVALUATION, an action is chosen
//       and executed, producing the whole evaluation state.
// Evaluation is the bridge between (3) and (4): no jump from
// predictions to actions without a written evaluation step.
// The whole evaluation state is NOT an endpoint: it is the input
// of the next loop (the next thought perceives the new situation).
// The loop runs at EVERY decision point (every event), not once
// per match.
//
// Each pipeline link records: input, output, entry conditions, and
// what is BLANK when data is missing (see the iteration objects).
// Thought/prediction nodes inferred from tracking are INFERRED, as
// in the previous sprint — the pipeline does not upgrade them.
//
// Note on recomputation: buildThoughtsForTimeline and buildChains
// each build their own snapshots internally (pure functions of the
// timeline, so no divergence is possible). The pipeline builds one
// more snapshot per iteration for predictions. This is runner-level
// repetition, not two definitions of one quantity.

import { buildThoughtsForTimeline } from './chain-of-thought.js';
import { buildChains } from './chain-of-actions.js';
import { buildPredictionsForThought } from './chain-of-predictions.js';
import { evaluatePredictions } from './chain-of-evaluation.js';
import { buildSnapshot } from './common.js';
import { detectMatchPhase, detectPhaseTransitions, validatePairsOverTimeline, readPassThroughPhase } from './phase-of-play.js';
// File-61 base pass classes are REUSED from analysis-modules (one
// source, never recomputed here); phase reclassification (T1) is
// applied on top via readPassThroughPhase. The pipeline is the
// first production consumer of the adjusted class: before T1, no
// chains module read a pass class at all (readPassThroughPhase was
// test-only), so there is no second consumer to keep consistent.
import { classifyPasses } from '../analysis-modules/pass-classifier.js';

export const PIPELINE_ORDER = [
  'definitions (DEFINITIONS.md + phase catalog)',
  'chain of conditions (which conditions hold right now)',
  'chain of thought (situation defined, framed by phase of play)',
  'chain of predictions (one prediction chain per option)',
  'evaluation (bridge: predicted outcomes judged against expectations)',
  'chain of actions (chosen action executed)',
  'whole evaluation state (loop input for the next situation)',
];

export function runPipeline(timeline) {
  const events = [...(timeline.events || [])].sort((a, b) => a.t - b.t);
  const thoughts = buildThoughtsForTimeline(timeline);
  const actions = buildChains(timeline);
  const transitions = detectPhaseTransitions(timeline);
  // File-61 base classes, keyed by event time + passer (the
  // classifier's own record identity). Non-pass events have no
  // record and get pass_class null — never a guessed class.
  const passClassByKey = new Map(
    classifyPasses(timeline).passes.map((p) => [`${p.event_t}|${p.passer}`, p]),
  );

  // Law 2 validation over EVERY frame (not just event times): a
  // duplicate pair anywhere is a detector bug and must be reported.
  const pairValidation = validatePairsOverTimeline(timeline);

  const phasesAtEvents = events.map((ev) => {
    const match = detectMatchPhase(timeline, ev.t);
    const phases = {};
    for (const [team, det] of Object.entries(match.phases)) {
      phases[team] = det && det.phase ? det.phase : null;
    }
    return {
      t: ev.t,
      actor: ev.player,
      action: ev.action,
      possession_team: match.possession_team,
      match_phases: phases,
      // Law 2: the match-level asymmetric pair is the primary phase
      // object; per-team labels are its components.
      match_pair: match.pair,
      pair_asymmetric_ok: match.asymmetric_ok,
      restart_kind: match.restart_kind,
      restart_team: match.restart_team,
      contest: match.contest,
    };
  });

  const iterations = events.map((ev, i) => {
    const node = actions.nodes[i];
    const thought = thoughts[i];
    const snap = buildSnapshot(timeline, ev.t, ev.player);
    const predictions = buildPredictionsForThought(thought, snap);
    const recorded = thought.decide.choice_source === 'RECORDED' ? thought.decide.choice : null;
    const evaluation = evaluatePredictions(predictions, thought, node.entry_conditions.verdict, recorded);
    const nextThought = thoughts[i + 1] || null;

    // Pass class (T1): the PHASE-ADJUSTED class is THE class in
    // chains outputs; the file-61 base stays alongside for audit.
    // Phase used = the passer's OWN team phase at the event (Law 1:
    // identified from the passer's own data, never mirrored).
    // Pressure/advancing come from the classifier's own measured
    // inputs — never re-derived here.
    const passRec = passClassByKey.get(`${ev.t}|${ev.player}`) || null;
    const pass_class = passRec
      ? {
          ...readPassThroughPhase(
            {
              file61Class: passRec.class,
              underPressure: passRec.inputs ? passRec.inputs.under_pressure : undefined,
              advancing: passRec.inputs ? passRec.inputs.advancing : undefined,
            },
            snap.phase,
          ),
          base_inputs: passRec.inputs
            ? {
                under_pressure: passRec.inputs.under_pressure,
                advancing: passRec.inputs.advancing,
                zone: passRec.inputs.zone,
              }
            : null,
          base_blank_reason: passRec.blank_reason || null,
          base_success: passRec.success ?? null,
        }
      : null;

    // Whole evaluation state: chosen vs recorded, actual vs
    // predicted, and the loop input for the next iteration.
    let match;
    if (node.flag === 'success') match = 'actual outcome matches the predicted SUCCESS branch';
    else if (node.flag === 'failed') match = 'actual outcome matches the predicted FAILURE branch';
    else match = 'actual outcome BLANK — cannot judge against either predicted branch';
    const chosenPred = evaluation.chosen
      ? predictions.predictions.find((p) => p.option === evaluation.chosen)
      : null;
    const evaluationState = {
      chosen_action: evaluation.chosen,
      recorded_action: node.action,
      agreement: evaluation.divergence ? evaluation.divergence.type : null,
      agreement_note: evaluation.divergence ? evaluation.divergence.note : null,
      actual_outcome: node.outcome,
      actual_flag: node.flag,
      predicted_outcome_for_chosen: chosenPred ? chosenPred.success_chain[0].state : null,
      match,
      next_situation: nextThought ? nextThought.interpret.situation : null,
      loop_note: nextThought
        ? 'this evaluation state becomes the next loop input: the next thought perceives the new situation'
        : 'last event — no next loop iteration in this timeline',
    };

    return {
      index: i,
      event: { t: ev.t, player: ev.player, action: ev.action },
      // Link 0 — phase (FIRST input to every chain). The pair is
      // primary (Law 2); the actor-team label is its component.
      phase: {
        actor_team_phase: snap.phase,
        actor_team_phase_source: snap.phase_source,
        actor_team_phase_detected: snap.phase_detected,
        match_possession_team: phasesAtEvents[i].possession_team,
        match_phases: phasesAtEvents[i].match_phases,
        match_pair: phasesAtEvents[i].match_pair,
        pair_asymmetric_ok: phasesAtEvents[i].pair_asymmetric_ok,
      },
      // Pass class (T1) — attached at the phase link: the adjusted
      // class is THE class; class_file61 is preserved inside it.
      pass_class,
      // Link 1 — conditions.
      conditions: node.entry_conditions,
      // Link 2 — thought (situation defined through the phase lens).
      thought,
      // Link 3 — predictions (one chain per option).
      predictions,
      // Bridge — evaluation.
      evaluation,
      // Link 4 — action (executed, recorded).
      action_node: node,
      // Whole evaluation state -> next loop input.
      evaluation_state: evaluationState,
    };
  });

  const phasesPresent = new Set();
  for (const it of iterations) {
    if (it.phase.actor_team_phase) phasesPresent.add(it.phase.actor_team_phase);
    for (const p of Object.values(it.phase.match_phases)) if (p) phasesPresent.add(p);
  }
  const divergenceTypes = {};
  for (const it of iterations) {
    const t = it.evaluation_state.agreement || 'none';
    divergenceTypes[t] = (divergenceTypes[t] || 0) + 1;
  }
  // T1: which passes changed class under phase reclassification.
  const passClassIterations = iterations.filter((it) => it.pass_class);
  const passClassChanges = passClassIterations
    .filter((it) => it.pass_class.reclassified)
    .map((it) => ({
      t: it.event.t,
      passer: it.event.player,
      base: it.pass_class.class_file61,
      adjusted: it.pass_class.class,
      phase: it.pass_class.phase,
      rule: it.pass_class.reclass_reason,
    }));

  return {
    module: 'pipeline',
    pipeline_order: PIPELINE_ORDER,
    timeline_kind: timeline.meta?.kind || null,
    phases_at_events: phasesAtEvents,
    phase_transitions: transitions,
    pair_validation: pairValidation,
    iterations,
    chains: actions.chains,
    nodes: actions.nodes,
    thoughts,
    summary: {
      events: events.length,
      iterations: iterations.length,
      chains: actions.chains.length,
      phases_present: [...phasesPresent].sort(),
      phase_transitions: transitions.length,
      gates: {
        go: actions.nodes.filter((n) => n.entry_conditions.verdict === 'GO').length,
        blocked: actions.nodes.filter((n) => n.entry_conditions.verdict === 'BLOCKED').length,
        unknown: actions.nodes.filter((n) => n.entry_conditions.verdict === 'UNKNOWN').length,
      },
      flags: actions.summary.flags,
      evaluation_agreement: divergenceTypes,
      pass_class_changes: {
        total_passes: passClassIterations.length,
        reclassified: passClassChanges.length,
        changes: passClassChanges,
      },
    },
  };
}
