// D3 SUBSTITUTION (measurement only): what replaced the removed long
// toGK passes? Passes from the former toGK carriers (AMR/AML/STC) by
// target position + success, on current (D3) code, 10 seeds.
// Pre-D3 reference (vong-03): AMR 175 + AML 149 + STC 48 failed toGK
// attempts per 10 matches, all attacker-led.
import { Sim } from "../../engine/src/sim.ts";
import { loadFixture } from "../../engine/src/fixtures.ts";

const fixture = loadFixture(
  new URL("../../engine/fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
const posOf = new Map(
  [...fixture.home.players, ...fixture.away.players].map((p) => [p.name, p.position]),
);
const CARRIERS = ["AMR", "AML", "STC"];
let goals = 0, shots = 0, passS = 0, passF = 0, fouls = 0, corners = 0, offsides = 0, saves = 0, cardsB = 0, reds = 0, pens = 0, blocks = 0;
const failModes = new Map<string, number>();
const byTarget = new Map<string, { att: number; succ: number }>();
for (const seed of [42, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
  const r = new Sim(fixture.home, fixture.away, {
    seed, matchDurationSeconds: 5400, ticksPerSecond: 30,
    engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  }).run();
  for (const e of r.events) {
    if (e.type === "goal") goals += 1;
    if (e.type === "shot") shots += 1;
    if (e.type === "pass") { passS += 1; }
    if (e.type === "pass_failed") {
      passF += 1;
      // Fail modes live in the detail strings, not in mode words:
      // kickFailed = "to X p=.. err=..m", intercepted = interceptedBy
      // field, notReached = "receiver didn't reach landing",
      // controlLost = "first touch lost", oob = "ball out of play".
      let mode = "unknown";
      const d = e.detail ?? "";
      if (e.interceptedBy) mode = "intercepted";
      else if (d.includes("first touch lost")) mode = "controlLost";
      else if (d.includes("didn't reach landing")) mode = "notReached";
      else if (d.includes("ball out of play")) mode = "oob";
      else if (/ p=.*err=/.test(d)) mode = "kickFailed";
      failModes.set(mode, (failModes.get(mode) ?? 0) + 1);
    }
    if (e.type === "foul") fouls += 1;
    if (e.type === "corner") corners += 1;
    if (e.type === "offside") offsides += 1;
    if (e.type === "save") saves += 1;
    if (e.type === "yellow_card" || e.type === "second_yellow") cardsB += 1;
    if (e.type === "red_card") reds += 1;
    if (e.type === "penalty") pens += 1;
    if (e.type === "block") blocks += 1;
    if ((e.type === "pass" || e.type === "pass_failed") && CARRIERS.includes(posOf.get(e.player) ?? "")) {
      // Detail target: "to <input.name>" followed by " p=", " intercepted
      // by", " receiver didn't reach", " first touch lost", or
      // " ball out of play" — never at end of string.
      const tm = (e.detail ?? "").match(/to (.+?)(?: p=| intercepted by| receiver didn't reach| first touch lost| ball out of play|$)/);
      const tp = tm ? (posOf.get(tm[1]) ?? "UNKNOWN") : "UNKNOWN";
      const row = byTarget.get(tp) ?? { att: 0, succ: 0 };
      row.att += 1; if (e.type === "pass") row.succ += 1;
      byTarget.set(tp, row);
    }
  }
}
console.log(`HEADLINE goals=${goals} shots=${shots} pass=${passS}/${passS + passF} (${(passS / (passS + passF) * 100).toFixed(1)}%) fouls=${fouls} corners=${corners} offsides=${offsides} saves=${saves} cardsB=${cardsB} reds=${reds} pens=${pens} blocks=${blocks}`);
console.log(`FAILMODES ${JSON.stringify(Object.fromEntries(failModes))}`);
console.log("AMR/AML/STC passes by target position (att/succ):");
for (const [tp, v] of [...byTarget.entries()].sort((a, b) => b[1].att - a[1].att)) {
  console.log(`  ${tp}: ${v.att} att, ${v.succ} succ (${(v.succ / v.att * 100).toFixed(1)}%)`);
}
