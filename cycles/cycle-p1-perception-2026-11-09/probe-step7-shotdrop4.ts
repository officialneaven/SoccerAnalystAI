// Shot-drop diagnosis probe, part 4 (DIAG-SHOT-DROP): TRUE decide-time exposure.
// Wraps Sim.prototype.decide IN THE PROBE ONLY (no tree file is modified) to
// record, at decide() entry, the carrier's exact state: distance to goal,
// position group, canShoot / canLongShoot as the code computes them, and the
// nearest-opponent TRUE distance. Compares against the pre-decide snapshots
// of probe 2 (which can misattribute when the carrier changes mid-tick
// between the snapshot and the decide).
// Also counts shots by source class (as probe 3).
// Usage: node probe-step7-shotdrop4.ts <step7EngineRoot> <fixEngineRoot>  (from the cycle dir)
import { pathToFileURL } from "node:url";

const [step7Root, fixRoot] = process.argv.slice(2);
if (!step7Root || !fixRoot) throw new Error("usage: node probe-step7-shotdrop4.ts <step7Root> <fixRoot>");

const GOAL = { home: { x: 110, y: 34 }, away: { x: 0, y: 34 } };
const dist = (x1: number, y1: number, x2: number, y2: number) => Math.hypot(x1 - x2, y1 - y2);
const ATT = ["STC", "AMC", "AML", "AMR"];
const LONG = ["MC", "DM", "DC", "DL", "DR", "WBL", "WBR", "AMC", "AML", "AMR"];

function classify(e: any): string {
  const d = String(e.detail ?? "");
  if (d.startsWith("q=")) return "box";
  if (d.startsWith("long shot")) return "long";
  if (d.startsWith("free kick")) return "fk";
  if (d.startsWith("penalty")) return "penalty";
  return "other";
}

async function measure(engineRoot: string, label: string) {
  const mod: any = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
  const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
  const fixture = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);
  const Sim = mod.Sim;
  const tot: any = { decideCalls: 0, canShoot: 0, canShootAtt: 0, canShootOther: 0, canLong: 0, nearAtCanShoot: [] as number[], box: 0, long: 0, fk: 0, shots: 0 };
  for (const seed of [42, 1, 2]) {
    // Wrap decide() for this run only; restore after.
    const orig = Sim.prototype.decide;
    const rec: any = { decideCalls: 0, canShoot: 0, canShootAtt: 0, canShootOther: 0, canLong: 0, nearAtCanShoot: [] as number[] };
    Sim.prototype.decide = function (tick: number) {
      const c = this.carrier;
      if (c) {
        rec.decideCalls++;
        const g = GOAL[c.side as "home" | "away"];
        const d = dist(c.x, c.y, g.x, g.y);
        const near = this.nearestOpponent(c);
        const nearDist = near ? near.distance : 20;
        const noDirect = this.restartDelivery?.taker === c && this.restartDelivery.noShot;
        if (d < 16 && (ATT.includes(c.input.position) || d < 12) && c.input.position !== "GK" && !noDirect) {
          rec.canShoot++;
          rec.nearAtCanShoot.push(nearDist);
          if (ATT.includes(c.input.position)) rec.canShootAtt++;
          else rec.canShootOther++;
        } else if (d >= 16 && d < 30 && LONG.includes(c.input.position) && !noDirect) {
          rec.canLong++;
        }
      }
      return orig.call(this, tick);
    };
    let r: any;
    try {
      r = new Sim(fixture.home, fixture.away, {
        seed, matchDurationSeconds: 5400, ticksPerSecond: 30,
        engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03", tacticVersion: "4-2-3-1-placeholder",
      }).run();
    } finally {
      Sim.prototype.decide = orig;
    }
    const per: any = { box: 0, long: 0, fk: 0, shots: 0 };
    for (const e of r.events) {
      if (e.type !== "shot") continue;
      per.shots++;
      const c = classify(e);
      if (c === "box") per.box++;
      else if (c === "long") per.long++;
      else if (c === "fk") per.fk++;
    }
    const mean = (a: number[]) => (a.length ? (a.reduce((s, v) => s + v, 0) / a.length).toFixed(2) : "-");
    console.log(`${label} seed=${seed} decideCalls=${rec.decideCalls} canShoot=TRUE=${rec.canShoot} (att ${rec.canShootAtt} / other ${rec.canShootOther}) canLong=TRUE=${rec.canLong} meanNear@canShoot=${mean(rec.nearAtCanShoot)} boxShots=${per.box} longShots=${per.long} fkShots=${per.fk} shots=${per.shots}`);
    for (const k of ["decideCalls", "canShoot", "canShootAtt", "canShootOther", "canLong", "box", "long", "fk", "shots"] as const) tot[k] += (k in rec ? (rec as any)[k] : per[k]);
    tot.nearAtCanShoot.push(...rec.nearAtCanShoot);
  }
  const mean = (a: number[]) => (a.length ? (a.reduce((s, v) => s + v, 0) / a.length).toFixed(2) : "-");
  console.log(`${label} TOTAL decideCalls=${tot.decideCalls} canShoot=TRUE=${tot.canShoot} (att ${tot.canShootAtt} / other ${tot.canShootOther}) canLong=TRUE=${tot.canLong} meanNear@canShoot=${mean(tot.nearAtCanShoot)} boxShots=${tot.box} (expect@4%=${(tot.canShoot * 0.04).toFixed(1)}) longShots=${tot.long} (expect@2%=${(tot.canLong * 0.02).toFixed(1)}) fkShots=${tot.fk} shots=${tot.shots}`);
}

await measure(step7Root, "STEP7");
await measure(fixRoot, "FIX");
console.log("PROBE-STEP7-SHOTDROP4 done");
