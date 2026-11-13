// Pillar 2 — meaningful-stats pipeline (Stage L, 2026-10-31).
//
// Reads a MatchResult event stream and outputs the core stats by
// layer and by phase. Pure function, no I/O, no RNG, no invented
// data: anything the engine does not model is reported BLANK with
// the reason, never proxied and never zero-filled (file 62).
//
// Layer 0: event-contract verification — every event must carry
// tSec, phase, source (Stage A contract); flags without an
// expectation are violations (file 54 forbids bare flags).
// Layer 1: per-team stats BY PHASE (6-phase vocab from Stage A).
//   Denominators are attempts in phase. Time-in-phase is DERIVED
//   from snapshots (1/sec, possession side's phase) and labelled
//   derived: a team's attacking-phase time = snapshots where it
//   has possession and the phase matches; its defensive-phase
//   time = snapshots where the opponent has possession, mapped
//   attacking_transition -> defensive_transition, everything else
//   -> organised_defence.
// Layer 2 (per team): attack creation = sum of shot xG; G-xG
//   total; defence volume = shots faced, quality = xGA per shot,
//   GK link = xGA - GA (positive = GK saved expectation, i.e.
//   conceded less than expected; negative = conceded excess).
//   Execution (xGoT-xG) and finishing (G-xGoT) are BLANK: no
//   xGoT model exists, and xGoT must never be proxied by xG or
//   by save probability (file 54/66). Luck (points-xPts) is
//   BLANK: no xPts model is wired. PPDA is BLANK: it needs
//   tracking data, and engine events are not tracking (file 66).
// Flags: per action type with an expectation — n, success rate,
//   mean expectation, calibration gap (success - meanExp).
//   NOTE on passes: the expectation on a pass event is the KICK
//   probability, while the outcome is the FULL pass (kick +
//   arrival), so the pass gap is negative by construction and
//   MEASURES the arrival-loss wedge, not a miscalibration.
// Pass classes (file 61): exactly one class per successful pass,
//   literal priority order transition > escape > build-up >
//   circulation > progression > final-third:
//   transition = phase attacking_transition (the 5 s window is
//     built into phaseAt, so no separate window is needed);
//   escape = breaksPress; build-up = phase build_up;
//   circulation = NOT progressive (any third — a sideways
//     final-third pass is keep-ball, not penetration);
//   progression = progressive AND origin third != final;
//   final-third = the remainder (progressive passes from the
//     final third — penetration inside the final third).
//   Failed passes carry no class (they achieved no job).
// Event list (file 66, 6 rules): only events that change a
//   layer-2 stat or exceed a layer-1 threshold. delta_tier2 is
//   non-zero ONLY for shots (G - xG: goal -> 1 - xG, else -xG);
//   other lines carry 0 (no direct L2 change — attributing the
//   shot's xG to its keypass would double-count creation).
//   Shots carry xG + G + delta; execution/finishing deltas are
//   BLANK (no xGoT) and are NOT in the line (a missing field is
//   reported in blanks, not faked as 0).
//   Cutback (event list rule 2) is derived: isCross + origin
//   third final + destination central (|y-34| <= 15). The sim's
//   own cutback rule additionally requires a wide ORIGIN; the
//   event stream does not carry the kick point, so the pipeline
//   drops that check (the cross label already implies width) —
//   documented approximation, not a silent redefinition.
//   Errors leading to shot/goal (rule 4) are DERIVED: a failed
//   pass/tackle by team A followed within 10 s by a team B shot
//   or goal. Class: fatigue if the actor's nearest snapshot
//   energy < 50, else personal if not under pressure, else
//   system (forced by pressure). The sim does not emit error
//   events natively, so these lines are labelled derived.
// Anim mapping: pass -> Soccer Pass.fbx, dribble -> Dribble.fbx,
//   tackle -> Soccer Tackle.fbx (demo-confirmed). Penalty Kick
//   is BANNED for general shots; no general shot clip is
//   confirmed, so shot anim = BLANK. Everything else BLANK.

import type { MatchEvent, MatchResult, PhaseLabel, TeamSide } from "./types.ts";

export type PassClass =
  | "transition"
  | "escape"
  | "build-up"
  | "circulation"
  | "progression"
  | "final-third";

export interface PhaseStats {
  passes: number;
  passSuccess: number;
  shots: number;
  xG: number;
  goals: number;
  tackles: number;
  tacklesWon: number;
  fouls: number;
  offsides: number;
  corners: number;
  saves: number;
}

export interface TeamLayer2 {
  xG: number;
  goals: number;
  gMinusXg: number;
  shotsFaced: number;
  xGA: number;
  xGAPerShot: number | null;
  goalsConceded: number;
  gkLink: number; // xGA - GA; positive = saved expectation
  execution: null; // BLANK: no xGoT model
  finishing: null; // BLANK: no xGoT model
  luck: null; // BLANK: no xPts model
}

export interface FlagCalibration {
  n: number;
  successRate: number;
  meanExpectation: number;
  gap: number; // successRate - meanExpectation
}

export interface EventListLine {
  id: string;
  match_clock: string; // MM:SS from tSec
  phase: PhaseLabel | undefined;
  team: TeamSide | null;
  player: string | null;
  action: string;
  pass_class: PassClass | null;
  x: number;
  z: number;
  expectation: number | null;
  outcome_flag: "success" | "failed" | null;
  delta_tier2: number;
  anim: string | null; // BLANK = null when no clip confirmed
  link_frame: number; // t in seconds; demo is 10 fps
}

export interface StatsReport {
  meta: {
    scoreHome: number;
    scoreAway: number;
    events: number;
    durationSec: number;
  };
  l0: {
    missingTsec: number;
    missingPhase: number;
    missingSource: number;
    bareFlags: number; // flags without expectation (must be 0)
  };
  teams: Record<TeamSide, {
    byPhase: Partial<Record<PhaseLabel, PhaseStats>>;
    totals: PhaseStats;
    timeInPhaseSec: Partial<Record<PhaseLabel, number>>; // DERIVED from snapshots
    l2: TeamLayer2;
    passClasses: Record<PassClass, number>;
    flags: Record<string, FlagCalibration>;
  }>;
  eventList: EventListLine[];
  blanks: string[];
}

const PHASES: PhaseLabel[] = [
  "build_up",
  "progression",
  "organised_attack",
  "attacking_transition",
  "defensive_transition",
  "organised_defence",
];

const emptyPhase = (): PhaseStats => ({
  passes: 0, passSuccess: 0, shots: 0, xG: 0, goals: 0,
  tackles: 0, tacklesWon: 0, fouls: 0, offsides: 0, corners: 0, saves: 0,
});

const DEF_PHASE_OF: Record<string, PhaseLabel> = {
  attacking_transition: "defensive_transition",
  build_up: "organised_defence",
  progression: "organised_defence",
  organised_attack: "organised_defence",
  defensive_transition: "organised_defence",
  organised_defence: "organised_defence",
};

function fmtClock(tSec: number | undefined): string {
  const t = Math.max(0, Math.floor(tSec ?? 0));
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}

export function classifyPass(e: MatchEvent): PassClass {
  if (e.phase === "attacking_transition") return "transition";
  if (e.breaksPress) return "escape";
  if (e.phase === "build_up") return "build-up";
  if (!e.progressive) return "circulation";
  if (e.third !== "final") return "progression";
  return "final-third";
}

function isCutback(e: MatchEvent): boolean {
  return e.isCross === true && e.third === "final" && Math.abs(e.y - 34) <= 15;
}

function animFor(action: string): string | null {
  if (action === "pass") return "Soccer Pass.fbx";
  if (action === "dribble") return "Dribble.fbx";
  if (action === "tackle") return "Soccer Tackle.fbx";
  return null; // BLANK: no confirmed clip (shot: Penalty Kick BANNED)
}

export function buildStatsReport(r: MatchResult): StatsReport {
  const l0 = { missingTsec: 0, missingPhase: 0, missingSource: 0, bareFlags: 0 };
  for (const e of r.events) {
    if (e.tSec === undefined) l0.missingTsec += 1;
    if (e.phase === undefined) l0.missingPhase += 1;
    if (e.source === undefined) l0.missingSource += 1;
    if (e.outcomeFlag !== undefined && e.expectation === undefined) l0.bareFlags += 1;
  }

  const mkTeam = () => ({
    byPhase: {} as Partial<Record<PhaseLabel, PhaseStats>>,
    totals: emptyPhase(),
    timeInPhaseSec: {} as Partial<Record<PhaseLabel, number>>,
    l2: {
      xG: 0, goals: 0, gMinusXg: 0, shotsFaced: 0, xGA: 0,
      xGAPerShot: null, goalsConceded: 0, gkLink: 0,
      execution: null, finishing: null, luck: null,
    } as TeamLayer2,
    passClasses: {
      transition: 0, escape: 0, "build-up": 0,
      circulation: 0, progression: 0, "final-third": 0,
    } as Record<PassClass, number>,
    flags: {} as Record<string, FlagCalibration>,
  });
  const teams = { home: mkTeam(), away: mkTeam() };
  const other = (s: TeamSide): TeamSide => (s === "home" ? "away" : "home");

  // Time-in-phase, DERIVED from snapshots (1/sec).
  for (const s of r.snapshots) {
    if (!s.phase) continue;
    const poss = s.possession as TeamSide | undefined;
    if (poss !== "home" && poss !== "away") continue;
    const t = teams[poss].timeInPhaseSec;
    t[s.phase] = (t[s.phase] ?? 0) + 1;
    const defPhase = DEF_PHASE_OF[s.phase] ?? "organised_defence";
    const dt = teams[other(poss)].timeInPhaseSec;
    dt[defPhase] = (dt[defPhase] ?? 0) + 1;
  }

  const flagAgg: Record<TeamSide, Record<string, { n: number; succ: number; expSum: number }>> =
    { home: {}, away: {} };
  const bumpFlag = (team: TeamSide, type: string, e: MatchEvent) => {
    if (e.expectation === undefined || e.outcomeFlag === undefined) return;
    const a = (flagAgg[team][type] ??= { n: 0, succ: 0, expSum: 0 });
    a.n += 1;
    if (e.outcomeFlag === "success") a.succ += 1;
    a.expSum += e.expectation;
  };

  const shots: MatchEvent[] = [];
  for (const e of r.events) {
    if (e.team !== "home" && e.team !== "away") continue;
    const tm = teams[e.team];
    const ph = e.phase;
    const ps = ph ? (tm.byPhase[ph] ??= emptyPhase()) : undefined;
    const add = (f: (s: PhaseStats) => void) => { if (ps) f(ps); f(tm.totals); };
    switch (e.type) {
      case "pass":
        add((s) => { s.passes += 1; if (e.outcomeFlag === "success") s.passSuccess += 1; });
        tm.passClasses[classifyPass(e)] += 1;
        bumpFlag(e.team, "pass", e);
        break;
      case "pass_failed":
        add((s) => { s.passes += 1; });
        bumpFlag(e.team, "pass", e);
        break;
      case "shot":
        add((s) => { s.shots += 1; s.xG += e.expectation ?? 0; });
        tm.l2.xG += e.expectation ?? 0;
        teams[other(e.team)].l2.shotsFaced += 1;
        teams[other(e.team)].l2.xGA += e.expectation ?? 0;
        shots.push(e);
        bumpFlag(e.team, "shot", e);
        break;
      case "goal":
        add((s) => { s.goals += 1; });
        tm.l2.goals += 1;
        teams[other(e.team)].l2.goalsConceded += 1;
        break;
      case "tackle":
        add((s) => { s.tackles += 1; if (e.outcomeFlag === "success") s.tacklesWon += 1; });
        bumpFlag(e.team, "tackle", e);
        break;
      case "foul":
        add((s) => { s.fouls += 1; });
        break;
      case "offside":
        add((s) => { s.offsides += 1; });
        break;
      case "corner":
        add((s) => { s.corners += 1; });
        break;
      case "save":
        add((s) => { s.saves += 1; });
        bumpFlag(e.team, "save", e);
        break;
      case "penalty":
        bumpFlag(e.team, "penalty", e);
        break;
    }
  }
  for (const side of ["home", "away"] as TeamSide[]) {
    const l2 = teams[side].l2;
    l2.gMinusXg = l2.goals - l2.xG;
    l2.xGAPerShot = l2.shotsFaced > 0 ? l2.xGA / l2.shotsFaced : null;
    l2.gkLink = l2.xGA - l2.goalsConceded;
    for (const [type, a] of Object.entries(flagAgg[side])) {
      const rate = a.n > 0 ? a.succ / a.n : 0;
      const mean = a.n > 0 ? a.expSum / a.n : 0;
      teams[side].flags[type] = { n: a.n, successRate: rate, meanExpectation: mean, gap: rate - mean };
    }
  }

  // Event list (file 66, 6 rules).
  const lines: EventListLine[] = [];
  const push = (e: MatchEvent, action: string, passClass: PassClass | null, delta: number) => {
    lines.push({
      id: `${e.type}-${e.tick ?? 0}-${lines.length}`,
      match_clock: fmtClock(e.tSec),
      phase: e.phase,
      team: e.team,
      player: e.player,
      action,
      pass_class: passClass,
      x: e.x, z: e.y,
      expectation: e.expectation ?? null,
      outcome_flag: e.outcomeFlag ?? null,
      delta_tier2: delta,
      anim: animFor(action),
      link_frame: e.tSec ?? 0,
    });
  };
  // Rule 1: every shot with xG + G + delta.
  for (const s of shots) {
    const isGoal = r.events.some((e) => e.type === "goal" && e.tick === s.tick && e.team === s.team);
    push(s, "shot", null, (isGoal ? 1 : 0) - (s.expectation ?? 0));
  }
  // Rule 2: keypass / into-box / cutback with pass class + phase.
  for (const e of r.events) {
    if (e.type !== "pass") continue;
    if (e.keypass || e.intoBox || isCutback(e)) {
      push(e, e.keypass ? "keypass" : e.intoBox ? "into-box" : "cutback", classifyPass(e), 0);
    }
  }
  // Rule 3: line-break / press-escape with flag + third.
  for (const e of r.events) {
    if (e.type !== "pass") continue;
    if (e.lineBroken || e.breaksPress) {
      push(e, e.lineBroken ? "line-break" : "press-escape", classifyPass(e), 0);
    }
  }
  // Rule 4 (DERIVED): errors leading to shot/goal within 10 s.
  const failTypes = new Set(["pass_failed", "tackle"]);
  const energyAt = (name: string, tick: number): number | null => {
    let best: number | null = null;
    for (const s of r.snapshots) {
      if (s.tick > tick) break;
      const p = s.players.find((x) => x.name === name);
      if (p?.energy !== undefined) best = p.energy;
    }
    return best;
  };
  for (const s of shots) {
    const opp = other(s.team as TeamSide);
    const window = r.events.filter((e) =>
      e.team === opp && failTypes.has(e.type) &&
      (e.type !== "tackle" || e.outcomeFlag === "failed") &&
      (s.tick ?? 0) - (e.tick ?? 0) >= 0 && (s.tick ?? 0) - (e.tick ?? 0) <= 300);
    const err = window[window.length - 1];
    if (!err) continue;
    const en = err.player ? energyAt(err.player, err.tick ?? 0) : null;
    const cls = en !== null && en < 50 ? "fatigue" : err.underPressure ? "system" : "personal";
    push(err, `error-${cls}`, null, 0);
  }
  // Rule 5: transitions -> shot within 10 s, with transition time.
  for (let i = 0; i < r.events.length; i++) {
    const e = r.events[i];
    if (e.type !== "possession_change") continue;
    const side = e.team;
    if (side !== "home" && side !== "away") continue;
    const shot = r.events.slice(i + 1).find((x) =>
      x.type === "shot" && x.team === side && (x.tick ?? 0) - (e.tick ?? 0) <= 300);
    if (shot) push(shot, "transition-shot", null, 0);
  }
  lines.sort((a, b) => a.link_frame - b.link_frame);

  return {
    meta: {
      scoreHome: r.scoreHome,
      scoreAway: r.scoreAway,
      events: r.events.length,
      durationSec: r.totalTicks / 30,
    },
    l0,
    teams,
    eventList: lines,
    blanks: [
      "execution (xGoT-xG): BLANK — no xGoT model; never proxied by xG or save probability.",
      "finishing (G-xGoT): BLANK — no xGoT model.",
      "luck (points-xPts): BLANK — no xPts model wired.",
      "PPDA: BLANK — needs tracking data; engine events are not tracking (file 66).",
      "position proficiency: BLANK in fixture — role adherence is position-role based only.",
      "form splits: BLANK — form grades are all null in the DB build.",
      "aggression: BLANK in fixture — card coefficient stays dormant/flat.",
      "free_kick_taking / punching / rushing_out / communication / concentration: BLANK in fixture — FK taker uses long_shots proxy, documented in sim.ts.",
    ],
  };
}
