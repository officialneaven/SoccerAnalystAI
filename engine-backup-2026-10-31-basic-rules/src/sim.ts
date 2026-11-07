// Simulation core, v0.4 calibrated (not a full FM clone).
// v0.3 added the long-term club strength layer (file 22): strength
// 0-100 per team, factor 0.85 + strength/100 x 0.30, relative factor
// clamped 0.85-1.15, applied to shot/pass/tackle probabilities.
// v0.4 calibrates rates to FM84 2025 PL data (file 24): per team per
// 90 min, targets are shots ~11-14, xG ~1.3-1.6, goals ~1.2-1.6,
// passes attempted ~440-545, pass completion ~90%, tackles ~10.
// Changes vs v0.3: dribble speed ~3 m/s (was ~8 m/s), tackle check
// every 900 ticks within 2.5 m (was every 30 ticks within 4 m), shot
// only on a 15% roll when in range (was automatic), shot probability
// scaled by 0.28 and capped at 0.25 (was cap 0.50), shot xG recorded
// as q x 0.22 (was raw q), pass base raised to 0.82 with smaller
// penalties (was base 0.50), 35% of decisions are dribble-only, and
// pass target is picked among the 3 most advanced teammates instead
// of always #1 (which ping-ponged the ball and gave 0 shots).
// Calibration result (20 seeds, 90 min, file 24): goals 0.97/team,
// shots 8.3/10.0, xG 1.41/1.62, passes 520/621, comp 81%/85%,
// tackles 10.6/8.6 — all within ~25% of FM84 2025 PL targets except
// Arsenal passes, which run ~15% high.
// Principle (ba, file 08-impact-matrix.md): no parameter stands alone
// and no event is decided by a single attribute. Every event outcome
// below is a product of several factors, and the factors are written
// into the event detail so the chain can be audited:
// - Movement: pace x stamina (fatigue) x work rate.
// - Tackle: defender tackling x work rate vs carrier decisions x pace.
// - Shot: distance x angle x pressure (nearest defender distance AND
//   tackling) x finishing x energy (fatigue) x chain bonus (previous
//   successful action in the same possession, decaying with ticks)
//   x opponent GK (CA proxy, labelled as proxy).
// - Pass: passing x vision x decisions x energy vs pass distance and
//   nearest defender tackling at the target.
// Coefficients here are PROVISIONAL engine weights, not measured
// impact cells. Impact cells (0.00-1.00, file 08) stay UNKNOWN until
// measured by ablation with paired seeds; they must not be confused
// with these weights.
// - Fixed timestep 30 Hz, pitch 110 x 68 m, 11v11.
// - Snapshots every 30 ticks for replay seek; replay playback
//   (src/replay.ts) never re-runs this AI.
import { SeededRng } from "./rng.ts";
import { fatigueFactor as atomicFatigueFactor } from "./atomic.ts";
import { assignRoles } from "./team-roles.ts";
import type { TeamRole } from "./team-roles.ts";
import { normalizeKey, resolvePosition } from "./safe-key.ts";
import {
  stepBall,
  launchState,
  type BallState,
} from "./ball-physics.ts";
import {
  computeLeadPoint,
  scorePassTarget,
  receiverReadiness,
  turnPenalty,
  failureOffset,
  PASS_SPEED_M_S,
  SHOT_SPEED_M_S,
  ARRIVAL_RADIUS_M,
  CONTROL_RADIUS_M,
} from "./pass.ts";
import type {
  Attributes,
  Manifest,
  MatchConfig,
  MatchEvent,
  MatchResult,
  PhaseLabel,
  PlayerInput,
  PlayerState,
  Snapshot,
  TeamInput,
  TeamSide,
} from "./types.ts";
import {
  gkSaveProb,
  gkCatchProb,
  gkDistributionProb,
  isOneOnOne,
  type GkState,
} from "./gk.ts";

export const PITCH_LENGTH = 110;
export const PITCH_WIDTH = 68;

const ANCHORS: Record<string, [number, number]> = {
  GK: [5, 34],
  DR: [25, 10],
  DC: [25, 34],
  DL: [25, 58],
  DM: [40, 34],
  MC: [50, 34],
  AMC: [65, 34],
  AML: [65, 12],
  AMR: [65, 56],
  STC: [80, 34],
  WBL: [40, 8],
  WBR: [40, 60],
  MR: [50, 56],
  ML: [50, 12],
};

function anchorFor(position: string, side: TeamSide): [number, number] {
  const pos = resolvePosition(position);
  // Safe anchor: SW không có trong ANCHORS → đá như DC trung tâm
  // (sweeper là hậu vệ trung tâm), không rơi về giữa sân chung chung.
  const a = ANCHORS[pos] ?? (pos === "SW" ? ANCHORS.DC : [50, 34]);
  // Away attacks the opposite goal, so mirror the anchor on x.
  return side === "home" ? a : [PITCH_LENGTH - a[0], a[1]];
}

function anchorForPlayer(p: PlayerInput, side: TeamSide): [number, number] {
  if (p.anchor) {
    return side === "home" ? p.anchor : [PITCH_LENGTH - p.anchor[0], p.anchor[1]];
  }
  return anchorFor(p.position, side);
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function dist(x1: number, y1: number, x2: number, y2: number): number {
  return Math.hypot(x2 - x1, y2 - y1);
}

// Provisional shot-quality estimator (same shape as xg-estimator.py v0.1).
export function shotQualityEst(
  distanceM: number,
  angleDeg: number,
  pressure01: number,
): number {
  const z =
    1.9 -
    0.09 * distanceM +
    0.012 * angleDeg -
    1.1 * pressure01;
  return 1 / (1 + Math.exp(-z));
}

type Effort = "sprint" | "jog" | "walk";

interface SimPlayer {
  input: PlayerInput;
  side: TeamSide;
  x: number;
  y: number;
  // Per-tick velocity (m/s), from the last movePlayer displacement.
  // Used for receiver lead points and as a PROXY for facing (the sim
  // has no body-orientation state); never presented as facing itself.
  vx: number;
  vy: number;
  energy: number; // 100 fresh, falls with effort / stamina
  distanceCovered: number;
  effort: Effort;
  injured: boolean;
  // Discipline (video-study parity): yellows accumulate per foul roll;
  // sentOff is RECORDED ONLY — 10v11 dismissal is not implemented
  // (needs bench + shape logic), so play continues 11v11. Labelled
  // limitation, not a hidden rule.
  yellows: number;
  sentOff: boolean;
  receiptTick: number;
  receiptX: number;
  receiptY: number;
  // v0.7 metrics (M01-M100): tracked live, per player, per match.
  distSprint: number; distJog: number; distWalk: number;
  distH1: number; distH2: number;
  pressDist: number; pressDistHigh: number; pressDistMid: number; pressDistLow: number;
  pressing: boolean; pressEpisodes: number; pressEpisodeDist: number;
  pressEffective: number; pressBypassed: number; pressSoloEpisodes: number; pressCoordinatedEpisodes: number;
  unforcedErrors: number; outOfShapeTicks: number;
  sprintToStealDist: number; sprintToStealCount: number;
  tacklesAttempted: number; tacklesWon: number;
  foulCounter: number; foulDangerous: number; foulBuildup: number; foulOther: number;
  foulThirdLow: number; foulThirdMid: number; foulThirdHigh: number;
  passThrough: number; passOneTouch: number; passShort: number; passLong: number; passCross: number; passNormal: number;
  // 2026-10-31 round: GK subsystem + defending + loose-ball states.
  gkState: GkState; // GK only; outfield players stay "Standing"
  defState: string | null; // defenders: Jockeying/Covering/Marking/Guarding/Pressing
  // Stage F: team-assigned structural role (per phase), distinct
  // from defState (executed this tick). Null until the first
  // phase assignment (tick 0).
  teamRole: TeamRole | null;
  pressCloseEmitted: boolean; // close-press event already fired this episode
  markTarget: SimPlayer | null; // marking stickiness: kept mark (Stage E)
  saves: number; savesCaught: number; savesParried: number;
  blocks: number; takeBallWins: number;
  holdUntil: number; // distribution hold: carrier holds ball until this tick
  peakSpeedInstant: number; // max per-tick speed (m/s) this match (Stage K)
}

interface NearestDefender {
  player: SimPlayer;
  distance: number;
}

// In-flight ball. Ball-physics frame: u = along the kick direction,
// w = perpendicular, y = up. Sim position = start + u*dir + w*perp.
// Passes carry their kick-time classification (type, tags, counters)
// so arrival applies exactly what the kick decided; shots carry their
// pre-rolled outcome (see flight field comment).
interface Flight {
  kind: "pass" | "shot";
  ball: BallState; // u = ball.x, w = ball.z, up = ball.y
  startX: number;
  startY: number;
  dirX: number;
  dirY: number;
  perpX: number;
  perpY: number;
  targetX: number;
  targetY: number;
  startTick: number;
  // Pass only (kick-time classification, applied at arrival on success).
  passer?: SimPlayer;
  targetPlayer?: SimPlayer;
  kickSuccess?: boolean; // kick roll: true = aimed at lead point
  passProb?: number;
  passDist?: number;
  targetPressure?: number;
  typeLabel?: string;
  passTags?: Partial<MatchEvent>;
  intendedX?: number; // lead point (failure flights land astray from it)
  intendedY?: number;
  effProg?: boolean;
  effLineBreak?: boolean;
  effFinalThird?: boolean;
  effIntoBox?: boolean;
  effCutback?: boolean;
  effWide?: boolean;
  effPressEscape?: boolean;
  effCarry?: number;
  effCarryCount?: number;
  effType?: "through" | "one-touch" | "short" | "long" | "cross" | "normal";
  // Shot only, v2 (2026-10-31 round): kick time decides ONLY
  // accuracy (on target or not); the outcome is resolved at ARRIVAL
  // against the GK (gkSaveProb) — never pre-rolled. The v1
  // shotOutcome/shotMissDetail fields are deleted: a pre-rolled
  // outcome and an arrival contest cannot both be true.
  shooter?: SimPlayer;
  shotXg?: number; // expectation recorded on the shot event (q x scale)
  shotDetail?: string;
  shotDistance?: number;
  shotNearestDef?: number;
  shotSide?: TeamSide;
  shotGoalDetail?: string; // "long shot" for long-shot goals, else undefined
  shotOnTarget?: boolean; // kick-time accuracy roll
  shotPOnTarget?: number; // accuracy probability (diagnostic, in detail)
  shotComingOut?: boolean; // 1v1 at kick time -> GK Coming Out
}

export class Sim {
  private rng: SeededRng;
  private players: SimPlayer[] = [];
  private ballX = PITCH_LENGTH / 2;
  private ballY = PITCH_WIDTH / 2;
  private carrier: SimPlayer | null = null;
  private possession: TeamSide = "home";
  private scoreHome = 0;
  private scoreAway = 0;
  private events: MatchEvent[] = [];
  private snapshots: Snapshot[] = [];
  private home: TeamInput;
  private away: TeamInput;
  private config: MatchConfig;
  private chainTick = -100000; // tick of last successful action in this possession
  private chainActive = false;
  private fouls = new Map<string, number>(); // Group 3: fouls per player, for foul numbering
  // Ball flight (video-study parity): when a pass/shot is kicked, the
  // ball no longer teleports — it flies under ball-physics (gravity +
  // bounce; Magnus is wired through stepBall but open-play shots and
  // passes use spin 0 in v1 — curving flight is a set-piece feature,
  // not claimed here). While flight is active there is no carrier:
  // decisions, dribbles and tackles pause until arrival resolves.
  // Passes resolve at arrival (control / interception are real);
  // shots pre-roll their outcome at kick (calibration-preserving:
  // the same pGoal logic as before) and the flight DELIVERS it to a
  // consistent endpoint. Arrival-contingent shot resolution (GK
  // reach, mid-flight blocks) is a documented v2 step, not this one.
  private flight: Flight | null = null;
  // Loose-ball window (Take Ball, Stage B/E): after a parried save
  // (or a kickoff contest, Stage G) the ball sits loose and nearby
  // players sprint to it; first arrival within 1.5 m wins it, else
  // the nearest player wins at the window end. While active there
  // is no carrier, so decisions/dribbles/tackles pause on their own.
  private looseBall: { untilTick: number; reason: string } | null = null;

  constructor(home: TeamInput, away: TeamInput, config: MatchConfig) {
    this.home = home;
    this.away = away;
    this.config = config;
    if (home.players.length !== 11 || away.players.length !== 11) {
      throw new Error("Each team must have exactly 11 players");
    }
    this.rng = new SeededRng(config.seed);
    for (const p of home.players) {
      // Safe key: chuẩn hoá position ngay khi nạp (bản copy, không
      // sửa fixture gốc dùng chung) để mọi check list vị trí sau
      // này (STC, GK, cross, tempo) đều khớp, kể cả khi fixture
      // ghi "ST", "CDM", "goalkeeper".
      const input: PlayerInput = { ...p, position: resolvePosition(p.position) };
      const [x, y] = anchorForPlayer(input, "home");
      this.players.push({ input, side: "home", x, y, vx: 0, vy: 0, energy: 100, distanceCovered: 0, effort: "jog", injured: false, yellows: 0, sentOff: false, receiptTick: -100000, receiptX: x, receiptY: y, distSprint: 0, distJog: 0, distWalk: 0, distH1: 0, distH2: 0, pressDist: 0, pressDistHigh: 0, pressDistMid: 0, pressDistLow: 0, pressing: false, pressEpisodes: 0, pressEpisodeDist: 0, pressEffective: 0, pressBypassed: 0, pressSoloEpisodes: 0, pressCoordinatedEpisodes: 0, unforcedErrors: 0, outOfShapeTicks: 0, pressEffective: 0, pressBypassed: 0, pressSoloEpisodes: 0, pressCoordinatedEpisodes: 0, pressEpisodeDist: 0, sprintToStealDist: 0, sprintToStealCount: 0, tacklesAttempted: 0, tacklesWon: 0, foulCounter: 0, foulDangerous: 0, foulBuildup: 0, foulOther: 0, foulThirdLow: 0, foulThirdMid: 0, foulThirdHigh: 0, passThrough: 0, passOneTouch: 0, passShort: 0, passLong: 0, passCross: 0, passNormal: 0, progPass: 0, lineBreakPass: 0, keyPass: 0, pressEscape: 0, finalThirdPass: 0, intoBoxPass: 0, cutbackPass: 0, wideTackle: 0, widePass: 0, carryProg: 0, carryProgCount: 0, gkState: "Standing", defState: null, teamRole: null, pressCloseEmitted: false, markTarget: null, saves: 0, savesCaught: 0, savesParried: 0, blocks: 0, takeBallWins: 0, holdUntil: -1, peakSpeedInstant: 0 });
    }
    for (const p of away.players) {
      const input: PlayerInput = { ...p, position: resolvePosition(p.position) };
      const [x, y] = anchorForPlayer(input, "away");
      this.players.push({ input, side: "away", x, y, vx: 0, vy: 0, energy: 100, distanceCovered: 0, effort: "jog", injured: false, yellows: 0, sentOff: false, receiptTick: -100000, receiptX: x, receiptY: y, distSprint: 0, distJog: 0, distWalk: 0, distH1: 0, distH2: 0, pressDist: 0, pressDistHigh: 0, pressDistMid: 0, pressDistLow: 0, pressing: false, pressEpisodes: 0, pressEpisodeDist: 0, pressEffective: 0, pressBypassed: 0, pressSoloEpisodes: 0, pressCoordinatedEpisodes: 0, unforcedErrors: 0, outOfShapeTicks: 0, pressEffective: 0, pressBypassed: 0, pressSoloEpisodes: 0, pressCoordinatedEpisodes: 0, pressEpisodeDist: 0, sprintToStealDist: 0, sprintToStealCount: 0, tacklesAttempted: 0, tacklesWon: 0, foulCounter: 0, foulDangerous: 0, foulBuildup: 0, foulOther: 0, foulThirdLow: 0, foulThirdMid: 0, foulThirdHigh: 0, passThrough: 0, passOneTouch: 0, passShort: 0, passLong: 0, passCross: 0, passNormal: 0, progPass: 0, lineBreakPass: 0, keyPass: 0, pressEscape: 0, finalThirdPass: 0, intoBoxPass: 0, cutbackPass: 0, wideTackle: 0, widePass: 0, carryProg: 0, carryProgCount: 0, gkState: "Standing", defState: null, teamRole: null, pressCloseEmitted: false, markTarget: null, saves: 0, savesCaught: 0, savesParried: 0, blocks: 0, takeBallWins: 0, holdUntil: -1, peakSpeedInstant: 0 });
    }
  }

  private goalX(side: TeamSide): number {
    return side === "home" ? PITCH_LENGTH : 0;
  }

  private nearestOpponent(p: SimPlayer): NearestDefender | null {
    let best: SimPlayer | null = null;
    let bestD = Infinity;
    for (const o of this.players) {
      if (o.side === p.side) continue;
      const d = dist(p.x, p.y, o.x, o.y);
      if (d < bestD) {
        bestD = d;
        best = o;
      }
    }
    return best ? { player: best, distance: bestD } : null;
  }

  // Nearest opponent to an arbitrary point (used for lead-point
  // openness/pressure: the danger at a pass target is who is near
  // where the ball WILL arrive, not where the receiver stands now).
  private nearestOpponentAt(x: number, y: number, side: TeamSide): NearestDefender | null {
    let best: SimPlayer | null = null;
    let bestD = Infinity;
    for (const o of this.players) {
      if (o.side === side) continue;
      const d = dist(x, y, o.x, o.y);
      if (d < bestD) {
        bestD = d;
        best = o;
      }
    }
    return best ? { player: best, distance: bestD } : null;
  }

  // Atomic core (2026-10-30): fatigue is defined ONCE in
  // atomic.ts. The sim delegates to it; no second formula lives
  // here, so sim and metrics can never drift apart on fatigue.
  private energyFactor(p: SimPlayer): number {
    return atomicFatigueFactor({ attributes: p.input.attributes, energy: p.energy, injured: p.injured, formGrade: null, condition: 100, matchSharpness: 100, positionSuitability: 100, tacticSuitability: 100 });
  }

  private chainFactor(tick: number): number {
    // Previous success in the same possession boosts the next action,
    // decaying to 1.0 after 90 ticks (3 s) without a new success.
    if (!this.chainActive) return 1;
    return tick - this.chainTick <= 90 ? 1.15 : 1;
  }

  // Club strength factor (file 22): long-term layer, applied to every
  // event of that team, not to a single event type. Provisional.
  private strengthFactor(side: TeamSide): number {
    const team = side === "home" ? this.home : this.away;
    if (team.strength === undefined) return 1;
    return 0.85 + (team.strength / 100) * 0.3;
  }

  private relativeStrength(side: TeamSide): number {
    const other: TeamSide = side === "home" ? "away" : "home";
    return clamp(
      this.strengthFactor(side) / this.strengthFactor(other),
      0.85,
      1.15,
    );
  }

  private opponentGk(side: TeamSide): SimPlayer | null {
    return (
      this.players.find((p) => p.side !== side && p.input.position === "GK") ??
      null
    );
  }

  // Group 1 helper: extra attributes default to 10 when a fixture
  // predates them, so old fixtures still load.
  private attr(p: SimPlayer, key: keyof Attributes): number {
    return p.input.attributes[key] ?? 10;
  }

  // NOTE (2026-10-31, shot v2): the old Group-1 gkFactor (average
  // GK rating as a shot multiplier) is DELETED — GK quality now
  // lives only in gk.ts (arrival contest), so no second GK model
  // can drift apart from it.
  private instructions(side: TeamSide): Required<TeamInstructions> {
    const ins = (side === "home" ? this.home : this.away).instructions ?? {};
    return {
      lineHeight: ins.lineHeight ?? 0.5,
      pressIntensity: ins.pressIntensity ?? 0.5,
      tempo: ins.tempo ?? 0.5,
      width: ins.width ?? 0.5,
    };
  }

  // Group 2: formation anchor adjusted by team instructions.
  private adjustedAnchor(p: SimPlayer): [number, number] {
    const [x, y] = anchorForPlayer(p.input, p.side);
    const ins = this.instructions(p.side);
    const dir = p.side === "home" ? 1 : -1;
    let nx = x;
    let ny = y;
    const defPos = ["GK", "DC", "DL", "DR", "WBL", "WBR", "DM"];
    const midPos = ["MC", "ML", "MR"];
    if (defPos.includes(p.input.position)) nx += dir * (ins.lineHeight - 0.5) * 20;
    else if (midPos.includes(p.input.position)) nx += dir * (ins.lineHeight - 0.5) * 10;
    const widePos = ["DL", "DR", "WBL", "WBR", "AML", "AMR", "ML", "MR"];
    if (widePos.includes(p.input.position)) {
      ny += Math.sign(y - PITCH_WIDTH / 2) * (ins.width - 0.5) * 12;
    }
    return [clamp(nx, 0, PITCH_LENGTH), clamp(ny, 0, PITCH_WIDTH)];
  }

  private movePlayer(p: SimPlayer, tx: number, ty: number): void {
    // v0.7: speed is pace x effort x fatigue. Sprint is 1.2x jog,
    // walk is 0.5x jog, injured players are halved again via
    // energyFactor. Base jog speed ~3 m/s at pace 15.
    const effortMult = p.effort === "sprint" ? 1.2 : p.effort === "walk" ? 0.5 : 1;
    const speed =
      (0.05 + (p.input.attributes.pace / 20) * 0.07) *
      this.energyFactor(p) *
      effortMult;
    const dx = clamp(tx - p.x, -speed, speed);
    const dy = clamp(ty - p.y, -speed, speed);
    p.x = clamp(p.x + dx, 0, PITCH_LENGTH);
    p.y = clamp(p.y + dy, 0, PITCH_WIDTH);
    // Velocity for lead points / turn proxy: displacement per tick
    // converted to m/s at the fixed timestep.
    p.vx = dx * this.config.ticksPerSecond;
    p.vy = dy * this.config.ticksPerSecond;
    // Stage K: instantaneous peak speed = max per-tick displacement
    // rate (NOT the 1-second window average the measure script
    // reports). Diagonal movement can exceed the axis speed because
    // dx and dy are clamped independently — that is the sim's own
    // movement model, reported as-is, not corrected here.
    const instSpeed = Math.hypot(dx, dy) * this.config.ticksPerSecond;
    if (instSpeed > p.peakSpeedInstant) p.peakSpeedInstant = instSpeed;
    const moved = Math.hypot(dx, dy);
    p.distanceCovered += moved;
    if (p.effort === "sprint") p.distSprint += moved;
    else if (p.effort === "jog") p.distJog += moved;
    else p.distWalk += moved;
    if (this.tick < 81000) p.distH1 += moved; else p.distH2 += moved;
    // Pressing distance: non-carrier side player moving while inside
    // press radius of the carrier. Third by the CARRIER's attack coord.
    if (this.carrier && p.side !== this.carrier.side && p.input.position !== "GK") {
      const d = dist(p.x, p.y, this.carrier.x, this.carrier.y);
      const pressRadius = 15 + this.instructions(p.side).pressIntensity * 20;
      if (d < pressRadius) {
        if (!p.pressing) {
          p.pressing = true; p.pressEpisodes += 1; p.pressEpisodeDist = 0;
          // Coordinated = at least one OTHER presser within 5 m of the
          // carrier at episode start (not just inside the 15-35 m press
          // radius, which makes almost every episode "coordinated").
          const othersClose = this.players.filter((o) => o.side === p.side && o !== p && o.pressing && this.carrier && dist(o.x, o.y, this.carrier.x, this.carrier.y) < 5).length;
          if (othersClose >= 1) p.pressCoordinatedEpisodes += 1; else p.pressSoloEpisodes += 1;
        }
        // File 66 press action: one event per episode, fired the
        // first tick the presser gets within 10 m of the carrier
        // (close pressing — the kind that forces escapes/turnovers).
        // Third = carrier's attacking third (same convention as pass
        // tags). No expectation/flag: a press is a situation marker,
        // its outcome is the later escape/turnover, credited in
        // metrics (pressEffective/pressBypassed), not on this event.
        if (d < 10 && !p.pressCloseEmitted && this.carrier) {
          p.pressCloseEmitted = true;
          const carrierAttack = this.attackX(this.carrier.side, this.carrier.x);
          this.emit(this.tick, "press", p.side, p.input.name, `on ${this.carrier.input.name}`, undefined, {
            third: carrierAttack < PITCH_LENGTH / 3 ? "own" : carrierAttack < (PITCH_LENGTH * 2) / 3 ? "mid" : "final",
          });
        }
        p.pressDist += moved;
        p.pressEpisodeDist += moved;
        // Third from the PRESSING player's perspective: high = ball in
        // the opponent's final third, low = ball in own third.
        const bx = this.ballX;
        const isHigh = p.side === "home" ? bx > 73 : bx < 37;
        const isLow = p.side === "home" ? bx < 37 : bx > 73;
        if (isHigh) p.pressDistHigh += moved;
        else if (isLow) p.pressDistLow += moved;
        else p.pressDistMid += moved;
      } else {
        p.pressing = false;
        p.pressCloseEmitted = false;
      }
    }
    // v0.7 attrition (foundation): drain is per tick by effort, not
    // per metre, so sprinting, pressing and carrying cost far more
    // than jogging to position, and walking recovers. Stamina scales
    // the drain (stamina 20 drains 0.6x, stamina 10 drains 1.1x).
    // Expected end-of-match energy: high-effort players ~25-40,
    // average players ~50-65, GKs ~90. Deliberately harsh.
    const staminaScale = 1.6 - p.input.attributes.stamina / 20;
    const gkRate = p.input.position === "GK" ? 0.1 : 1;
    if (p.effort === "sprint") {
      p.energy = Math.max(0, p.energy - 0.0015 * staminaScale * gkRate);
    } else if (p.effort === "jog") {
      p.energy = Math.max(0, p.energy - 0.0005 * staminaScale * gkRate);
    } else {
      p.energy = Math.min(100, p.energy + 0.0006);
    }
  }

  // v0.7: effort assignment, run once per tick before movement.
  // Carrier sprints in space, jogs under pressure; pressing defenders
  // sprint when close to the carrier; everyone else jogs to position
  // or walks when already there. Injured players never sprint.
  private assignEffort(): void {
    for (const p of this.players) {
      if (p.injured) {
        p.effort = "jog";
        continue;
      }
      // GK tracking a shot at their goal sprints to the arrival
      // point; loose-ball chasers sprint to the ball; a GK holding
      // the ball walks (no dribble, distribution via decide()).
      if (this.flight?.kind === "shot" && p.input.position === "GK") {
        const myGoalX = p.side === "home" ? 0 : PITCH_LENGTH;
        if (Math.abs(this.flight.targetX - myGoalX) < 20) {
          p.effort = "sprint";
          continue;
        }
      }
      if (this.looseBall && dist(p.x, p.y, this.ballX, this.ballY) < 15) {
        p.effort = "sprint";
        continue;
      }
      if (p === this.carrier) {
        if (p.input.position === "GK") {
          p.effort = "walk";
          continue;
        }
        const near = this.nearestOpponent(p);
        p.effort = near && near.distance > 8 ? "sprint" : "jog";
        continue;
      }
      if (this.carrier && p.side !== this.carrier.side) {
        const d = dist(p.x, p.y, this.carrier.x, this.carrier.y);
        const pressRadius = 15 + this.instructions(p.side).pressIntensity * 20;
        if (d < pressRadius) {
          p.effort = d < 10 ? "sprint" : "jog";
          continue;
        }
      }
      const [ax, ay] = this.adjustedAnchor(p);
      p.effort = dist(p.x, p.y, ax, ay) > 5 ? "jog" : "walk";
    }
  }

  // Pillar 2 (file 55/66): the play's phase at an event. Derived
  // from possession + regain recency + the ball's attacking third —
  // a PROVISIONAL derivation rule (the sim has no phase detector),
  // documented here, not tracking data. Transition window = 150
  // ticks (5 s), the same window the foul-intent rule already uses
  // for "counter-stop".
  private phaseAt(tick: number, team: TeamSide | null): PhaseLabel {
    const possSide = this.possession;
    const teamSide = team ?? possSide;
    const ballAttack = this.attackX(possSide, this.ballX);
    const recentRegain = tick - this.lastPossessionTick <= 150;
    if (teamSide === possSide) {
      if (recentRegain) return "attacking_transition";
      if (ballAttack < PITCH_LENGTH / 3) return "build_up";
      if (ballAttack < (PITCH_LENGTH * 2) / 3) return "progression";
      return "organised_attack";
    }
    if (recentRegain) return "defensive_transition";
    return "organised_defence";
  }

  private emit(
    tick: number,
    type: MatchEvent["type"],
    team: TeamSide | null,
    player: string | null,
    detail?: string,
    xg?: number,
    extra?: Partial<MatchEvent>,
  ): MatchEvent {
    const ev: MatchEvent = {
      tick,
      type,
      team,
      player,
      x: this.ballX,
      y: this.ballY,
      detail,
      ...(xg !== undefined ? { xg } : {}),
      // File 66 contract, auto-filled for EVERY event: time, phase,
      // source. Callers add expectation/outcomeFlag ONLY where a
      // numeric expectation exists (file 54: no bare flags).
      tSec: tick / this.config.ticksPerSecond,
      phase: this.phaseAt(tick, team),
      source: "engine",
      ...extra,
    };
    this.events.push(ev);
    return ev;
  }

  private snapshot(tick: number): void {
    this.snapshots.push({
      tick,
      ballX: this.ballX,
      ballY: this.ballY,
      // Flight height (m) for future 3D use; grounded = ball radius.
      ballH: this.flight ? this.flight.ball.y : 0.11,
      carrier: this.carrier ? this.carrier.input.name : null,
      possession: this.possession,
      scoreHome: this.scoreHome,
      scoreAway: this.scoreAway,
      // Pillar 3: frame phase for the timeline exporter (possession
      // side's phase) + GK/defender state for the UI labels.
      phase: this.phaseAt(tick, null),
      players: this.players.map((p) => ({
        name: p.input.name,
        position: p.input.position,
        side: p.side,
        x: p.x,
        y: p.y,
        energy: Math.round(p.energy),
        injured: p.injured,
        state: p.input.position === "GK" ? p.gkState : p.defState ?? undefined,
        role: p.teamRole ?? undefined,
      })),
    });
  }

  private kickoff(tick: number, side: TeamSide): void {
    this.chainActive = false;
    // Reset every player to its formation anchor. Without this, a
    // striker left standing near the opponent goal after the previous
    // play would score again on the very next decision tick, producing
    // goal clusters 3 s apart (bug found in the seed-7 3-min match).
    for (const p of this.players) {
      const [x, y] = this.adjustedAnchor(p);
      p.x = x;
      p.y = y;
      if (p.input.position === "GK") p.gkState = "Standing";
    }
    const st = this.players.find(
      (p) => p.side === side && p.input.position === "STC",
    ) ?? this.players
      .filter((p) => p.side === side && p.input.position !== "GK")
      .sort((a, b) => this.attackX(side, b.x) - this.attackX(side, a.x))[0];
    // Safe key: không có STC thì giao bóng cho cầu thủ dâng cao
    // nhất (không phải GK). Chỉ khi đội không còn ai ngoài sân
    // mới return — trước đây thiếu STC là trận kẹt luôn.
    if (!st) return;
    this.carrier = st;
    this.possession = side;
    this.ballX = st.x;
    this.ballY = st.y;
    // Phase derivation: kickoff is a possession gain, so the regain
    // clock restarts here (also keeps the foul counter-stop window
    // honest after a goal restart).
    this.lastPossessionTick = tick;
    this.seqSide = side;
    this.seqCount[side] += 1;
    this.seqStartTick = tick;
    this.seqPasses = 0;
    this.seqEnteredFinal = false;
    this.emit(tick, "kickoff", side, st.input.name);
  }

  private tick = 0;
  // Stage F: last assigned phase per side (role reassignment
  // trigger — roles change only when the side's phase changes).
  private lastPhase: Record<TeamSide, string | null> = { home: null, away: null };
  private step(tick: number): void {
    this.tick = tick;
    this.assignEffort();
    // Stage E pre-pass (for Covering): is any back-line defender
    // of each side engaged with the carrier this tick? A covering
    // defender drops deeper only when a fellow back-line defender
    // presses — computed here because loop order would otherwise
    // make covering lag one tick behind pressing.
    const backLineEngaged: Record<TeamSide, boolean> = { home: false, away: false };
    if (this.carrier) {
      for (const q of this.players) {
        if (q.side === this.carrier.side) continue;
        if (!["DC", "DL", "DR"].includes(q.input.position)) continue;
        const pr = 15 + this.instructions(q.side).pressIntensity * 20;
        if (dist(q.x, q.y, this.carrier.x, this.carrier.y) < Math.min(pr, 12)) {
          backLineEngaged[q.side] = true;
        }
      }
    }
    // Stage F: team role assignment, per phase (see
    // refreshTeamRoles — roles change only when the side's phase
    // changes, which is what makes this a team layer rather than
    // a per-player derivation).
    this.refreshTeamRoles(tick);
    // 1. Move non-carriers. v0.7 adds two off-ball behaviours on top
    // of anchor drift: attackers on the carrier's team make forward
    // runs (off_the_ball shifts their target toward goal), and
    // defenders not pressing mark their nearest opponent attacker
    // (marking decides how tight, 2-5 m toward their own goal).
    for (const p of this.players) {
      if (p === this.carrier) continue;
      const [ax, ay] = this.adjustedAnchor(p);
      let tx = ax;
      let ty = ay;
      const dir = p.side === "home" ? 1 : -1;
      // No defensive state without a ball holder (flight, loose
      // ball) or while their own team attacks: defState is set
      // fresh every tick by the opposite-side branch below. A
      // kept mark is likewise dropped (marking stickiness only
      // lives while defending).
      if (!this.carrier) { p.defState = null; p.markTarget = null; }
      if (this.carrier && p.side === this.carrier.side) {
        p.defState = null;
        p.markTarget = null;
        // Stage F: forward runs by ASSIGNED role, not by position
        // list. Attack roles run 8 m (the old blanket value, now
        // earned by role — wingbacks overlap in organised_attack,
        // MCs arrive late); Progress roles run 4 m; BuildUp roles
        // hold shape (0 m). The old list (AMC/AML/AMR/STC only)
        // is superseded: a MC assigned Progress in attack runs,
        // a STC assigned BuildUp (never, in this assignment) would
        // not. Scaled by off_the_ball as before.
        const runM = p.teamRole === "Attack" ? 8 : p.teamRole === "Progress" ? 4 : 0;
        if (runM > 0) {
          tx = ax + dir * ((p.input.attributes.off_the_ball ?? 10) / 20) * runM;
        }
      }
      // GK NEVER presses: the GK guards the goal (shot v2 made GK
      // position decide saves, and a pressing GK gets dragged out
      // of the goal — measured 2026-10-31: 10 goals/match with GK
      // chase on, because the GK arrived at shots metres out of
      // position. The press-distance tracker in movePlayer already
      // excludes GKs; this branch is the matching exclusion.)
      // Stage E: full defending state machine (open-football
      // checklist states, reimplemented — each state moves
      // differently, so the state IS behaviour, not a label).
      // Priority for a defender out of possession: Jockeying >
      // Pressing > Marking > Covering > Guarding > Holding Line.
      if (this.carrier && p.side !== this.carrier.side && p.input.position !== "GK") {
        const d = dist(p.x, p.y, this.carrier.x, this.carrier.y);
        // Group 2: press radius grows with pressIntensity: 15-35 m.
        const pressRadius = 15 + this.instructions(p.side).pressIntensity * 20;
        // Holding Line (Stage D): the back line does NOT chase.
        // CBs press only within 12 m, otherwise they hold the
        // line; midfield keeps the team press radius. Without
        // this, pressing CBs dragged the offside line apart and
        // the second-last line was meaningless.
        const isBackLine = ["DC", "DL", "DR"].includes(p.input.position);
        const effRadius = isBackLine ? Math.min(pressRadius, 12) : pressRadius;
        const isDefender = ["DC", "DL", "DR", "DM"].includes(p.input.position);
        // Pressure stickiness (League-Soccer concept,
        // reimplemented): a defender who pressed last tick keeps
        // pressing until the carrier is 5 m beyond the radius —
        // no flicker at the boundary. Last tick's defState is the
        // memory; no new field needed.
        const holdRadius = p.defState === "Pressing" ? effRadius + 5 : effRadius;
        // Jockeying: close AND goal-side (defender between carrier
        // and the goal the carrier attacks, in the carrier's frame)
        // — hold 2 m goal-side and mirror, delaying instead of
        // diving in. The tackle check (< 2.5 m, every 900 ticks)
        // still fires if the carrier dribbles into the jockey.
        const carrierFrame = (q: SimPlayer) =>
          this.carrier!.side === "home" ? q.x : PITCH_LENGTH - q.x;
        const goalSide = carrierFrame(p) > carrierFrame(this.carrier);
        if (isDefender && d < 6 && goalSide) {
          tx = this.carrier.x - dir * 2;
          ty = this.carrier.y;
          p.defState = "Jockeying";
          p.markTarget = null;
        } else if (d < holdRadius) {
          tx = this.carrier.x;
          ty = this.carrier.y;
          p.defState = isDefender ? "Pressing" : null;
          p.markTarget = null;
        } else if (isDefender) {
          // Marking: nearest opponent attacker, offset toward own goal.
          const attackers = this.players.filter(
            (o) => o.side !== p.side && ["AMC", "AML", "AMR", "STC"].includes(o.input.position),
          );
          attackers.sort((a, b) => dist(p.x, p.y, a.x, a.y) - dist(p.x, p.y, b.x, b.y));
          const nearest = attackers[0];
          // Marking stickiness: keep the current man unless a new
          // one is > 2 m closer — no flicker between two runners.
          let mark: SimPlayer | undefined = nearest;
          const prev = p.markTarget;
          if (prev && prev.side !== p.side &&
            ["AMC", "AML", "AMR", "STC"].includes(prev.input.position)) {
            const prevD = dist(p.x, p.y, prev.x, prev.y);
            const nearD = nearest ? dist(p.x, p.y, nearest.x, nearest.y) : Infinity;
            if (!(nearD + 2 < prevD)) mark = prev;
          }
          if (mark) {
            // Mark guard (Stage D back line, Stage E extended to
            // DM): do not follow a mark more than 12 m from the
            // anchor — the defender holds shape instead.
            if (dist(ax, ay, mark.x, mark.y) > 12) {
              if (isBackLine && backLineEngaged[p.side]) {
                // Covering: a fellow back-line defender presses,
                // so drop 2 m toward own goal to cover the space
                // behind the press.
                tx = ax - dir * 2;
                ty = ay;
                p.defState = "Covering";
              } else if (isBackLine) {
                tx = ax;
                ty = ay;
                p.defState = "Holding Line";
              } else {
                // DM guarding its zone (Stage E Guarding).
                tx = ax;
                ty = ay;
                p.defState = "Guarding";
              }
              p.markTarget = null;
            } else {
              const offset = 5 - ((p.input.attributes.marking ?? 10) / 20) * 3;
              tx = mark.x - dir * offset;
              ty = mark.y;
              p.defState = "Marking";
              p.markTarget = mark;
            }
          } else {
            // Defensive fallback (unreachable in 11v11 — the
            // opponent always fields attackers — but never crash).
            tx = ax;
            ty = ay;
            p.defState = isBackLine ? "Holding Line" : "Guarding";
            p.markTarget = null;
          }
        } else {
          p.defState = null;
          p.markTarget = null;
        }
      }
      // Flight: the intended receiver runs onto the lead point
      // instead of drifting to anchor, so arrival control is a real
      // contest rather than a coin flip about drift.
      if (this.flight?.kind === "pass" && this.flight.targetPlayer === p) {
        tx = this.flight.targetX;
        ty = this.flight.targetY;
      }
      // GK subsystem: line positioning + shot tracking.
      // Line positioning: when the opponent brings the ball into
      // this GK's defensive third, the GK takes up a line position
      // (1.5 m off the line, shading toward the ball) instead of
      // sitting at the formation anchor 5-7 m out. Measured
      // 2026-10-31: a GK 6 m off the line cannot cover the mouth
      // (reach ~3.3 m), so v2 leaked goals at 0.35-0.40/shot until
      // this was added. In build-up (ball far away) the GK stays
      // at the formation anchor, as a modern GK should.
      // Holding Ball / Distributing are owned by the save and
      // distribution code and are never overwritten here.
      if (p.input.position === "GK") {
        const dangerSide: TeamSide = p.side === "home" ? "away" : "home";
        const dangerAttack = this.attackX(dangerSide, this.ballX);
        if (dangerAttack > 73) {
          tx = p.side === "home" ? 1.5 : PITCH_LENGTH - 1.5;
          ty = clamp(this.ballY, 30, 38);
        }
        const f = this.flight;
        const myGoalX = p.side === "home" ? 0 : PITCH_LENGTH;
        const shotAtMe = f?.kind === "shot" && Math.abs(f.targetX - myGoalX) < 20;
        if (shotAtMe && f) {
          if (f.shotComingOut && f.shooter) {
            tx = f.shooter.x;
            ty = f.shooter.y;
            p.gkState = "Coming Out";
          } else {
            tx = f.targetX;
            ty = f.targetY;
            p.gkState = Math.abs(p.y - f.targetY) > 2 ? "Diving" : "Preparing for Save";
          }
        } else if (p.gkState === "Preparing for Save" || p.gkState === "Diving" || p.gkState === "Coming Out") {
          p.gkState = "Standing";
        }
      }
      // Loose-ball window: nearby players sprint to the ball instead
      // of drifting to anchor (Take Ball contest, Stage B/E).
      if (this.looseBall && dist(p.x, p.y, this.ballX, this.ballY) < 15) {
        tx = this.ballX;
        ty = this.ballY;
      }
      this.movePlayer(p, tx, ty);
      // Individual error (positioning): non-carrier, not pressing,
      // far from anchor = out of shape. Overlap/press triggers are
      // excluded because movePlayer target already accounts for them
      // (press target = carrier, run target = forward anchor).
      if (!p.pressing) {
        const [ax2, ay2] = this.adjustedAnchor(p);
        if (dist(p.x, p.y, ax2, ay2) > 20) p.outOfShapeTicks += 1;
      }
    }
    // Loose-ball win check (after movement, before flight/decision
    // sections — carrier is null during the window so those skip):
    // first arrival within 1.5 m wins; at the window end the
    // nearest player wins (no stuck state, no teleport of players).
    if (this.looseBall) {
      const lb = this.looseBall;
      let winner: SimPlayer | null = null;
      let winnerD = Infinity;
      for (const p of this.players) {
        const d = dist(p.x, p.y, this.ballX, this.ballY);
        if (d < winnerD) {
          winnerD = d;
          winner = p;
        }
      }
      if (winner && (winnerD < 1.5 || tick >= lb.untilTick)) {
        // Second balls: parried saves AND blocked shots rebounding
        // in play (Stage E). Parries/corner-clears behind are not
        // second balls (see the test identity in sim.test.ts).
        const secondBall = lb.reason === "parried save" || lb.reason === "blocked shot";
        this.winLooseBall(tick, winner, lb.reason, secondBall);
      }
    }
    // v0.7 injury check, once per minute: only players below 25 energy
    // are at risk, risk rises as energy falls and with injury_proneness.
    if (tick % 1800 === 0) {
      for (const p of this.players) {
        if (p.injured || p.energy >= 25 || p.input.position === "GK") continue;
        const risk =
          ((25 - p.energy) / 25) * 0.02 * (0.5 + ((p.input.attributes.injury_proneness ?? 10) / 20));
        if (this.rng.chance(risk)) {
          p.injured = true;
          this.emit(tick, "injury", p.side, p.input.name, `energy=${p.energy.toFixed(0)}, risk=${risk.toFixed(3)}`);
        }
      }
    }
    // 1b. Ball flight: advance the flying ball; arrival resolves the
    // pass/shot. While flight is active there is no carrier, so the
    // dribble/tackle/decision sections below skip on their own.
    this.advanceFlight(tick);
    // 2. Carrier dribbles toward the opponent goal — except the GK,
    // who HOLDS the ball (a GK dribbling upfield is not football).
    // The GK distributes via the normal decide() pass machinery
    // within one decision interval (<= 90 ticks).
    if (this.carrier) {
      const c = this.carrier;
      if (c.input.position === "GK") {
        c.vx = 0;
        c.vy = 0;
        this.ballX = c.x;
        this.ballY = c.y;
      } else {
        const gx = this.goalX(c.side);
        const oldX = c.x;
        const oldY = c.y;
        this.movePlayer(c, gx, PITCH_WIDTH / 2);
        // Keep the dribble mostly forward, not fully central: restore part
        // of the lateral drift that movePlayer toward centre would add.
        void oldX;
        void oldY;
        this.ballX = c.x;
        this.ballY = c.y;
      }
    }
    // 2b. Tackle check every 900 ticks (30 s): a defender within 2.5 m
    //     can win the ball. The v0.3 check every 30 ticks produced
    //     ~24 tackles in 180 s, i.e. ~700 per 90 min vs a target of ~10;
    //     even the 300-tick check gave ~36 per team per 90 min.
    if (this.carrier && tick % 900 === 0) {
      const near = this.nearestOpponent(this.carrier);
      if (near && near.distance < 2.5 && near.player.input.position !== "GK") {
        const def = near.player.input.attributes;
        const car = this.carrier.input.attributes;
        // Group 1: dribbling now resists the tackle alongside decisions.
        const pWin = clamp(
          (def.tackling / 20) *
            (def.work_rate / 20) *
            (1.2 - (car.decisions + (car.dribbling ?? 10)) / 40) *
            this.energyFactor(near.player) *
            this.relativeStrength(near.player.side),
          0.02,
          0.18,
        );
        near.player.tacklesAttempted += 1;
        if (Math.abs(near.player.y - PITCH_WIDTH / 2) > 20) near.player.wideTackle += 1;
        if (this.rng.chance(pWin)) {
          near.player.tacklesWon += 1;
          // Sprint-to-steal: if the tackler was sprinting, the sprint
          // distance covered in this pressing episode counts.
          if (near.player.effort === "sprint") {
            near.player.sprintToStealDist += near.player.pressEpisodeDist;
            near.player.sprintToStealCount += 1;
          }
          this.emit(tick, "tackle", near.player.side, near.player.input.name, `p=${pWin.toFixed(2)} vs ${this.carrier.input.name}`, undefined, { expectation: pWin, outcomeFlag: "success" });
          this.changePossession(tick, "tackle won", undefined, true);
          if (tick % this.config.ticksPerSecond === 0) this.snapshot(tick);
          return;
        }
        // Group 3: failed tackle is a foul 20% of the time. A foul
        // inside the defender's own box (within 18 m of their goal)
        // is a penalty; otherwise a free kick, ball stays with the
        // fouled team. Cards: PER-FOUL roll (video-study parity) —
        // the old 5th-foul rule never fired (14 fouls spread over
        // ~20 players ≈ 0.7/player/match), so matches had 0 yellows
        // against a 3–4 target.
        if (this.rng.chance(0.15)) {
          const fouler = near.player;
          const foulKey = normalizeKey(fouler.input.name);
          const count = (this.fouls.get(foulKey) ?? 0) + 1;
          this.fouls.set(foulKey, count);
          // v0.7 foul intent (M60-M62): counter-stop = foul within 5 s
          // of a possession change (tick - lastPossessionTick <= 150);
          // dangerous-stop = ball in the fouler's defensive third and
          // the attack already produced a shot or key pass (chain>=2);
          // buildup-stop = ball in midfield and chain>=2 passes.
          // Otherwise other. Third by the FOULER's defensive third.
          const foulerThird = fouler.side === "home" ? (this.carrier.x < 37 ? "low" : this.carrier.x < 73 ? "mid" : "high") : (this.carrier.x > 73 ? "low" : this.carrier.x > 37 ? "mid" : "high");
          const ownGx = fouler.side === "home" ? 0 : PITCH_LENGTH;
          const distToFoulerGoal = dist(this.carrier.x, this.carrier.y, ownGx, PITCH_WIDTH / 2);
          if (foulerThird === "low") fouler.foulThirdLow += 1;
          else if (foulerThird === "mid") fouler.foulThirdMid += 1;
          else fouler.foulThirdHigh += 1;
          let intent = "other";
          if (tick - this.lastPossessionTick <= 150) { fouler.foulCounter += 1; intent = "counter-stop"; }
          else if (foulerThird === "low" && distToFoulerGoal < 25) { fouler.foulDangerous += 1; intent = "dangerous-stop"; }
          else if (foulerThird === "mid" && this.chainPassCount >= 3) { fouler.foulBuildup += 1; intent = "buildup-stop"; }
          else fouler.foulOther += 1;
          this.emit(tick, "foul", fouler.side, fouler.input.name, `foul #${count} on ${this.carrier.input.name} intent=${intent}`);
          // Per-foul card roll: pCard = 0.28 × (0.5 + aggression/20)
          // on the FM 1–20 scale. NOTE (2026-10-31): this fixture
          // carries NO aggression attribute, so the term is dormant
          // and pCard is flat 0.28 for now — the scaling activates
          // only when aggression data arrives. Base tuned 0.22 →
          // 0.28 after measurement: 15 seeds gave ~13 fouls/match
          // and a ~0.19 card rate, i.e. ~2.5 yellows/match against
          // the 3–4 target; 0.28 projects ~3.6.
          // 2nd yellow → second_yellow + red_card events, sentOff
          // RECORDED ONLY (10v11 dismissal is not implemented: no
          // bench/shape logic — labelled limitation, play continues
          // 11v11).
          const aggression = fouler.input.attributes.aggression ?? 10;
          const pCard = 0.28 * (0.5 + aggression / 20);
          if (this.rng.chance(pCard)) {
            fouler.yellows += 1;
            if (fouler.yellows >= 2) {
              fouler.sentOff = true;
              this.emit(tick, "second_yellow", fouler.side, fouler.input.name, `2nd yellow (foul #${count})`);
              this.emit(tick, "red_card", fouler.side, fouler.input.name, `sent off after 2nd yellow`);
            } else {
              // File 54: the card roll travels with the card event.
              // No outcomeFlag: a card is not a success/failure.
              this.emit(tick, "yellow_card", fouler.side, fouler.input.name, `foul #${count} p=${pCard.toFixed(2)}`, undefined, { expectation: pCard });
            }
          }
          const ownGoalX = fouler.side === "home" ? 0 : PITCH_LENGTH;
          const distToOwnGoal = dist(fouler.x, fouler.y, ownGoalX, PITCH_WIDTH / 2);
          if (distToOwnGoal < 18 && this.rng.chance(0.25)) {
            this.takePenalty(tick, this.carrier.side);
          } else {
            this.emit(tick, "free_kick", this.carrier.side, this.carrier.input.name, `after foul by ${fouler.input.name}`);
          }
          if (tick % this.config.ticksPerSecond === 0) this.snapshot(tick);
          return;
        }
        // File 66 duel action: a lost tackle that is NOT a foul is
        // still a duel attempt — it was invisible before (only wins
        // emitted), so duel attempts were undercounted in events.
        // No RNG here, so seed reproducibility is untouched.
        this.emit(tick, "tackle", near.player.side, near.player.input.name, `lost vs ${this.carrier.input.name} p=${pWin.toFixed(2)}`, undefined, { expectation: pWin, outcomeFlag: "failed" });
      }
    }
    // 3. Decision every 90 ticks (3 s): shoot, pass, or keep dribbling.
    if (this.carrier && tick % 90 === 0) {
      this.decide(tick);
    }
    if (tick % this.config.ticksPerSecond === 0) {
      this.snapshot(tick);
    }
  }

  private decide(tick: number): void {
    const c = this.carrier;
    if (!c) return;
    // T-metrics: first entry of this possession sequence into the final
    // third = build-up time (seconds from sequence start to entry).
    if (!this.seqEnteredFinal && this.attackX(c.side, c.x) > (PITCH_LENGTH * 2) / 3) {
      this.seqEnteredFinal = true;
      this.seqBuildUp[c.side].push((tick - this.seqStartTick) / this.config.ticksPerSecond);
      this.finalEntries[c.side] += 1;
    }
    // Group 2: low tempo teams sometimes skip a decision and just
    // dribble (tempo 0 => 30% skip, tempo 0.5+ => no skip).
    const tempo = this.instructions(c.side).tempo;
    if (this.rng.chance(Math.max(0, 0.5 - tempo) * 0.6)) return;
    const gx = this.goalX(c.side);
    const distance = dist(c.x, c.y, gx, PITCH_WIDTH / 2);
    const near = this.nearestOpponent(c);
    const nearDist = near ? near.distance : 20;
    const nearTackling = near ? near.player.input.attributes.tackling : 10;
    // Pressure now combines distance AND the nearest defender's tackling.
    const pressure = clamp(
      (1 - nearDist / 20) * (0.7 + (nearTackling / 20) * 0.6),
      0,
      1,
    );
    const angle = clamp(90 - Math.abs(c.y - PITCH_WIDTH / 2) * 1.2, 5, 90);
    const attrs: Attributes = c.input.attributes;
    const energy = this.energyFactor(c);
    const chain = this.chainFactor(tick);
    // Shot: only attackers shoot from range, and only on a 15% roll
    // when in range. v0.3 shot automatically whenever in range, and
    // the 40% roll in v0.4 round 1 still gave ~35 shots per team per
    // 90 min vs a target of ~13.
    const canShoot =
      distance < 16 &&
      (["STC", "AMC", "AML", "AMR"].includes(c.input.position) ||
        distance < 12);
    if (canShoot && c.input.position !== "GK" && this.rng.chance(0.07)) {
      const q = shotQualityEst(distance, angle, pressure);
      const fin = 0.5 + (attrs.finishing / 20) * 0.5;
      // Shot v2 (2026-10-31, GK subsystem): kick time decides ONLY
      // accuracy — on target or not. The GK contest happens at
      // ARRIVAL (resolveShotFlight + gkSaveProb), so the old
      // gkFactor is NOT in this roll anymore: counting GK quality
      // both here and at arrival would double-count it. xG recorded
      // is q scaled to a real xG scale (q ~0.6 for a good chance,
      // real xG ~0.13); summing raw q gave xG ~23 per team per 90.
      // Calibration: typical box shot q~0.77 -> pOnTarget ~0.42, and
      // the arrival save rate ~0.79, so goals/shot stays near the
      // old ~0.09 (verified by measurement after wiring, not by
      // construction — if goals drift, these constants move).
      const turnPenShot = turnPenalty(
        Math.hypot(c.vx, c.vy), c.vx, c.vy, gx - c.x, PITCH_WIDTH / 2 - c.y,
      );
      const pOnTarget = clamp(
        q * 0.75 * fin * energy * chain *
          this.relativeStrength(c.side) * (1 - turnPenShot),
        0.20,
        0.85,
      );
      const onTarget = this.rng.chance(pOnTarget);
      const gk = this.opponentGk(c.side);
      // 1v1 at kick time -> the GK Comes Out (one_on_ones replaces
      // reflexes in reach; rushing_out is BLANK, see gk.ts).
      const comingOut = gk ? isOneOnOne(nearDist, distance) : false;
      let shotTx: number;
      let shotTy: number;
      if (onTarget) {
        shotTx = gx;
        shotTy = PITCH_WIDTH / 2 + this.rng.range(-3, 3);
      } else {
        // Off target = wide of the post. The 2D sim has no "over
        // the bar" (height is ballH, not a target coordinate), so
        // high misses are folded into wide misses — stated limit.
        shotTx = gx;
        shotTy = PITCH_WIDTH / 2 + (this.rng.chance(0.5) ? -1 : 1) * this.rng.range(4.5, 9);
      }
      this.launchFlight("shot", c.x, c.y, shotTx, shotTy, SHOT_SPEED_M_S, 12, tick, {
        shooter: c,
        shotXg: q * 0.22,
        shotDetail: `q=${q.toFixed(2)} fin=${fin.toFixed(2)} energy=${energy.toFixed(2)} chain=${chain.toFixed(2)} pOnTarget=${pOnTarget.toFixed(2)} onTarget=${onTarget} comingOut=${comingOut}`,
        shotDistance: Math.round(distance * 10) / 10,
        shotNearestDef: Math.round(nearDist * 10) / 10,
        shotSide: c.side,
        shotOnTarget: onTarget,
        shotPOnTarget: pOnTarget,
        shotComingOut: comingOut,
      });
      return;
    }
    // Group 1: long shots from midfield/defence, 5% roll, decided by
    // long_shots instead of finishing, capped lower than box shots.
    const canLongShoot =
      distance >= 16 && distance < 30 &&
      ["MC", "DM", "DC", "DL", "DR", "WBL", "WBR", "AMC", "AML", "AMR"].includes(c.input.position);
    if (canLongShoot && this.rng.chance(0.02)) {
      const q = shotQualityEst(distance, angle, pressure);
      const longFin = 0.5 + ((attrs.long_shots ?? 10) / 20) * 0.5;
      // Long shots: same v2 pattern as box shots (accuracy at kick,
      // GK contest at arrival). Long shots go on target less often.
      const turnPenLong = turnPenalty(
        Math.hypot(c.vx, c.vy), c.vx, c.vy, gx - c.x, PITCH_WIDTH / 2 - c.y,
      );
      const pOnTargetLong = clamp(
        q * 0.75 * longFin * energy * chain *
          this.relativeStrength(c.side) * (1 - turnPenLong),
        0.15,
        0.70,
      );
      const onTargetLong = this.rng.chance(pOnTargetLong);
      const longGk = this.opponentGk(c.side);
      const comingOutLong = longGk ? isOneOnOne(nearDist, distance) : false;
      let longTx: number;
      let longTy: number;
      if (onTargetLong) {
        longTx = gx;
        longTy = PITCH_WIDTH / 2 + this.rng.range(-3, 3);
      } else {
        longTx = gx;
        longTy = PITCH_WIDTH / 2 + (this.rng.chance(0.5) ? -1 : 1) * this.rng.range(4.5, 9);
      }
      this.launchFlight("shot", c.x, c.y, longTx, longTy, SHOT_SPEED_M_S, 12, tick, {
        shooter: c,
        shotXg: q * 0.1,
        shotDetail: `long shot q=${q.toFixed(2)} pOnTarget=${pOnTargetLong.toFixed(2)} onTarget=${onTargetLong} comingOut=${comingOutLong}`,
        shotDistance: Math.round(distance * 10) / 10,
        shotNearestDef: Math.round(nearDist * 10) / 10,
        shotSide: c.side,
        shotGoalDetail: "long shot",
        shotOnTarget: onTargetLong,
        shotPOnTarget: pOnTargetLong,
        shotComingOut: comingOutLong,
      });
      return;
    }
    // Dribble-only decision (35%): the carrier keeps the ball and
    // advances, instead of passing every single decision. Without this,
    // v0.4 produced ~900 passes per team per 90 min and 0 shots.
    // File 66 carry action: emitted so the event stream (and the
    // timeline exporter) can see dribble segments, not just passes.
    // No expectation/flag: carrying is movement, not an attempt.
    if (this.rng.chance(0.35)) {
      this.emit(tick, "carry", c.side, c.input.name, `dribble-only decision, attack=${this.attackX(c.side, c.x).toFixed(0)}m`);
      return;
    }
    // Group 1: role-aware pass target scoring (progress + openness +
    // role fit), replacing the top-3 weighted pick. Defenders build
    // through midfield/wing-backs, wing-backs cross to STC/AMC, and
    // attackers lay off to each other — so wing-backs and midfielders
    // actually touch the ball instead of the STC doing everything.
    const mates = this.players.filter(
      (p) => p.side === c.side && p !== c,
    );
    // Attacker-frame coordinate: EVERYTHING offside is judged in
    // the attacking side's frame (home attacks +x, away attacks
    // -x). The old helper used each player's OWN side frame, so a
    // home target at x=95 was compared against away defenders at
    // 110-x=20 — the "beyond secondLast+8" test was trivially
    // true and the margin did nothing. Fixed 2026-10-31, Stage D.
    const attackFrame = (p: SimPlayer) =>
      c.side === "home" ? p.x : PITCH_LENGTH - p.x;
    const roleBonus = (from: string, to: string): number => {
      if (["DC", "DL", "DR"].includes(from) && ["MC", "DM", "WBL", "WBR"].includes(to)) return 0.25;
      if (["DC", "DL", "DR"].includes(from) && to === "STC") return -0.1;
      if (["DM", "MC"].includes(from) && ["WBL", "WBR", "AMC", "AML", "AMR"].includes(to)) return 0.1;
      if (["WBL", "WBR"].includes(from) && ["STC", "AMC"].includes(to)) return 0.25;
      if (["WBL", "WBR"].includes(from) && ["MC", "DM"].includes(to)) return 0.1;
      if (["AMC", "AML", "AMR"].includes(from) && to === "STC") return 0.15;
      if (from === "STC" && ["AMC", "AML", "AMR"].includes(to)) return 0.15;
      return 0;
    };
    // Receiver-lead target scoring (video-study parity): the pass is
    // aimed where the receiver WILL be, not where they stand. Score
    // = relative progress (how much THIS pass advances play) 0.55 +
    // openness at the lead point 0.35 + role bonus, minus a lateral
    // cost — the old absolute-progress score rewarded sideways balls
    // to advanced players, which is the measured zigzag (76.8% lateral).
    let target: SimPlayer | null = null;
    let lead = { x: 0, y: 0 };
    let bestScore = -Infinity;
    for (const m of mates) {
      const mLead = computeLeadPoint(c.x, c.y, m.x, m.y, m.vx, m.vy);
      const mNear = this.nearestOpponentAt(mLead.x, mLead.y, c.side);
      const open = mNear ? clamp(mNear.distance / 20, 0, 1) : 1;
      const leadAttack = c.side === "home" ? mLead.x : PITCH_LENGTH - mLead.x;
      const carrierAttack = c.side === "home" ? c.x : PITCH_LENGTH - c.x;
      // Raw relative progress (-1..1 after the function's own clamp):
      // a backward pass scores below a forward one, unlike the old
      // absolute-progress score.
      const relProg = (leadAttack - carrierAttack) / 40;
      const distToLead = dist(c.x, c.y, mLead.x, mLead.y);
      const lateralShare = Math.abs(mLead.y - c.y) / Math.max(distToLead, 1);
      const score = scorePassTarget({
        relProg,
        open,
        roleBonus: roleBonus(c.input.position, m.input.position),
        lateralShare,
      });
      if (score > bestScore) {
        bestScore = score;
        target = m;
        lead = mLead;
      }
    }
    if (target) {
      // Group 3: offside — in the attacking half (attacker frame
      // > 55), beyond the second-last opponent, caught 25% of the
      // time. History: the first version (any zone, 2 m, 50%)
      // gave 288 offsides per match because pressing defenders
      // drift out of line; the tuned version (8 m, 10%) still
      // gave 6.6-7.6 because of the frame bug above (the margin
      // compared different frames, so it never filtered). Stage
      // D fixed the frame AND added the Holding Line — then
      // overshot three times at 0.00 (8 m/10%, 2 m/15%, and 2 m/
      // 15% with the distance filter removed and the zone widened
      // to the attacking half), because the passer avoids covered
      // runners and marking CBs track runners. Round 4 removed
      // the margin entirely (the real law has none) with 90%
      // catch — and overshot the OTHER way: 8.40/match, so
      // situations are ~9.3/match, not ~1 as estimated (estimates
      // kept missing; only measurement counts). Round 5 calibrates
      // the catch to the MEASURED situation rate: 2.5/9.3 ≈ 27%,
      // rounded to 25%. The catch is the attacker-mistiming rate,
      // NOT detection (VAR-era detection is ~100%): our runners
      // do not time runs against the line, so the flag fires on
      // the mistimed fraction only. Simplification, stated: the
      // sim abstracts "runner holds the run" as "flag does not
      // fire" rather than re-picking the pass target — a future
      // run-timing mechanism would replace this proxy.
      const opps = this.players
        .filter((p) => p.side !== c.side)
        .map((p) => attackFrame(p))
        .sort((a, b) => b - a);
      const secondLast = opps[1] ?? 0;
      if (attackFrame(target) > 55 && attackFrame(target) > secondLast && this.rng.chance(0.25)) {
        this.emit(tick, "offside", c.side, target.input.name, `beyond line ${secondLast.toFixed(0)}m`);
        this.changePossession(tick, "offside");
        return;
      }
      // Geometry is read at the LEAD point: the ball travels there,
      // so pressure at the arrival point is what matters, not
      // pressure at the receiver's kick-time position.
      const passDist = dist(c.x, c.y, lead.x, lead.y);
      const targetNear = this.nearestOpponentAt(lead.x, lead.y, c.side);
      const targetPressure = targetNear
        ? clamp(
            (1 - targetNear.distance / 20) *
              (0.7 + (targetNear.player.input.attributes.tackling / 20) * 0.6),
            0,
            1,
          )
        : 0;
      // Group 1: wing-back to STC/AMC is a cross, decided by crossing
      // + target heading/jumping, not by ordinary passing.
      const isCross =
        ["WBL", "WBR"].includes(c.input.position) &&
        ["STC", "AMC"].includes(target.input.position);
      const passSkill = isCross ? (attrs.crossing ?? 10) : attrs.passing;
      const headBonus = isCross
        ? (((target.input.attributes.heading ?? 10) + (target.input.attributes.jumping_reach ?? 10)) / 40) * 0.05
        : 0;
      // v0.7 ban bật (passing foundation): pass type changes the odds.
      // Through ball: long pass to a runner with high off_the_ball.
      // One-touch: carrier passes immediately after receiving (within
      // 90 ticks), accuracy depends on first_touch. Short passes are
      // safer, long passes riskier. Fatigue now uses the harsh
      // energyFactor (0.55-1.00), so tired passers visibly worsen.
      const forwardProgress = c.side === "home" ? lead.x - c.x : c.x - lead.x;
      const isThrough =
        passDist > 25 && forwardProgress > 15 &&
        ["STC", "AMC", "AML", "AMR"].includes(target.input.position) &&
        (target.input.attributes.off_the_ball ?? 10) >= 14;
      const isOneTouch =
        tick - c.receiptTick <= 90 &&
        dist(c.x, c.y, c.receiptX, c.receiptY) < 3;
      let typeBonus = headBonus;
      let typeLabel = isCross ? "cross " : "";
      if (isThrough) {
        typeBonus -= 0.08;
        typeLabel = "through ball ";
      } else if (isOneTouch) {
        typeBonus += ((attrs.first_touch ?? 10) / 20) * 0.2 - 0.2;
        typeLabel = "one-touch ";
      } else if (passDist < 15) {
        typeBonus += 0.03;
        typeLabel = "short ";
      } else if (passDist > 35) {
        typeBonus -= 0.05;
        typeLabel = "long ";
      }
      // Turn cost (velocity-direction proxy for facing): passing
      // against the run of play costs accuracy. The sim has no
      // body-orientation state, so velocity direction stands in for
      // facing — labelled as a proxy, never presented as facing.
      const turnPen = turnPenalty(
        Math.hypot(c.vx, c.vy),
        c.vx,
        c.vy,
        lead.x - c.x,
        lead.y - c.y,
      );
      // Kick base 0.94 (recalibrated 2026-10-31, Stage C round 3):
      // arrival losses (interception, control, not-reached) stack
      // on top of the kick roll, so the kick base rises to keep
      // TOTAL pass success in the 80–85% target band. 10-seed
      // failure mix at 0.86: kick-failed 44.3%, control-lost
      // 32.2%, intercepted 18.0%, not-reached 5.6%. Round 1
      // (0.91 + readiness floor 0.95): 78.2%. Round 2 (+0.01 base
      // + halved readiness coefficients): 78.7% — the readiness
      // change proved INEFFECTIVE (control-lost 814 -> 809)
      // because most arrivals are floor-bound (receivers chase
      // lead points at speed), so that lever is abandoned, not
      // pushed further. Round 3 moves ONLY the base (+0.02).
      // This is the LAST base step: beyond 0.94 the 0.96 cap
      // saturates and the kick roll becomes a flat flip, which
      // Law 4 forbids — if 0.94 still misses 80%, Stage C stops
      // and reports the tension (control base / pressure penalty
      // would be needed, outside the authorised lever list).
      // Arrival contests are NOT weakened: interception radius,
      // control radius and control pressure penalty are unchanged.
      // The base is calibration, not skill — skill terms unchanged.
      const passProb = clamp(
        (0.94 +
          (passSkill / 20) * 0.15 +
          (attrs.vision / 20) * 0.1 +
          (attrs.decisions / 20) * 0.05 +
          (energy - 0.85) * 0.3 +
          (chain - 1) * 0.3 -
          passDist / 200 -
          targetPressure * 0.15 +
          typeBonus -
          turnPen) *
          this.relativeStrength(c.side),
        0.7,
        0.96,
      );
      // Kick-time classification (same formulas as before, now read
      // at the LEAD point — the ball travels there, not to where the
      // receiver stands at kick time). Counters/tags are stored in
      // the flight and applied at arrival ONLY on a controlled
      // reception, so a failed kick or interception credits nothing.
      const aFrom = this.attackX(c.side, c.x);
      const aTo = this.attackX(c.side, lead.x);
      const fwd = aTo - aFrom;
      const between = this.players.filter((o) => o.side !== c.side && this.attackX(c.side, o.x) > aFrom && this.attackX(c.side, o.x) < aTo).length;
      const passIntoBox = aTo > 88 && Math.abs(lead.y - PITCH_WIDTH / 2) <= 20;
      const passIsCross = typeLabel.startsWith("cross");
      const carrierNear = this.nearestOpponent(c);
      const breaksPress = this.players.some((o) => o.side !== c.side && o.pressing && dist(o.x, o.y, c.x, c.y) < 10);
      const carry = aFrom - this.attackX(c.side, c.receiptX);
      const effType: "through" | "one-touch" | "short" | "long" | "cross" | "normal" =
        typeLabel.startsWith("through") ? "through"
        : typeLabel.startsWith("one-touch") ? "one-touch"
        : typeLabel.startsWith("short") ? "short"
        : typeLabel.startsWith("long") ? "long"
        : typeLabel.startsWith("cross") ? "cross" : "normal";
      const passTags: Partial<MatchEvent> = {
        distance: Math.round(passDist * 10) / 10,
        progressive: fwd >= 10,
        underPressure: carrierNear ? carrierNear.distance <= 3 : false,
        breaksPress,
        third: aFrom < PITCH_LENGTH / 3 ? "own" : aFrom < (PITCH_LENGTH * 2) / 3 ? "mid" : "final",
        lineBroken: between >= 2,
        intoBox: passIntoBox,
        // NB3 (QC file 58): isCross = cross label surviving type
        // classification, not role alone — a WBL/WBR→STC ball
        // reclassified as through ball gets isCross=false even
        // though crossing skill applied. Tag and passCross
        // counter agree because both read typeLabel.
        isCross: passIsCross,
        completedToBox: passIsCross ? passIntoBox : undefined,
      };
      if (this.rng.chance(passProb)) {
        // Kick on target: fly to the lead point; arrival decides
        // interception / control / success (see resolvePassFlight).
        this.launchFlight("pass", c.x, c.y, lead.x, lead.y, PASS_SPEED_M_S, 3, tick, {
          passer: c,
          targetPlayer: target,
          kickSuccess: true,
          passProb,
          passDist,
          targetPressure,
          typeLabel,
          passTags,
          intendedX: lead.x,
          intendedY: lead.y,
          effProg: fwd >= 10,
          effLineBreak: between >= 2,
          effFinalThird: aTo > (PITCH_LENGTH * 2) / 3,
          effIntoBox: passIntoBox,
          effCutback: passIsCross && aFrom > (PITCH_LENGTH * 2) / 3 && Math.abs(c.y - PITCH_WIDTH / 2) > 20 && Math.abs(lead.y - PITCH_WIDTH / 2) <= 15,
          effWide: Math.abs(c.y - PITCH_WIDTH / 2) > 20,
          effPressEscape: breaksPress,
          effCarry: carry,
          effCarryCount: carry >= 10 ? 1 : 0,
          effType,
        });
      } else {
        // Failed kick: situational error — the ball lands astray by
        // an amount that grows with pressure and distance (not flat
        // per-kick noise), in a random direction from the seeded rng.
        if (nearDist > 8) c.unforcedErrors += 1;
        const off = failureOffset(passDist, targetPressure, this.rng.next());
        const perturbedX = clamp(lead.x + off.dx, 0, PITCH_LENGTH);
        const perturbedY = clamp(lead.y + off.dy, 0, PITCH_WIDTH);
        this.launchFlight("pass", c.x, c.y, perturbedX, perturbedY, PASS_SPEED_M_S, 3, tick, {
          passer: c,
          targetPlayer: target,
          kickSuccess: false,
          passProb,
          passDist,
          targetPressure,
          typeLabel,
          intendedX: lead.x,
          intendedY: lead.y,
        });
      }
    }
  }

  // --- Ball flight (video-study parity) ---
  private flightSimPos(f: Flight): [number, number] {
    return [
      f.startX + f.ball.x * f.dirX + f.ball.z * f.perpX,
      f.startY + f.ball.x * f.dirY + f.ball.z * f.perpY,
    ];
  }

  private launchFlight(
    kind: "pass" | "shot",
    startX: number,
    startY: number,
    targetX: number,
    targetY: number,
    speed: number,
    elevationDeg: number,
    tick: number,
    extra: Partial<Flight>,
  ): void {
    const dx = targetX - startX;
    const dy = targetY - startY;
    const len = Math.hypot(dx, dy) || 1;
    const dirX = dx / len;
    const dirY = dy / len;
    const f: Flight = {
      kind,
      ball: launchState(speed, elevationDeg, 0, 0, 0),
      startX,
      startY,
      dirX,
      dirY,
      perpX: -dirY,
      perpY: dirX,
      targetX,
      targetY,
      startTick: tick,
      ...extra,
    };
    // GK distribution: a GK passing out of Holding Ball is now
    // Distributing (until the pass resolves, see advanceFlight).
    if (extra.passer?.input.position === "GK" && extra.passer.gkState === "Holding Ball") {
      extra.passer.gkState = "Distributing";
    }
    this.flight = f;
    this.carrier = null;
    this.ballX = startX;
    this.ballY = startY;
  }

  private advanceFlight(tick: number): void {
    const f = this.flight;
    if (!f) return;
    const dt = 1 / this.config.ticksPerSecond;
    f.ball = stepBall(f.ball, dt);
    const [x, y] = this.flightSimPos(f);
    this.ballX = x;
    this.ballY = y;
    const age = tick - f.startTick;
    const speed = Math.hypot(f.ball.vx, f.ball.vy, f.ball.vz);
    const distToTarget = Math.hypot(x - f.targetX, y - f.targetY);
    if (f.kind === "pass") {
      let resolved = false;
      if (distToTarget < ARRIVAL_RADIUS_M || speed < 1.0 || age > 90) {
        this.resolvePassFlight(tick);
        resolved = true;
      } else if (x < 0 || x > PITCH_LENGTH || y < 0 || y > PITCH_WIDTH) {
        // Failed pass out of play: clamp so snapshots stay in bounds,
        // then nearest player to the boundary point wins it.
        this.ballX = clamp(x, 0, PITCH_LENGTH);
        this.ballY = clamp(y, 0, PITCH_WIDTH);
        this.emit(tick, "pass_failed", f.passer!.side, f.passer!.input.name, `to ${f.targetPlayer!.input.name} ball out of play`, undefined, { expectation: f.passProb, outcomeFlag: "failed" });
        this.changePossession(tick, "ball out of play");
        this.flight = null;
        resolved = true;
      }
      // Distribution over (success or failure) -> GK state clears.
      // Only on resolution: the flight continues otherwise.
      if (resolved && f.passer?.input.position === "GK" && f.passer.gkState === "Distributing") {
        f.passer.gkState = "Standing";
      }
    } else {
      // Shots resolve to their pre-rolled outcome on arrival (or on
      // settle/timeout/out-of-bounds fallbacks — the stored outcome
      // is never re-derived, so flight and outcome cannot contradict).
      if (
        distToTarget < ARRIVAL_RADIUS_M ||
        speed < 1.0 ||
        age > 150 ||
        x < 0 || x > PITCH_LENGTH || y < 0 || y > PITCH_WIDTH
      ) {
        this.ballX = clamp(x, 0, PITCH_LENGTH);
        this.ballY = clamp(y, 0, PITCH_WIDTH);
        this.resolveShotFlight(tick);
      }
    }
  }

  private resolvePassFlight(tick: number): void {
    const f = this.flight;
    if (!f) return;
    this.flight = null;
    const passer = f.passer!;
    const target = f.targetPlayer!;
    if (!f.kickSuccess) {
      // Failed kick: the ball landed astray (perturbation scales with
      // pressure + distance); whoever is nearest to the landing point
      // wins it — so a bad pass under pressure genuinely hurts.
      const err = Math.hypot(
        this.ballX - (f.intendedX ?? f.targetX),
        this.ballY - (f.intendedY ?? f.targetY),
      );
      this.emit(tick, "pass_failed", passer.side, passer.input.name, `to ${target.input.name} p=${(f.passProb ?? 0).toFixed(2)} err=${err.toFixed(1)}m`, undefined, { expectation: f.passProb, outcomeFlag: "failed" });
      const pressCredit = this.players.some(
        (o) => o.side !== passer.side && o.pressing && dist(o.x, o.y, passer.x, passer.y) < 10,
      );
      this.changePossession(tick, "failed pass", undefined, pressCredit);
      return;
    }
    // Success-intended: interception first — an opponent strictly
    // closer to the ball than the receiver, within 1.5 m, wins it.
    // (Tuned 2026-10-31 from 2.0 m: the wider radius over-credited
    // interceptions on arrival and pushed pass success to 72%.)
    const oppNear = this.nearestOpponentAt(this.ballX, this.ballY, target.side);
    const recvDist = dist(this.ballX, this.ballY, target.x, target.y);
    if (oppNear && oppNear.distance < 1.5 && oppNear.distance < recvDist) {
      this.emit(tick, "pass_failed", passer.side, passer.input.name, `to ${target.input.name} intercepted by ${oppNear.player.input.name}`, undefined, { expectation: f.passProb, outcomeFlag: "failed", interceptedBy: oppNear.player.input.name });
      this.changePossession(tick, "intercepted", undefined, true);
      return;
    }
    if (recvDist > CONTROL_RADIUS_M) {
      // Receiver never got to the landing point: loose ball.
      this.emit(tick, "pass_failed", passer.side, passer.input.name, `to ${target.input.name} receiver didn't reach landing`, undefined, { expectation: f.passProb, outcomeFlag: "failed" });
      this.changePossession(tick, "receiver didn't reach landing");
      return;
    }
    // First-touch control at arrival, with receiver readiness
    // (movement geometry: lateral-across-path and sprinting hurt).
    const ballDirX = f.dirX;
    const ballDirY = f.dirY;
    const speedMS = Math.hypot(target.vx, target.vy);
    const along = target.vx * ballDirX + target.vy * ballDirY;
    const lateralMS = Math.hypot(
      target.vx - along * ballDirX,
      target.vy - along * ballDirY,
    );
    const readiness = receiverReadiness(speedMS, lateralMS);
    const tp = f.targetPressure ?? 0;
    const controlProb = clamp(
      (0.92 +
        (((target.input.attributes.first_touch ?? 10) +
          (target.input.attributes.technique ?? 10)) / 40) * 0.08 -
        tp * 0.15) *
        readiness,
      0.6,
      0.99,
    );
    if (!this.rng.chance(controlProb)) {
      if (tp < 0.3) target.unforcedErrors += 1;
      this.emit(tick, "pass_failed", passer.side, passer.input.name, `to ${target.input.name} first touch lost (control=${controlProb.toFixed(2)} ready=${readiness.toFixed(2)})`, undefined, { expectation: f.passProb, outcomeFlag: "failed" });
      const pressCredit = this.players.some(
        (o) => o.side !== passer.side && o.pressing && dist(o.x, o.y, passer.x, passer.y) < 10,
      );
      this.changePossession(tick, "first touch lost", undefined, pressCredit);
      return;
    }
    // Controlled: apply the kick-time classification + counters.
    this.carrier = target;
    this.ballX = target.x;
    this.ballY = target.y;
    this.chainTick = tick;
    this.chainActive = true;
    target.receiptTick = tick;
    target.receiptX = target.x;
    target.receiptY = target.y;
    this.chainPassCount += 1;
    if (f.effProg) passer.progPass += 1;
    if (f.effLineBreak) passer.lineBreakPass += 1;
    if (f.effFinalThird) passer.finalThirdPass += 1;
    if (f.effIntoBox) passer.intoBoxPass += 1;
    if (f.effCutback) passer.cutbackPass += 1;
    if (f.effWide) passer.widePass += 1;
    if (f.effPressEscape) passer.pressEscape += 1;
    if ((f.effCarry ?? 0) >= 10) {
      passer.carryProg += f.effCarry ?? 0;
      passer.carryProgCount += 1;
    }
    this.seqPasses += 1;
    this.lastPasser = passer;
    this.lastPassTick = tick;
    if (f.effType === "through") passer.passThrough += 1;
    else if (f.effType === "one-touch") passer.passOneTouch += 1;
    else if (f.effType === "short") passer.passShort += 1;
    else if (f.effType === "long") passer.passLong += 1;
    else if (f.effType === "cross") passer.passCross += 1;
    else passer.passNormal += 1;
    // Bypassed: credited ONLY to the nearest presser at arrival.
    const pressers = this.players.filter((o) => o.side !== passer.side && o.pressing);
    pressers.sort((a, b) => dist(a.x, a.y, passer.x, passer.y) - dist(b.x, b.y, passer.x, passer.y));
    if (pressers[0]) pressers[0].pressBypassed += 1;
    this.lastPassEvent = this.emit(
      tick,
      "pass",
      passer.side,
      passer.input.name,
      `${f.typeLabel ?? ""}to ${target.input.name} p=${(f.passProb ?? 0).toFixed(2)} dist=${(f.passDist ?? 0).toFixed(0)}m lead=(${f.targetX.toFixed(0)},${f.targetY.toFixed(0)})`,
      undefined,
      // File 54: the flag is auditable because the kick expectation
      // travels with it (passProb from the kick roll).
      { ...f.passTags, expectation: f.passProb, outcomeFlag: "success" },
    );
  }

  private resolveShotFlight(tick: number): void {
    const f = this.flight;
    if (!f) return;
    this.flight = null;
    const shooter = f.shooter!;
    const side = f.shotSide!;
    // Key-pass credit: a shot within 90 ticks of a reception.
    if (this.lastPasser && tick - this.lastPassTick <= 90) {
      this.lastPasser.keyPass += 1;
      if (this.lastPassEvent) this.lastPassEvent.keypass = true;
    }
    // v2: off-target shots never reach the GK — they go behind.
    // Stage G replaces the instant possession flip below with a
    // real GK distribution (takeGoalKick).
    if (!f.shotOnTarget) {
      this.emit(tick, "shot", side, shooter.input.name, f.shotDetail, f.shotXg,
        { distance: f.shotDistance, nearestDef: f.shotNearestDef, expectation: f.shotXg, outcomeFlag: "failed" });
      this.changePossession(tick, "shot off target");
      return;
    }
    const gk = this.opponentGk(side);
    if (!gk) {
      // No GK on the pitch (cannot happen 11v11) — goal by default.
      this.emit(tick, "shot", side, shooter.input.name, f.shotDetail, f.shotXg,
        { distance: f.shotDistance, nearestDef: f.shotNearestDef, expectation: f.shotXg, outcomeFlag: "success" });
      if (side === "home") this.scoreHome++; else this.scoreAway++;
      this.emit(tick, "goal", side, shooter.input.name, f.shotGoalDetail);
      this.kickoff(tick, side === "home" ? "away" : "home");
      return;
    }
    // Stage E: shot blocking. A defending outfield player within
    // 2.5 m of the shot target at arrival can block it BEFORE the
    // GK contest — the shot never reaches the GK. Block skill =
    // tackling + marking (both REAL fixture attrs); the roll is
    // per arrival, nearest defender only (one block attempt per
    // shot, not one per defender). A failed block is silent (like
    // a failed interception attempt); a successful block denies
    // the shot's xG and deflects: 40% behind for a corner (a new
    // corner source — blocked shots are a real corner supply),
    // else a loose ball (Take Ball window, secondBall = true: a
    // blocked shot rebounding in play IS a second ball).
    // Corner headers keep the GK-only contest (no block check in
    // the instant-style corner routine — documented gap).
    const blockers = this.players.filter(
      (p) => p.side !== side && p.input.position !== "GK" &&
        dist(p.x, p.y, f.targetX, f.targetY) < 2.5,
    );
    blockers.sort((a, b) => dist(a.x, a.y, f.targetX, f.targetY) - dist(b.x, b.y, f.targetX, f.targetY));
    const blocker = blockers[0];
    if (blocker) {
      const blockProb = clamp(
        0.30 + (((blocker.input.attributes.tackling ?? 10) + (blocker.input.attributes.marking ?? 10)) / 40) * 0.50,
        0.30, 0.80,
      );
      if (this.rng.chance(blockProb)) {
        blocker.blocks += 1;
        this.emit(tick, "shot", side, shooter.input.name, `${f.shotDetail} blocked by ${blocker.input.name}`, f.shotXg,
          { distance: f.shotDistance, nearestDef: f.shotNearestDef, expectation: f.shotXg, outcomeFlag: "failed" });
        // Block events carry NO flag: no block expectation is
        // modelled (file 54 — a bare flag is forbidden). The
        // denied xG travels in the detail for the stats pipeline.
        this.emit(tick, "block", blocker.side, blocker.input.name, `blocked shot xG=${f.shotXg.toFixed(2)}`);
        if (this.rng.chance(0.40)) {
          this.takeCorner(tick, side);
        } else {
          this.startLooseBall(tick, "blocked shot");
        }
        return;
      }
    }
    // Arrival contest: the GK's position NOW vs the shot target.
    // All five GK inputs are REAL in the fixture (see
    // stat-provenance.ts), so attr() never falls back here.
    const gkDist = dist(gk.x, gk.y, f.targetX, f.targetY);
    const { reachM, saveProb } = gkSaveProb(
      {
        handling: this.attr(gk, "handling"),
        reflexes: this.attr(gk, "reflexes"),
        positioning: this.attr(gk, "positioning"),
        aerial_reach: this.attr(gk, "aerial_reach"),
        one_on_ones: this.attr(gk, "one_on_ones"),
      },
      gkDist,
      !!f.shotComingOut,
    );
    const saved = this.rng.chance(saveProb);
    // Audit trail: the arrival contest inputs travel with the shot
    // event (GK position + distance to target + save probability),
    // so the save rate can be diagnosed from the stream alone.
    this.emit(tick, "shot", side, shooter.input.name, `${f.shotDetail} gkPos=(${gk.x.toFixed(0)},${gk.y.toFixed(0)}) gkDist=${gkDist.toFixed(1)} saveProb=${saveProb.toFixed(2)}`, f.shotXg,
      { distance: f.shotDistance, nearestDef: f.shotNearestDef, expectation: f.shotXg, outcomeFlag: saved ? "failed" : "success" });
    if (!saved) {
      if (side === "home") this.scoreHome++; else this.scoreAway++;
      this.emit(tick, "goal", side, shooter.input.name, f.shotGoalDetail);
      this.kickoff(tick, side === "home" ? "away" : "home");
      return;
    }
    gk.saves += 1;
    gk.gkState = "Standing"; // the save ends the flight-tracking state
    // Deflection to corner: a save the GK touches but cannot hold
    // goes wide when the shot is placed near the post (outer third
    // of the mouth) or the GK is at full stretch (beyond reach).
    // (The first version keyed this on |targetY - centre| > 5, but
    // on-target targets sit within +/-3 of centre by construction,
    // so that rule could never fire — corners were 0. Both live
    // mechanisms are kept: placement + stretch.)
    const nearPost = Math.abs(f.targetY - PITCH_WIDTH / 2) > 2.5;
    if ((nearPost || gkDist > reachM) && this.rng.chance(0.30)) {
      this.emit(tick, "save", gk.side, gk.input.name, `deflected to corner saveProb=${saveProb.toFixed(2)}`, undefined, { expectation: saveProb, outcomeFlag: "success" });
      this.takeCorner(tick, side);
      return;
    }
    if (this.rng.chance(gkCatchProb(this.attr(gk, "handling")))) {
      this.gkCatchSave(tick, gk, saveProb);
      return;
    }
    // Parried: usually a loose ball (Take Ball window decides who
    // gets it), but a parry can also go behind for a corner.
    // "Parried behind" is a distinct detail so the second-ball
    // identity (test/sim.test.ts) can tell it apart: only in-play
    // parries yield second balls.
    gk.savesParried += 1;
    if (this.rng.chance(0.25)) {
      this.emit(tick, "save", gk.side, gk.input.name, `parried behind saveProb=${saveProb.toFixed(2)}`, undefined, { expectation: saveProb, outcomeFlag: "success" });
      this.takeCorner(tick, side);
      return;
    }
    this.emit(tick, "save", gk.side, gk.input.name, `parried saveProb=${saveProb.toFixed(2)}`, undefined, { expectation: saveProb, outcomeFlag: "success" });
    this.startLooseBall(tick, "parried save");
  }

  // Group 3: penalty from a foul in the box, or from a handball-style
  // call in the corner routine. Taker = best penalty_taking on the
  // attacking side; conversion ~0.55-0.85.
  private takePenalty(tick: number, side: TeamSide): void {
    const candidates = this.players.filter((p) => p.side === side);
    candidates.sort(
      (a, b) => (b.input.attributes.penalty_taking ?? 10) - (a.input.attributes.penalty_taking ?? 10),
    );
    const taker = candidates[0];
    if (!taker) return;
    const pScore = clamp(
      0.55 + ((taker.input.attributes.penalty_taking ?? 10) / 20) * 0.3,
      0.55,
      0.85,
    );
    // Roll first, then emit with the flag: same single RNG call in
    // the same position as before, so seed results are unchanged —
    // only the event now carries expectation + flag (file 54).
    const scored = this.rng.chance(pScore);
    this.emit(tick, "penalty", side, taker.input.name, `p=${pScore.toFixed(2)}`, undefined, { expectation: pScore, outcomeFlag: scored ? "success" : "failed" });
    if (scored) {
      if (side === "home") this.scoreHome++;
      else this.scoreAway++;
      this.emit(tick, "goal", side, taker.input.name, "penalty");
      this.kickoff(tick, side === "home" ? "away" : "home");
    } else {
      this.changePossession(tick, "penalty saved/missed");
    }
  }

  // Group 3: corner routine. Best crossing player on the attacking
  // side delivers; a header shot follows, decided by heading +
  // jumping vs GK rating. Returns true if a goal was scored.
  private takeCorner(tick: number, side: TeamSide): boolean {
    const candidates = this.players.filter((p) => p.side === side);
    candidates.sort(
      (a, b) => (b.input.attributes.crossing ?? 10) - (a.input.attributes.crossing ?? 10),
    );
    const taker = candidates[0];
    const targets = this.players.filter(
      (p) => p.side === side && (p.input.position === "STC" || p.input.position === "DC"),
    );
    targets.sort(
      (a, b) =>
        ((b.input.attributes.heading ?? 10) + (b.input.attributes.jumping_reach ?? 10)) -
        ((a.input.attributes.heading ?? 10) + (a.input.attributes.jumping_reach ?? 10)),
    );
    const target = targets[0] ?? taker;
    if (!taker || !target) return false;
    this.emit(tick, "corner", side, taker.input.name, `to ${target.input.name}`);
    const head = ((target.input.attributes.heading ?? 10) + (target.input.attributes.jumping_reach ?? 10)) / 40;
    const targetNear = this.nearestOpponent(target);
    const gx = this.goalX(side);
    const headerDist = dist(target.x, target.y, gx, PITCH_WIDTH / 2);
    const pressureH = targetNear ? clamp(1 - targetNear.distance / 20, 0, 1) : 0;
    const qHeader = shotQualityEst(headerDist, 45, pressureH);
    const headerXg = qHeader * 0.22;
    // v2: header accuracy, then GK contest at the header point
    // (GK's CURRENT position — corners are instant-style, no
    // flight, so the GK does not move during the header; the old
    // constant xg=0.12 and the gkFactor multiplier are both gone).
    const pOnTargetHeader = clamp(0.30 + head * 0.45, 0.30, 0.80);
    const onTargetHeader = this.rng.chance(pOnTargetHeader);
    const headerTy = PITCH_WIDTH / 2 + this.rng.range(-3, 3);
    const gkH = this.opponentGk(side);
    let headerGoal = false;
    let headerSaved = false;
    let headerSaveProb: number | undefined;
    if (onTargetHeader && gkH) {
      const gkDistH = dist(gkH.x, gkH.y, gx, headerTy);
      const sp = gkSaveProb(
        {
          handling: this.attr(gkH, "handling"),
          reflexes: this.attr(gkH, "reflexes"),
          positioning: this.attr(gkH, "positioning"),
          aerial_reach: this.attr(gkH, "aerial_reach"),
          one_on_ones: this.attr(gkH, "one_on_ones"),
        },
        gkDistH,
        false,
      );
      headerSaveProb = sp.saveProb;
      headerSaved = this.rng.chance(sp.saveProb);
      headerGoal = !headerSaved;
    }
    this.emit(tick, "shot", side, target.input.name, `header from corner pOnTarget=${pOnTargetHeader.toFixed(2)} onTarget=${onTargetHeader}` + (headerSaveProb !== undefined ? ` saveProb=${headerSaveProb.toFixed(2)}` : ""), headerXg, { distance: Math.round(headerDist * 10) / 10, nearestDef: targetNear ? Math.round(targetNear.distance * 10) / 10 : undefined, expectation: headerXg, outcomeFlag: headerGoal ? "success" : "failed" });
    if (headerGoal) {
      if (side === "home") this.scoreHome++;
      else this.scoreAway++;
      this.emit(tick, "goal", side, target.input.name, "header from corner");
      this.kickoff(tick, side === "home" ? "away" : "home");
      return true;
    }
    if (headerSaved && gkH) {
      gkH.saves += 1;
      gkH.gkState = "Standing";
      if (this.rng.chance(gkCatchProb(this.attr(gkH, "handling")))) {
        this.gkCatchSave(tick, gkH, headerSaveProb!);
      } else {
        gkH.savesParried += 1;
        this.emit(tick, "save", gkH.side, gkH.input.name, `parried header saveProb=${headerSaveProb!.toFixed(2)}`, undefined, { expectation: headerSaveProb, outcomeFlag: "success" });
        this.changePossession(tick, "corner cleared", "header shot");
      }
      return false;
    }
    // Off target (or no GK): behind for a goal kick (Stage G
    // placeholder: instant possession flip, no second ball — an
    // off-target header is not a loose ball).
    this.changePossession(tick, "header off target");
    return false;
  }

  private lastPossessionTick = 0;
  private chainPassCount = 0;
  // T-metrics (file 39): possession sequences + last pass for key passes.
  private seqSide: TeamSide = "home";
  private seqStartTick = 0;
  private seqPasses = 0;
  private seqEnteredFinal = false;
  private seqBuildUp: { home: number[]; away: number[] } = { home: [], away: [] };
  private seqCount: { home: number; away: number } = { home: 0, away: 0 };
  private seqDurations: { home: number[]; away: number[] } = { home: [], away: [] };
  private finalEntries: { home: number; away: number } = { home: 0, away: 0 };
  private pressTurnover: { home: number; away: number } = { home: 0, away: 0 };
  private lastPasser: any = null;
  private lastPassTick = -100000;
  private lastPassEvent: MatchEvent | null = null;
  private attackX(side: TeamSide, x: number): number { return side === "home" ? x : PITCH_LENGTH - x; }

  // Sequence bookkeeping shared by every possession flip that is
  // NOT a kickoff restart (turnovers, GK catches, loose-ball wins).
  // Behaviour-identical to the old inline block in
  // changePossession; kickoff keeps its own restart block.
  private closeSequence(tick: number): void {
    if (this.seqPasses > 0) this.seqDurations[this.seqSide].push((tick - this.seqStartTick) / this.config.ticksPerSecond);
  }
  private openSequence(tick: number, side: TeamSide): void {
    this.seqSide = side;
    this.seqCount[side] += 1;
    this.seqStartTick = tick;
    this.seqPasses = 0;
    this.seqEnteredFinal = false;
    this.lastPossessionTick = tick;
    this.chainPassCount = 0;
    this.chainActive = false;
  }

  // GK catch path, shared by open-play saves and corner headers:
  // the GK holds the ball cleanly (no second ball), possession
  // flips to the GK's side, and the GK distributes from Holding
  // Ball via the normal decide() pass machinery.
  private gkCatchSave(tick: number, gk: SimPlayer, saveProb: number): void {
    gk.savesCaught += 1;
    this.emit(tick, "save", gk.side, gk.input.name, `caught saveProb=${saveProb.toFixed(2)}`, undefined, { expectation: saveProb, outcomeFlag: "success" });
    this.closeSequence(tick);
    this.carrier = gk;
    this.possession = gk.side;
    this.ballX = gk.x;
    this.ballY = gk.y;
    gk.receiptTick = tick;
    gk.receiptX = gk.x;
    gk.receiptY = gk.y;
    gk.gkState = "Holding Ball";
    this.openSequence(tick, gk.side);
    this.emit(tick, "possession_change", gk.side, gk.input.name, "GK caught save");
  }

  // Loose-ball window: ball sits at the current spot, carrier null.
  private startLooseBall(tick: number, reason: string): void {
    this.carrier = null;
    this.looseBall = { untilTick: tick + 60, reason };
  }

  private winLooseBall(tick: number, winner: SimPlayer, reason: string, secondBall: boolean): void {
    this.looseBall = null;
    winner.takeBallWins += 1;
    const sideChanged = winner.side !== this.possession;
    this.carrier = winner;
    this.ballX = winner.x;
    this.ballY = winner.y;
    winner.receiptTick = tick;
    winner.receiptX = winner.x;
    winner.receiptY = winner.y;
    this.emit(tick, "take_ball", winner.side, winner.input.name, reason);
    if (sideChanged) {
      this.closeSequence(tick);
      this.possession = winner.side;
      this.openSequence(tick, winner.side);
      this.emit(tick, "possession_change", winner.side, winner.input.name, `loose ball won (${reason})`);
    }
    // Second ball (file 53): the loose ball after a parried save is
    // a second ball whoever wins it — even the attacking side
    // re-winning its own rebound. Kickoff contests are restarts,
    // not second balls, so the flag is per-call, not per-window.
    if (secondBall) {
      this.emit(tick, "second_ball", winner.side, winner.input.name, `after ${reason}`, undefined, { secondBallTrigger: reason });
    }
  }

  private changePossession(tick: number, detail: string, secondBallTrigger?: string, creditPress?: boolean): void {
    // Turnover while pressed: old carrier had a pressing opponent <10m.
    if (this.carrier && this.players.some((o) => o.side !== this.carrier!.side && o.pressing && dist(o.x, o.y, this.carrier!.x, this.carrier!.y) < 10)) {
      this.pressTurnover[this.carrier.side] += 1;
    }
    // A GK that held the ball (Holding Ball) no longer holds it
    // once possession flips away (tackled, intercepted, ...).
    const oldCarrier = this.carrier;
    if (oldCarrier && oldCarrier.input.position === "GK" && oldCarrier.gkState === "Holding Ball") {
      oldCarrier.gkState = "Standing";
    }
    this.closeSequence(tick);
    const newSide: TeamSide = this.possession === "home" ? "away" : "home";
    this.openSequence(tick, newSide);
    const candidates = this.players.filter((p) => p.side === newSide);
    // Nearest player of the new side to the ball takes it.
    candidates.sort(
      (a, b) =>
        dist(a.x, a.y, this.ballX, this.ballY) -
        dist(b.x, b.y, this.ballX, this.ballY),
    );
    this.carrier = candidates[0] ?? null;
    this.possession = newSide;
    if (this.carrier) {
      this.ballX = this.carrier.x;
      this.ballY = this.carrier.y;
      // Effective: credited ONLY to the new carrier, and only if
      // they were pressing AND the caller passes creditPress=true
      // (tackle-won, interception, press-caused pass turnover).
      if (creditPress && this.carrier.pressing) this.carrier.pressEffective += 1;
    }
    this.emit(tick, "possession_change", newSide, this.carrier ? this.carrier.input.name : null, detail);
    // Second ball (file 53/31): the loose ball after a saved/missed
    // shot or a cleared corner is won by whichever side takes
    // possession here. Threaded explicitly through the trigger
    // argument — never inferred from a stale pending flag.
    if (secondBallTrigger) {
      this.emit(tick, "second_ball", newSide, this.carrier ? this.carrier.input.name : null, `after ${secondBallTrigger}`, undefined, { secondBallTrigger });
    }
  }

  // Stage F: team role assignment, per phase. When a side's phase
  // changes, the team controller reassigns structural roles
  // (team-roles.ts); the movement loop executes within them (run
  // distance by role). Roles persist across ticks within a
  // phase. Called from step() every tick and once from run()
  // before the tick-0 snapshot, so frame 0 already carries roles.
  private refreshTeamRoles(tick: number): void {
    for (const side of ["home", "away"] as TeamSide[]) {
      const ph = this.phaseAt(tick, side);
      if (ph !== this.lastPhase[side]) {
        this.lastPhase[side] = ph;
        const members = this.players.filter((p) => p.side === side);
        const roles = assignRoles(
          members.map((p) => p.input.position),
          ph,
          this.instructions(side).pressIntensity,
        );
        members.forEach((p, i) => { p.teamRole = roles[i]; });
      }
    }
  }

  run(): MatchResult {
    const totalTicks =
      this.config.matchDurationSeconds * this.config.ticksPerSecond;
    this.kickoff(0, "home");
    this.refreshTeamRoles(0);
    this.snapshot(0);
    for (let tick = 1; tick <= totalTicks; tick++) {
      // v0.7 half-time rest: at 45 min (tick 81000 for a 90-min match),
      // every player recovers 12 energy. Injuries do not heal.
      if (tick === 81000) {
        for (const p of this.players) p.energy = Math.min(100, p.energy + 12);
      }
      this.step(tick);
    }
    this.emit(totalTicks, "full_time", null, null);
    this.snapshot(totalTicks);
    const manifest: Manifest = {
      seed: this.config.seed,
      engineVersion: this.config.engineVersion,
      datasetVersion: this.config.datasetVersion,
      tacticVersion: this.config.tacticVersion,
      matchDurationSeconds: this.config.matchDurationSeconds,
      ticksPerSecond: this.config.ticksPerSecond,
      totalTicks,
      homeClub: this.home.club,
      awayClub: this.away.club,
    };
    return {
      manifest,
      events: this.events,
      snapshots: this.snapshots,
      scoreHome: this.scoreHome,
      scoreAway: this.scoreAway,
      totalTicks,
      tactical: (["home", "away"] as TeamSide[]).map((side) => {
        const ms = this.players.filter((p) => p.side === side);
        const sum = (f: (p: any) => number) => ms.reduce((a, p) => a + f(p), 0);
        const bu = this.seqBuildUp[side];
        const sd = this.seqDurations[side];
        return {
          side,
          sequences: this.seqCount[side],
          finalThirdEntries: this.finalEntries[side],
          avgBuildUpSec: bu.length ? +(bu.reduce((a, b) => a + b, 0) / bu.length).toFixed(1) : null,
          avgSequenceSec: sd.length ? +(sd.reduce((a, b) => a + b, 0) / sd.length).toFixed(1) : null,
          progPass: sum((p) => p.progPass), lineBreakPass: sum((p) => p.lineBreakPass),
          keyPass: sum((p) => p.keyPass), pressEscape: sum((p) => p.pressEscape), pressTurnover: this.pressTurnover[side],
          finalThirdPass: sum((p) => p.finalThirdPass), intoBoxPass: sum((p) => p.intoBoxPass),
          cutbackPass: sum((p) => p.cutbackPass), widePass: sum((p) => p.widePass),
          wideTackle: sum((p) => p.wideTackle), carryProg: Math.round(sum((p) => p.carryProg)),
          carryProgCount: sum((p) => p.carryProgCount),
        };
      }),
      playerMetrics: this.players.map((p) => ({
        name: p.input.name, position: p.input.position, side: p.side,
        distSprint: p.distSprint, distJog: p.distJog, distWalk: p.distWalk,
        distH1: p.distH1, distH2: p.distH2,
        pressDist: p.pressDist, pressDistHigh: p.pressDistHigh, pressDistMid: p.pressDistMid, pressDistLow: p.pressDistLow,
        pressEpisodes: p.pressEpisodes,
        pressEffective: p.pressEffective, pressBypassed: p.pressBypassed, pressSoloEpisodes: p.pressSoloEpisodes, pressCoordinatedEpisodes: p.pressCoordinatedEpisodes,
        unforcedErrors: p.unforcedErrors, outOfShapeTicks: p.outOfShapeTicks,
        sprintToStealDist: p.sprintToStealDist, sprintToStealCount: p.sprintToStealCount,
        tacklesAttempted: p.tacklesAttempted, tacklesWon: p.tacklesWon,
        foulCounter: p.foulCounter, foulDangerous: p.foulDangerous, foulBuildup: p.foulBuildup, foulOther: p.foulOther,
        foulThirdLow: p.foulThirdLow, foulThirdMid: p.foulThirdMid, foulThirdHigh: p.foulThirdHigh,
        passThrough: p.passThrough, passOneTouch: p.passOneTouch, passShort: p.passShort, passLong: p.passLong, passCross: p.passCross, passNormal: p.passNormal,
        progPass: p.progPass, lineBreakPass: p.lineBreakPass, keyPass: p.keyPass, pressEscape: p.pressEscape, finalThirdPass: p.finalThirdPass, intoBoxPass: p.intoBoxPass, cutbackPass: p.cutbackPass, wideTackle: p.wideTackle, widePass: p.widePass, carryProg: Math.round(p.carryProg), carryProgCount: p.carryProgCount,
        saves: p.saves, savesCaught: p.savesCaught, savesParried: p.savesParried,
        blocks: p.blocks, takeBallWins: p.takeBallWins,
        peakSpeedInstant: Math.round(p.peakSpeedInstant * 100) / 100,
        energyEnd: Math.round(p.energy), injured: p.injured,
      })),
    };
  }
}

export type { PlayerState };
