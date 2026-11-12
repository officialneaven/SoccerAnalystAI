// Shot-drop diagnosis probe, part 2 (DIAG-SHOT-DROP): decide-tick exposure.
// decide() runs at tick % 90 == 0 with a carrier. This probe snapshots the
// carrier state just BEFORE each decide (end of tick t where (t+1) % 90 == 0)
// and measures, per tree x seed (5400 s, seeds 42/1/2):
//  - decide ticks, canShoot decides (dist<16 && (attacker || dist<12)), split by carrier group
//  - canLongShoot decides (16<=dist<30 && pos in list)
//  - mean nearest-opponent TRUE distance at canShoot decides and at all <16 m decides
//  - carrier position mix at <16 m decides (who carries into the box?)
//  - shots (events, non-penalty) and shots per canShoot decide (roll is 4%)
// Usage: node probe-step7-shotdrop2.ts <step7EngineRoot> <fixEngineRoot>  (from the cycle dir)
import { pathToFileURL } from "node:url";

const [step7Root, fixRoot] = process.argv.slice(2);
if (!step7Root || !fixRoot) throw new Error("usage: node probe-step7-shotdrop2.ts <step7Root> <fixRoot>");

const GOAL = { home: { x: 110, y: 34 }, away: { x: 0, y: 34 } };
const dist = (x1: number, y1: number, x2: number, y2: number) => Math.hypot(x1 - x2, y1 - y2);
const ATT = ["STC", "AMC", "AML", "AMR"];
const LONG = ["MC", "DM", "DC", "DL", "DR", "WBL", "WBR", "AMC", "AML", "AMR"];

async function measure(engineRoot: string, label: string) {
  const { Sim } = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
  const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
  const fixture = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);
  const tot: any = { decide: 0, canShoot: 0, canShootAtt: 0, canShootOther: 0, canLong: 0, in16: 0, nearAtCanShoot: [] as number[], nearAtIn16: [] as number[], shots: 0, posAtIn16: {} as Record<string, number> };
  for (const seed of [42, 1, 2]) {
    const sim: any = new Sim(fixture.home, fixture.away, {
      seed, matchDurationSeconds: 5400, ticksPerSecond: 30,
      engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03", tacticVersion: "4-2-3-1-placeholder",
    });
    sim.kickoff(0, "home");
    sim.refreshTeamRoles(0);
    sim.snapshot(0);
    const per: any = { decide: 0, canShoot: 0, canShootAtt: 0, canShootOther: 0, canLong: 0, in16: 0, nearAtCanShoot: [] as number[], nearAtIn16: [] as number[], shots: 0, posAtIn16: {} as Record<string, number> };
    let seen = 0;
    const TICKS = 5400 * 30;
    for (let tick = 1; tick <= TICKS; tick++) {
      if (tick === 81000) for (const p of sim.players) p.energy = Math.min(100, p.energy + 12);
      sim.step(tick);
      const evs = sim.events ?? [];
      for (let i = seen; i < evs.length; i++) {
        const e = evs[i];
        if (e.type === "shot" && e.detail && !String(e.detail).includes("penalty")) per.shots++;
      }
      seen = evs.length;
      // Pre-decide snapshot: state at end of tick t is the decide input for tick t+1.
      if ((tick + 1) % 90 === 0) {
        const c = sim.carrier;
        if (!c) continue;
        per.decide++;
        const g = GOAL[c.side as "home" | "away"];
        const d = dist(c.x, c.y, g.x, g.y);
        let near = 99;
        for (const p of sim.players) {
          if (p.side === c.side) continue;
          near = Math.min(near, dist(c.x, c.y, p.x, p.y));
        }
        if (d < 16) {
          per.in16++;
          per.nearAtIn16.push(near);
          per.posAtIn16[c.input.position] = (per.posAtIn16[c.input.position] ?? 0) + 1;
          if (ATT.includes(c.input.position) || d < 12) {
            per.canShoot++;
            per.nearAtCanShoot.push(near);
            if (ATT.includes(c.input.position)) per.canShootAtt++;
            else per.canShootOther++;
          }
        } else if (d >= 16 && d < 30 && LONG.includes(c.input.position)) {
          per.canLong++;
        }
      }
    }
    const mean = (a: number[]) => (a.length ? (a.reduce((s, v) => s + v, 0) / a.length).toFixed(2) : "-");
    console.log(`${label} seed=${seed} decide=${per.decide} in16=${per.in16} canShoot=${per.canShoot} (att ${per.canShootAtt} / other ${per.canShootOther}) canLong=${per.canLong} meanNear@canShoot=${mean(per.nearAtCanShoot)} meanNear@in16=${mean(per.nearAtIn16)} shots=${per.shots} pos@in16=${JSON.stringify(per.posAtIn16)}`);
    for (const k of ["decide", "canShoot", "canShootAtt", "canShootOther", "canLong", "in16", "shots"] as const) tot[k] += per[k];
    tot.nearAtCanShoot.push(...per.nearAtCanShoot);
    tot.nearAtIn16.push(...per.nearAtIn16);
    for (const [p, n] of Object.entries(per.posAtIn16)) tot.posAtIn16[p] = (tot.posAtIn16[p] ?? 0) + (n as number);
  }
  const mean = (a: number[]) => (a.length ? (a.reduce((s, v) => s + v, 0) / a.length).toFixed(2) : "-");
  console.log(`${label} TOTAL decide=${tot.decide} in16=${tot.in16} canShoot=${tot.canShoot} (att ${tot.canShootAtt} / other ${tot.canShootOther}) canLong=${tot.canLong} meanNear@canShoot=${mean(tot.nearAtCanShoot)} meanNear@in16=${mean(tot.nearAtIn16)} shots=${tot.shots} shots/canShoot=${(tot.shots / Math.max(1, tot.canShoot)).toFixed(3)} pos@in16=${JSON.stringify(tot.posAtIn16)}`);
}

await measure(step7Root, "STEP7");
await measure(fixRoot, "FIX");
console.log("PROBE-STEP7-SHOTDROP2 done");
