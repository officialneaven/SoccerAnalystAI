// run-sample.js — validation runner: all four modules on the existing
// sample timeline (mu-bou-sample-buildup-10s.json). Writes
// sample-output.json next to this file and prints a summary.
// The real SoccerTrack timeline uses the same format, so it is a
// drop-in for these modules; nothing here depends on sample-only data.
// Usage: node run-sample.js [path-to-timeline.json]
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { analyzeShapes } from './shape-from-positions.js';
import { classifyPasses } from './pass-classifier.js';
import { analyzePressing } from './pressing-from-trajectory.js';
import { flagActions } from './action-flags.js';

const here = dirname(fileURLToPath(import.meta.url));
const timelinePath =
  process.argv[2] ||
  join(here, '..', 'viewer-3d', 'timelines', 'mu-bou-sample-buildup-10s.json');
const timeline = JSON.parse(readFileSync(timelinePath, 'utf8'));

const shapes = analyzeShapes(timeline);
const passes = classifyPasses(timeline);
const pressing = analyzePressing(timeline);
const flags = flagActions(timeline);

const output = {
  timeline: timelinePath,
  timeline_kind: timeline.meta?.kind || null,
  shapes,
  passes,
  pressing,
  flags,
};
writeFileSync(join(here, 'sample-output.json'), JSON.stringify(output, null, 2));

console.log('=== shape-from-positions (per phase, per team) ===');
for (const [phase, teams] of Object.entries(shapes.phases)) {
  for (const [team, s] of Object.entries(teams)) {
    console.log(
      `${phase} ${team}: frames=${s.frames_n} formation=${s.formation} lines=${JSON.stringify(s.line_counts_median)} width=${s.width_m} depth=${s.depth_m} compact=${s.compactness_m} restDef=${JSON.stringify(s.rest_defence)}${s.formation_note ? ' NOTE: ' + s.formation_note : ''}`,
    );
  }
}
console.log('shape notes:', shapes.notes);
console.log('\n=== pass-classifier ===');
for (const p of passes.passes) {
  console.log(
    `t=${p.event_t} ${p.passer}: class=${p.class}${p.subtype ? '/' + p.subtype : ''} success=${p.success} pressEscape=${p.flags.press_escape} inputs=${JSON.stringify(p.inputs)}${p.blank_reason ? ' BLANK: ' + p.blank_reason : ''}`,
  );
}
console.log('pass summary:', JSON.stringify(passes.summary, null, 2));
console.log('\n=== pressing-from-trajectory ===');
for (const e of pressing.episodes) {
  console.log(
    `${e.defender} ${e.start_t}-${e.end_t} (${e.frames_n}f): approach=${e.approach} decel=${e.decelerated} commitment=${e.commitment} ${e.coordinated ? 'coordinated' : 'solo'} outcome=${e.outcome} minDist=${e.min_dist_m}`,
  );
}
console.log('pressing summary:', JSON.stringify(pressing.summary, null, 2));
console.log('\n=== action-flags ===');
for (const r of flags.records) {
  console.log(
    `${r.action} t=${r.t} ${r.player}: flag=${r.flag} expectation="${r.expectation}" outcome=${JSON.stringify(r.outcome)}${r.blank_reason ? ' BLANK: ' + r.blank_reason : ''}`,
  );
}
console.log('flag summary:', JSON.stringify(flags.summary, null, 2));
console.log('\nWrote sample-output.json');
