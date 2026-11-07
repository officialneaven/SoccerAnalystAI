// TRACE ONLY — measurement script for cycle-8h hour 2 (2026-11-01).
// Never modifies src/ or test/. Runs ONE sim (seed 42, MU-Arsenal)
// and prints, for the first notReached passes TO a GK and for the
// first successful passes TO a GK, the 1-second snapshots around
// the arrival tick: GK position/state, ball position, and the
// dangerAttack value that gates the GK line override in sim.ts
// (home GK: 110-ballX; away GK: ballX; line triggers when > 73).
// Caveat: snapshots are 1 s apart, so a snapshot distance is an
// approximation of the arrival-tick recvDist, not the exact value
// the engine compared against CONTROL_RADIUS_M = 3.0 m.
import { Sim } from "../../../engine/src/sim.ts";
import { loadFixture } from "../../../engine/src/fixtures.ts";

const fixture = loadFixture(
  new URL("../../../engine/fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
const r = new Sim(fixture.home, fixture.away, {
  seed: 42,
  matchDurationSeconds: 5400,
  ticksPerSecond: 30,
  engineVersion: "0.7.0",
  datasetVersion: "fm84-2026-07-03",
  tacticVersion: "4-2-3-1-placeholder",
}).run();

const GK = ["Senne Lammens", "David Raya"];
const gkSide = (n: string) => (n === "Senne Lammens" ? "home" : "away");
const danger = (side: string, ballX: number) =>
  side === "home" ? 110 - ballX : ballX;

const failed = r.events.filter(
  (e) =>
    e.type === "pass_failed" &&
    (e.detail ?? "").includes("receiver didn't reach landing") &&
    GK.some((g) => (e.detail ?? "").includes(`to ${g} `)),
);
const ok = r.events.filter(
  (e) =>
    e.type === "pass" &&
    GK.some((g) => (e.detail ?? "").startsWith(`to ${g} `)),
);
console.log(`score ${r.scoreHome}-${r.scoreAway} failedToGK=${failed.length} okToGK=${ok.length}`);

function show(label: string, e: any) {
  const name = GK.find((g) => (e.detail ?? "").includes(g))!;
  const side = gkSide(name);
  console.log(
    `\n== ${label} tick=${e.tick} t=${e.tSec.toFixed(1)}s passer=${e.player} -> ${name} (${side}) phase=${e.phase} eventBall=(${e.x.toFixed(1)},${e.y.toFixed(1)}) detail=${e.detail}`,
  );
  const snaps = r.snapshots.filter((s: any) => s.tick >= e.tick - 180 && s.tick <= e.tick + 30);
  // Launch bracket: last snapshot still carrying (carrier == passer)
  // before the arrival tick, and the passer position there.
  const pre = r.snapshots.filter((s: any) => s.tick < e.tick && s.carrier === e.player);
  const lastCarry = pre[pre.length - 1];
  if (lastCarry) {
    const g0 = lastCarry.players.find((p: any) => p.name === name)!;
    const pd = Math.hypot(lastCarry.ballX - g0.x, lastCarry.ballY - g0.y);
    console.log(
      `  launch bracket: last carrier snap t${lastCarry.tick} passerBall=(${lastCarry.ballX.toFixed(1)},${lastCarry.ballY.toFixed(1)}) GK=(${g0.x.toFixed(1)},${g0.y.toFixed(1)}) passer->GK=${pd.toFixed(1)}m; flight age at resolve >= ${e.tick - lastCarry.tick} ticks (launch after t${lastCarry.tick}, so age < ${e.tick - lastCarry.tick} + 30 ticks; timeout fires at age>90)`,
    );
  }
  for (const s of snaps) {
    const g = s.players.find((p: any) => p.name === name)!;
    const dBall = Math.hypot(s.ballX - g.x, s.ballY - g.y);
    console.log(
      `  snap t${s.tick} (${(s.tick / 30).toFixed(1)}s): GK=(${g.x.toFixed(1)},${g.y.toFixed(1)}) state=${g.state} ball=(${s.ballX.toFixed(1)},${s.ballY.toFixed(1)}) danger=${danger(side, s.ballX).toFixed(1)} ${danger(side, s.ballX) > 73 ? "LINE-ON" : "line-off"} distGK-ball=${dBall.toFixed(1)}m carrier=${s.carrier}`,
    );
  }
}
failed.slice(0, 3).forEach((e, i) => show(`FAILED#${i + 1}`, e));
ok.slice(0, 2).forEach((e, i) => show(`OK#${i + 1}`, e));
// Totals for context: all failed-to-GK by mode, from THIS run (seed 42 only).
const byMode: Record<string, number> = {};
for (const e of r.events) {
  if (e.type !== "pass_failed") continue;
  if (!GK.some((g) => (e.detail ?? "").includes(`to ${g}`))) continue;
  const d = e.detail ?? "";
  const mode = d.includes("didn't reach landing")
    ? "notReached"
    : d.includes("intercepted")
      ? "intercepted"
      : d.includes("ball out of play")
        ? "outOfPlay"
        : d.includes("first touch lost")
          ? "controlLost"
          : d.includes("err=")
            ? "kickFailed"
            : "other";
  byMode[mode] = (byMode[mode] ?? 0) + 1;
}
console.log(`\nseed42 failed-to-GK by mode: ${JSON.stringify(byMode)}`);
