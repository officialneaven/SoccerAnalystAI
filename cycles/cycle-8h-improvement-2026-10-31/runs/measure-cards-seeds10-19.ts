// CARD CALIBRATION, NEW SEEDS — cycle-8h hour 6 (2026-11-01).
// Measurement ONLY. Never modifies src/ or test/. ONE sequential
// pass over 10 NEW seeds (10..19, MU-Arsenal fixture, 90 min),
// same config as the hour-3 baseline (seeds 42,1..9), to test
// whether the hour-4 gap replicates out of sample:
//   - card realization 24/122 = 19.7% vs nominal pCard 0.28
//     (expected 34.2, binomial sd ~4.96, z ~ -2.1)
//   - buildup-stop intent 0/54 on the 5-seed dump
// PRE-CHECKS (read from engine/src/sim.ts before writing this):
// (a) Exactly ONE foul emit site (sim.ts ~1329) and ONE card roll
//     site (~1340-1355): pCard = 0.28 * (0.5 + aggression/20);
//     fixture carries no aggression, so ?? 10 makes pCard flat
//     0.28. Each successful roll emits exactly ONE of yellow_card
//     (first) or second_yellow (+ red_card). So card-roll successes
//     = yellow_card + second_yellow events, exactly, by construction.
//     yellow_card detail carries p= and expectation; second_yellow
//     detail carries neither — p for 2nd yellows is NOT observable
//     from events, only from the shared code path.
// (b) Intent is decided BEFORE the card roll, in order:
//     counter-stop (<=150 ticks since possession change) FIRST,
//     then dangerous-stop (fouler low third + dist to fouler goal
//     < 25m, NO chain check in code despite the comment), then
//     buildup-stop (mid third + chainPassCount >= 3), else other.
//     A mid-third foul inside the 5s window is counted counter-stop,
//     never buildup-stop — so buildup-stop can only come from
//     mid-third fouls >5s after a possession change with chain>=3.
// (c) sentOff is RECORDED ONLY (11v11 continues); the code still
//     rolls cards on later fouls by a sent-off player, emitting a
//     further second_yellow + red_card per success. The per-foul
//     prior-card-state split below tests this empirically.
// HONEST GAPS (do not fill from proxies):
// - Foul event detail carries NO third / chainPassCount / distance,
//   so the buildup-stop mechanism (which leg fails: third? chain?
//   window?) is NOT derivable from events alone — only the intent
//   counts are measured here. Mechanism attribution stays BLANK.
// - pCard for second_yellow successes is BLANK from events (see a).
import { Sim } from "../../../engine/src/sim.ts";
import { loadFixture } from "../../../engine/src/fixtures.ts";

const fixture = loadFixture(
  new URL("../../../engine/fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
const seeds = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19];

const tot: Record<string, number> = {};
const bump = (k: string, n = 1) => { tot[k] = (tot[k] ?? 0) + n; };
const intentTot: Record<string, number> = {};
const intentCards: Record<string, number> = {};
const stateFouls: Record<string, number> = {};
const stateCards: Record<string, number> = {};
const pValues: Record<string, number> = {};
let yellowNoP = 0;

for (const seed of seeds) {
  const r = new Sim(fixture.home, fixture.away, {
    seed,
    matchDurationSeconds: 5400,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  }).run();
  const ev = r.events;
  const cnt = (t: string) => ev.filter((e) => e.type === t).length;
  // Reconstruct per-player card state in event order.
  const yellows = new Map<string, number>();
  const intent: Record<string, number> = {};
  const intentCard: Record<string, number> = {};
  const stF: Record<string, number> = {};
  const stC: Record<string, number> = {};
  let lastFouler: string | null = null;
  let lastIntent = "";
  let lastState = "";
  let foulsNoIntent = 0;
  for (const e of ev) {
    if (e.type === "foul") {
      const m = (e.detail ?? "").match(/intent=([a-z-]+)/);
      lastIntent = m ? m[1] : "MISSING";
      if (!m) foulsNoIntent += 1;
      lastFouler = e.player ?? "?";
      const prior = yellows.get(lastFouler) ?? 0;
      lastState = prior === 0 ? "0" : prior === 1 ? "1" : "2plus";
      intent[lastIntent] = (intent[lastIntent] ?? 0) + 1;
      stF[lastState] = (stF[lastState] ?? 0) + 1;
    } else if (e.type === "yellow_card") {
      const pm = (e.detail ?? "").match(/p=([0-9.]+)/);
      if (pm) pValues[pm[1]] = (pValues[pm[1]] ?? 0) + 1;
      else yellowNoP += 1;
      if (lastFouler !== null) {
        yellows.set(lastFouler, (yellows.get(lastFouler) ?? 0) + 1);
        intentCard[lastIntent] = (intentCard[lastIntent] ?? 0) + 1;
        stC[lastState] = (stC[lastState] ?? 0) + 1;
      }
    } else if (e.type === "second_yellow") {
      if (lastFouler !== null) {
        yellows.set(lastFouler, (yellows.get(lastFouler) ?? 0) + 1);
        intentCard[lastIntent] = (intentCard[lastIntent] ?? 0) + 1;
        stC[lastState] = (stC[lastState] ?? 0) + 1;
      }
    }
  }
  const fouls = cnt("foul");
  const y = cnt("yellow_card");
  const y2 = cnt("second_yellow");
  const red = cnt("red_card");
  const cards = y + y2;
  for (const [k, v] of Object.entries({ fouls, y, y2, red, cards })) bump(k, v);
  for (const [k, v] of Object.entries(intent)) intentTot[k] = (intentTot[k] ?? 0) + v;
  for (const [k, v] of Object.entries(intentCard)) intentCards[k] = (intentCards[k] ?? 0) + v;
  for (const [k, v] of Object.entries(stF)) stateFouls[k] = (stateFouls[k] ?? 0) + v;
  for (const [k, v] of Object.entries(stC)) stateCards[k] = (stateCards[k] ?? 0) + v;
  console.log(
    `seed ${seed}: ${r.scoreHome}-${r.scoreAway} foul=${fouls} ` +
    `intent=${JSON.stringify(intent)} Y=${y} 2Y=${y2} R=${red} cards(b)=${cards} ` +
    `real=${(cards / Math.max(1, fouls) * 100).toFixed(1)}% exp@0.28=${(fouls * 0.28).toFixed(1)} ` +
    `noIntent=${foulsNoIntent} stateF=${JSON.stringify(stF)} stateC=${JSON.stringify(stC)}`,
  );
}
const n = seeds.length;
const z = (obs: number, trials: number) => {
  const exp = trials * 0.28;
  const sd = Math.sqrt(trials * 0.28 * 0.72);
  return ((obs - exp) / sd).toFixed(2);
};
console.log(`=== TOTAL ${n} NEW seeds (10..19) ===`);
console.log(`fouls=${tot.fouls} (${(tot.fouls / n).toFixed(2)}/match) Y=${tot.y} 2Y=${tot.y2} R=${tot.red} cards(b)=${tot.cards} (${(tot.cards / n).toFixed(2)}/match)`);
console.log(`REALIZATION new: ${tot.cards}/${tot.fouls} = ${(tot.cards / tot.fouls * 100).toFixed(1)}% vs nominal 28% (expected ${(tot.fouls * 0.28).toFixed(1)}, z=${z(tot.cards, tot.fouls)})`);
console.log(`POOLED with hour-3 baseline (24/122): ${(tot.cards + 24)}/${tot.fouls + 122} = ${((tot.cards + 24) / (tot.fouls + 122) * 100).toFixed(1)}% (expected ${((tot.fouls + 122) * 0.28).toFixed(1)}, z=${z(tot.cards + 24, tot.fouls + 122)})`);
console.log(`intent=${JSON.stringify(intentTot)}`);
console.log(`intent cards(b)=${JSON.stringify(intentCards)}`);
for (const k of Object.keys(intentTot).sort()) {
  console.log(`  intent ${k}: fouls=${intentTot[k]} cards=${intentCards[k] ?? 0} real=${((intentCards[k] ?? 0) / intentTot[k] * 100).toFixed(1)}%`);
}
console.log(`prior-card-state fouls=${JSON.stringify(stateFouls)} cards=${JSON.stringify(stateCards)}`);
for (const k of ["0", "1", "2plus"]) {
  if (stateFouls[k]) console.log(`  prior ${k}: fouls=${stateFouls[k]} cards=${stateCards[k] ?? 0} real=${((stateCards[k] ?? 0) / stateFouls[k] * 100).toFixed(1)}%`);
}
console.log(`yellow_card p= values observed: ${JSON.stringify(pValues)}; yellow_card without p=: ${yellowNoP}`);
