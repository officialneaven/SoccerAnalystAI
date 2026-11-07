// L5c A/B extra: offside v2 classifier (external stepping version)
// + stand by position x possession + back-line attackX-anchorX watch.
// Mirrors DIAG-L5b Q3/Q4 but WITHOUT instrumenting the sim: runs are
// tracked by comparing pre-step vs post-step run state each tick.
// Issue state is the PRE-step position/line (currentRun issues the
// run before movement in the same tick, from start-of-tick
// positions — the wall line is likewise computed at start of tick),
// so the identity dFlag = runnerMove - lineDrop - dIssue holds
// exactly by construction.
// Run from ~/workspace/SoccerAnalystAI:
//   node cycles/cycle-l5c-diag-2026-11-06/measure-l5c-ab-extra.ts [out.json]
// Default OUT = measure-l5c-ab-extra.json in the cycle dir.
import { Sim } from "/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l5c-diag-2026-11-06/scratch-l5b-failcheck/src/sim.ts";
import { loadFixture } from "/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l5c-diag-2026-11-06/scratch-l5b-failcheck/src/fixtures.ts";
import fs from "node:fs";

const CYCLE = "/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l5c-diag-2026-11-06/";
const OUT = process.argv[2] ?? CYCLE + "measure-l5c-ab-extra.json";
const f = loadFixture("/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json");
const attackX = (side: string, x: number) => (side === "home" ? x : 110 - x);
const attackDir = (side: string) => (side === "home" ? 1 : -1);
// Branch from the STORED run direction — mirrors runBranchFromDir
// in offball.ts (attackComp = dirX x attackDir: >0 goalward,
// <0 retreat, =0 lateral). Derived, not read from p.runBranch:
// the L5b build predates the runBranch field (0 occurrences in the
// scratch sim.ts), so reading the field yields undefined there and
// the RETREAT_SLOW class never fires. The live L5c build stores
// the same value in issue(); deriving it keeps one script valid
// on both builds.
function branchFromDir(dirX: number, dirY: number, side: string): "goalward" | "lateral" | "retreat" {
  const attackComp = dirX * attackDir(side);
  if (attackComp > 0) return "goalward";
  if (attackComp < 0) return "retreat";
  return "lateral";
}
function posFamily(pos: string) {
  if (pos === "GK") return "GK";
  if (/^(DC|DL|DR|WBL|WBR|DMC)/.test(pos)) return "DF";
  if (/^(MC|ML|MR|AMC|AML|AMR|DM)/.test(pos)) return "MF";
  if (/^ST/.test(pos)) return "FW";
  return "OTHER:" + pos;
}
function secondLastOf(players: any[], side: string): number {
  const opps = players
    .filter((o: any) => o.side !== side)
    .map((o: any) => attackX(side, o.x))
    .sort((a: number, b: number) => b - a);
  return opps.length >= 2 ? opps[1] : 0;
}

type RunRec = {
  issueTick: number;
  attackXIssue: number;
  slIssue: number;
  branch: string | null;
  runKind: string | null;
  runSpeed: string;
  endTick: number | null;
};
type Flag = {
  seed: number;
  tick: number;
  receiver: string;
  role: string;
  attackX: number;
  secondLast: number;
  dFlag: number;
  cls: string;
  liveBranch: string | null;
  dIssue: number | null;
  lineDrop: number | null;
  runnerMove: number | null;
};

const allFlags: Flag[] = [];
const crossingsTotal = { n: 0, duringFlight: 0 };
// standRows: 1s pairs, like DIAG Q4.
const standRows: any[] = [];
const anchorRows: any[] = [];

for (const seed of [42, 1, 2]) {
  const sim: any = new Sim(f.home, f.away, {
    seed,
    matchDurationSeconds: 5400,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  });
  sim.kickoff(0, "home");
  sim.refreshTeamRoles(0);
  // Per-player run tracking.
  const runs = new Map<string, RunRec | null>();
  const histories = new Map<string, RunRec[]>();
  const lastCross = new Map<string, { tick: number; duringFlight: boolean; margin: number }>();
  for (const p of sim.players) {
    runs.set(p.input.name, null);
    histories.set(p.input.name, []);
  }
  // 1s stand sampling: position snapshot every 30 ticks.
  let prevSample = new Map<string, { x: number; y: number }>();
  const takeSample = () => {
    const m = new Map<string, { x: number; y: number }>();
    for (const p of sim.players) m.set(p.input.name, { x: p.x, y: p.y });
    return m;
  };
  prevSample = takeSample();
  let prevEvents = 0;
  for (let tick = 1; tick <= 162000; tick++) {
    // Mirror Sim.run(): half-time rest at tick 81000 (+12 energy).
    // Omitting this diverges every seed's 2nd half (the lead script
    // learned this the hard way: reproduction False on 3/3 seeds).
    if (tick === 81000) {
      for (const p of sim.players) p.energy = Math.min(100, p.energy + 12);
    }
    // Pre-step snapshot (issue state + crossing baseline).
    const prePos = new Map<string, { x: number; y: number; runKind: any; runBranch: any; runSpeed: any; runCarrier: any; runPossSide: any; runDirX: number; runDirY: number; runStartX: number; runStartY: number }>();
    for (const p of sim.players) {
      prePos.set(p.input.name, {
        x: p.x, y: p.y,
        runKind: p.runKind, runBranch: p.runBranch, runSpeed: p.runSpeed,
        runCarrier: p.runCarrier, runPossSide: p.runPossSide,
        runDirX: p.runDirX, runDirY: p.runDirY, runStartX: p.runStartX, runStartY: p.runStartY,
      });
    }
    const preSlHome = secondLastOf(sim.players, "home");
    const preSlAway = secondLastOf(sim.players, "away");
    const preSl = (side: string) => (side === "home" ? preSlHome : preSlAway);
    sim.step(tick);
    // Post-step run transitions.
    for (const p of sim.players) {
      const name = p.input.name;
      const pre = prePos.get(name)!;
      const cur = runs.get(name);
      // Same run iff kind + carrier + direction + start + speed are
      // all unchanged: a re-issue (cap expiry, new direction) keeps
      // kind/carrier but rewrites dir/start, so it MUST count as a
      // new issue with fresh issue state.
      const sameRun =
        cur !== null &&
        p.runKind !== null &&
        p.runKind === cur.runKind &&
        p.runCarrier === pre.runCarrier &&
        p.runDirX === pre.runDirX &&
        p.runDirY === pre.runDirY &&
        p.runStartX === pre.runStartX &&
        p.runStartY === pre.runStartY &&
        p.runSpeed === pre.runSpeed;
      // New run issued this tick: runKind was null (or a different
      // run) pre-step, non-null post-step. Issue state = PRE-step
      // position/line (the run is issued before movement).
      const wasLive = pre.runKind !== null;
      const isLive = p.runKind !== null;
      if (isLive && (!wasLive || !sameRun)) {
        if (cur !== null && cur.endTick === null) cur.endTick = tick;
        const rec: RunRec = {
          issueTick: tick,
          attackXIssue: attackX(p.side, pre.x),
          slIssue: preSl(p.side),
          branch: branchFromDir(p.runDirX, p.runDirY, p.side),
          runKind: p.runKind,
          runSpeed: p.runSpeed,
          endTick: null,
        };
        runs.set(name, rec);
        histories.get(name)!.push(rec);
      } else if (!isLive && cur !== null && cur.endTick === null) {
        cur.endTick = tick;
        runs.set(name, null);
      }
      // Crossing: pre-step onside (or level), post-step beyond.
      const preOver = attackX(p.side, pre.x) - preSl(p.side);
      const postOver = attackX(p.side, p.x) - secondLastOf(sim.players, p.side);
      if (preOver <= 0 && postOver > 0) {
        crossingsTotal.n += 1;
        const duringFlight = sim.flight !== null;
        if (duringFlight) crossingsTotal.duringFlight += 1;
        lastCross.set(name, { tick, duringFlight, margin: +postOver.toFixed(2) });
      }
    }
    // Offside flags emitted this tick.
    const newEvents = sim.events.slice(prevEvents);
    prevEvents = sim.events.length;
    for (const e of newEvents) {
      if (e.type !== "offside") continue;
      const recv = sim.players.find((p: any) => p.input.name === e.player);
      if (!recv) continue;
      const atkX = attackX(recv.side, recv.x);
      const sl = secondLastOf(sim.players, recv.side);
      const dFlag = atkX - sl;
      const lr = runs.get(recv.input.name) ?? null;
      const lc = lastCross.get(recv.input.name) ?? null;
      const flightCross = lc !== null && lc.duringFlight && tick - lc.tick <= 120;
      let crossRun: RunRec | null = null;
      if (lc) {
        const cands = histories.get(recv.input.name) ?? [];
        for (const r of cands) {
          if (r.issueTick <= lc.tick && (r.endTick === null || r.endTick >= lc.tick)) crossRun = r;
        }
        if (!crossRun) {
          const before = cands.filter((r) => r.issueTick <= lc.tick);
          if (before.length) crossRun = before[before.length - 1];
        }
      }
      let cls: string;
      let dIssue: number | null = null;
      let lineDrop: number | null = null;
      let runnerMove: number | null = null;
      if (lr && typeof lr.branch === "string" && lr.branch.startsWith("retreat")) {
        cls = "RETREAT_SLOW";
        dIssue = lr.slIssue - lr.attackXIssue;
      } else if (flightCross) {
        cls = "FLIGHT_CROSS";
      } else if (crossRun && crossRun.slIssue - crossRun.attackXIssue < 0) {
        cls = "ALREADY_BEYOND";
        dIssue = crossRun.slIssue - crossRun.attackXIssue;
      } else if (crossRun) {
        lineDrop = sl - crossRun.slIssue;
        runnerMove = atkX - crossRun.attackXIssue;
        dIssue = crossRun.slIssue - crossRun.attackXIssue;
        if (lineDrop < -0.5 && runnerMove <= 0.5) cls = "LINE_DROP";
        else if (runnerMove > 0.5 && lineDrop >= -0.5) cls = "RUNNER";
        else if (runnerMove > 0.5 && lineDrop < -0.5) cls = "JOINT_BOTH";
        else cls = "JOINT_NEITHER";
      } else {
        cls = "NO_LIVE_RUN";
      }
      allFlags.push({
        seed, tick, receiver: recv.input.name, role: recv.input.position,
        attackX: +atkX.toFixed(2), secondLast: +sl.toFixed(2), dFlag: +dFlag.toFixed(2),
        cls, liveBranch: lr?.branch ?? null,
        dIssue: dIssue === null ? null : +dIssue.toFixed(2),
        lineDrop: lineDrop === null ? null : +lineDrop.toFixed(2),
        runnerMove: runnerMove === null ? null : +runnerMove.toFixed(2),
      });
    }
    // 1s stand sampling.
    if (tick % 30 === 0) {
      const cur = takeSample();
      for (const p of sim.players) {
        const a = prevSample.get(p.input.name)!;
        const b = cur.get(p.input.name)!;
        const disp = Math.hypot(b.x - a.x, b.y - a.y);
        const fam = posFamily(p.input.position);
        const hasBall = p.side === sim.possession;
        standRows.push({
          seed, name: p.input.name, pos: p.input.position, fam,
          hasBall, teamRole: p.teamRole, runKind: p.runKind,
          stand: disp < 0.5, disp: +disp.toFixed(2),
        });
        if (fam === "DF") {
          const [ax] = (sim as any).adjustedAnchor(p);
          anchorRows.push({
            seed, name: p.input.name, pos: p.input.position,
            teamRole: p.teamRole, dAnchor: +(attackX(p.side, p.x) - attackX(p.side, ax)).toFixed(2),
          });
        }
      }
      prevSample = cur;
    }
  }
}

function standShare(rows: any[]) {
  if (!rows.length) return null;
  return +(rows.filter((r) => r.stand).length / rows.length).toFixed(3);
}
const byFam: any = {};
for (const fam of ["GK", "DF", "MF", "FW"]) {
  byFam[fam] = {
    overall: standShare(standRows.filter((r) => r.fam === fam)),
    hasBall: standShare(standRows.filter((r) => r.fam === fam && r.hasBall)),
    noBall: standShare(standRows.filter((r) => r.fam === fam && !r.hasBall)),
    n: standRows.filter((r) => r.fam === fam).length,
  };
}
const classes: Record<string, number> = {};
for (const fl of allFlags) classes[fl.cls] = (classes[fl.cls] ?? 0) + 1;
const perSeedClasses: Record<number, Record<string, number>> = {};
for (const fl of allFlags) {
  perSeedClasses[fl.seed] ??= {};
  perSeedClasses[fl.seed][fl.cls] = (perSeedClasses[fl.seed][fl.cls] ?? 0) + 1;
}
const anchorByRole: any = {};
for (const role of ["BuildUp", "Progress", "Attack", "Press", "Cover"]) {
  const rows = anchorRows.filter((r) => r.teamRole === role);
  if (!rows.length) continue;
  const ds = rows.map((r) => r.dAnchor).sort((a, b) => a - b);
  anchorByRole[role] = {
    n: rows.length,
    mean: +(ds.reduce((a, b) => a + b, 0) / ds.length).toFixed(2),
    max: ds[ds.length - 1],
    median: ds[Math.floor(ds.length / 2)],
  };
}
const out = {
  offsideFlags: { total: allFlags.length, classes, perSeedClasses, flags: allFlags },
  crossings: crossingsTotal,
  standByFamily: byFam,
  standOverall: standShare(standRows),
  anchorDF: anchorByRole,
};
console.log(JSON.stringify({ offsideFlags: { total: allFlags.length, classes, perSeedClasses }, crossings: crossingsTotal, standByFamily: byFam, standOverall: standShare(standRows), anchorDF: anchorByRole }, null, 2));
fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
