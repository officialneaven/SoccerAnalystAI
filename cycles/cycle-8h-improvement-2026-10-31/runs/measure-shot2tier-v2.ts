// SHOT 2-TIER ARRIVAL-RESOLVED v2 — cycle-8h hour 5 (2026-11-01).
// Measurement ONLY. Never modifies src/ or test/. ONE sequential
// pass over the same 10 seeds (42,1..9, MU-Arsenal fixture, 90 min)
// as the hour-3 calibration baseline, so totals must reconcile to:
// raw shot events 245, on-target 88, blocked 22, save events 71,
// goals 17 (hour-3 definitions; see calibration-design-10seed).
//
// PRE-CHECKS (read from engine/src/sim.ts before writing this):
// (a) Penalty emits "penalty" at kick time (type penalty, NOT shot)
//     plus ONE "shot" per attempt at arrival: detail starts with
//     "penalty placement=..."; a retaken attempt emits a shot with
//     "retaken (void)" and NO outcomeFlag. Void shots are counted
//     separately and EXCLUDED from final penalty n (hour-3's measure
//     script counted them as off-target — v2 does not repeat that).
//     Final penalty detail has onTarget= but NO pOnTarget (no
//     kick-time accuracy roll; taker-only dive/save roll), and
//     saveProb= only when the GK contest actually ran (dive ==
//     placement). Penalty is reported on its own line, NOT in the
//     2-tier table.
// (b) FK wall block emits ONLY a "block" event with detail
//     "blocked free kick xG=..." (sim.ts ~2071) — NO shot event.
//     So FK shot-event n UNDERSTATES FK attempts. Wall blocks are
//     counted from block events and reported as FK-attempted add-on;
//     they are never merged into the shot-event n, and never inferred
//     from generic block events.
// (c) Save detail does NOT separate header-caught from open-play
//     caught: both go through gkCatchSave -> "caught saveProb=".
//     Only "parried header" / "parried penalty" are distinct in the
//     detail. So save-kind-by-shot-type is joined by TICK: each save
//     event is matched to the final shot event at the same tick
//     (arrival tick == save tick in all three paths). Saves with no
//     shot at the same tick, or with >1 shot at the same tick, go to
//     UNMATCHED / AMBIGUOUS buckets, never forced into a type.
//     Header block = BLANK-by-construction (no block check in the
//     header path), NOT 0.
import { Sim } from "../../../engine/src/sim.ts";
import { loadFixture } from "../../../engine/src/fixtures.ts";

const fixture = loadFixture(
  new URL("../../../engine/fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
const seeds = [42, 1, 2, 3, 4, 5, 6, 7, 8, 9];

type ShotType = "box" | "long" | "fk" | "header" | "penalty";
interface Agg {
  n: number; off: number; blocked: number; gk: number; goals: number; saved: number;
  sumP: number; cntP: number; sumSaveProb: number; cntSaveProb: number; sumXg: number;
  flagMismatch: number;
}
const newAgg = (): Agg => ({ n: 0, off: 0, blocked: 0, gk: 0, goals: 0, saved: 0, sumP: 0, cntP: 0, sumSaveProb: 0, cntSaveProb: 0, sumXg: 0, flagMismatch: 0 });
const aggs: Record<ShotType, Agg> = { box: newAgg(), long: newAgg(), fk: newAgg(), header: newAgg(), penalty: newAgg() };

const num = (d: string, key: string): number | null => {
  const m = d.match(new RegExp(`${key}=([0-9.]+)`));
  return m ? parseFloat(m[1]) : null;
};
const onTargetFlag = (d: string): boolean | null => {
  if (d.includes("onTarget=true")) return true;
  if (d.includes("onTarget=false")) return false;
  return null;
};

let rawShotEvents = 0, voidPenalties = 0;
let wallBlocks = 0, openBlocks = 0, otherBlocks = 0;
let saveEvents = 0;
const saveKind: Record<string, number> = {};
const saveByShotType: Record<string, number> = {};
let saveUnmatched = 0, saveAmbiguous = 0;
let goalEvents = 0;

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
  // Tick -> final shot types at that tick (for the save join).
  const shotsAtTick = new Map<number, ShotType[]>();
  for (const e of ev) {
    if (e.type === "goal") goalEvents += 1;
    if (e.type === "block") {
      const d = e.detail ?? "";
      if (d.startsWith("blocked free kick")) wallBlocks += 1;
      else if (d.startsWith("blocked shot")) openBlocks += 1;
      else otherBlocks += 1;
    }
    if (e.type !== "shot") continue;
    rawShotEvents += 1;
    const d = e.detail ?? "";
    let t: ShotType;
    if (d.startsWith("penalty")) t = "penalty";
    else if (d.startsWith("header from corner")) t = "header";
    else if (d.startsWith("free kick from")) t = "fk";
    else if (d.startsWith("long shot")) t = "long";
    else t = "box";
    if (t === "penalty" && d.includes("retaken (void)")) { voidPenalties += 1; continue; }
    const a = aggs[t];
    a.n += 1;
    if (e.xg !== undefined) a.sumXg += e.xg;
    const p = num(d, "pOnTarget");
    if (p !== null) { a.sumP += p; a.cntP += 1; }
    const flag = onTargetFlag(d);
    const sp = num(d, "saveProb");
    if (t === "penalty") {
      // No pOnTarget by construction (checked: detail has none).
      // GK contest ran only if saveProb present.
      if (flag === false) a.off += 1; // missed: failed, no contest, no save event
      else if (sp !== null) { a.gk += 1; a.sumSaveProb += sp; a.cntSaveProb += 1; }
      // else flag true + no saveProb: dive != placement -> goal, no contest.
      if (e.outcomeFlag === "success") a.goals += 1;
      else if (e.outcomeFlag === "failed" && sp !== null) a.saved += 1; // GK saved (caught or parried penalty)
      // failed + no saveProb + flag false = missed, already in off; NOT in saved.
    } else if (t === "header") {
      if (flag === true) {
        a.gk += 1;
        if (sp !== null) { a.sumSaveProb += sp; a.cntSaveProb += 1; }
        if (e.outcomeFlag === "success") a.goals += 1; else a.saved += 1;
      } else if (flag === false) {
        a.off += 1;
        if (e.outcomeFlag === "success") a.flagMismatch += 1;
      } else a.flagMismatch += 1;
    } else {
      // Flight shots: blocked | GK-contest | off-target.
      if (d.includes("blocked by")) {
        a.blocked += 1;
        if (flag !== true) a.flagMismatch += 1;
        if (e.outcomeFlag !== "failed") a.flagMismatch += 1;
      } else if (sp !== null) {
        a.gk += 1; a.sumSaveProb += sp; a.cntSaveProb += 1;
        if (flag !== true) a.flagMismatch += 1;
        if (e.outcomeFlag === "success") a.goals += 1; else a.saved += 1;
      } else {
        a.off += 1;
        if (flag !== false) a.flagMismatch += 1;
      }
    }
    const arr = shotsAtTick.get(e.tick) ?? [];
    arr.push(t);
    shotsAtTick.set(e.tick, arr);
  }
  for (const e of ev) {
    if (e.type !== "save") continue;
    saveEvents += 1;
    const d = e.detail ?? "";
    let kind = "UNMATCHED";
    if (d.startsWith("caught ")) kind = "caught";
    else if (d.startsWith("parried behind")) kind = "parriedBehind";
    else if (d.startsWith("parried penalty")) kind = "parriedPenalty";
    else if (d.startsWith("parried header")) kind = "parriedHeader";
    else if (d.startsWith("parried ")) kind = "parried";
    else if (d.startsWith("deflected to corner")) kind = "deflected";
    saveKind[kind] = (saveKind[kind] ?? 0) + 1;
    const at = shotsAtTick.get(e.tick);
    if (!at || at.length === 0) saveUnmatched += 1;
    else if (at.length > 1) saveAmbiguous += 1;
    else saveByShotType[at[0]] = (saveByShotType[at[0]] ?? 0) + 1;
  }
  console.log(`seed ${seed} done: shots so far raw=${rawShotEvents} voidPen=${voidPenalties} wallBlocks=${wallBlocks}`);
}

const fmt = (x: number, d = 3) => x.toFixed(d);
const pct = (a: number, b: number) => b > 0 ? `${((a / b) * 100).toFixed(1)}%` : "n/a";
console.log(`=== RECONCILIATION (expect: raw shot events 245, goals 17, save events 71) ===`);
console.log(`rawShotEvents=${rawShotEvents} voidPenalties=${voidPenalties} finalShots=${rawShotEvents - voidPenalties} goalEvents=${goalEvents} saveEvents=${saveEvents}`);
console.log(`block events: wall(FK, no shot event)=${wallBlocks} open=${openBlocks} other=${otherBlocks}`);
console.log(`flight blocked (shot events) box+long+fk=${aggs.box.blocked + aggs.long.blocked + aggs.fk.blocked} vs open block events=${openBlocks}`);
console.log(`=== ARRIVAL-RESOLVED v2 (penalty separate; header block = BLANK-by-construction) ===`);
for (const t of ["box", "long", "fk", "header", "penalty"] as ShotType[]) {
  const a = aggs[t];
  const onT = t === "penalty"
    ? a.n - a.off // penalty on-target = final minus missed (off-target flag)
    : a.blocked + a.gk;
  const meanP = a.cntP > 0 ? a.sumP / a.cntP : NaN;
  const meanSp = a.cntSaveProb > 0 ? a.sumSaveProb / a.cntSaveProb : NaN;
  const pGoal = a.n > 0 ? a.goals / a.n : NaN;
  const implied = t === "penalty" ? "n/a (taker-only, no pOnTarget)"
    : (a.n > 0 && a.cntP > 0 ? fmt((1 - (t === "header" ? 0 : a.blocked / Math.max(1, onT))) * (onT / a.n) * (1 - (isNaN(meanSp) ? 0 : meanSp))) : "n/a");
  console.log(`${t}: n=${a.n} off=${a.off} blocked=${t === "header" || t === "penalty" ? "BLANK-by-construction" : a.blocked} gkContest=${a.gk} goals=${a.goals} saved=${a.saved} ` +
    `P(onTarget)=${pct(onT, a.n)} (${onT}/${a.n}) meanPOnTarget=${isNaN(meanP) ? "BLANK(no roll)" : fmt(meanP)} ` +
    `P(block|onTarget)=${t === "header" || t === "penalty" ? "BLANK-by-construction" : pct(a.blocked, onT)} ` +
    `meanSaveProb=${isNaN(meanSp) ? "BLANK" : fmt(meanSp)} (n=${a.cntSaveProb}) realizedP(save|gk)=${pct(a.saved, a.gk)} ` +
    `meanXg=${a.n > 0 ? fmt(a.sumXg / a.n) : "n/a"} realizedP(goal)=${pct(a.goals, a.n)} impliedP(goal)=${implied} flagMismatch=${a.flagMismatch}`);
}
console.log(`FK attempted (shot events + wall blocks, wall has no shot event) = ${aggs.fk.n + wallBlocks} (shot events ${aggs.fk.n} + wall ${wallBlocks})`);
console.log(`=== SAVE KINDS (detail classification) ===`);
console.log(JSON.stringify(saveKind));
console.log(`=== SAVE EVENTS JOINED TO SHOT TYPE BY TICK ===`);
console.log(JSON.stringify(saveByShotType) + ` unmatched(no shot same tick)=${saveUnmatched} ambiguous(>1 shot same tick)=${saveAmbiguous}`);
console.log(`check: sum saveByShotType + unmatched + ambiguous = ${Object.values(saveByShotType).reduce((s, v) => s + v, 0) + saveUnmatched + saveAmbiguous} (expect ${saveEvents})`);
console.log(`check: save events by type vs saved counts: header saved=${aggs.header.saved} penalty saved-with-contest (see note) vs joined header/penalty saves above`);
