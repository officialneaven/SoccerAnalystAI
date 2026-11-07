// run-chains.js — CLI for the brain pipeline (pipeline.js).
//
// Usage: node run-chains.js [path-to-timeline.json]
// Output: chains-output-<timeline-basename>.json next to this file.
// Print order is deliberate: PHASE FIRST (phase is the first input
// to every chain), then the phase transitions, then one full loop
// iteration per decision point (event), in Danny's pipeline order:
// conditions -> thought -> predictions -> EVALUATION -> action ->
// whole evaluation state -> loop into the next situation.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, basename } from 'node:path';
import { runPipeline } from './pipeline.js';

const here = dirname(fileURLToPath(import.meta.url));
const timelinePath =
  process.argv[2] ||
  join(here, '..', 'viewer-3d', 'timelines', 'soccertrack-117093-real-cross-header-shot.json');
const timeline = JSON.parse(readFileSync(timelinePath, 'utf8'));
const result = runPipeline(timeline);

const outName = `chains-output-${basename(timelinePath, '.json')}.json`;
writeFileSync(join(here, outName), JSON.stringify({
  timeline: timelinePath,
  timeline_kind: result.timeline_kind,
  pipeline_order: result.pipeline_order,
  phases_at_events: result.phases_at_events,
  phase_transitions: result.phase_transitions,
  pair_validation: result.pair_validation,
  iterations: result.iterations,
  chains: result.chains,
  nodes: result.nodes,
  thoughts: result.thoughts,
  summary: result.summary,
}, null, 2));

console.log(`=== BRAIN PIPELINE: ${timelinePath} (${result.timeline_kind || 'no kind'}) ===`);
console.log(`events: ${result.summary.events}, chains: ${result.summary.chains}, phases present: ${result.summary.phases_present.join(', ') || 'none'}`);
console.log(`gates: GO ${result.summary.gates.go}, BLOCKED ${result.summary.gates.blocked}, UNKNOWN ${result.summary.gates.unknown}`);
console.log(`flags: success ${result.summary.flags.success}, failed ${result.summary.flags.failed}, BLANK ${result.summary.flags.blank}`);
console.log(`evaluation agreement: ${JSON.stringify(result.summary.evaluation_agreement)}`);
console.log(`pass classes (T1): ${result.summary.pass_class_changes.total_passes} passes, ${result.summary.pass_class_changes.reclassified} reclassified`);
for (const c of result.summary.pass_class_changes.changes) {
  console.log(`  RECLASSIFIED t=${c.t} ${c.passer}: ${c.base} -> ${c.adjusted} [${c.phase}] — ${c.rule}`);
}
console.log('');
console.log('=== PHASE TIMELINE (printed FIRST — phase is the first input to every chain) ===');
console.log('Phase is a MATCH-LEVEL ASYMMETRIC PAIR (Law 2): state_A != state_B always. Per-team labels are components of the pair.');
for (const p of result.phases_at_events) {
  console.log(`t=${p.t} ${p.actor} ${p.action}: pair=${JSON.stringify(p.match_pair)} (possession=${p.possession_team}, restart=${p.restart_kind}${p.restart_team ? '/' + p.restart_team : ''})`);
}
console.log('');
console.log('=== LAW 2 VALIDATION (pair checked at EVERY frame, not just event times) ===');
if (result.pair_validation) {
  const v = result.pair_validation;
  console.log(`frames checked: ${v.frames_checked}, violations (duplicate pairs): ${v.violation_count}, blank frames: ${v.blank_frames}, unnamed observations: ${v.unnamed_observations.length}`);
  for (const [pair, count] of Object.entries(v.pair_counts)) console.log(`  pair ${pair}: ${count} frames`);
  for (const viol of v.violations) console.log(`  VIOLATION: ${JSON.stringify(viol)}`);
  for (const o of v.unnamed_observations.slice(0, 5)) console.log(`  UNNAMED: ${JSON.stringify(o).slice(0, 220)}`);
}
console.log('');
console.log('=== PHASE TRANSITIONS (observed at event times, pair level) ===');
if (result.phase_transitions.length === 0) console.log('(none observed at event times)');
for (const tr of result.phase_transitions) {
  console.log(`t=${tr.t}: ${JSON.stringify(tr.from_pair)} -> ${JSON.stringify(tr.to_pair)} [${tr.signal}]`);
}
console.log('');
for (const it of result.iterations) {
  const n = it.action_node;
  console.log(`--- LOOP ${it.index} t=${it.event.t} ${it.event.player} ${it.event.action} ---`);
  console.log(`  PHASE: actor-team=${it.phase.actor_team_phase} (source: ${it.phase.actor_team_phase_source}) | pair=${JSON.stringify(it.phase.match_pair)} (asymmetric_ok=${it.phase.pair_asymmetric_ok})`);
  if (it.pass_class) console.log(`  PASS CLASS (T1): base ${it.pass_class.class_file61} -> adjusted ${it.pass_class.class} (reclassified=${it.pass_class.reclassified}) — ${it.pass_class.reclass_reason}`);
  console.log(`  (1) CONDITIONS: ${n.entry_conditions.verdict} — ${n.entry_conditions.reason}`);
  for (const b of n.entry_conditions.blocking) {
    console.log(`      BLOCKING: ${b.condition} measured=${JSON.stringify(b.measured)} threshold=${b.threshold}`);
  }
  console.log(`  (2) THOUGHT [${it.thought.epistemic}]: ${it.thought.interpret.situation}`);
  console.log(`      decide: ${it.thought.decide.choice} (${it.thought.decide.choice_source}) — ${it.thought.decide.why}`);
  console.log(`  (3) PREDICTIONS (one chain per option, depth <= 2, INFERRED, no probabilities):`);
  for (const p of it.predictions.predictions) {
    console.log(`      option ${p.option} [viability ${p.viability}]: SUCCESS -> ${p.success_chain[0].state} | then ${p.success_chain[1] ? p.success_chain[1].state : '(end)'} || FAILURE -> ${p.failure_chain[0].state}`);
  }
  console.log(`  (BRIDGE) EVALUATION: chosen=${it.evaluation.chosen} — ${it.evaluation.chosen_reason}`);
  for (const o of it.evaluation.options) {
    console.log(`      rank ${o.tier === null ? 'UNRANKED' : 'tier ' + o.tier}: ${o.option} (credibility ${o.credibility}, phase fit ${o.phase_fit}) — ${o.rank_reason}`);
  }
  if (it.evaluation.divergence) console.log(`      DIVERGENCE: ${it.evaluation.divergence.type} — ${it.evaluation.divergence.note}`);
  console.log(`  (4) ACTION: expectation: ${n.expectation}`);
  console.log(`      outcome: ${JSON.stringify(n.outcome).slice(0, 200)} | flag: ${n.flag}`);
  console.log(`      link: ${n.link.type}${n.link.next_id ? ' -> ' + n.link.next_id + ` (taken: ${n.link.taken_branch})` : ''}`);
  console.log(`  (WHOLE EVALUATION STATE): chosen=${it.evaluation_state.chosen_action}, recorded=${it.evaluation_state.recorded_action}, agreement=${it.evaluation_state.agreement}`);
  console.log(`      match: ${it.evaluation_state.match}`);
  console.log(`      LOOP: ${it.evaluation_state.loop_note}${it.evaluation_state.next_situation ? ' — next situation: ' + it.evaluation_state.next_situation : ''}`);
  console.log('');
}
for (const c of result.chains) {
  console.log(`chain ${c.id}: ${c.nodes.join(' -> ')} | ${c.start_t}-${c.end_t}s | end: ${c.end_reason} | teams: ${c.teams.join(',')} | branches at: ${c.branch_points.join(',') || 'none'}`);
}
console.log(`\nWrote ${outName}`);
