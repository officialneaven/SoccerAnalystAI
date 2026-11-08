// DIAG step 5: (a) T8 sweep GK trajectory; (b) shot on/off-target counts, seed 7, 1800s.
// Usage: node probe-step5-gk.ts <engineRoot>
import { pathToFileURL } from 'node:url';
const engineRoot = process.argv[2];
const { Sim } = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
const f = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);
const cfg = (seed: number, dur: number) => ({ seed, matchDurationSeconds: dur, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' });

// (a) T8 sweep scenario, verbatim from amend-d.test.ts.
{
  const sim: any = new Sim(f.home, f.away, cfg(42, 180));
  sim.kickoff(0, 'home');
  sim.refreshTeamRoles(0);
  const gk = sim.players.find((p: any) => p.side === 'home' && p.input.position === 'GK');
  const carrier = sim.players.find((p: any) => p.side === 'home' && p.input.position === 'DM');
  carrier.x = 60; carrier.y = 20;
  sim.carrier = carrier; sim.possession = 'home';
  sim.ballX = 60; sim.ballY = 20;
  console.log(`T8 sweep start: gk=(${gk.x.toFixed(2)},${gk.y.toFixed(2)}) ax~${(sim as any).adjustedAnchor ? 'n/a' : ''} gkSweepTicks0=${sim.gkSweepTicks ?? 0}`);
  for (let tick = 1; tick <= 90; tick++) {
    sim.step(tick);
    if (tick % 30 === 0) console.log(`T8 tick ${tick}: gk=(${gk.x.toFixed(2)},${gk.y.toFixed(2)}) sweepTicks=${sim.gkSweepTicks ?? 0}`);
  }
}
// (b) shot counts, 1800s, seeds 7 (failing) + 42/1/2.
for (const seed of [7, 42, 1, 2]) {
  const r: any = new Sim(f.home, f.away, cfg(seed, 1800)).run();
  const shots = r.events.filter((e: any) => e.type === 'shot');
  const off = shots.filter((e: any) => (e.detail ?? '').includes('onTarget=false'));
  const on = shots.filter((e: any) => (e.detail ?? '').includes('onTarget=true'));
  const goals = r.events.filter((e: any) => e.type === 'goal').length;
  const saves = r.events.filter((e: any) => e.type === 'save').length;
  console.log(`seed ${seed}: shots=${shots.length} onTarget=${on.length} offTarget=${off.length} goals=${goals} saves=${saves}`);
}
