// L4 diagnosis: Q1 offside-by-role (instrumented L4), Q2 throw-in-by-path +
// touchline play (L4 vs pre), Q3 isolated Part 2 (pre + taper only).
// Reads live engine NEVER: all runs use scratch copies under this cycle dir.
// Config identical to measure-l4-ab.ts.
import { Sim as SimL4 } from '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-offball-l4-2026-11-04/scratch-l4-instr/src/sim.ts';
import { Sim as SimPre } from '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-offball-l4-2026-11-04/scratch-pre/src/sim.ts';
import { Sim as SimP2 } from '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-offball-l4-2026-11-04/scratch-p2only/src/sim.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts';

const f = loadFixture('/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json');
const gkNames = [...f.home.players, ...f.away.players].filter((p: any) => p.position === 'GK').map((p: any) => p.name);
const isToGK = (e: any) => (e.type === 'pass' || e.type === 'pass_failed') && gkNames.some((n: string) => (e.detail ?? '').includes(`to ${n}`));

function leadYOf(e: any): number | null {
  if (typeof e.leadY === 'number' && Number.isFinite(e.leadY)) return e.leadY;
  const m = (e.detail ?? '').match(/lead=\((-?[\d.]+),(-?[\d.]+)\)/);
  if (m) return parseFloat(m[2]);
  if (typeof e.y === 'number') return e.y;
  return null;
}
const nearTouch = (y: number | null) => y !== null && (y <= 5 || y >= 63);

function failMode(e: any): string {
  const d: string = e.detail ?? '';
  if (d.includes('ball out of play')) return 'OOB';
  if (e.interceptedBy) return 'INTERCEPTED';
  if (d.includes("didn't reach")) return 'NOT_REACHED';
  if (d.includes('first touch lost')) return 'CONTROL_LOST';
  if (d.includes('err=')) return 'KICK_FAILED';
  return 'OTHER';
}

function analyze(build: string, seed: number, r: any) {
  const evs = r.events;
  const cnt: Record<string, number> = {};
  for (const e of evs) cnt[e.type] = (cnt[e.type] || 0) + 1;
  // Q1: offside by role (only instrumented L4 carries role/runKind/pos)
  const offRole: Record<string, number> = {};
  const offCross: Record<string, number> = {};
  const offPos: Record<string, number> = {};
  let offUnknown = 0;
  for (const e of evs.filter((x: any) => x.type === 'offside')) {
    const m = (e.detail ?? '').match(/role=(\S+) runKind=(\S+) pos=(\S+)/);
    if (!m) { offUnknown++; continue; }
    const [, role, runKind, pos] = m;
    offRole[role] = (offRole[role] || 0) + 1;
    offCross[`${role}/${runKind}`] = (offCross[`${role}/${runKind}`] || 0) + 1;
    offPos[pos] = (offPos[pos] || 0) + 1;
  }
  // Q2: throw-in by path (detail prefix is the classifier; startRestart
  // detail comes straight from the takeThrowIn call site).
  const tiPath: Record<string, number> = {};
  const tiPred: Record<string, number> = {};
  const tiUnknownDetails: string[] = [];
  const tiPassNoPf: string[] = [];
  evs.forEach((e: any, i: number) => {
    if (e.type !== 'throw_in') return;
    const d: string = e.detail ?? '';
    const pred = i > 0 ? evs[i - 1] : null;
    if (d.startsWith('after pass out by')) {
      const withPf = !!pred && pred.type === 'pass_failed' && (pred.detail ?? '').includes('ball out of play');
      tiPath[withPf ? 'PASS_FLIGHT_WITH_PF' : 'PASS_FLIGHT_NO_PF'] = (tiPath[withPf ? 'PASS_FLIGHT_WITH_PF' : 'PASS_FLIGHT_NO_PF'] || 0) + 1;
      if (!withPf) tiPassNoPf.push(`pred=${pred ? pred.type + ':' + (pred.detail ?? '').slice(0, 60) : 'NONE'}`);
    } else if (d.startsWith('deflected out by tackle')) {
      tiPath['TACKLE_DEFLECT'] = (tiPath['TACKLE_DEFLECT'] || 0) + 1;
      const k = pred ? pred.type : 'NONE';
      tiPred[k] = (tiPred[k] || 0) + 1;
    } else {
      tiPath['UNKNOWN'] = (tiPath['UNKNOWN'] || 0) + 1;
      tiUnknownDetails.push(d);
      const k = pred ? pred.type : 'NONE';
      tiPred[k] = (tiPred[k] || 0) + 1;
    }
  });
  // Touchline play: pass attempts (pass + pass_failed) with lead near touchline
  let tlAtt = 0, att = 0, noLead = 0;
  for (const e of evs.filter((x: any) => x.type === 'pass' || x.type === 'pass_failed')) {
    att++;
    const y = leadYOf(e);
    if (y === null) { noLead++; continue; }
    if (nearTouch(y)) tlAtt++;
  }
  // pass_failed oob (ball physically out) + its lead-near-touchline split
  const pfOob = evs.filter((x: any) => x.type === 'pass_failed' && (x.detail ?? '').includes('ball out of play'));
  const pfOobTl = pfOob.filter((x: any) => nearTouch(leadYOf(x))).length;
  // Fail-mode breakdown
  const fm: Record<string, number> = {};
  const otherSamples: string[] = [];
  for (const e of evs.filter((x: any) => x.type === 'pass_failed')) {
    const k = failMode(e);
    fm[k] = (fm[k] || 0) + 1;
    if (k === 'OTHER' && otherSamples.length < 3) otherSamples.push(e.detail ?? '');
  }
  // Carrier-near-touchline snapshot share (1/sec snapshots)
  let snapTot = 0, snapTl = 0;
  for (const s of r.snapshots ?? []) {
    if (!s.carrier) continue;
    const cp = (s.players ?? []).find((p: any) => p.name === s.carrier);
    if (!cp) continue;
    snapTot++;
    if (cp.y <= 5 || cp.y >= 63) snapTl++;
  }
  // Standard A/B metrics (same as measure-l4-ab)
  const toGK = evs.filter(isToGK);
  const ownSucc = evs.filter((e: any) => e.type === 'pass' && isToGK(e) && e.third === 'own').length;
  const fromFinal = toGK.filter((e: any) => e.third === 'final').length;
  const oobLead = evs.filter((e: any) => e.type === 'pass_failed' && (e.leadX! < 0 || e.leadX! > 110 || e.leadY! < 0 || e.leadY! > 68));
  const goals = cnt['goal'] || 0, saves = cnt['save'] || 0;
  console.log(JSON.stringify({
    build, seed,
    ab: { toGK: toGK.length, ownSucc, fromFinal, oobLead: oobLead.length, throwIn: cnt['throw_in'] || 0, goals, shots: cnt['shot'] || 0, passes: cnt['pass'] || 0, passFail: cnt['pass_failed'] || 0, passPct: +((cnt['pass'] || 0) / ((cnt['pass'] || 0) + (cnt['pass_failed'] || 0))).toFixed(3), offsides: cnt['offside'] || 0, lockedSave: saves + goals ? +(saves / (saves + goals)).toFixed(3) : null },
    q1: { offRole, offCross, offPos, offUnknown },
    q2: { tiPath, tiPred, tiUnknownDetails, tiPassNoPfSample: tiPassNoPf.slice(0, 3), pfOob: pfOob.length, pfOobTl },
    tl: { att, tlAtt, noLead, snapTot, snapTl },
    fm, otherSamples,
  }));
}

const builds: Array<[string, any]> = [['L4-instr', SimL4], ['PRE', SimPre], ['P2-only', SimP2]];
for (const [build, Sim] of builds) {
  for (const seed of [42, 1, 2]) {
    const r = new Sim(f.home, f.away, { seed, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' }).run();
    analyze(build, seed, r);
  }
}
