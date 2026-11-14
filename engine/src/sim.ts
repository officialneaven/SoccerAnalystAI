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
  RUN_CAP_M1_M,
  RUN_CAP_M2_M,
  M2_ANTICIPATION_CAP_M,
  attackDir,
  attackRunGate,
  runBranchFromDir,
  M2_TOP_K,
  M2_PRESS_DIST_M,
  M1_SPRINT_PACE,
  m1Direction,
  m1BuildUpDirectionBackLine,
  m2Direction,
  shiftedReference,
  secondLastAttackX,
  laneClear,
  reflectAtEdge,
  runTarget,
  wallClampTargetX,
  wallBackstopX,
} from "./offball.ts";
import {
  stepBall,
  launchState,
  type BallState,
} from "./ball-physics.ts";
import {
  angleDiffDeg,
  applyBlankPenalty,
  BLANK_CONFIDENCE,
  classifyVisibility,
  confidenceAt,
  estimatedPosition,
  facingAngleRad,
  halfLifeSeconds,
  isBlank,
  newPlayerPerception,
  PERIPHERAL_C0,
  PERIPHERAL_CHECK_PERIOD_TICKS,
  PERIPHERAL_RADIUS_M,
  scanPeriodTicks,
  type PerceivedTrack,
  type PlayerPerception,
  type Visibility,
} from "./perception.ts";
import {
  computeLeadPoint,
  scorePassTarget,
  gkTargetPenalty,
  receiverReadiness,
  turnPenalty,
  failureOffset,
  jogSpeedMS,
  sprintSpeedMS,
  unreachableLeadDiscount,
  rampedAvgSpeed,
  rampedAvgSpeedClipped,
  accelTau,
  TAU_DEC,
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
import {
  penaltyPOnTarget,
  penaltyCorrectSideProb,
  penaltySaveProb,
  penaltyXg,
  penaltyPlacementSide,
  penaltyDiveSide,
  penaltySideY,
  penaltyGkEarlyLeave,
  type PenaltySide,
} from "./penalty.ts";
import {
  fkCurlDir,
  fkLaunch,
  fkBend,
} from "./freekick.ts";
// Slice 2 module law (2026-10-31): goal kick, throw-in, corner
// and shared restart-taker selection live in their own modules
// (pure logic); sim.ts only orchestrates (placement, movement,
// events). Penalty/FK already followed this pattern.
import { goalKickSpot } from "./goalkick.ts";
import { nearestCandidateIndex } from "./restart-takers.ts";
// Line-hold (DESIGN-LINE-HOLD-4231.md §6.1, cycle-line-hold-2026-11-13):
// pure module — Sim passes plain values in, reads plain values out.
import {
  LINE_GRAPH_4231,
  REST_DEFENCE_BOX,
  ATTACKING_PHASES,
  REST_LENGTH,
  appendRunEntry,
  closeRunEntry,
  createEmptyLineHoldState,
  isSetPieceFrozen,
  lineKeyBetween,
  linePull,
  lineState,
  phaseClock,
  defPhaseClock,
  phaseDeformationOffset,
  resolvePhasePrediction,
  slotForPlayer,
  triangleArea,
  LineTraceRecorder,
  type LineHoldPlayerView,
  type LineHoldState,
  type LineHoldViewLine,
  type LineSample,
  type LineStateValue,
  type RunLogEntry,
  type Slot,
} from "./line-hold.ts";
import {
  shouldClear,
  clearanceTarget,
  touchlineSpotY,
} from "./throwin.ts";
import {
  CORNER_CONTEST_RADIUS_M,
  CORNER_ATTACKER_RUN_M,
  CORNER_DEFENDER_RUN_M,
  CORNER_GK_RUN_M,
  pickCornerZone,
  cornerContestScore,
  cornerGridOffset,
} from "./corner.ts";

export const PITCH_LENGTH = 110;
export const PITCH_WIDTH = 68;

// FIX-STEP7 F2: cap on the effective distance of a BLANK nearest
// opponent in nearestOpponentAtPerceived — 10 m, the midpoint of
// the openness scale [0, 20] m, so a BLANK nearest opponent yields
// open ≤ 0.5, never 1.0. PROVISIONAL prior (see FIX-STEP7.md).
const BLANK_OPEN_CAP_M = 10;

// L8 (2026-11-07, DRAFT-L8 v8 §5) — PROVISIONAL constants.
// ABRAKE: arrival-braking deceleration (m/s^2); vAllow = sqrt(2*ABRAKE*dist).
// TURN_MAX/TURN_K: turn-rate cap TURN_RATE(v) = TURN_MAX/(1+v/TURN_K)
//   (300 deg/s at 0 m/s, 150 at 2, 92 at 4.5, 67 at 7, 57 at 8.5).
// SNAP_M: per-tick displacement above the physical cap (0.315 m) that
//   marks a snap, not locomotion (baseline v2 threshold).
// DEADBAND_REL: relative deadband — snap vCurr to vTop inside 5% of
//   vTop (sprint only), so the exponential asymptote is reached in
//   finite time.
const ABRAKE = 4.0;
const TURN_MAX = 300; // deg/s
const TURN_K = 2.0; // m/s
const SNAP_M = 0.35; // m/tick
const DEADBAND_REL = 0.05;
const D_PIVOT = 3.0; // m (v10 §4.7, D9-01): close-range pivot —
//   inside D_PIVOT the player plants and cuts (heading snaps to the
//   target in one tick), like the free pivot below 0.5 m/s, extended
//   to a distance rule. PROVISIONAL (arithmetic, §4.7.3).

// ORBIT (DESIGN-ORBIT §4.2/§5.1): restart watchdog threshold — a
// restartPending that lives continuously longer than this many ticks
// latches the taker to a walk (§4.2). Calibrated from the step-0
// measurement on cf8a346 (IMPLEMENT-ORBIT.md §0): longest ORDINARY
// window W = 200 ticks (seed-7 corner, 50 m walk); N = max(1800,
// 2×W) = 1800. PROVISIONAL (calibration rule, not a measurement).
const RESTART_WATCHDOG_TICKS = 1800;

function turnRateDegPerSec(v: number): number {
  return TURN_MAX / (1 + v / TURN_K);
}

const ANCHORS: Record<string, [number, number]> = {
  GK: [5, 34],
  DR: [25, 58],
  DC: [25, 34],
  DL: [25, 10],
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

export function anchorFor(position: string, side: TeamSide): [number, number] {
  const pos = resolvePosition(position);
  // Safe anchor: SW không có trong ANCHORS → đá như DC trung tâm
  // (sweeper là hậu vệ trung tâm), không rơi về giữa sân chung chung.
  const a = ANCHORS[pos] ?? (pos === "SW" ? ANCHORS.DC : [50, 34]);
  // Away attacks the opposite goal, so mirror the anchor on x AND y
  // (P1 M1: y<34 = left flank for a side attacking +x; mirroring x
  // alone put away DR/DL on the wrong flank).
  return side === "home" ? a : [PITCH_LENGTH - a[0], PITCH_WIDTH - a[1]];
}

export function anchorForPlayer(p: PlayerInput, side: TeamSide): [number, number] {
  if (p.anchor) {
    return side === "home" ? p.anchor : [PITCH_LENGTH - p.anchor[0], PITCH_WIDTH - p.anchor[1]];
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

// P1 (DESIGN-P1 §3): successor intent issued by micro-decide.
// kind: SUPPORT / RECOVER / HOLD_SHAPE / HOLD; tx,ty = intent target;
// issuedTick/untilTick = lifetime (HOLD_SHAPE/SUPPORT 90 ticks,
// RECOVER 180, HOLD to next kick/store refresh, max 90).
type OffBallIntentKind = "SUPPORT" | "RECOVER" | "HOLD_SHAPE" | "HOLD";
interface OffBallIntent {
  kind: OffBallIntentKind;
  tx: number;
  ty: number;
  issuedTick: number;
  untilTick: number;
  // Bookkeeping for the end reasons (§3(e)): the possession + carrier
  // the intent was issued under (a mismatch ends it as
  // possession-change / carrier-change at the next micro tick).
  issuedPoss: TeamSide;
  issuedCarrier: SimPlayer | null;
  // True when the intent was issued by the anti-freeze guard (§3(f)),
  // not by micro-decide: the guard intent runs at jog effort and is
  // counted separately (guardActiveTicks / guardStandTicks).
  guard: boolean;
}

// P1 (DESIGN-P1 §3(e)): why an intent ended — Sim-level counter map
// (intentEndCounts), not a per-player field.
type IntentEndReason =
  | "carrier-change"
  | "possession-change"
  | "target-reached"
  | "event-kick"
  | "event-turnover"
  | "superseded-by-run"
  | "superseded-by-defend"
  | "superseded-by-flight"
  | "expired";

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
  // Stage I: effort ticks (see assignEffort counter pass).
  sprintTicks: number; jogTicks: number; walkTicks: number;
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
  // Off-ball runs (cycle-offball-implement 2026-11-03, design M1/M2,
  // re-implemented L4 2026-11-04 with the amendment-A line gate):
  // a run is a DIRECTION, not a point. The movement target is
  // re-issued ahead of the player every tick, so a runner never
  // arrives-and-stops at a static point (the standing-trap root).
  runDirX: number; runDirY: number; // unit direction; (0, 0) = no run
  runStartX: number; runStartY: number; // position where the run was issued
  runCapM: number; // distance cap for this run (M1 10 m, M2 3 m PROVISIONAL; M1 Attack goalward/retreat caps are line-capped per amendment A §1.2)
  runKind: "m1" | "m2" | null;
  // AMEND-D §2.3(b): branch of the live run, derived from the
  // REFLECTED run direction at issue (goalward/lateral/retreat).
  // Null when there is no live run; cleared alongside runKind.
  runBranch: "goalward" | "lateral" | "retreat" | null;
  runSpeed: Effort; // 'jog' | 'sprint' for this run
  runCarrier: SimPlayer | null; // carrier at issue; run ends if carrier changes
  runPossSide: TeamSide | null; // possession side at issue; run ends if it changes
  // P1 (DESIGN-P1 §2/§3/§5): perception substrate + successor intent
  // + M2 anticipation entry. perception = the player's mental map
  // (what they know, not world truth); offBallIntent = successor
  // intent issued by micro-decide; m2Entry* = position + context
  // stamp at first entry into the M2 anticipation store.
  perception: PlayerPerception;
  offBallIntent: OffBallIntent | null;
  m2EntryX: number | null;
  m2EntryY: number | null;
  m2EntryPoss: TeamSide | null;
  m2EntryCarrier: SimPlayer | null;
  // P1-CLK guard (§3(f)): consecutive ticks with no intent/run/
  // defending state while within 0.5 m of the movement target.
  // At 90 (3 s) the anti-freeze guard fires.
  stillTicks: number;
  pressCloseEmitted: boolean; // close-press event already fired this episode
  markTarget: SimPlayer | null; // marking stickiness: kept mark (Stage E)
  saves: number; savesCaught: number; savesParried: number;
  blocks: number; takeBallWins: number;
  holdUntil: number; // distribution hold: carrier holds ball until this tick
  peakSpeedInstant: number; // max per-tick speed (m/s) this match (Stage K)
  // L8 (2026-11-07, DRAFT-L8 v8 §4.1): velocity state with memory.
  // vCurr = current scalar speed (m/s); headingCurr = current running
  // direction (rad, null before the first tick after a reset).
  vCurr: number;
  headingCurr: number | null;
  // Debug-only episode state for the G-L8-4b arrival hook (does NOT
  // affect play): prevDist = dist at the START of the previous tick;
  // prevEpisodeKey/episodeKind/approachDist/episodeStartVCurr describe
  // the open episode (see episodeKey()).
  prevDist: number;
  prevEpisodeKey: string | null;
  episodeKind: string;
  approachDist: number;
  episodeStartVCurr: number;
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
  kind: "pass" | "shot" | "corner";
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
  // Corner only (slice 2): the attacking side and the taker, so
  // the arrival contest knows who attacks and who kicked it.
  cornerSide?: TeamSide;
  cornerTaker?: SimPlayer;
  // Clearance only (slice 2): a clearance flight is not a pass —
  // it carries no target player, counts in no pass counters, and
  // going out is its purpose (not a failed pass), so the exit
  // path skips the pass_failed event for it.
  clearance?: boolean;
  // Penalty only (slice 2, item 4): a shot flight with Law-14
  // mode fields — placement side, GK dive side, kick-time rolls
  // (on-target, save probability, GK early-leave), attempt and
  // kick-time encroachment flags (false by construction today —
  // the placement enforces Law 14, see takePenalty).
  penalty?: boolean;
  penaltyTaker?: SimPlayer;
  penaltyGk?: SimPlayer;
  penaltyPlacement?: PenaltySide;
  penaltyDive?: PenaltySide;
  penaltyTargetY?: number;
  penaltyDiveY?: number;
  penaltyOnTarget?: boolean;
  penaltySaveProb?: number;
  penaltyXg?: number;
  penaltyGkEarly?: boolean;
  penaltyAttempt?: number;
  penaltyAttackerEnc?: boolean;
  penaltyDefenderEnc?: boolean;
  // Curled flights only (slice 2, item 5): the AIM point (where
  // the kick is directed) vs the TARGET point (where it should
  // land). Straight balls have aim == target (default); a curled
  // FK aims offset by the bend estimate so the Magnus bend lands
  // it on the target. The arrival check and GK contest use the
  // target; the flight direction uses the aim.
  aimX?: number;
  aimY?: number;
  spin?: number; // sidespin rad/s (ball-physics Magnus; 0 for straight balls)
  // Free-kick wall only (slice 2, item 5): centre, half-span and
  // the placed wall players (who hold during the flight).
  fkWall?: { cx: number; cy: number; halfSpan: number; players: SimPlayer[] };
  fkWallChecked?: boolean;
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
    if (config.ticksPerSecond !== 30) {
      throw new Error("AMEND-C: TICKS_PER_SECOND assumes 30 ticks/s; pass.ts helpers (jogSpeedMS/sprintSpeedMS) hard-code it — make the tick rate a parameter before changing it");
    }
    this.rng = new SeededRng(config.seed);
    for (const p of home.players) {
      // Safe key: chuẩn hoá position ngay khi nạp (bản copy, không
      // sửa fixture gốc dùng chung) để mọi check list vị trí sau
      // này (STC, GK, cross, tempo) đều khớp, kể cả khi fixture
      // ghi "ST", "CDM", "goalkeeper".
      const input: PlayerInput = { ...p, position: resolvePosition(p.position) };
      const [x, y] = anchorForPlayer(input, "home");
      this.players.push({ input, side: "home", x, y, vx: 0, vy: 0, runDirX: 0, runDirY: 0, runStartX: x, runStartY: y, runCapM: 0, runKind: null, runBranch: null, runSpeed: "jog", runCarrier: null, runPossSide: null, energy: 100, distanceCovered: 0, effort: "jog", injured: false, yellows: 0, sentOff: false, receiptTick: -100000, receiptX: x, receiptY: y, distSprint: 0, distJog: 0, distWalk: 0, sprintTicks: 0, jogTicks: 0, walkTicks: 0, distH1: 0, distH2: 0, pressDist: 0, pressDistHigh: 0, pressDistMid: 0, pressDistLow: 0, pressing: false, pressEpisodes: 0, pressEpisodeDist: 0, pressEffective: 0, pressBypassed: 0, pressSoloEpisodes: 0, pressCoordinatedEpisodes: 0, unforcedErrors: 0, outOfShapeTicks: 0, pressEffective: 0, pressBypassed: 0, pressSoloEpisodes: 0, pressCoordinatedEpisodes: 0, pressEpisodeDist: 0, sprintToStealDist: 0, sprintToStealCount: 0, tacklesAttempted: 0, tacklesWon: 0, foulCounter: 0, foulDangerous: 0, foulBuildup: 0, foulOther: 0, foulThirdLow: 0, foulThirdMid: 0, foulThirdHigh: 0, passThrough: 0, passOneTouch: 0, passShort: 0, passLong: 0, passCross: 0, passNormal: 0, progPass: 0, lineBreakPass: 0, keyPass: 0, pressEscape: 0, finalThirdPass: 0, intoBoxPass: 0, cutbackPass: 0, wideTackle: 0, widePass: 0, carryProg: 0, carryProgCount: 0, gkState: "Standing", defState: null, teamRole: null, pressCloseEmitted: false, markTarget: null, saves: 0, savesCaught: 0, savesParried: 0, blocks: 0, takeBallWins: 0, holdUntil: -1, peakSpeedInstant: 0, vCurr: 0, headingCurr: null, prevDist: 0, prevEpisodeKey: null, episodeKind: "anchor", approachDist: 0, episodeStartVCurr: 0, perception: newPlayerPerception(this.players.length, x, y), offBallIntent: null, m2EntryX: null, m2EntryY: null, m2EntryPoss: null, m2EntryCarrier: null, stillTicks: 0 });
    }
    for (const p of away.players) {
      const input: PlayerInput = { ...p, position: resolvePosition(p.position) };
      const [x, y] = anchorForPlayer(input, "away");
      this.players.push({ input, side: "away", x, y, vx: 0, vy: 0, runDirX: 0, runDirY: 0, runStartX: x, runStartY: y, runCapM: 0, runKind: null, runBranch: null, runSpeed: "jog", runCarrier: null, runPossSide: null, energy: 100, distanceCovered: 0, effort: "jog", injured: false, yellows: 0, sentOff: false, receiptTick: -100000, receiptX: x, receiptY: y, distSprint: 0, distJog: 0, distWalk: 0, sprintTicks: 0, jogTicks: 0, walkTicks: 0, distH1: 0, distH2: 0, pressDist: 0, pressDistHigh: 0, pressDistMid: 0, pressDistLow: 0, pressing: false, pressEpisodes: 0, pressEpisodeDist: 0, pressEffective: 0, pressBypassed: 0, pressSoloEpisodes: 0, pressCoordinatedEpisodes: 0, unforcedErrors: 0, outOfShapeTicks: 0, pressEffective: 0, pressBypassed: 0, pressSoloEpisodes: 0, pressCoordinatedEpisodes: 0, pressEpisodeDist: 0, sprintToStealDist: 0, sprintToStealCount: 0, tacklesAttempted: 0, tacklesWon: 0, foulCounter: 0, foulDangerous: 0, foulBuildup: 0, foulOther: 0, foulThirdLow: 0, foulThirdMid: 0, foulThirdHigh: 0, passThrough: 0, passOneTouch: 0, passShort: 0, passLong: 0, passCross: 0, passNormal: 0, progPass: 0, lineBreakPass: 0, keyPass: 0, pressEscape: 0, finalThirdPass: 0, intoBoxPass: 0, cutbackPass: 0, wideTackle: 0, widePass: 0, carryProg: 0, carryProgCount: 0, gkState: "Standing", defState: null, teamRole: null, pressCloseEmitted: false, markTarget: null, saves: 0, savesCaught: 0, savesParried: 0, blocks: 0, takeBallWins: 0, holdUntil: -1, peakSpeedInstant: 0, vCurr: 0, headingCurr: null, prevDist: 0, prevEpisodeKey: null, episodeKind: "anchor", approachDist: 0, episodeStartVCurr: 0, perception: newPlayerPerception(this.players.length, x, y), offBallIntent: null, m2EntryX: null, m2EntryY: null, m2EntryPoss: null, m2EntryCarrier: null, stillTicks: 0 });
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

  // P1-USE (DESIGN-P1 §6): the carrier's estimate of a mate's
  // position and velocity, from the carrier's perception tracks.
  // BLANK track (C < BLANK_CONFIDENCE, or no track yet) → role
  // prior: the receiver's adjusted anchor (anchor + current team
  // shift), velocity 0 — NEVER the true coordinates. The −0.15
  // score penalty for a BLANK fallback is applied by the caller
  // (applyBlankPenalty, §6) and counted in blankFallbackCount.
  // "Near" for the half-life is estimated distance < 15 m at read
  // time (design §6). No RNG anywhere in the perception pipeline
  // (design R6).
  private perceivedMate(
    c: SimPlayer,
    m: SimPlayer,
    tick: number,
  ): { x: number; y: number; vx: number; vy: number; blank: boolean } {
    const idx = this.players.indexOf(m);
    const track = c.perception.mates.get(idx);
    if (track) {
      // FIX-STEP7 F3: "near" is judged from the LAST OBSERVED
      // position (the observation), not the prediction — the
      // prediction now depends on the half-life, so judging near
      // from it would be circular. The half-life is the same one
      // the BLANK check uses, and it drives the velocity decay in
      // estimatedPosition.
      const near = dist(track.lastX, track.lastY, c.x, c.y) < 15;
      const halfLife = halfLifeSeconds("mate", near, this.flight !== null);
      const est = estimatedPosition(track, tick, halfLife);
      if (!isBlank(track, tick, halfLife)) {
        // FIX-STEP7 F3: the perceived velocity is the DECAYED
        // velocity from estimatedPosition (supersedes the step-7
        // fix, which took the raw last-observed velocity — a stale
        // track no longer lends a full-speed lead).
        return { x: est.x, y: est.y, vx: est.vx, vy: est.vy, blank: false };
      }
    }
    const [ax, ay] = this.adjustedAnchor(m);
    return { x: ax, y: ay, vx: 0, vy: 0, blank: true };
  }

  // P1-USE (DESIGN-P1 §6): nearest opponent to a point, as the
  // viewer perceives it — from the viewer's opp tracks, never true
  // coordinates. BLANK opp track (or no track yet) falls back to
  // the opponent's role prior (adjusted anchor), the same rule §6
  // sets for receivers: a BLANK opponent must neither vanish from
  // the openness estimate nor leak its true position. (The design
  // does not specify opp-track BLANK handling; this is the
  // design-consistent extension — see IMPLEMENT-P1.md.)
  //
  // FIX-STEP7 F2: a BLANK nearest opponent must not yield open=1.0.
  // Measured mechanism (QC-B-01): nearest-opp perceived 20.0 m vs
  // true 1.2 m → open 1.0 vs 0.06, inflating every outfielder
  // (top 0.547 → 0.733) past the GK (0.467). The cap below is the
  // fix: when the nearest opponent is BLANK, its effective
  // distance is capped at BLANK_OPEN_CAP_M = 10 m — the midpoint
  // of the openness scale [0, 20] — so open ≤ 0.5: unknown is
  // half-open, neither certainly marked (0) nor certainly free
  // (1.0). The cap applies here, inside this function, so BOTH
  // consumers (scoring openness AND kick-time pressure) treat an
  // unknown opponent the same way. PROVISIONAL prior, not a
  // measurement — see FIX-STEP7.md. The `blank` flag is returned
  // so callers/tests can tell a capped distance from a measured one.
  private nearestOpponentAtPerceived(
    x: number,
    y: number,
    side: TeamSide,
    viewer: SimPlayer,
    tick: number,
  ): { player: SimPlayer; distance: number; blank: boolean } | null {
    let best: SimPlayer | null = null;
    let bestD = Infinity;
    let bestBlank = false;
    for (const o of this.players) {
      if (o.side === side) continue;
      const idx = this.players.indexOf(o);
      const track = viewer.perception.opps.get(idx);
      let ox: number;
      let oy: number;
      let blank: boolean;
      if (track) {
        // FIX-STEP7 F3: "near" from the last observed position
        // (see perceivedMate — the prediction now depends on the
        // half-life, so judging near from it would be circular).
        const near = dist(track.lastX, track.lastY, viewer.x, viewer.y) < 15;
        const halfLife = halfLifeSeconds("opp", near, this.flight !== null);
        const est = estimatedPosition(track, tick, halfLife);
        if (!isBlank(track, tick, halfLife)) {
          ox = est.x;
          oy = est.y;
          blank = false;
        } else {
          [ox, oy] = this.adjustedAnchor(o);
          blank = true;
        }
      } else {
        [ox, oy] = this.adjustedAnchor(o);
        blank = true;
      }
      const d = dist(x, y, ox, oy);
      if (d < bestD) {
        bestD = d;
        best = o;
        bestBlank = blank;
      }
    }
    if (!best) return null;
    const distance = bestBlank ? Math.min(bestD, BLANK_OPEN_CAP_M) : bestD;
    return { player: best, distance, blank: bestBlank };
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
    // Line-hold (§6.2): phase-deformation offset = REST_POS[slot][phase]
    // − anchor[slot]. All null in v1 (B-19) → offset [0, 0], so the
    // anchor is unchanged. No instruction logic above is altered.
    const slot = slotForPlayer(p.input.position, p.input.anchor);
    if (slot !== null) {
      const [ox, oy] = phaseDeformationOffset(slot, this.phaseAt(this.tick, p.side));
      nx += ox;
      ny += oy;
    }
    return [clamp(nx, 0, PITCH_LENGTH), clamp(ny, 0, PITCH_WIDTH)];
  }

  // Off-ball run state machine (design M1/M2; L4 amendment A §1.2
  // for the M1 Attack line gate; single-owner: one run object per
  // player; M2 overrides M1 direction for top-K players; M3 only
  // shifts the BuildUp reference, never Attack/Progress).
  // Returns the run direction, or null for anchor drift (unknown
  // role, or no valid run). Precedence in the movement loop:
  // restart > flight > M2 > M1 > anchor drift (later overrides in
  // the loop still win over whatever this returns).
  // P1-REC (DESIGN-P1 §5.0): anticipation-entry bookkeeping.
  // The 1.5 m cap bounds CUMULATIVE NET displacement from the point
  // where the player FIRST entered the current anticipation store —
  // this is exactly what recvDisp measures, so the cap binds the
  // metric instead of the raw path length.
  private distFromEntry(p: SimPlayer): number {
    if (p.m2EntryX === null || p.m2EntryY === null) return 0;
    return dist(p.x, p.y, p.m2EntryX, p.m2EntryY);
  }

  private capRemaining(p: SimPlayer): number {
    if (p.m2EntryX === null) return RUN_CAP_M2_M;
    return M2_ANTICIPATION_CAP_M - this.distFromEntry(p);
  }

  // The single block predicate, used in two places (B) + the M1
  // block rule: the player is capped out of anticipation movement
  // when their entry is set AND (the cap is exhausted OR they were
  // dropped from the store). NOT blocked when M2 is refused by
  // pressedNoLane / lineOk while the player is in the store with
  // cap left — those are press-escape, not anticipation.
  private m2BlockHolds(p: SimPlayer): boolean {
    if (p.m2EntryX === null || p.m2EntryY === null) return false;
    if (this.capRemaining(p) <= 0) return true;
    const ant = this.anticipation;
    return ant !== null && ant.side === p.side && !ant.players.includes(p);
  }

  // P1-REC (DESIGN-P1 §5.0(1)): the ONLY way the anticipation store
  // is assigned. Both decide() and the carrier micro-decide refresh
  // go through here. Sets m2Entry (+ context stamp) for newly
  // entered players, cancels a live M1 run on entry (A), and clears
  // every player's m2Entry on a context (possession/carrier) change.
  // Null store (no valid receivers) goes through here too — steps
  // (i)/(v) only, no newly-entered players. Idempotent: calling it
  // twice in one tick (decide() after a micro refresh) is safe.
  private updateAnticipation(
    newStore: { players: SimPlayer[]; side: TeamSide } | null,
    tick: number,
  ): void {
    void tick;
    const carrier = this.carrier;
    const ctx = { possession: this.possession, carrier };
    const ctxChanged =
      this.anticipationContext === null ||
      this.anticipationContext.possession !== ctx.possession ||
      this.anticipationContext.carrier !== ctx.carrier;
    const oldPlayers =
      !ctxChanged && this.anticipation ? this.anticipation.players : [];
    if (ctxChanged) {
      for (const q of this.players) {
        q.m2EntryX = null;
        q.m2EntryY = null;
        q.m2EntryPoss = null;
        q.m2EntryCarrier = null;
      }
    }
    if (newStore) {
      for (const p of newStore.players) {
        if (oldPlayers.includes(p)) continue;
        // Newly entered (or context changed, so everyone is new).
        if (p.m2EntryX === null) {
          p.m2EntryX = p.x;
          p.m2EntryY = p.y;
          p.m2EntryPoss = ctx.possession;
          p.m2EntryCarrier = ctx.carrier;
        }
        // (A) entry-time: a live M1 run is cut the tick the player
        // enters the store — the anticipation regime takes over at
        // once instead of letting the M1 run spend its 10 m cap.
        if (p.runKind === "m1") {
          // Run log (§6.1, R3-01c): close the cut run.
          closeRunEntry(this.runLog, p.input.name, p.side, tick, p.x, p.y, "anticipation-entry");
          p.runKind = null;
          p.runBranch = null;
        }
      }
    }
    this.anticipation = newStore;
    this.anticipationContext = ctx;
  }

  // Top-K anticipation store from a scored list (GK excluded, M2
  // never targets the GK). Null when there is no target — mirrors
  // the decide() store construction, shared by the micro refresh.
  private buildAnticipationStore(
    c: SimPlayer,
    scored: { m: SimPlayer; score: number }[],
    target: SimPlayer | null,
  ): { players: SimPlayer[]; side: TeamSide } | null {
    if (!target) return null;
    return {
      side: c.side,
      players: scored
        .filter((s) => s.m.input.position !== "GK")
        .sort((a, b) => b.score - a.score)
        .slice(0, M2_TOP_K)
        .map((s) => s.m),
    };
  }

  private currentRun(p: SimPlayer, ax: number, ay: number): { dirX: number; dirY: number } | null {
    const carrier = this.carrier;
    if (!carrier) return null;
    // Invalidate on possession or carrier change.
    if (p.runKind === null || p.runPossSide !== this.possession || p.runCarrier !== carrier) {
      // Run log (§6.1, R3-01c): close the invalidated live run —
      // "possession" when the possession side changed, else "carrier".
      if (p.runKind !== null) {
        closeRunEntry(
          this.runLog, p.input.name, p.side, this.tick, p.x, p.y,
          p.runPossSide !== this.possession ? "possession" : "carrier",
        );
      }
      p.runKind = null;
      p.runBranch = null;
    }
    // P1-REC §5.0(2) clear eager: drop a stale m2Entry ONLY on a
    // context-stamp mismatch — exactly once per context change
    // (after clearing, m2EntryX is null so the condition is false).
    // Never fires on a bare `runKind === null` (stamp still matches),
    // so the block survives tick after tick until the context changes.
    if (
      p.m2EntryX !== null &&
      (p.m2EntryPoss !== this.possession || p.m2EntryCarrier !== carrier)
    ) {
      p.m2EntryX = null;
      p.m2EntryY = null;
      p.m2EntryPoss = null;
      p.m2EntryCarrier = null;
    }
    // Hoisted (QC-4 R16): `ant` is needed by (B) + B7 above the old
    // declaration point, so it lives here now.
    const ant = this.anticipation;
    // Continue a live run until its distance cap (NO re-gate
    // mid-run — amendment A §1.2: the gate is enforced at ISSUE
    // via runCapM, not by continuous checking).
    // P1-REC (B7 + (B)): two exceptions to live-run continuation.
    // B7: a live M2 run whose player was dropped from the store is
    // stale — invalidate it and fall through (the M2 branch below
    // is skipped for a dropped player, and the block rule returns
    // null, so the loop reads an intent). (B): a live M1 run is cut
    // the first tick the anticipation block holds (cap exhausted or
    // store-drop) — the mid-run case, complementing the entry-time
    // cut (A) in updateAnticipation. A live M2 run is NOT cut here —
    // M2 is governed by B7 + its own cap.
    if (p.runKind !== null && dist(p.x, p.y, p.runStartX, p.runStartY) < p.runCapM) {
      if (
        p.runKind === "m2" &&
        ant !== null &&
        ant.side === p.side &&
        !ant.players.includes(p)
      ) {
        // Run log (§6.1, R3-01c): M2 run dropped from the store.
        closeRunEntry(this.runLog, p.input.name, p.side, this.tick, p.x, p.y, "store-drop");
        p.runKind = null;
        p.runBranch = null;
      } else if (p.runKind === "m1" && this.m2BlockHolds(p)) {
        // Run log (§6.1, R3-01c): M1 run cut by the anticipation block.
        closeRunEntry(this.runLog, p.input.name, p.side, this.tick, p.x, p.y, "m2-block");
        p.runKind = null;
        p.runBranch = null;
      } else {
        return { dirX: p.runDirX, dirY: p.runDirY };
      }
    }
    // Run log (§6.1, R4-02): the cap hook — a SEPARATE close right after
    // the guard above. When a run has spent its cap, control falls out
    // of the guard WITHOUT nulling runKind (it stays stale), so no
    // runKind = null site closes it; this hook closes it with "cap"
    // before the code below can issue() a new run in the same turn.
    // (A run already nulled at :981/:986 — store-drop / m2-block in the
    // guard above — or a continuing run that returned above, never
    // reaches this hook with a live run. Other null sites: :899
    // (possession/carrier invalidate), :940 (anticipation-entry cut),
    // :2561 (became-carrier). Line numbers re-verified fix round 7;
    // the old :931/:934 were pre-T2 numbers — audit vong-07 F-10.)
    if (
      p.runKind !== null &&
      dist(p.x, p.y, p.runStartX, p.runStartY) >= p.runCapM
    ) {
      closeRunEntry(this.runLog, p.input.name, p.side, this.tick, p.x, p.y, "cap");
    }
    const opps = this.players.filter((o) => o.side !== p.side);
    const oppPts = opps.map((o) => ({ x: o.x, y: o.y }));
    const issue = (
      dirX: number,
      dirY: number,
      capM: number,
      kind: "m1" | "m2",
      speed: Effort,
    ): { dirX: number; dirY: number } | null => {
      if (dirX === 0 && dirY === 0) return null;
      const [rx, ry] = reflectAtEdge(p.x, p.y, dirX, dirY, PITCH_LENGTH, PITCH_WIDTH);
      p.runDirX = rx;
      p.runDirY = ry;
      // (v9 §4.8.1, R-new-03) Run boundary is a decision point, not
      // continuous locomotion: the player plants and cuts to the new run
      // direction. Without this, the L8 turn cap makes a re-issued
      // reversed run overshoot its 10 m cap by ~+2.7 m (T6: 10.89).
      // vCurr is NOT reset — speed is kept, only direction snaps.
      // (v10 §4.7.6, M9-05) log the run-boundary snap, same condition
      // as the heading snap line.
      if (p.headingCurr !== null) {
        p.headingCurr = Math.atan2(ry, rx);
        this.snapTicks.push({ tick: this.tick, kind: "run" });
      }
      // AMEND-D §2.3(b): branch from the REFLECTED direction, so it
      // matches real movement (including corner reflections).
      p.runBranch = runBranchFromDir(rx, ry, attackDir(p.side));
      p.runStartX = p.x;
      p.runStartY = p.y;
      p.runCapM = capM;
      p.runKind = kind;
      // Run log (§6.1, R3-01c): append at issue, next to the runKind
      // assignment. startTick is the current tick (this.tick — step()
      // sets it before the movement loop); startX/Y are the issue point.
      appendRunEntry(this.runLog, p.input.name, p.side, kind, this.tick, p.x, p.y);
      p.runSpeed = speed;
      p.runCarrier = carrier;
      p.runPossSide = this.possession;
      // AMEND-D §3.5: count runs issued to the back line (DC/DL/DR),
      // split by kind — the A/B watch for M2-for-back-line volume.
      if (["DC", "DL", "DR"].includes(p.input.position)) {
        this.backLineRunCount += 1;
        if (kind === "m1") this.backLineRunM1Count += 1;
        else this.backLineRunM2Count += 1;
      }
      return { dirX: rx, dirY: ry };
    };
    // M2 pre-pass run: top-K store from the last decide(), guarded
    // by the offside line (endpoint attackX <= second-last) and by
    // the pressed-with-no-lane exclusion. Edge reflection can only
    // move the endpoint away from the line, never across it, so the
    // guard below (on the unreflected direction) stays conservative.
    if (ant && ant.side === p.side && ant.players.includes(p)) {
      // P1-REC §5.0(3) fallback set — stale-store window after a
      // SAME-SIDE carrier change only: the context just changed, the
      // eager clear (2) wiped the entry, and the helper has not run
      // yet, so the entry is set here at the current position. After
      // a possession change this is dead code (ant.side mismatches
      // the new side, so the branch is never reached); the new side's
      // entries come from the helper at the next refresh instead.
      if (p.m2EntryX === null) {
        p.m2EntryX = p.x;
        p.m2EntryY = p.y;
        p.m2EntryPoss = this.possession;
        p.m2EntryCarrier = carrier;
      }
      const near = this.nearestOpponent(p);
      const [mdx, mdy] = m2Direction(
        p.side,
        p.x,
        p.y,
        near ? near.player.x : null,
        near ? near.player.y : null,
      );
      const laneOk = laneClear(oppPts, p.x, p.y, mdx, mdy);
      const pressedNoLane = !!near && near.distance < M2_PRESS_DIST_M && !laneOk;
      const endX = p.x + mdx * RUN_CAP_M2_M;
      const endAttack = p.side === "home" ? endX : PITCH_LENGTH - endX;
      const lineOk = endAttack <= secondLastAttackX(opps, p.side, PITCH_LENGTH);
      if (!pressedNoLane && lineOk) {
        const throughLine = mdx * attackDir(p.side) > 0.5;
        const speed: Effort = throughLine && laneOk ? "sprint" : "jog";
        // P1-REC §5(a)(ii): the M2 issue cap is CUMULATIVE — the
        // remaining anticipation budget, not a fresh 3 m. At or past
        // the cap, no M2 is issued (never issue() with cap <= 0);
        // the block rule below returns null and the loop reads HOLD.
        const capM = Math.min(RUN_CAP_M2_M, this.capRemaining(p));
        if (capM > 0) {
          const run = issue(mdx, mdy, capM, "m2", speed);
          if (run) return run;
        }
      }
      // M2 refused (guard/exclusion) → fall through to M1.
    }
    // P1-REC §5.0: anticipation block — a capped-out or store-dropped
    // receiver runs NO M1 (no 10 m anticipation run on top of the
    // cap). Returns null so the movement loop reads an intent.
    if (this.m2BlockHolds(p)) return null;
    // M1 run by assigned role.
    const role = p.teamRole;
    if (role === "Attack" || role === "Progress" || role === "BuildUp") {
      let shifted: [number, number] = [ax, ay];
      if (["MC", "DM", "ML", "MR", "DC", "DL", "DR"].includes(p.input.position)) {
        // Vong-08 formula with the BuildUp input (run target = anchor
        // for BuildUp, runM = 0) — verbatim, via offball.
        // AMEND-D §3.3(c): DC/DL/DR added so the shift defines their
        // support point; the direction itself comes from
        // m1BuildUpDirectionBackLine, NOT from the shift alone.
        shifted = shiftedReference(ax, ay, ax, ay, carrier.x, carrier.y);
      }
      if (role === "Attack") {
        // L4 amendment A §1.2: line gate at ISSUE. The gate's
        // direction + cap already encode the branch (goalward
        // capped at the line / lateral at the line / retreat to
        // the line); sprint only for goalward + clear lane +
        // pace >= 14 (§1.4 — lateral/retreat runs are always jog).
        // NOTE (corner, unchanged from L3): issue() applies
        // reflectAtEdge after the gate; a reflected retreat near
        // the own goal line could point goalward, and a reflected
        // goalward run near the opponent goal line could point
        // back. Both need the runner within 2 m of a goal line
        // while beyond/behind the second-last line — rare, and
        // the gate stays conservative for the goalward case.
        const gate = attackRunGate(
          p.side,
          p.x,
          p.y,
          secondLastAttackX(opps, p.side, PITCH_LENGTH),
          PITCH_LENGTH,
          PITCH_WIDTH,
        );
        // AMEND-D §2.4: count margin laterals (gate returned lateral
        // because of the M_GATE_M safety margin, not the line itself).
        if (gate.marginLateral) this.marginLateralCount += 1;
        const laneOk = laneClear(oppPts, p.x, p.y, gate.dirX, gate.dirY);
        const pace = p.input.attributes.pace ?? 10;
        const sprint =
          gate.branch === "goalward" && laneOk && pace >= M1_SPRINT_PACE;
        return issue(gate.dirX, gate.dirY, gate.capM, "m1", sprint ? "sprint" : "jog");
      }
      // AMEND-D §3.3(b): DC/DL/DR in BuildUp use the back-line
      // direction (from the player's position toward the support
      // point); Progress keeps m1Direction as before.
      const flank = p.y < PITCH_WIDTH / 2 ? -1 : 1;
      const [dx, dy] =
        role === "BuildUp" && ["DC", "DL", "DR"].includes(p.input.position)
          ? m1BuildUpDirectionBackLine([p.x, p.y], shifted, [carrier.x, carrier.y], flank)
          : m1Direction(
              role,
              p.side,
              p.x,
              p.y,
              carrier.x,
              carrier.y,
              shifted[0],
              shifted[1],
              PITCH_WIDTH,
            );
      if (dx !== 0 || dy !== 0) {
        // Progress/BuildUp runs are always jog: M1 sprint is
        // Attack-only (amendment A §1.4), and Attack returns via
        // the gate above.
        return issue(dx, dy, RUN_CAP_M1_M, "m1", "jog");
      }
    }
    return null;
  }

  // L8 (DRAFT-L8 v8 §4.1, M5-01): a placement teleports the player,
  // so the velocity state AND the debug episode state reset together
  // to their construction values. Called at kickoff, penalty setup
  // and free-kick wall setup — every place that also resets vx = 0.
  // The backstop does NOT reset the episode (teleport inside a live
  // episode); it has its own reset in the caller (§4.5).
  private resetL8State(p: SimPlayer): void {
    p.vCurr = 0;
    p.headingCurr = null;
    p.prevDist = 0;
    p.prevEpisodeKey = null;
    p.episodeKind = "anchor";
    p.approachDist = 0;
    p.episodeStartVCurr = 0;
  }

  // L8 (DRAFT-L8 v8 §4.2 step 2, M4-01/M5-04/M6-01): episode identity
  // for one movePlayer call. Pure except for reading sim state
  // (carrier/flight/looseBall/restart state + p.defState/markTarget/
  // gkState set by the movement loop this tick). First-match-wins in
  // the table order below, which is the movement loop's LAST-wins
  // order (wall > corner > restart > loose-ball > GK > flight >
  // defend > run > anchor). The approach distance of the open
  // episode is dist(player, target) at the episode's first tick.
  private episodeKey(p: SimPlayer, tx: number, ty: number): { key: string; kind: string } {
    const carrier = this.carrier;
    // Carrier: dribbles in its own loop toward (gx, 34). (Hold-still
    // carriers — GK or restart taker — never call movePlayer, so no
    // key is computed for them on hold ticks; N6-02.)
    if (p === carrier) return { key: "carrier", kind: "carrier" };
    // Override: free-kick wall hold.
    if (this.flight?.fkWall?.players.includes(p)) return { key: "override:wall", kind: "override" };
    // Override: corner run to the delivery zone.
    {
      const zone = this.flight?.kind === "corner"
        ? { x: this.flight.targetX, y: this.flight.targetY }
        : this.restartPending?.kind === "corner"
          ? this.restartPending.cornerZone
          : undefined;
      if (zone && p !== this.restartPending?.taker) {
        const cornerSide = this.flight?.cornerSide ?? this.restartPending?.side;
        const reach = p.input.position === "GK"
          ? CORNER_GK_RUN_M
          : p.side === cornerSide ? CORNER_ATTACKER_RUN_M : CORNER_DEFENDER_RUN_M;
        if (dist(p.x, p.y, zone.x, zone.y) < reach) {
          return { key: `override:corner:${zone.x}:${zone.y}`, kind: "override" };
        }
      }
    }
    // Override: restart taker walk / retreat out of the zone.
    {
      const restr = this.restartPending ?? this.restartRestriction;
      if (restr) {
        if (p === restr.taker) return { key: "override:restart:taker", kind: "override" };
        if (p.side !== restr.side && this.inRestartZone(p, restr.kind, restr.side, restr.x, restr.y)) {
          return { key: "override:restart:retreat", kind: "override" };
        }
      }
    }
    // Override: loose-ball chase.
    if (this.looseBall && dist(p.x, p.y, this.ballX, this.ballY) < 15) {
      return { key: "override:loose-ball", kind: "override" };
    }
    // GK: mode from the winning branch of the GK block — shot
    // (penalty dive or shot tracking) > line (danger > 73) > sweep.
    if (p.input.position === "GK") {
      const f = this.flight;
      const myGoalX = p.side === "home" ? 0 : PITCH_LENGTH;
      const shotAtMe = f?.kind === "shot" && Math.abs(f.targetX - myGoalX) < 20;
      const penaltyDive = f?.kind === "shot" && !!f.penalty && p === f.penaltyGk;
      const dangerSide: TeamSide = p.side === "home" ? "away" : "home";
      const dangerAttack = this.attackX(dangerSide, this.ballX);
      const gkMode = penaltyDive || shotAtMe ? "shot" : dangerAttack > 73 ? "line" : "sweep";
      return { key: `gk:${p.gkState}:${gkMode}`, kind: "gk" };
    }
    // Flight: the intended receiver runs onto the lead point.
    if (this.flight?.kind === "pass" && this.flight.targetPlayer === p) {
      return { key: `flight:${this.flight.targetX}:${this.flight.targetY}`, kind: "flight" };
    }
    // Defend: ONLY when the defend guard holds this tick (M6-01).
    // During a restart restriction whose carrier IS the taker, the
    // defend branch does not run and nothing clears defState (only
    // :1212/:1214 clear it), so a stale defState must be ignored —
    // otherwise the opponent keys 'defend' through the whole
    // ~90-tick restriction window. The guard is:
    // carrier exists, opponent, not GK, and NOT (restriction whose
    // carrier is the taker).
    const defendGuard = !!carrier && p.side !== carrier.side && p.input.position !== "GK" &&
      !(this.restartRestriction && carrier === this.restartRestriction.taker);
    if (defendGuard) {
      if (p.defState !== null) {
        const markIdx = p.markTarget ? this.players.indexOf(p.markTarget) : -1;
        return { key: `defend:${p.defState}:${markIdx < 0 ? "-" : markIdx}`, kind: "defend" };
      }
      // Pressing behaviour with a null defState (non-defenders press
      // without a state: isDefender is only DC/DL/DR/DM): the target
      // is exactly the carrier's position.
      if (tx === carrier!.x && ty === carrier!.y) {
        return { key: "defend:Pressing:-", kind: "defend" };
      }
    }
    // Run: the live-run predicate from currentRun (:556-564) — the
    // signature is only meaningful while the run is alive.
    if (
      p.runKind !== null &&
      p.runPossSide === this.possession &&
      p.runCarrier === carrier &&
      dist(p.x, p.y, p.runStartX, p.runStartY) < p.runCapM
    ) {
      const runCarrierIdx = p.runCarrier ? this.players.indexOf(p.runCarrier) : -1;
      return {
        key: `run:${p.runKind}:${runCarrierIdx}:${p.runPossSide}:${p.runStartX}:${p.runStartY}`,
        kind: "run",
      };
    }
    // P1-CLK (§3(g)): successor intent — after run, before anchor.
    // Fires whenever an intent exists; the higher branches above
    // (GK / flight / defend / run) already claimed the player in
    // the cases where the loop did not read the intent, so reaching
    // here means the intent is what drives this tick. A capped run
    // with NO intent still keys 'anchor' (the T-L8-01a assertion).
    if (p.offBallIntent !== null) {
      return { key: `intent:${p.offBallIntent.kind}`, kind: "intent" };
    }
    // Default: anchor drift (target is static all match; a teamRole
    // change does NOT split the episode — the key stays 'anchor').
    return { key: "anchor", kind: "anchor" };
  }

  private movePlayer(p: SimPlayer, tx: number, ty: number): void {
    // L8 (2026-11-07, DRAFT-L8 v8 §4.2): speed is pace x effort x
    // fatigue, recalibrated to real locomotion bands (PROVISIONAL,
    // validate vs SoccerTrack GSR speeds): jog ~4.5 m/s at pace 15
    // (~5.25 at pace 20), sprint ~8.1 at pace 15 (~9.45 at pace 20),
    // walk ~2.0 at pace 15. Sprint is 1.8x jog, walk 0.45x jog.
    // The CAPS are unchanged (vWant below is the old formula verbatim);
    // what L8 changes is HOW the speed is reached: a velocity state
    // (vCurr/headingCurr) ramps exponentially toward the SPRINT cap
    // (vTop) and is clipped at the effort cap, instead of jumping to
    // the cap in one tick. Displacement is capped by VECTOR magnitude,
    // not per-axis: the old per-axis clamp let diagonal speed hit
    // sqrt(2)x axial (~6.1 m/s at the old sprint max) — unphysical,
    // removed. energyFactor (fatigue 0.55-1.00, injured halved)
    // unchanged.
    const dt = 1 / this.config.ticksPerSecond;
    const effortMult = p.effort === "sprint" ? 1.8 : p.effort === "walk" ? 0.45 : 1;
    const baseSpeed =
      (0.073 + (p.input.attributes.pace / 20) * 0.102) *
      this.energyFactor(p);
    // vWant (m/s): the effort cap — the old per-tick speed formula x 30.
    const vWant = baseSpeed * effortMult * this.config.ticksPerSecond;
    // vTop (m/s): the sprint cap — the ramp ASYMPTOTE, independent of
    // the current effort (C-01: an asymptote at the effort cap can
    // never reach the jog threshold in finite time).
    const vTop = baseSpeed * 1.8 * this.config.ticksPerSecond;
    const distToTarget = Math.hypot(tx - p.x, ty - p.y);
    // --- Episode gating (M4-01, debug-only): at the start of the
    // tick, before the ramp. A new episode opens when the key
    // changes (or on the player's first tick / first tick after a
    // placement, where prevEpisodeKey is null): no hook is recorded
    // on the opening tick, and approachDist / episodeStartVCurr are
    // taken from this tick.
    const { key: epKey, kind: epKind } = this.episodeKey(p, tx, ty);
    const episodeChanged = p.prevEpisodeKey === null || p.prevEpisodeKey !== epKey;
    if (episodeChanged) {
      p.prevEpisodeKey = epKey;
      p.episodeKind = epKind;
      p.approachDist = distToTarget;
      p.episodeStartVCurr = p.vCurr;
      p.prevDist = distToTarget;
    }
    // --- Arrival braking: vAllow caps the speed by distance to the
    // target, so the player arrives at the target slow, not at full
    // speed (ABRAKE = 4.0 m/s^2 PROVISIONAL; vAllow = sqrt(2*a*d)).
    const vAllow = Math.sqrt(2 * ABRAKE * distToTarget);
    const vWantEff = this.disableVAllow ? vWant : Math.min(vWant, vAllow);
    // --- Exponential ramp toward vTop, clipped at vWantEff.
    // tau_acc = 2.2 - 0.06*acceleration (FM attribute, §5); the
    // decel constant is TAU_DEC = 0.25 s (§5, calibrated directly
    // on the mid-flight metric — NOT DECEL_MULT = 1.9, removed).
    const tauAcc = accelTau(p.input.attributes.acceleration ?? 10);
    if (vWantEff > p.vCurr) {
      p.vCurr += (vTop - p.vCurr) * (1 - Math.exp(-dt / tauAcc));
      // Relative deadband, sprint only: snap to vTop inside 5% of
      // vTop so the asymptote is reached in finite time. The sprint
      // condition is effort + vAllow >= vWant — never a float
      // equality vWantEff === vTop.
      if (p.effort === "sprint" && vAllow >= vWant && Math.abs(p.vCurr - vTop) < DEADBAND_REL * vTop) {
        p.vCurr = vTop;
      }
      if (p.vCurr > vWantEff) p.vCurr = vWantEff;
    } else if (vWantEff < p.vCurr) {
      p.vCurr += (vWantEff - p.vCurr) * (1 - Math.exp(-dt / TAU_DEC));
    }
    // --- G-L8-4b hook (M-new-05/M3-01/M4-01): on the first tick the
    // START-of-tick dist drops below 1.0 m, having been >= 1.0 m the
    // tick before, in an UNCHANGED episode — record vCurr AFTER the
    // ramp, BEFORE displacement. prevDist is the START-of-tick dist
    // (never recomputed after displacement: the post-displacement
    // reading would never fire).
    if (!episodeChanged && p.prevDist >= 1.0 && distToTarget < 1.0) {
      this.arrivalRecords.push({
        vCurr: p.vCurr,
        effort: p.effort,
        approachDist: p.approachDist,
        episodeKind: p.episodeKind,
        episodeStartVCurr: p.episodeStartVCurr,
      });
    }
    // --- Turn (R-02 order: ramp -> rotate on the NEW vCurr ->
    // displacement). hWant is the direction to the target; a null
    // heading (first tick after a reset) takes hWant directly; below
    // 0.5 m/s the player pivots freely; otherwise headingCurr rotates
    // toward hWant by at most TURN_RATE(vCurr) per tick.
    let hWant: number | null = null;
    if (distToTarget > 1e-9) hWant = Math.atan2(ty - p.y, tx - p.x);
    if (p.headingCurr === null) {
      if (hWant !== null) p.headingCurr = hWant;
    } else if (hWant !== null) {
      // (v9 §4.7) Close-range pivot: inside D_PIVOT the player plants and
      // cuts — heading snaps to the target in one tick, like the existing
      // free pivot below 0.5 m/s, extended to a distance rule. Speed is
      // NOT capped here (vCurr/vAllow/ramp unchanged).
      if (p.vCurr < 0.5 || distToTarget <= D_PIVOT) {
        p.headingCurr = hWant;
        // (v10 §4.7.6, M9-05) log a distance-triggered pivot snap.
        // Per code block §4.7.2 (QC10 M10-01): push on every tick the
        // pivot branch runs, even when heading is already straight
        // (conservative tick-based count); the headingCurr === null
        // branch above is NOT a snap and does not push.
        if (distToTarget <= D_PIVOT) this.snapTicks.push({ tick: this.tick, kind: "pivot" });
      } else {
        const maxTurn = (turnRateDegPerSec(p.vCurr) * Math.PI / 180) * dt;
        let d = hWant - p.headingCurr;
        while (d > Math.PI) d -= 2 * Math.PI;
        while (d < -Math.PI) d += 2 * Math.PI;
        p.headingCurr += Math.max(-maxTurn, Math.min(maxTurn, d));
      }
    }
    // --- Displacement along headingCurr (not straight at the target:
    // a player whose heading has not caught up yet runs a curve),
    // capped by dist so the target is never overshot.
    const x0 = p.x;
    const y0 = p.y;
    let dx = 0;
    let dy = 0;
    if (p.headingCurr !== null) {
      const stepLen = Math.min(p.vCurr * dt, distToTarget);
      dx = Math.cos(p.headingCurr) * stepLen;
      dy = Math.sin(p.headingCurr) * stepLen;
    }
    p.x = clamp(p.x + dx, 0, PITCH_LENGTH);
    p.y = clamp(p.y + dy, 0, PITCH_WIDTH);
    // vCurr is the TRUE displacement / dt (post pitch-clamp, C-04) —
    // the pre-clamp dx,dy overstate speed on a pitch-edge tick, and
    // the backstop caller corrects this again for its own clamp (§4.5).
    // Velocity for lead points / turn proxy: displacement per tick
    // converted to m/s at the fixed timestep.
    const trueDx = p.x - x0;
    const trueDy = p.y - y0;
    const trueDisp = Math.hypot(trueDx, trueDy);
    p.vx = trueDx * this.config.ticksPerSecond;
    p.vy = trueDy * this.config.ticksPerSecond;
    p.vCurr = trueDisp * this.config.ticksPerSecond;
    // Stage K: instantaneous peak speed = max per-tick displacement
    // rate (NOT the 1-second window average the measure script
    // reports). The field is already snap-clean (it is written here,
    // from the in-movePlayer displacement, before any backstop clamp
    // can touch it — DRAFT-L8 §7, REQ-L8-07: no change to this field).
    const instSpeed = trueDisp * this.config.ticksPerSecond;
    if (instSpeed > p.peakSpeedInstant) p.peakSpeedInstant = instSpeed;
    const moved = trueDisp;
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
    // Stage I recalibration (2026-10-31): the old rates NET
    // REGENERATED — measured tick shares are sprint 8.7%, jog
    // 31.6%, walk 59.7% (players walk 60% of ticks: anchor
    // sitting + ball-flight time), so 0.597×(+0.0006) overwhelmed
    // 0.087×(−0.0015) + 0.316×(−0.0005) and energy sat at ~98.
    // Solved from the measured shares for avg end ~55 (net
    // −0.000352/tick incl. halftime +12): sprint −0.0022, jog
    // −0.0008, walk +0.0001 (walking barely recovers in play —
    // real recovery is halftime, not walking). StaminaScale,
    // halftime +12, and GK 0.1x are UNCHANGED (no invented
    // stamina data; staminaScale still comes from the REAL
    // stamina attribute). GKs stay ~100 (0.1x + halftime covers
    // their small drain) — acceptable: GK energy does not feed
    // saves (gkSaveProb uses handling/reach, not energy).
    // Measured 2026-10-31 (3 seeds x 90 min, post-change): avg
    // energy at FT 61.7 (was 98.1; target range 50-65), top-effort
    // players 34-42 (target 25-40, one at 42), GKs 100. The small
    // overshoot vs the ~53 solve is the feedback loop: tired
    // players work less, so drain plateaus near 60 — mechanism-
    // true, not chased further.
    const staminaScale = 1.6 - p.input.attributes.stamina / 20;
    const gkRate = p.input.position === "GK" ? 0.1 : 1;
    if (p.effort === "sprint") {
      p.energy = Math.max(0, p.energy - 0.0022 * staminaScale * gkRate);
    } else if (p.effort === "jog") {
      p.energy = Math.max(0, p.energy - 0.0008 * staminaScale * gkRate);
    } else {
      p.energy = Math.min(100, p.energy + 0.0001);
    }
    // L8 (M3-01): prevDist stores this tick's START-of-tick dist for
    // the G-L8-4b hook next tick. (On an episode-change tick the same
    // value was already stored when the episode opened.)
    p.prevDist = distToTarget;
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
      // ORBIT (DESIGN-ORBIT §4.2): watchdog latch — a restartPending
      // that has lived past RESTART_WATCHDOG_TICKS walks the taker
      // to the dead ball (f = 4.08 at r = 3 m, §2.2 — breaks the
      // turn-rate inequality gently, no heading snap). This branch
      // only READS the flag; the counter increments exactly once at
      // the trigger in step(), never here. Placed after the
      // loose-ball branch and before Slice 2, so it wins over the
      // jog below; the injured branch above still wins over it
      // (an injured taker jogs, never walks, when latched).
      if (this.restartPending && p === this.restartPending.taker && this.restartPending.watchdogWalk) {
        p.effort = "walk";
        continue;
      }
      // Slice 2: a restart taker walking to the dead ball jogs.
      // ORBIT (DESIGN-ORBIT §4.1/§2): was "sprint" — at sprint
      // speed the turn-rate cannot keep up with the angular speed
      // of the direction to the ball (f < 1 for r in [3, ~5.2] m,
      // pace 14), forming a stable limit-cycle orbit; at jog speed
      // f > 1 across the whole approach range (pace ≤ 16) and the
      // pace-17 gap [3, 3.11] m self-exits. Do NOT sprint the taker
      // here again — see the watchdog (§4.2) for the safety net.
      if (this.restartPending && p === this.restartPending.taker) {
        p.effort = "jog";
        continue;
      }
      // Slice 2 (corner-setup fix): during a corner — walk and
      // flight — outfield players within 30 m of the delivery
      // zone SPRINT to it, so they arrive during the ~10 s walk
      // instead of chasing a 2 s flight from 20-40 m out (measured
      // 0 header shots from 12 corners before the setup fix).
      // GKs keep their own section's effort (they shuffle to
      // 6-yard zones at jog, which reaches — traced 6.0 m in
      // 1.9 s — so no sprint is forced on them).
      {
        const zone = this.flight?.kind === "corner"
          ? { x: this.flight.targetX, y: this.flight.targetY }
          : this.restartPending?.kind === "corner"
            ? this.restartPending.cornerZone
            : undefined;
        const cornerSide = this.flight?.cornerSide ?? this.restartPending?.side;
        const reach = p.side === cornerSide ? CORNER_ATTACKER_RUN_M : CORNER_DEFENDER_RUN_M;
        if (
          zone &&
          p.input.position !== "GK" &&
          Math.hypot(p.x - zone.x, p.y - zone.y) < reach
        ) {
          p.effort = "sprint";
          continue;
        }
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
      // Vong 04 (cycle 8h-video-compare): the intended receiver of a pass
      // in flight keeps at least jog effort instead of falling back to
      // anchor-walk when within 5 m of its anchor. Vong 02 tried this
      // and reverted only because the GK test oracle failed (vong 03
      // GK guard removed that blocker). Real receivers move during
      // flight (vong 01-04 cumulative recvDisp mean ~2.7 m, only 2/15
      // near-static); the anchor-walk fallback is one mechanism that
      // slows the engine receiver down.
      if (this.flight?.kind === "pass" && this.flight.targetPlayer === p) {
        // AMEND-B §1.1 (a): flight effort follows the run speed — a
        // receiver on a live sprint run sprints in flight (its run is
        // the run that will be executed); with no live run the
        // Vong-04 jog floor is kept (never falls back to walk in
        // flight). DEVIATION FROM THE DRAFT (see IMPLEMENT-L5.md):
        // the draft writes `p.runCarrier === carrier`, but the
        // carrier is ALWAYS null during a flight (launchFlight sets
        // it null), so the draft's literal condition never fires and
        // rule (a) would be dead code. The live-run test here uses
        // the flight's passer instead — the carrier at kick time,
        // which is what runCarrier was last issued against (the
        // movement loop re-issues runs every tick while a carrier
        // exists, and currentRun freezes the state at kick because
        // it returns null when there is no carrier). Same intent,
        // corrected mechanism.
        if (
          p.runKind !== null &&
          p.runPossSide === this.possession &&
          p.runCarrier === this.flight.passer
        ) {
          p.effort = p.runSpeed;
        } else {
          p.effort = "jog";
        }
        continue;
      }
      // M4 (design): a player with a live run never falls back to
      // walk — the run keeps velocity > 0. Walk is the exception
      // (no run + no flight/press/loose-ball + within 5 m of anchor);
      // flight/press/loose-ball branches above already `continue`.
      // (Stand comes from displacement = 0 at a static target, not
      // from the walk label — M1's continuous re-issue is the fix;
      // this gating only stops walk from masking a live run.)
      // assignEffort runs before movement each tick, so this reads
      // the previous tick's run state (1-tick lag, negligible).
      const [ax, ay] = this.adjustedAnchor(p);
      if (
        p.runKind !== null &&
        p.runPossSide === this.possession &&
        p.runCarrier === this.carrier
      ) {
        p.effort = p.runSpeed;
      } else {
        p.effort = dist(p.x, p.y, ax, ay) > 5 ? "jog" : "walk";
      }
    }
    // Stage I: effort-tick counters (one increment per player per
    // tick — the drain calibration needs TICK shares, not just
    // distance shares, because drain is per tick). Also a real
    // Layer-1 stat (distance by effort already exists; tick
    // shares refine it for the stats pipeline).
    for (const p of this.players) {
      if (p.effort === "sprint") p.sprintTicks += 1;
      else if (p.effort === "jog") p.jogTicks += 1;
      else p.walkTicks += 1;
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

  // Stage G: kickoff as a CONTEST, not a teleport reset. The old
  // version reset every player to its formation anchor AND gave
  // the ball to the STC's feet — so the STC stood at x=85 (deep
  // in the opponent's half) holding the ball at kickoff, and goal
  // clusters followed. The contest version: players return to a
  // KICKOFF formation (formation anchors clamped to their own
  // half — attackers line up at midfield, as at a real kickoff),
  // the ball sits at centre, carrier null, and the Take Ball
  // window decides who wins it (secondBall = false: a kickoff
  // is a restart, not a second ball). The nominal (kicking) side
  // starts 1 m closer (their STC 2 m from centre, the opponent's
  // 3 m), so they win the race in practice — matching real
  // kickoff retention (the kickoff pass is uncontested in
  // reality); the contest exists to remove the teleport, to make
  // the race visible on the viewer, and to allow upsets when the
  // nominal STC is injured/slow. A true 50/50 contest would need
  // symmetric starts + an RNG tie-break — flagged as a decision,
  // not assumed. Sequence handling now uses the helpers (the old
  // manual block skipped closeSequence and chainPassCount):
  // the goal closes the old sequence, the nominal side opens the
  // new one, and if the other side wins the window, winLooseBall
  // closes the 0-pass nominal sequence (closeSequence records
  // nothing for 0-pass sequences) and opens theirs.
  private kickoff(tick: number, side: TeamSide): void {
    // Slice 2: a kickoff ends any restart (defensive clear).
    this.clearRestartStates();
    this.chainActive = false;
    const cx = PITCH_LENGTH / 2;
    const cy = PITCH_WIDTH / 2;
    for (const p of this.players) {
      const [ax, ay] = this.adjustedAnchor(p);
      // Kickoff formation: own half only (attackers at midfield).
      let nx = p.side === "home" ? Math.min(ax, cx) : Math.max(ax, cx);
      let ny = ay;
      if (p.input.position === "STC") {
        // STC race positions: nominal side 2 m from centre,
        // opponent 3 m (nominal advantage, see header).
        const d = p.side === side ? 2 : 3;
        nx = p.side === "home" ? cx - d : cx + d;
        ny = cy;
      }
      p.x = nx;
      p.y = ny;
      p.vx = 0;
      p.vy = 0;
      this.resetL8State(p); // L8 §4.1: kickoff is a placement, not motion
      p.markTarget = null;
      if (p.input.position === "GK") p.gkState = "Standing";
    }
    this.closeSequence(tick);
    this.carrier = null;
    this.possession = side;
    this.ballX = cx;
    this.ballY = cy;
    this.openSequence(tick, side);
    // Phase derivation: kickoff is a possession gain, so the regain
    // clock restarts here (openSequence sets it; kept explicit
    // for the foul counter-stop window after a goal restart).
    this.lastPossessionTick = tick;
    this.startLooseBall(tick, "kickoff");
    this.emit(tick, "kickoff", side, null, `kickoff contest (nominal: ${side})`);
  }

  private tick = 0;
  // Stage F: last assigned phase per side (role reassignment
  // trigger — roles change only when the side's phase changes).
  private lastPhase: Record<TeamSide, string | null> = { home: null, away: null };
  // Anticipation store (design M2): top-K scored pass targets from
  // the last decide() that scored targets, kept until the next
  // decide(). The movement loop assigns pre-pass runs from this
  // store, so receivers move BEFORE the next pass is kicked (the
  // lag is one decide cycle by construction — velocity at decide()
  // comes from the previous tick's displacement). Invalidated on
  // possession change (checked in the movement loop).
  private anticipation: { players: SimPlayer[]; side: TeamSide } | null = null;
  // P1 (DESIGN-P1 §5.0): context stamp of the current anticipation
  // store — the possession + carrier under which it was built.
  // updateAnticipation (step 6) owns this field; it is Sim-level,
  // NOT a SimPlayer field.
  private anticipationContext: { possession: TeamSide; carrier: SimPlayer | null } | null = null;

  // Line-hold (DESIGN-LINE-HOLD-4231.md §6.1): per-cycle line state,
  // computed by lineHoldTick() every 6 ticks; every other consumer only
  // READS it (microDecide reads the nearest cycle, ≤ 6 ticks old, §6.2).
  private lineHold: LineHoldState = createEmptyLineHoldState();
  private lineHoldRecorder = new LineTraceRecorder();
  // Run log (§6.1, R3-01c + R4-02): one entry per off-ball run issued,
  // closed at every runKind = null site + the cap hook. Exported in run().
  runLog: RunLogEntry[] = [];

  // P1-CLK (DESIGN-P1 §3(e)/(f)) diagnostics (public, read by the A/B
  // measure script after run() — never part of the match result):
  // - intentEndCounts: intent ends by reason (9 reasons, §3(e)).
  // - guardAdjustCount: anti-freeze guard activations (§3(f)).
  // - guardActiveTicks: player-ticks a guard intent drives movement.
  // - guardStandTicks: subset of guardActiveTicks where the player
  //   still stands (vCurr < 0.1) — separates "stand% fell thanks to
  //   intent" from "thanks to the guard" (standPctExGuard).
  intentEndCounts: Record<string, number> = {};
  guardAdjustCount = 0;
  guardActiveTicks = 0;
  guardStandTicks = 0;
  // P1-REC (DESIGN-P1 §5(a)(ii)): player-ticks a HOLD intent is read
  // by the movement loop (capped receiver waiting for the kick).
  anticipationHoldTicks = 0;
  // P1-USE (DESIGN-P1 §6): perception-in-decision diagnostics
  // (public, read by the A/B measure script after run() — never part
  // of the match result). perceivedErrorAtKick is a running mean of
  // |estimated − true| of the chosen receiver at the kick tick
  // (diagnostic, NOT a FAR); the two FAR counters are
  // falseAwarePass* (kick, §8a) and falseAwareIntent* (micro-decide
  // issuance, §8b). All counters are gated on countStats (decide
  // path only) except scanCountTotal, which counts every full scan,
  // and the FAR (b) counters, which are micro-decide diagnostics by
  // construction (the store refresh issues no intents).
  perceivedScoreCount = 0;
  perceivedErrorAtKick = 0;
  perceivedErrorAtKickCount = 0;
  blankFallbackCount = 0;
  scanCountTotal = 0;
  falseAwarePassNum = 0;
  falseAwarePassDen = 0;
  falseAwareIntentNum = 0;
  falseAwareIntentDen = 0;

  // P1-CLK (DESIGN-P1 §3(c)): ball-flank tracking for RECOVER
  // issuance — the flank the ball was on at the last micro-decide,
  // and the tick it last switched. 0 = unknown (before the first tick).
  private lastBallFlank = 0;
  private ballFlankTick = -100000;

  // AMEND-B §5.3 diagnostics (public, read by the A/B measure script
  // after run() — never part of the match result itself):
  // - reachDiscountCount: scored pass candidates discounted by rule
  //   (c) (lead unreachable even at a sprint).
  // - wallTargetClampCount: run targets moved by the wall target
  //   clamp (§2.1(i)).
  // - wallBackstopCount: runners snapped back onto the line by the
  //   wall position backstop (§2.1(ii)).
  // AMEND-D §2.4/§3.5 diagnostics (same read pattern):
  // - marginLateralCount: Attack gate returns lateral due to the
  //   M_GATE_M safety margin (§2.2).
  // - retreatFlightClampCount: retreating flight receivers whose
  //   flight target was clamped at the line (§2.3(b)).
  // - retreatBackstopCount: retreating runners snapped back onto
  //   the line by the backstop opened for retreat (§2.3(b)).
  // AMEND-D §3.5 diagnostics (same read pattern):
  // - backLineRunCount / backLineRunM1Count / backLineRunM2Count:
  //   runs issued to DC/DL/DR by currentRun, total + split by kind.
  // - gkSweepTicks: ticks the GK spent sweeping (fallthrough drift).
  reachDiscountCount = 0;
  wallTargetClampCount = 0;
  wallBackstopCount = 0;
  marginLateralCount = 0;
  retreatFlightClampCount = 0;
  retreatBackstopCount = 0;
  backLineRunCount = 0;
  backLineRunM1Count = 0;
  backLineRunM2Count = 0;
  gkSweepTicks = 0;

  // ORBIT (DESIGN-ORBIT §4.2) — restart watchdog intervention
  // counters, read by probes/tests after run(), never part of the
  // match result. Walk-latch and snap are SEPARATE counters so
  // G-ORB-3 ("0 interventions") and the §6 fallback (b) ("0 snap")
  // do not contradict each other. Each increments exactly once,
  // at the trigger in step(), never in assignEffort.
  watchdogWalkInterventions = 0;
  watchdogSnapInterventions = 0;

  // L8 (2026-11-07, DRAFT-L8 v8 §4.2/§9.1) — debug-only, read by the
  // A/B measure script after run(), never part of the match result:
  // - arrivalRecords: one record per G-L8-4b hook firing (first tick
  //   dist to target drops below 1.0 m in an unchanged episode):
  //   vCurr (after ramp, before displacement) + effort +
  //   approachDist + episodeKind + episodeStartVCurr.
  // - disableVAllow: test-only ablation switch for T-L8-02b (when
  //   true, arrival braking is skipped: vWantEff = vWant). Always
  //   false in real matches.
  arrivalRecords: Array<{ vCurr: number; effort: Effort; approachDist: number; episodeKind: string; episodeStartVCurr: number }> = [];
  disableVAllow = false;

  // L8 v10 (DRAFT-L8 v10 §4.7.6, M9-05) — debug-only, read by the
  // A/B measure script after run(), never part of the match result:
  // - snapTicks: one record per heading snap (pivot §4.7 or
  //   run-boundary §4.8.1), so the G-L8-5/6 measure scripts can
  //   exclude snap ticks/windows from the turn population.
  //   Init is the initializer `= []` only (one Sim per match; NOT
  //   reset in resetL8State, which is per-player state).
  snapTicks: Array<{ tick: number; kind: "pivot" | "run" }> = [];

  // P1-SUB (DESIGN-P1 §2/§3(a)): perception scan tick. Runs in
  // step() after refreshTeamRoles and before the movement loop, so
  // micro-decide (step 4) reads fresh perception. Deterministic, no
  // RNG (R6): every schedule is a function of tick + player index.
  // Full scan when due (position-banded interval + stagger); the
  // 10 Hz peripheral check runs on its own stagger (tick % 3 ===
  // playerIndex % 3) and only refreshes a track when the fresh
  // PERIPHERAL confidence (C0 = 0.5) beats the track's current
  // confidence — it never downgrades a fresh DIRECT track.
  private scanPerception(tick: number): void {
    for (let i = 0; i < this.players.length; i++) {
      const p = this.players[i];
      if (tick % PERIPHERAL_CHECK_PERIOD_TICKS === i % PERIPHERAL_CHECK_PERIOD_TICKS) {
        this.peripheralScan(p, i, tick);
      }
      if (tick < p.perception.nextScanTick) continue;
      this.fullScan(p, i, tick);
    }
  }

  // Event-driven (DESIGN-P1 §2): kick / turnover / reception / duel
  // — the involved players scan at once (nextScanTick = tick).
  private triggerScanNow(p: SimPlayer, tick: number): void {
    p.perception.nextScanTick = tick;
  }

  private ballVelocity(): [number, number] {
    const f = this.flight;
    if (f) {
      // flight.ball: u = along-track speed, w = lateral; map to pitch.
      return [
        f.dirX * f.ball.vx + f.perpX * f.ball.vz,
        f.dirY * f.ball.vx + f.perpY * f.ball.vz,
      ];
    }
    if (this.carrier) return [this.carrier.vx, this.carrier.vy];
    return [0, 0];
  }

  private trackFor(p: SimPlayer, idx: number): PerceivedTrack {
    const q = this.players[idx];
    const map = q.side === p.side ? p.perception.mates : p.perception.opps;
    let t = map.get(idx);
    if (!t) {
      t = { lastX: q.x, lastY: q.y, vx: 0, vy: 0, lastSeenTick: -100000, visibility: "MEMORY" };
      map.set(idx, t);
    }
    return t;
  }

  private observeTrack(
    track: PerceivedTrack,
    x: number,
    y: number,
    vx: number,
    vy: number,
    tick: number,
    visibility: Visibility,
  ): void {
    track.lastX = x;
    track.lastY = y;
    track.vx = vx;
    track.vy = vy;
    track.lastSeenTick = tick;
    track.visibility = visibility;
  }

  private trackKindFor(p: SimPlayer, idx: number): "mate" | "opp" | "oppGk" {
    const q = this.players[idx];
    if (q.side === p.side) return "mate";
    return q.input.position === "GK" ? "oppGk" : "opp";
  }

  private fullScan(p: SimPlayer, idx: number, tick: number): void {
    // Facing (PROVISIONAL R1, QC-1 C4): headingCurr when non-null AND
    // the player is currently moving (vCurr proxy for "moved in the
    // last 30 ticks" — no last-move tick is stored); otherwise the
    // direction to the ball. headingCurr is a movement-direction
    // proxy, NOT true facing.
    const facing = facingAngleRad(p.x, p.y, p.headingCurr, p.vCurr > 0.05, this.ballX, this.ballY);
    const facingDeg = (facing * 180) / Math.PI;
    const [bvx, bvy] = this.ballVelocity();
    const ballAngle = angleDiffDeg(
      facingDeg,
      (Math.atan2(this.ballY - p.y, this.ballX - p.x) * 180) / Math.PI,
    );
    const ballDist = dist(p.x, p.y, this.ballX, this.ballY);
    const ballLayer = classifyVisibility(ballAngle, ballDist);
    if (ballLayer !== "MEMORY") {
      this.observeTrack(p.perception.ball, this.ballX, this.ballY, bvx, bvy, tick, ballLayer);
    }
    for (let j = 0; j < this.players.length; j++) {
      if (j === idx) continue;
      const q = this.players[j];
      const angle = angleDiffDeg(
        facingDeg,
        (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI,
      );
      const d = dist(p.x, p.y, q.x, q.y);
      const layer = classifyVisibility(angle, d);
      if (layer === "MEMORY") continue;
      this.observeTrack(this.trackFor(p, j), q.x, q.y, q.vx, q.vy, tick, layer);
    }
    // GK scan rate follows the phase of the ball (dangerAttack > 73:
    // ball in the GK's own third → 1.0 s; otherwise 2.5 s).
    const gkDanger =
      p.input.position === "GK"
        ? this.attackX(p.side === "home" ? "away" : "home", this.ballX) > 73
        : undefined;
    p.perception.nextScanTick = tick + scanPeriodTicks(p.input.position, idx, gkDanger);
    p.perception.scanCount += 1;
    this.scanCountTotal += 1; // P1-USE §6: every full scan, all players.
  }

  private peripheralScan(p: SimPlayer, idx: number, tick: number): void {
    const [bvx, bvy] = this.ballVelocity();
    const ballFlying = this.flight !== null;
    const tryPeripheral = (
      track: PerceivedTrack,
      x: number,
      y: number,
      vx: number,
      vy: number,
      kind: "ball" | "mate" | "opp" | "oppGk",
    ): void => {
      // Only refresh when the fresh PERIPHERAL confidence beats what
      // the track already has (never downgrade a fresh DIRECT track).
      const hl = halfLifeSeconds(kind, true, ballFlying);
      if (confidenceAt(track, tick, hl) < PERIPHERAL_C0) {
        this.observeTrack(track, x, y, vx, vy, tick, "PERIPHERAL");
      }
    };
    if (dist(p.x, p.y, this.ballX, this.ballY) <= PERIPHERAL_RADIUS_M) {
      tryPeripheral(p.perception.ball, this.ballX, this.ballY, bvx, bvy, "ball");
    }
    for (let j = 0; j < this.players.length; j++) {
      if (j === idx) continue;
      const q = this.players[j];
      if (dist(p.x, p.y, q.x, q.y) > PERIPHERAL_RADIUS_M) continue;
      tryPeripheral(this.trackFor(p, j), q.x, q.y, q.vx, q.vy, this.trackKindFor(p, j));
    }
  }

  // P1-CLK (DESIGN-P1 §3(e)): end a live intent with its reason.
  // No-op when the player holds no intent.
  private endIntent(p: SimPlayer, reason: IntentEndReason): void {
    if (p.offBallIntent === null) return;
    this.intentEndCounts[reason] = (this.intentEndCounts[reason] ?? 0) + 1;
    p.offBallIntent = null;
  }

  // P1-HOLD §4(a) ball-following shift, shared by the defend branch
  // (step 5) and the intent targets below: the line drops when the
  // ball nears the player's own goal and pushes up when it is far.
  // ballAttackX is in the player's OWN side's attack frame (the
  // defending side's frame for a defender); sx flips sign by side
  // so both sides drop toward their own goal.
  private lineShift(p: SimPlayer, ay: number): [number, number] {
    const dir = p.side === "home" ? 1 : -1;
    const ballAttackX = this.attackX(p.side, this.ballX);
    const sxAttack = clamp(ballAttackX - 55, -10, 10) * 0.3;
    const sx = dir * sxAttack;
    const sy = clamp(this.ballY - ay, -5, 5) * 0.3;
    return [sx, sy];
  }

  // P1-CLK (DESIGN-P1 §3(c)): intent target from the adjusted anchor.
  // SUPPORT = anchor + 25% toward the ESTIMATED ball position (ball
  // track, not true ball — in the carrier-null window the ball is the
  // only trustworthy reference), capped at 6 m. A BLANK ball track
  // means no shift (role prior = anchor, never true coordinates).
  // RECOVER / HOLD_SHAPE = anchor + §4(a) ball-following shift.
  private intentTarget(p: SimPlayer, kind: OffBallIntentKind, tick: number, lineCtx?: LineHoldPlayerView): [number, number] {
    const [ax, ay] = this.adjustedAnchor(p);
    if (kind === "HOLD") {
      // P1-REC §5(a)(ii): a capped receiver waits at its CURRENT
      // position until the kick / store refresh — no drift back
      // toward the anchor while the anticipation cap is spent.
      return [p.x, p.y];
    }
    let base: [number, number];
    if (kind === "SUPPORT") {
      const bt = p.perception.ball;
      if (isBlank(bt, tick, halfLifeSeconds("ball", true, this.flight !== null))) {
        base = [ax, ay];
      } else {
        // FIX-STEP7 F3: estimatedPosition now takes the track
        // half-life (velocity decay) — the ball track's.
        const est = estimatedPosition(bt, tick, halfLifeSeconds("ball", true, this.flight !== null));
        const dx = est.x - ax;
        const dy = est.y - ay;
        const d = Math.hypot(dx, dy);
        if (d < 1e-9) base = [ax, ay];
        else {
          const shift = Math.min(0.25 * d, 6);
          base = [ax + (dx / d) * shift, ay + (dy / d) * shift];
        }
      }
    } else {
      const [sx, sy] = this.lineShift(p, ay);
      base = [ax + sx, ay + sy];
    }
    // Line-hold (§6.2): pull toward GIỮ from the nearest lineHoldTick
    // (≤ 6 ticks old), precomputed per player in lineHold.byPlayer
    // (linePull, §6.2 formula). g_pull is BLANK B-21, default 0 in v1
    // → pull [0, 0] and the target is unchanged. lineCtx absent (called
    // from elsewhere) → old behaviour. Prediction anticipation
    // (lineCtx.prediction) is null in v1 — no offset; the generation
    // rule is an OPEN FINDING (IMPLEMENT-LINE-HOLD.md).
    if (lineCtx) {
      const [px, py] = lineCtx.pull;
      return [base[0] + px, base[1] + py];
    }
    return base;
  }

  // P1-CLK (DESIGN-P1 §3(a)-(c)): async micro-decide, 5 Hz staggered.
  // Runs in step() after the scan and before the movement loop, so
  // the intent is effective the same tick. Predicate: the player's
  // micro tick is `tick % 6 === microPhase` with microPhase computed
  // in place as `playerIndex % 6` (NOT stored as a field). Only
  // re-evaluates intent — it does not run the full decision tree and
  // does not score mates (the carrier store refresh of §5 lives in
  // step 6, not here).
  // Issuance is BROAD (every non-injured, non-restart-taker player at
  // their micro tick); the movement loop reads NARROWLY (§3(d)).
  // Kind: the possession side SUPPORTs toward the ball; the defending
  // side RECOVERs for 6 s after a turnover or a ball flank-switch,
  // otherwise HOLD_SHAPEs. HOLD is issued by P1-REC (step 6), not here.
  private microDecide(tick: number): void {
    for (let i = 0; i < this.players.length; i++) {
      const p = this.players[i];
      if (tick % 6 !== i % 6) continue;
      if (p.injured) continue;
      const restr = this.restartPending ?? this.restartRestriction;
      if (restr && p === restr.taker) continue;
      // End the old intent first, with its reason (a still-live old
      // intent is refreshed below, not ended).
      const old = p.offBallIntent;
      if (old) {
        if (old.issuedPoss !== this.possession) {
          this.endIntent(p, "possession-change");
        } else if (old.issuedCarrier !== this.carrier) {
          this.endIntent(p, "carrier-change");
        } else if (tick > old.untilTick) {
          this.endIntent(p, "expired");
        } else if (old.kind === "RECOVER" && dist(p.x, p.y, old.tx, old.ty) < 0.5) {
          this.endIntent(p, "target-reached");
        }
      }
      const kind: OffBallIntentKind = (() => {
        // P1-REC §5(a)(ii): a store member whose anticipation cap is
        // exhausted waits (HOLD) at its current position until the
        // kick / store refresh — it does not SUPPORT-move and does
        // not run M1 (the block rule in currentRun returns null).
        const ant = this.anticipation;
        if (
          ant !== null &&
          ant.side === p.side &&
          ant.players.includes(p) &&
          this.capRemaining(p) <= 0
        ) {
          return "HOLD";
        }
        return this.possession === p.side
          ? "SUPPORT"
          : tick - this.lastPossessionTick <= 180 || tick - this.ballFlankTick <= 180
            ? "RECOVER"
            : "HOLD_SHAPE";
      })();
      // Line-hold (§6.2): pass this player's slice of the nearest
      // lineHoldTick (only on p's own stagger turn — this loop already
      // runs at tick % 6 === playerIndex % 6). Kind logic unchanged.
      const [tx, ty] = this.intentTarget(p, kind, tick, this.lineHold.byPlayer.get(p));
      const untilTick = tick + (kind === "RECOVER" ? 180 : 90);
      p.offBallIntent = {
        kind,
        tx,
        ty,
        issuedTick: tick,
        untilTick,
        issuedPoss: this.possession,
        issuedCarrier: this.carrier,
        guard: false,
      };
      // P1-USE FAR (§8b): an intent issued while the ball track is
      // stale — the micro-decide read a ball position it could not
      // trust (C < 0.5). These counters are micro-decide diagnostics
      // by construction (the store refresh issues no intents), so
      // they need no countStats gating.
      const ballConf = confidenceAt(
        p.perception.ball,
        tick,
        halfLifeSeconds("ball", false, this.flight !== null),
      );
      this.falseAwareIntentDen += 1;
      if (ballConf < 0.5) this.falseAwareIntentNum += 1;
      // P1-REC §5(a)(i): carrier store refresh — the same scoring
      // as decide(), scoring-only (no rolls, no kick). Runs at the
      // carrier's micro tick so the store tracks the carrier's
      // options within ~6 ticks instead of one decide cycle (90).
      // On a tick where decide() also runs, decide() rebuilds the
      // store afterwards; updateAnticipation is idempotent, so the
      // double call in one tick is safe.
      if (p === this.carrier) {
        const { target, scored } = this.scorePassTargets(p, tick, false);
        this.updateAnticipation(this.buildAnticipationStore(p, scored, target), tick);
      }
    }
  }

  // Line-hold evaluation (§4.4 + §6.1): one 6-tick cycle, both teams
  // independently. phaseAt + perceivedMate are Sim-private, so this
  // method lives here; it passes only plain values (phase label, tick
  // counts, perceived positions, blank flags) into the pure module and
  // stores plain values out (states, pulls, traces).
  //
  // Perceived positions, per line (§4.4 steps 2–3):
  // - Directed length A→B = dist(A true, perceivedMate(A, B)); B→A the
  //   mirror. Line length = the AVERAGE of the two directed lengths.
  //   A BLANK direction falls back to the role prior (adjusted anchor)
  //   — which is exactly what perceivedMate returns when blank.
  // - A line with EITHER direction BLANK is GIỮ-by-prior (§2): no
  //   CĂNG/CHÙNG/NGẮT conclusion, no pull for either end (R3-03).
  // - Triangle vertex positions use the same two-direction average:
  //   endpoint A = avg(A true, perceivedMate(B, A)); endpoint B the
  //   mirror; vertex C = avg(perceivedMate(A, C), perceivedMate(B, C)),
  //   one BLANK → the other, both BLANK → role prior (R3-04c).
  // - triOtherEdgesActive comes from the PREVIOUS cycle's byLine `state`
  //   field (R3-04a/R4-05); first cycle → true for every triangle.
  private lineHoldTick(tick: number): void {
    const gPull = this.config.lineHoldGPull ?? 0.25;
    // §3.9 / Q-05 set-piece freeze (fix round 7, audit vong-07 F-09):
    // while the ball is dead awaiting a restart kick, line-state
    // freezes at its pre-set-piece value (samples flagged `frozen`,
    // pull forced to [0,0] — no line-hold action on a dead ball).
    // Match-global, not per-side: one dead ball freezes both teams.
    const frozen = isSetPieceFrozen(this.restartPending?.kind ?? null);
    const cycle: Array<{ team: TeamSide; phase: PhaseLabel; samples: LineSample[] }> = [];
    for (const side of ["home", "away"] as TeamSide[]) {
      const phase = this.phaseAt(tick, side);
      this.lineHold.clocks[side] = {
        attack: phaseClock(tick, this.lastPossessionTick),
        def: defPhaseClock(tick, this.lastPossessionTick),
      };
      const members = this.players.filter((p) => p.side === side);
      const playerOfSlot = new Map<Slot, SimPlayer>();
      for (const p of members) {
        const s = slotForPlayer(p.input.position, p.input.anchor);
        if (s !== null) playerOfSlot.set(s, p);
      }
      // Memoised directed perceived positions, key `${viewer}>${target}`.
      const dirCache = new Map<string, { x: number; y: number; blank: boolean }>();
      const dirPerceived = (viewer: SimPlayer, target: SimPlayer): { x: number; y: number; blank: boolean } => {
        const vSlot = slotForPlayer(viewer.input.position, viewer.input.anchor);
        const tSlot = slotForPlayer(target.input.position, target.input.anchor);
        const k = `${vSlot ?? viewer.input.name}>${tSlot ?? target.input.name}`;
        const hit = dirCache.get(k);
        if (hit) return hit;
        const pm = this.perceivedMate(viewer, target, tick);
        const v = { x: pm.x, y: pm.y, blank: pm.blank };
        dirCache.set(k, v);
        return v;
      };
      const samples: LineSample[] = [];
      const viewLines = new Map<SimPlayer, LineHoldViewLine[]>();
      const pushViewLine = (p: SimPlayer, vl: LineHoldViewLine): void => {
        const arr = viewLines.get(p);
        if (arr) arr.push(vl);
        else viewLines.set(p, [vl]);
      };
      for (const line of LINE_GRAPH_4231) {
        const aP = playerOfSlot.get(line.a);
        const bP = playerOfSlot.get(line.b);
        if (!aP || !bP) continue; // slot absent from this XI (not the 4-2-3-1 fixture)
        const key = `${side}:${line.key}`;
        const fromA = dirPerceived(aP, bP);
        const fromB = dirPerceived(bP, aP);
        const blank = fromA.blank || fromB.blank;
        const lenA = Math.hypot(fromA.x - aP.x, fromA.y - aP.y);
        const lenB = Math.hypot(fromB.x - bP.x, fromB.y - bP.y);
        const lenNow = (lenA + lenB) / 2;
        // Phase-start reference (§6.1): snapshot at the first cycle of
        // a phase (or the first cycle ever) — lenPhaseStart == lenNow
        // at the switch tick, so the length state starts at GIỮ.
        // Frozen cycles do NOT re-snapshot (the pre-set-piece reference
        // stands); the first cycle ever still initialises the reference
        // even while frozen — a reference is not a state evaluation.
        if (!this.lineHold.phaseStartLen.has(key)) {
          this.lineHold.phaseStartLen.set(key, lenNow);
        } else if (!frozen && this.lineHold.lastPhase[side] !== phase) {
          this.lineHold.phaseStartLen.set(key, lenNow);
        }
        const lenPhaseStart = this.lineHold.phaseStartLen.get(key)!;
        // Triangle areas from perceived vertex positions.
        const vertexPos = (slot: Slot, endpoint: SimPlayer | null): { x: number; y: number } => {
          const cP = playerOfSlot.get(slot)!;
          if (endpoint !== null) {
            // Endpoint vertex: avg(own true, other's perceived).
            const other = endpoint === aP ? bP : aP;
            const perceivedByOther = dirPerceived(other, cP);
            return { x: (cP.x + perceivedByOther.x) / 2, y: (cP.y + perceivedByOther.y) / 2 };
          }
          // Third vertex C: avg of the two perceived directions.
          const viaA = dirPerceived(aP, cP);
          const viaB = dirPerceived(bP, cP);
          if (!viaA.blank && !viaB.blank) return { x: (viaA.x + viaB.x) / 2, y: (viaA.y + viaB.y) / 2 };
          if (!viaA.blank) return { x: viaA.x, y: viaA.y };
          if (!viaB.blank) return { x: viaB.x, y: viaB.y };
          const [ax, ay] = this.adjustedAnchor(cP);
          return { x: ax, y: ay };
        };
        const posA = vertexPos(line.a, aP);
        const posB = vertexPos(line.b, bP);
        const triAreas: number[] = [];
        const triOtherEdgesActive: boolean[] = [];
        for (const cSlot of line.triangles) {
          if (!playerOfSlot.has(cSlot)) {
            // Slot absent from this XI (degenerate / test fixture — the
            // design assumes the full 4-2-3-1 XI, e.g. the no-STC
            // fixture in sim.test.ts): the triangle cannot be
            // evaluated, so it is NOT active. Push a placeholder to
            // keep triAreas aligned with line.triangles.
            triAreas.push(0);
            triOtherEdgesActive.push(false);
            continue;
          }
          const posC = vertexPos(cSlot, null);
          triAreas.push(triangleArea(posA, posB, posC));
          // "Every other edge active" from the PREVIOUS cycle's `state`
          // (R3-04a/R4-05); no stored entry (first cycle) → true.
          let otherActive = true;
          for (const otherKey of [lineKeyBetween(line.a, cSlot), lineKeyBetween(line.b, cSlot)]) {
            if (otherKey === null) { otherActive = false; break; }
            const prev = this.lineHold.byLine.get(`${side}:${otherKey}`);
            if (prev && (prev.state === "NGẮT-đứt" || prev.state === "NGẮT-phase" || prev.state === "NGẮT-rest")) {
              otherActive = false;
              break;
            }
          }
          triOtherEdgesActive.push(otherActive);
        }
        // State: FROZEN (§3.9/Q-05) holds the pre-set-piece state —
        // no re-evaluation while the ball is dead. Otherwise a BLANK
        // endpoint forces GIỮ-by-prior (§2) before the length/geometric
        // rules; otherwise lineState() decides.
        let state: LineStateValue;
        if (frozen) {
          state = this.lineHold.byLine.get(key)?.state ?? "GIỮ";
        } else if (blank) {
          state = "GIỮ";
        } else {
          const prev = this.lineHold.byLine.get(key);
          const ticksInState = prev ? tick - prev.sinceTick : 0;
          state = lineState(line.key, lenNow, lenPhaseStart, phase, ticksInState, triAreas, triOtherEdgesActive);
        }
        const prevEntry = this.lineHold.byLine.get(key);
        if (!prevEntry) {
          this.lineHold.byLine.set(key, { state, sinceTick: tick, candidate: state, candidateSinceTick: tick });
        } else if (prevEntry.state !== state) {
          this.lineHoldRecorder.recordTransition(
            { tick, team: side, line: line.key, from: prevEntry.state, to: state, triAreas, otherEdgesActive: triOtherEdgesActive },
            phase,
          );
          // §4.3 rest-defence lock (fix round 7, F-08): a box line
          // breaking in an attacking phase warns — counted into the
          // metric, never stops the sim. (Frozen cycles never reach
          // here: the frozen state equals the previous state.)
          if (state === "NGẮT-đứt" && REST_DEFENCE_BOX.has(line.key) && ATTACKING_PHASES.has(phase)) {
            this.lineHoldRecorder.recordRestDefenceWarning(
              { tick, team: side, line: line.key, phase, from: prevEntry.state, to: state },
            );
          }
          this.lineHold.byLine.set(key, { state, sinceTick: tick, candidate: state, candidateSinceTick: tick });
        }
        // P4b (§5.7): a phase/mirror line in KÍCH HOẠT whose EVERY
        // triangle is degenerate still warns (exempt from NGẮT-đứt,
        // never silently 0 — §6.4 item 9). Not evaluated while frozen:
        // the frozen state is not a live geometric claim.
        if (!frozen && line.kind !== "permanent" && state === "KÍCH HOẠT" && triAreas.length > 0 && triAreas.every((a) => a <= 0)) {
          this.lineHoldRecorder.recordPhaseWarning({ tick, team: side, line: line.key, phase, areas: triAreas });
        }
        samples.push({ tick, team: side, line: line.key, state, lenNow, lenPhaseStart, blank, triAreas, frozen });
        // Per-player view lines (+ unit vector from the player to the
        // other end, as perceived by the player — for linePull).
        const unitFrom = (p: SimPlayer, perceivedOther: { x: number; y: number }): [number, number] => {
          const dx = perceivedOther.x - p.x;
          const dy = perceivedOther.y - p.y;
          const d = Math.hypot(dx, dy);
          // 1e-9 is an ARITHMETIC GUARD (avoid divide-by-zero when the
          // perceived other end coincides with p), not a tuning
          // constant — see DESIGN §7.2 (audit vong-07 F-12).
          return d < 1e-9 ? [0, 0] : [dx / d, dy / d];
        };
        const [uxA, uyA] = unitFrom(aP, fromA);
        const [uxB, uyB] = unitFrom(bP, fromB);
        const lenRest = REST_LENGTH[line.key]?.[phase] ?? null;
        pushViewLine(aP, { line: line.key, state, lenNow, lenRest, lenPhaseStart, blank, ux: uxA, uy: uyA });
        pushViewLine(bP, { line: line.key, state, lenNow, lenRest, lenPhaseStart, blank, ux: uxB, uy: uyB });
      }
      // Frozen cycles do not advance lastPhase: a phase change during
      // the dead ball is still a switch when play resumes, so the
      // phase-start reference re-snapshots then (§3.9 freeze).
      if (!frozen) this.lineHold.lastPhase[side] = phase;
      for (const p of members) {
        const lines = viewLines.get(p) ?? [];
        // Frozen → no pull: the frozen state is not a live measurement
        // and line-hold must not act on a dead ball (§3.9).
        const pull: [number, number] = frozen ? [0, 0] : linePull(lines, gPull);
        this.lineHold.byPlayer.set(p, { lines, pull, prediction: null });
      }
      cycle.push({ team: side, phase, samples });
    }
    this.lineHoldRecorder.noteCycle(tick, cycle);
    // Prediction resolution (§6.1): v1 generates no predictions, so
    // this loop is a no-op; it exists so the matching rules run the
    // moment a generation rule lands (OPEN FINDING #1). Phase
    // predictions resolve against the current phase label; kind "ball"
    // (possession-loss → false) and kind "run" need kick/run events,
    // wired when generation lands.
    for (const pred of this.lineHold.predictions) {
      if (pred.correct !== null || pred.eventTick !== null) continue;
      if (pred.kind === "phase") {
        resolvePhasePrediction(pred, tick, this.phaseAt(tick, pred.playerSide));
      }
    }
  }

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
    // P1-SUB (DESIGN-P1 §3(a)): perception scan runs after roles and
    // before the movement loop, so micro-decide reads fresh perception.
    this.scanPerception(tick);
    // P1-CLK (DESIGN-P1 §3(a)): ball-flank switch tracking for
    // RECOVER issuance, then micro-decide before the movement loop.
    const flank = this.ballY < PITCH_WIDTH / 2 ? -1 : 1;
    if (this.lastBallFlank !== 0 && flank !== this.lastBallFlank) {
      this.ballFlankTick = tick;
    }
    this.lastBallFlank = flank;
    this.microDecide(tick);
    // Line-hold (§6.2): evaluate line states + record the trace at a
    // fixed global 5 Hz rhythm (tick % 6 === 0) — AFTER microDecide, so
    // this cycle's intents already used the previous cycle's state, and
    // BEFORE the movement loop. Other players read the state at their
    // own stagger turn, ≤ 6 ticks old (N-09 bound).
    if (tick % 6 === 0) this.lineHoldTick(tick);
    // AMEND-B §2.1: the wall line per side, computed ONCE per tick
    // (same sort as decide()'s second-last — opponents only, in the
    // runner's frame; < 2 opponents = no wall, so the run gate and
    // the wall agree on the guard). Read by the run branch (target
    // clamp) and the backstop after movePlayer.
    const oppsOfHome = this.players.filter((o) => o.side === "away");
    const oppsOfAway = this.players.filter((o) => o.side === "home");
    const wallSecondLast: Record<TeamSide, number | null> = {
      home:
        oppsOfHome.length >= 2
          ? secondLastAttackX(oppsOfHome, "home", PITCH_LENGTH)
          : null,
      away:
        oppsOfAway.length >= 2
          ? secondLastAttackX(oppsOfAway, "away", PITCH_LENGTH)
          : null,
    };
    // 1. Move non-carriers. v0.7 adds two off-ball behaviours on top
    // of anchor drift: attackers on the carrier's team make forward
    // runs (off_the_ball shifts their target toward goal), and
    // defenders not pressing mark their nearest opponent attacker
    // (marking decides how tight, 2-5 m toward their own goal).
    for (const p of this.players) {
      if (p === this.carrier) {
        // Run log (§6.1, R3-01c): a carrier holds no off-ball run.
        closeRunEntry(this.runLog, p.input.name, p.side, this.tick, p.x, p.y, "became-carrier");
        p.runKind = null; // carriers hold no off-ball run
        p.runBranch = null;
        continue;
      }
      const [ax, ay] = this.adjustedAnchor(p);
      let tx = ax;
      let ty = ay;
      // AMEND-B §2.1: per-player wall state. runDecided = the run
      // branch itself decided this player's movement this tick;
      // runAttackComp = attack component of the run direction
      // (> 0 goalward, 0 lateral, < 0 retreat); flightFired = the
      // flight branch overwrote the target (exempts the backstop).
      // AMEND-D §2.3(b): retreatHeld = this tick a retreating
      // flight receiver's target was clamped at the line — the
      // backstop opens for exactly that case. Per-tick local,
      // reset with the group above.
      let runDecided = false;
      let runAttackComp = 0;
      let flightFired = false;
      let retreatHeld = false;
      // P1-CLK (§3(d)): pointBased = the player was claimed by the
      // point-based path (GK/WBL/WBR) this tick — intent never
      // overrides a designed-static role. intentRead / intentGuardRead
      // mark that the loop read an intent (a guard-issued one) this
      // tick, for the anti-freeze guard (§3(f)) below.
      let pointBased = false;
      let intentRead = false;
      let intentGuardRead = false;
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
        // Off-ball runs (cycle-offball-implement, design M1–M3;
        // L4 amendment A gates M1 Attack at the line; AMEND-D §3
        // extends M1 to DC/DL/DR): midfielders + forwards + centre
        // backs run on VECTORS (see currentRun), re-issued ahead
        // of the player every tick, so they never arrive-and-stop
        // at a static point. GK + WBL/WBR keep the old point-based
        // path (anchor drift + role run offset) — GK has its own
        // sweep drift (§3.4); WBL/WBR are DEFERRED by design
        // (their role becomes Attack in organised_attack — a
        // goalward wingback sprint is a balance change needing its
        // own design + gates).
        // The vong-08 shift (25%/cap 6 m) is NOT deleted: it lives
        // on inside currentRun as the BuildUp direction input
        // (offball.shiftedReference) and is never applied to
        // Attack/Progress directions (M3 mapping, QC-verified).
        // The old Stage-F run offsets (Attack 8 m / Progress 4 m,
        // scaled by off_the_ball) are superseded for M1 players:
        // a static offset point is exactly the standing trap.
        if (
          p.input.position === "GK" ||
          ["WBL", "WBR"].includes(p.input.position)
        ) {
          // P1-CLK (§3(d)(3)): point-based claims the player — intent
          // never overrides this designed-static role.
          pointBased = true;
          const runM = p.teamRole === "Attack" ? 8 : p.teamRole === "Progress" ? 4 : 0;
          if (runM > 0) {
            tx = ax + dir * ((p.input.attributes.off_the_ball ?? 10) / 20) * runM;
          }
        } else if (!this.restartPending && !this.restartRestriction && !p.injured) {
          const run = this.currentRun(p, ax, ay);
          if (run) {
            [tx, ty] = runTarget(p.x, p.y, run.dirX, run.dirY, PITCH_LENGTH, PITCH_WIDTH);
            // AMEND-B §2.1(i): wall target clamp — the run target's
            // attack coordinate must not cross the line. Applies by
            // DIRECTION (attack component > 0) and to Progress as
            // well as Attack. The counter feeds the A/B report.
            runAttackComp = run.dirX * dir;
            const sl = wallSecondLast[p.side];
            if (sl !== null && runAttackComp > 0) {
              const clamped = wallClampTargetX(p.side, tx, sl, PITCH_LENGTH);
              if (clamped !== tx) this.wallTargetClampCount += 1;
              tx = clamped;
            }
            runDecided = true;
            // P1-CLK (§3(e)): a live run supersedes a live intent.
            if (p.offBallIntent !== null) this.endIntent(p, "superseded-by-run");
          }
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
      // Slice 2: during a restart restriction the dead ball cannot
      // be pressed — opponents hold shape (and retreat out of the
      // zone via the override below), they do not chase the taker.
      if (this.carrier && p.side !== this.carrier.side && p.input.position !== "GK" &&
        !(this.restartRestriction && this.carrier === this.restartRestriction.taker)) {
        const d = dist(p.x, p.y, this.carrier.x, this.carrier.y);
        // P1-HOLD §4(a): ball-following line shift — the line drops
        // toward its own goal as the ball nears it, pushes up as the
        // ball goes far. Applied to the Holding Line / Guarding /
        // Covering anchor targets below (not to Jockeying/Pressing/
        // Marking, which track a live man/ball).
        const [lineSx, lineSy] = this.lineShift(p, ay);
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
                // behind the press. P1-HOLD §4(a): the line shift
                // adds on top of the covering offset, it does not
                // replace it.
                tx = ax + lineSx - dir * 2;
                ty = ay + lineSy;
                p.defState = "Covering";
              } else if (isBackLine) {
                tx = ax + lineSx;
                ty = ay + lineSy;
                p.defState = "Holding Line";
              } else {
                // DM guarding its zone (Stage E Guarding).
                tx = ax + lineSx;
                ty = ay + lineSy;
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
            // P1-HOLD §4(a): line shift applies here too.
            tx = ax + lineSx;
            ty = ay + lineSy;
            p.defState = isBackLine ? "Holding Line" : "Guarding";
            p.markTarget = null;
          }
        } else {
          p.defState = null;
          p.markTarget = null;
        }
      }
      // P1-CLK (§3(e)): a live defend claim supersedes a live intent.
      // Same guard as episodeKey's defend branch (incl. the
      // restriction disjunct for a stale defState); non-defenders
      // press with a null defState, so the carrier-position check
      // covers them too.
      const defended =
        !!this.carrier &&
        p.side !== this.carrier.side &&
        p.input.position !== "GK" &&
        !(this.restartRestriction && this.carrier === this.restartRestriction.taker) &&
        (p.defState !== null || (tx === this.carrier.x && ty === this.carrier.y));
      if (defended && p.offBallIntent !== null) {
        this.endIntent(p, "superseded-by-defend");
      }
      // P1-CLK (§3(d)): successor intent — read NARROWLY, by STATE
      // not by tx/ty values. A defend branch that targets the anchor
      // looks identical in tx/ty but must win over intent, so the
      // discriminator is defState (null = no defend branch claimed
      // the player this tick), not the target value. Inserted after
      // the carrier-side/defend branches and BEFORE the flight
      // branch, so flight / GK / loose-ball / restart / corner /
      // wall (all below) still override intent by last-wins order.
      // A stale intent from before a possession change is never
      // read (issuedPoss must match); an expired intent ends here.
      if (
        !runDecided &&
        !pointBased &&
        p.offBallIntent !== null &&
        tick <= p.offBallIntent.untilTick &&
        p.offBallIntent.issuedPoss === this.possession &&
        (p.defState === null ||
          (this.restartRestriction && this.carrier === this.restartRestriction.taker))
      ) {
        tx = p.offBallIntent.tx;
        ty = p.offBallIntent.ty;
        intentRead = true;
        intentGuardRead = p.offBallIntent.guard;
        // P1-REC §5(a)(ii): a HOLD intent read counts separately —
        // the capped receiver waiting for the kick.
        if (p.offBallIntent.kind === "HOLD") this.anticipationHoldTicks += 1;
        // Guard-issued intent runs at jog effort (§3(f)).
        if (p.offBallIntent.guard) p.effort = "jog";
      } else if (p.offBallIntent !== null && tick > p.offBallIntent.untilTick) {
        this.endIntent(p, "expired");
      }
      // Flight: the intended receiver runs onto the lead point
      // instead of drifting to anchor, so arrival control is a real
      // contest rather than a coin flip about drift.
      if (this.flight?.kind === "pass" && this.flight.targetPlayer === p) {
        tx = this.flight.targetX;
        ty = this.flight.targetY;
        // P1-CLK (§3(e)): the flight branch supersedes a live intent.
        if (p.offBallIntent !== null) this.endIntent(p, "superseded-by-flight");
        // AMEND-D §2.3(b): a RETREATING receiver's flight target is
        // clamped at the line — the flight branch no longer exempts
        // retreat from the wall. The run state is frozen at kick
        // (currentRun does not run during flight, carrier null), so
        // the branch read here is the branch at kick; the runPossSide
        // / runCarrier conditions mirror rule (a) (sim.ts ~882).
        // Non-retreating receivers are unchanged (through-ball
        // survival, AMEND-B B2). Written default-then-override so
        // the DIAG-L5 instrument anchor E (tx/ty assignment) keeps
        // its shape.
        const retreatLive =
          p.runBranch === "retreat" &&
          p.runPossSide === this.possession &&
          p.runCarrier === this.flight.passer;
        if (retreatLive) {
          const sl = wallSecondLast[p.side];
          if (sl !== null) {
            const clamped = wallClampTargetX(p.side, tx, sl, PITCH_LENGTH);
            if (clamped !== tx) this.retreatFlightClampCount += 1;
            tx = clamped;
            retreatHeld = true;
          }
        }
        // AMEND-B §2.1(ii): the flight target is NEVER wall-clamped —
        // the backstop must not fire for a flight receiver (B2 fix:
        // through-ball survival). The run is superseded, not
        // cancelled: runDecided clears so the backstop skips.
        // (AMEND-D exception: a retreating receiver IS backstopped —
        // see the backstop condition below, via retreatHeld.)
        flightFired = true;
        runDecided = false;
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
        // P1-HOLD §4(b): set-position depth — the GK comes off the
        // line to cut the shooting angle as danger grows (0 m at
        // dangerAttack <= 73, 1.5 m at 110), capped at 3.0 m so the
        // mouth stays covered (reach ~3.3 m).
        const gkDepth = 1.5 * clamp((dangerAttack - 73) / 37, 0, 1);
        const gkLineX = p.side === "home" ? 1.5 + gkDepth : PITCH_LENGTH - 1.5 - gkDepth;
        if (dangerAttack > 73) {
          tx = gkLineX;
          ty = clamp(this.ballY, 30, 38);
        }
        const f = this.flight;
        const myGoalX = p.side === "home" ? 0 : PITCH_LENGTH;
        const shotAtMe = f?.kind === "shot" && Math.abs(f.targetX - myGoalX) < 20;
        // AMEND-D §3.4 (QC-1 N6): shot-tracking beats sweep, by an
        // EXPLICIT flag — not by branch order. gkShotHandled is set
        // when ANY shot-tracking branch fires (penalty dive /
        // shotAtMe / reset gkState); the sweep below only runs when
        // no shot branch fired. The danger check is likewise explicit
        // (dangerAttack > 73 is an INDEPENDENT if, not an else-if).
        let gkShotHandled = false;
        // Slice 2, item 4: during a penalty flight, the GK dives
        // to his ROLLED dive point (not the placement target) —
        // checked BEFORE the normal shot-tracking branch, which
        // would otherwise perfectly track the placement and make
        // every penalty savable by position. The dive movement is
        // presentational (0.44 s is too short to reach the point);
        // the outcome uses the rolled dive side, not the reached
        // position.
        if (f?.kind === "shot" && f.penalty && p === f.penaltyGk) {
          tx = myGoalX;
          ty = f.penaltyDiveY!;
          p.gkState = "Diving";
          gkShotHandled = true;
        } else if (shotAtMe && f) {
          if (f.shotComingOut && f.shooter) {
            tx = f.shooter.x;
            ty = f.shooter.y;
            p.gkState = "Coming Out";
          } else {
            tx = f.targetX;
            ty = f.targetY;
            p.gkState = Math.abs(p.y - f.targetY) > 2 ? "Diving" : "Preparing for Save";
          }
          gkShotHandled = true;
        } else if (p.gkState === "Preparing for Save" || p.gkState === "Diving" || p.gkState === "Coming Out") {
          p.gkState = "Standing";
          gkShotHandled = true;
        }
        // AMEND-D §3.4 sweep drift (fallthrough): no danger, no
        // shot — the GK shuffles sideways with the ball instead of
        // standing dead-centre at the anchor. P1-HOLD §4(b): tx is
        // now the set position 1.5 m off the line (gkDepth = 0 here,
        // dangerAttack <= 73), not the formation anchor x; ty moves
        // only inside [30, 38] (±4 m around the goal centre).
        // Placed inside the GK block, before the loose-ball /
        // restart / corner overrides below, so those still win.
        if (dangerAttack <= 73 && !gkShotHandled) {
          tx = gkLineX;
          ty = clamp(this.ballY, 30, 38);
          this.gkSweepTicks += 1;
        }
      }
      // Loose-ball window: nearby players sprint to the ball instead
      // of drifting to anchor (Take Ball contest, Stage B/E).
      if (this.looseBall && dist(p.x, p.y, this.ballX, this.ballY) < 15) {
        tx = this.ballX;
        ty = this.ballY;
        runDecided = false; // AMEND-B §2.1(ii) N12: loose-ball override exempts the backstop.
      }
      // Slice 2 restart (placed last, so it overrides anchor/mark/
      // line movement): the pending taker walks to the dead ball;
      // opponents inside the restricted zone retreat out of it
      // (goal kick: out of the box; throw-in: 2 m; indirect: 9.15 m;
      // dropped ball: 4 m). During a restriction the taker is the
      // carrier and skips this loop, so only the retreat applies.
      const restr = this.restartPending ?? this.restartRestriction;
      if (restr) {
        if (p === restr.taker) {
          tx = restr.x;
          ty = restr.y;
          runDecided = false; // AMEND-B §2.1(ii) N12: restart override exempts the backstop.
        } else if (p.side !== restr.side && this.inRestartZone(p, restr.kind, restr.side, restr.x, restr.y)) {
          [tx, ty] = this.retreatTarget(p, restr.kind, restr.side, restr.x, restr.y, restr.taker);
          runDecided = false; // AMEND-B §2.1(ii) N12: restart override exempts the backstop.
        }
      }
      // Slice 2, item 3 (setup fix): during a corner — the
      // taker's WALK (pending, zone known from award time) as
      // well as the flight — players near the delivery zone run
      // to it (attackers to contest, defenders to mark/cover);
      // the GK only leaves the line if the zone is close (< 8 m),
      // otherwise he stays (a far zone is not his to claim).
      // Radius 30 m during setup (the ~10 s walk covers it), so
      // box players are already at the zone when the ball is
      // kicked; during the flight the same override keeps them
      // converging. Placed last, so it wins over anchor/line play.
      // 2D contest approximation: the ball's height is tracked but
      // does not gate the contest (same as open-play headers).
      {
        const zone = this.flight?.kind === "corner"
          ? { x: this.flight.targetX, y: this.flight.targetY }
          : this.restartPending?.kind === "corner"
            ? this.restartPending.cornerZone
            : undefined;
        // The pending taker is EXCLUDED: they walk to the arc,
        // not the zone — otherwise they run to the zone and never
        // reach the arc, stalling the corner forever (caught by
        // a trace: corner awarded but never launched).
        // Radius by side: attackers commit from deeper (45 m —
        // their anchors sit deep, e.g. AMC at 65), defenders are
        // already near the box (30 m). Without the attacker
        // radius, only 1 attacker vs 7 defenders contested.
        // Spread: each player targets a fixed 3x3 grid slot
        // around the zone (max 2.12 m out, inside the 3.5 m
        // contest radius), so the box clusters instead of
        // stacking all 8 players on one exact point.
        if (zone && p !== this.restartPending?.taker) {
          const cornerSide = this.flight?.cornerSide ?? this.restartPending?.side;
          const dT = dist(p.x, p.y, zone.x, zone.y);
          const reach = p.input.position === "GK" ? CORNER_GK_RUN_M : p.side === cornerSide ? CORNER_ATTACKER_RUN_M : CORNER_DEFENDER_RUN_M;
          if (dT < reach) {
            const i = this.players.indexOf(p);
            const off = cornerGridOffset(i);
            tx = zone.x + off.dx;
            ty = zone.y + off.dy;
            runDecided = false; // AMEND-B §2.1(ii) N12: corner override exempts the backstop.
          }
        }
      }
      // Slice 2, item 5: wall players hold their wall spots
      // during a free-kick flight (they do not drift to anchors
      // or press). The 1.8 m height threshold in the wall check
      // IS the jump (a ball above it goes over the jumping wall).
      if (this.flight?.fkWall?.players.includes(p)) {
        tx = p.x;
        ty = p.y;
        runDecided = false; // AMEND-B §2.1(ii) N12: wall override exempts the backstop.
      }
      const preX = p.x;
      const preY = p.y;
      this.movePlayer(p, tx, ty);
      // AMEND-B §2.1(ii): wall position backstop — only when the run
      // branch itself decided movement, the flight did not fire, and
      // the run points goalward (retreat/lateral are exempt: the
      // backstop never snaps a retreating runner back toward the
      // line). Higher overrides clear runDecided above (N12), so a
      // restart/corner/wall/loose-ball target is never snapped.
      // AMEND-D §2.3(b): the backstop ALSO opens when retreatHeld —
      // a retreating flight receiver beyond the line is snapped back
      // onto it; wallBackstopX returns the position unchanged when
      // already onside, so opening it is harmless. A retreat snap
      // counts in retreatBackstopCount (not wallBackstopCount) so
      // the A/B attributes it to the right mechanism.
      // L8 §4.5 (R3-02): on a backstop clamp the POSITION stays
      // clamped, but vx/vy do NOT always follow the clamped
      // displacement. On a SNAP tick (true displacement > SNAP_M)
      // vx/vy are restored to the pre-backstop locomotion values
      // movePlayer just wrote — the clamped displacement is a
      // teleport, not motion, and decide() in the same tick reads
      // (vx, vy) for the lead direction. On a small clamp the
      // recomputed vx/vy ARE the true displacement and are kept.
      // (The old comment claimed vx/vy always come from the clamped
      // displacement; that is only true on the small-clamp branch.)
      if ((runDecided && !flightFired && runAttackComp > 0) || retreatHeld) {
        const sl = wallSecondLast[p.side];
        if (sl !== null) {
          const clampedX = wallBackstopX(p.side, p.x, sl, PITCH_LENGTH);
          if (clampedX !== p.x) {
            const preVx = p.vx;
            const preVy = p.vy;
            p.x = clampedX;
            p.vx = (p.x - preX) * this.config.ticksPerSecond;
            p.vy = (p.y - preY) * this.config.ticksPerSecond;
            const trueDisp = Math.hypot(p.x - preX, p.y - preY);
            if (trueDisp > SNAP_M) {
              // Snap, not motion: reset the velocity state (the
              // player re-accelerates from 0 next tick) and restore
              // the locomotion velocity for this tick's decide().
              // Cause-blind (R-new-02): this fires for ANY large
              // displacement in this caller, including the unknown
              // Q-OPEN-1 mover — the impact is bounded (~28
              // receiver re-accelerations per match).
              p.vCurr = 0;
              p.headingCurr = null;
              p.vx = preVx;
              p.vy = preVy;
            } else {
              // Small clamp: the state follows the true displacement.
              p.vCurr = trueDisp * this.config.ticksPerSecond;
              if (trueDisp > 1e-9) p.headingCurr = Math.atan2(p.y - preY, p.x - preX);
            }
            if (retreatHeld) this.retreatBackstopCount += 1;
            else this.wallBackstopCount += 1;
          }
        }
      }
      // P1-CLK (§3(f)): anti-freeze guard — last-resort, NOT tactical
      // behaviour (round-02 §8: never force fake movement to pass a
      // gate). Fires only when the player has NO intent, NO run and
      // NO defending state AND sat within 0.5 m of the movement
      // target for 90 consecutive ticks (3 s). The target then
      // becomes the current position + 2 m toward the CURRENT ball
      // position (a vector, not the y axis — a y-only form is a
      // no-op when ballY ≈ playerY), at jog effort for 30 ticks,
      // issued as a HOLD_SHAPE intent so the player does not drift
      // back to the anchor (no yo-yo). Fallback: if the player is
      // within 0.5 m of the ball the direction vector degenerates
      // (normalising 0 → NaN) — the guard does not fire that tick.
      if (intentGuardRead) {
        this.guardActiveTicks += 1;
        if (p.vCurr < 0.1) this.guardStandTicks += 1;
      }
      const guardExcluded =
        p.injured ||
        (this.restartPending ?? this.restartRestriction)?.taker === p ||
        (p.input.position === "GK" && p.gkState === "Holding Ball");
      if (
        !intentRead &&
        !runDecided &&
        p.defState === null &&
        p.offBallIntent === null &&
        !guardExcluded
      ) {
        if (dist(p.x, p.y, tx, ty) < 0.5) {
          p.stillTicks += 1;
        } else {
          p.stillTicks = 0;
        }
        if (p.stillTicks >= 90) {
          const bdx = this.ballX - p.x;
          const bdy = this.ballY - p.y;
          const bd = Math.hypot(bdx, bdy);
          if (bd >= 0.5) {
            p.offBallIntent = {
              kind: "HOLD_SHAPE",
              tx: p.x + (bdx / bd) * 2,
              ty: p.y + (bdy / bd) * 2,
              issuedTick: tick,
              untilTick: tick + 30,
              issuedPoss: this.possession,
              issuedCarrier: this.carrier,
              guard: true,
            };
            this.guardAdjustCount += 1;
          }
          p.stillTicks = 0;
        }
      } else {
        p.stillTicks = 0;
      }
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
    // ORBIT (DESIGN-ORBIT §4.2): restart watchdog trigger. A
    // restartPending alive continuously longer than
    // RESTART_WATCHDOG_TICKS latches the taker to a walk (flag on
    // the pending state; the latch dies with the pending state at
    // pickup via clearRestartStates/nulling). Guarded by "not yet
    // latched", so each pending state latches at most once and the
    // counter increments exactly once per latch, here, in step().
    // The trigger runs AFTER assignEffort in this tick, so the
    // walk takes effect from the next tick — irrelevant at N ticks.
    if (this.restartPending) {
      const rp = this.restartPending;
      if (!rp.watchdogWalk && tick - rp.sinceTick > RESTART_WATCHDOG_TICKS) {
        rp.watchdogWalk = true;
        this.watchdogWalkInterventions++;
      }
    }
    // Slice 2 restart pickup: the taker reaches the dead ball.
    if (this.restartPending) {
      const rp = this.restartPending;
      if (dist(rp.taker.x, rp.taker.y, rp.x, rp.y) < 1.5) {
        this.pickupRestart(tick, rp.kind, rp.side, rp.taker, rp.cornerZone);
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
          // Slice 2, item 6b (Law 8): stop play for a dropped
          // ball at the BALL's position — unless a restart is
          // already in progress (pending walk or dead-ball hold:
          // play is already stopped for it, so no second
          // stoppage). A live flight is cancelled (the referee
          // stops play immediately for a serious injury; the
          // ball is then placed at the drop spot by startRestart).
          if (!this.restartPending && !this.restartRestriction) {
            this.flight = null;
            this.takeDroppedBall(tick, this.ballX, this.ballY, `after injury to ${p.input.name}`);
          }
        }
      }
    }
    // 1b. Ball flight: advance the flying ball; arrival resolves the
    // pass/shot. While flight is active there is no carrier, so the
    // dribble/tackle/decision sections below skip on their own.
    this.advanceFlight(tick);
    // Basic rules slice 1 (Law 12/17, 2025/26): a GK holding the
    // ball with the hands for more than 8 seconds concedes a
    // corner to the opponents, from the nearest corner. In normal
    // play this is dormant: the GK distributes via decide() every
    // 90 ticks (3 s), so the 240-tick limit is only reached if
    // distribution is delayed — exactly as in real football, where
    // the offence is rare. The check is kept because the law
    // must exist in code, not just in a document, and it is
    // testable by forcing a long hold.
    // Slice 2 correction (Law 12): the 8 s count runs only for
    // IN-PLAY holds (after a catch/save). A goal-kick hold is a
    // dead-ball restart, not a hold in play — the GK placing and
    // taking a goal kick must not be flagged for 8 s (delaying a
    // restart is a different offence, not modelled). Without this
    // exclusion, goal-kick holds inflated 8s corners (1.0 -> 1.8
    // per match after item 1, measured). Goal-kick holds cannot
    // stall: the GK distributes via decide() (65% pass per
    // decision), so the hold ends within a few decisions.
    if (this.carrier && this.carrier.input.position === "GK" &&
      this.carrier.gkState === "Holding Ball" &&
      !(this.restartRestriction?.kind === "goal_kick" && this.restartRestriction.taker === this.carrier) &&
      tick - this.carrier.receiptTick > 8 * this.config.ticksPerSecond) {
      const gk = this.carrier;
      const oppSide: TeamSide = gk.side === "home" ? "away" : "home";
      gk.gkState = "Standing";
      // Slice 2: the 8 s corner ends the GK's hold (and any
      // goal-kick restriction that was protecting it).
      this.clearRestartStates();
      this.emit(tick, "gk_8s_corner", oppSide, null, `GK ${gk.input.name} held ball >8s`);
      this.takeCorner(tick, oppSide);
      if (tick % this.config.ticksPerSecond === 0) this.snapshot(tick);
      return;
    }
    // 2. Carrier dribbles toward the opponent goal — except the GK,
    // who HOLDS the ball (a GK dribbling upfield is not football).
    // The GK distributes via the normal decide() pass machinery
    // within one decision interval (<= 90 ticks).
    if (this.carrier) {
      const c = this.carrier;
      // Slice 2: a restart taker holding the dead ball holds still
      // like a GK — no dribbling before delivery.
      if (c.input.position === "GK" ||
        (this.restartRestriction && this.restartRestriction.taker === c)) {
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
    // Slice 2: a restart taker holding the dead ball cannot be
    // tackled — the ball is not in play until delivered.
    if (this.carrier && tick % 900 === 0 &&
      !(this.restartRestriction && this.carrier === this.restartRestriction.taker)) {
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
        // Group 3: failed tackle is a foul 15% of the time (comment
        // corrected 2026-11-01 — the old text said 20%, the code
        // was always 0.15). A foul inside the defender's own box
        // (within 18 m of their goal) is a penalty; otherwise a
        // free kick, ball stays with the fouled team. Cards:
        // PER-FOUL roll (video-study parity) — the old 5th-foul
        // rule never fired (14 fouls spread over ~20 players ≈
        // 0.7/player/match), so matches had 0 yellows against a
        // 3–4 target.
        // C1 (2026-11-01, calibration, vong-07 diagnosis): box
        // caution — defenders challenge more carefully in their own
        // box, so a failed tackle there becomes a foul far less
        // often. PROVISIONAL factor 0.25 targets box fouls
        // ~1.3/match (measured 5.3 pre-C1). The 25% box->pen roll
        // and the 30 m FK range are NOT touched. distToOwnGoal
        // uses the tackler's position, the same definition the
        // penalty branch below uses.
        const cautionGx = near.player.side === "home" ? 0 : PITCH_LENGTH;
        const cautionDist = dist(near.player.x, near.player.y, cautionGx, PITCH_WIDTH / 2);
        const foulProb = cautionDist < 18 ? 0.15 * 0.25 : 0.15;
        if (this.rng.chance(foulProb)) {
          const fouler = near.player;
          const foulKey = normalizeKey(fouler.input.name);
          const count = (this.fouls.get(foulKey) ?? 0) + 1;
          this.fouls.set(foulKey, count);
          // v0.7 foul intent (M60-M62; comment corrected 2026-11-01 —
          // the old text misstated the chain conditions, the CODE
          // below is unchanged): counter-stop = foul within 5 s
          // of a possession change (tick - lastPossessionTick <= 150);
          // dangerous-stop = fouler's defensive third low AND
          // distToFoulerGoal < 25 (NO chain condition);
          // buildup-stop = fouler's defensive third mid AND
          // chainPassCount >= 3. Otherwise other.
          // Third by the FOULER's defensive third, boundaries 37/73
          // (note: pass events use 110/3 ≈ 36.67/73.33 — a 0.33 m
          // boundary discrepancy, pre-existing, intentionally NOT
          // aligned in this edit).
          const foulerThird: "low" | "mid" | "high" = fouler.side === "home" ? (this.carrier.x < 37 ? "low" : this.carrier.x < 73 ? "mid" : "high") : (this.carrier.x > 73 ? "low" : this.carrier.x > 37 ? "mid" : "high");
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
          this.emit(tick, "foul", fouler.side, fouler.input.name, `foul #${count} on ${this.carrier.input.name} intent=${intent}`, undefined, { foulThird: foulerThird, intent, ticksSincePossession: tick - this.lastPossessionTick, chainPassCount: this.chainPassCount, distToFoulerGoal: Math.round(distToFoulerGoal * 10) / 10 });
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
            // Basic rules slice 1 (Law 13): a tackle foul is a
            // contact foul, so this is a DIRECT free kick. Indirect
            // cases (dangerous play, GK offences) are not modelled
            // yet and must not be labelled direct.
            // Stage G: a direct FK within 30 m of the attacked
            // goal actually SHOOTS (takeFreeKick); beyond 30 m
            // the FK is a pass restart — the carrier keeps the
            // ball and normal decide() executes it, so no routine
            // is needed (the free_kick event alone records it).
            // FK range is measured from the FOUL SPOT (carrier
            // position), not the fouler's position.
            const fkDist = dist(this.carrier.x, this.carrier.y, ownGoalX, PITCH_WIDTH / 2);
            if (fkDist <= 30) {
              this.emit(tick, "free_kick", this.carrier.side, this.carrier.input.name, `direct after foul by ${fouler.input.name} (shooting range ${fkDist.toFixed(0)}m)`);
              this.takeFreeKick(tick, this.carrier.side, this.carrier.x, this.carrier.y);
            } else {
              this.emit(tick, "free_kick", this.carrier.side, this.carrier.input.name, `direct after foul by ${fouler.input.name}`);
            }
          }
          if (tick % this.config.ticksPerSecond === 0) this.snapshot(tick);
          return;
        }
        // Slice 2, item 2: a failed tackle near the touchline can
        // deflect the ball out (the tackler's challenge knocks it
        // over the line) — the throw-in goes to the opponents of
        // the last touch, i.e. the carrier's side (the tackler
        // touched it last). This is the throw-in trigger that does
        // NOT wait for errant passes (file 72: pass exits alone
        // measured 0 even unclamped, because receivers never run
        // out — clamped movement — and their leads stay in-bounds).
        // Rate 20% is STRUCTURAL (uncalibrated, same status as
        // the 40% block-corner and 25% parry-corner branches) —
        // the throw-in rate is measured after, not tuned here.
        // One outcome, one event (like fouls): no separate lost-
        // tackle event, so the duel is not double-recorded; the
        // attempt counter above and the throw-in detail (naming
        // the tackler) keep it auditable.
        const carrier = this.carrier!;
        if ((carrier.y < 5 || carrier.y > PITCH_WIDTH - 5) && this.rng.chance(0.20)) {
          this.takeThrowIn(tick, carrier.side, carrier.x, touchlineSpotY(carrier.y), `deflected out by tackle from ${near.player.input.name}`);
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

  // P1-REC (DESIGN-P1 §5(a)(i)): receiver-lead target scoring,
  // extracted from decide() so the carrier micro-decide refresh
  // scores with the same code. Scoring PURE: no rolls, no kick,
  // no store assignment (callers assign via updateAnticipation).
  // countStats gates the per-decide diagnostic counters
  // (reachDiscountCount) — the micro refresh must not inflate them.
  // Step 7 (P1-USE, DESIGN-P1 §6): receiver position/velocity and
  // lead-point openness are PERCEIVED (perceivedMate /
  // nearestOpponentAtPerceived) — never the true state. The
  // carrier's own position, the receiver's locomotion state
  // (vCurr/vTop/tau, live run) and the offside check stay TRUE (§7).
  private scorePassTargets(
    c: SimPlayer,
    tick: number,
    countStats: boolean,
  ): {
    target: SimPlayer | null;
    lead: { x: number; y: number };
    scored: { m: SimPlayer; score: number }[];
    targetEst: { x: number; y: number } | null;
  } {
    if (countStats) this.perceivedScoreCount += 1;
    // Group 1: role-aware pass target scoring (progress + openness +
    // role fit), replacing the top-3 weighted pick. Defenders build
    // through midfield/wing-backs, wing-backs cross to STC/AMC, and
    // attackers lay off to each other — so wing-backs and midfielders
    // actually touch the ball instead of the STC doing everything.
    const mates = this.players.filter(
      (p) => p.side === c.side && p !== c,
    );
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
    // P1-USE §6: the chosen target's PERCEIVED position at the
    // decide tick — the estimate that drove the decision, read by
    // decide() for the FAR (a) kick diagnostic.
    let targetEst: { x: number; y: number } | null = null;
    // Anticipation candidates (design M2): every scored mate, kept
    // for the top-K store below (GK-filtered there).
    const scored: { m: SimPlayer; score: number }[] = [];
    for (const m of mates) {
      // AMEND-B §1.2 (b1): project the lead with the velocity the
      // receiver WILL execute in flight — sprint on a live sprint
      // run, else jog (the jog floor is what the flight branch will
      // actually execute). The run direction is passed only for a
      // live run: it is used only when the current velocity is ~0
      // (the standing receiver case).
      const mLiveRun =
        m.runKind !== null &&
        m.runPossSide === this.possession &&
        m.runCarrier === c;
      const mPace = m.input.attributes.pace ?? 10;
      const mExecSpeedMS =
        mLiveRun && m.runSpeed === "sprint"
          ? sprintSpeedMS(mPace, m.energy, m.injured)
          : jogSpeedMS(mPace, m.energy, m.injured);
      // L8 (§6): the lead must be projected with the speed the
      // receiver WILL execute under the ramp, not the exec cap.
      // v0 is the receiver's velocity STATE (m.vCurr) — never the
      // magnitude of (m.vx, m.vy), which the backstop recomputes
      // from a clamped displacement (up to 593 m/s, M-01).
      const mV0 = m.vCurr;
      const mVTop = sprintSpeedMS(mPace, m.energy, m.injured);
      const mTau = accelTau(m.input.attributes.acceleration ?? 10);
      // P1-USE (§6): receiver position/velocity from the carrier's
      // perception (perceivedMate) — never the true state. BLANK
      // track → role prior (adjusted anchor), counted on the decide
      // path only.
      const perc = this.perceivedMate(c, m, tick);
      if (perc.blank && countStats) this.blankFallbackCount += 1;
      const mT0 = dist(c.x, c.y, perc.x, perc.y) / PASS_SPEED_M_S;
      const mVAvg1 = rampedAvgSpeedClipped(mV0, mVTop, mExecSpeedMS, mTau, mT0);
      // Phase 2: the speed at the end of phase 1, then the average
      // over the extra travel time. The extra time comes from a
      // first pass with the jog cap (the fixed-point travel time);
      // T2 = t - t0, 0 when the lead sits on the receiver — the
      // T <= 0 guard in rampedAvgSpeed is what keeps vAvg2 finite
      // there. The second pass then uses the ramped phase-2 average
      // in the jogSpeedMS field (whose meaning is now "phase-2
      // average speed", not the jog cap).
      const mJog = jogSpeedMS(mPace, m.energy, m.injured);
      const mLeadFirst = computeLeadPoint(c.x, c.y, perc.x, perc.y, perc.vx, perc.vy, {
        execSpeedMS: mVAvg1,
        jogSpeedMS: mJog,
        runDirX: mLiveRun ? m.runDirX : undefined,
        runDirY: mLiveRun ? m.runDirY : undefined,
      });
      const mV1 = Math.min(mVTop - (mVTop - mV0) * Math.exp(-mT0 / mTau), mExecSpeedMS);
      const mTau2 = mJog >= mV1 ? mTau : TAU_DEC;
      const mVAvg2 = rampedAvgSpeed(mV1, mJog, mTau2, Math.max(0, mLeadFirst.travelTime - mT0));
      const mLead = computeLeadPoint(c.x, c.y, perc.x, perc.y, perc.vx, perc.vy, {
        execSpeedMS: mVAvg1,
        // AMEND-D §1.2 (DEVIATION D1 from the draft's "decide() KHÔNG
        // ĐỔI chữ nào": the two-phase formula needs jog =
        // jogSpeedMS(pace, energy, injured), and computeLeadPoint
        // cannot know it from exec alone — a sprint exec is 1.8x jog
        // but a jog exec IS jog, so no derivation inside the pure
        // function is possible. One pass-through line + one opt
        // field; scoring/discount logic untouched.
        jogSpeedMS: mVAvg2,
        runDirX: mLiveRun ? m.runDirX : undefined,
        runDirY: mLiveRun ? m.runDirY : undefined,
      });
      const mNear = this.nearestOpponentAtPerceived(mLead.x, mLead.y, c.side, c, tick);
      const open = mNear ? clamp(mNear.distance / 20, 0, 1) : 1;
      const leadAttack = c.side === "home" ? mLead.x : PITCH_LENGTH - mLead.x;
      const carrierAttack = c.side === "home" ? c.x : PITCH_LENGTH - c.x;
      // D3 (2026-11-01): no GK recycle from the final third — a selection
      // rule, not a score term. A carrier in the final third is >= ~58 m
      // from their own GK by geometry, and measured final-third toGK
      // attempts are 0/449 successful (d3-step0). Excluding GK here
      // cannot strand the carrier: 9 outfield mates always remain.
      if (m.input.position === "GK" && carrierAttack >= (PITCH_LENGTH * 2) / 3) {
        continue;
      }
      // Raw relative progress (-1..1 after the function's own clamp):
      // a backward pass scores below a forward one, unlike the old
      // absolute-progress score.
      const relProg = (leadAttack - carrierAttack) / 40;
      const distToLead = dist(c.x, c.y, mLead.x, mLead.y);
      const lateralShare = Math.abs(mLead.y - c.y) / Math.max(distToLead, 1);
      // Slice 2: a lead outside the pitch is a risky ball (it goes
      // out if the runner cannot check) — discounted, not banned:
      // the passer prefers in-bounds targets but will still play
      // a winger to the line when clearly better. Calibrated by
      // measurement: -0.5 effectively banned out-leads (0 throw-ins
      // in 4x30 min) because target scores span only ~0.5; -0.15
      // is a mild nudge that lets genuinely attractive line balls
      // through (throw-in rate measured after, see report).
      const outLead = mLead.x < 0 || mLead.x > PITCH_LENGTH || mLead.y < 0 || mLead.y > PITCH_WIDTH;
      // AMEND-B §1.4 (c): a lead the receiver cannot reach even at a
      // sprint is discounted 0.50 — still playable when it is the
      // best of a bad lot, but a reachable target wins over it. The
      // counter feeds the A/B NOT_REACHED-by-runSpeed breakdown (§5.3):
      // it counts discounted CANDIDATES, not kicked passes.
      // L8 (§6 step 4): reachability is judged at the RAMPED average
      // sprint speed over the flight (tFlight computed here at the
      // call site — it only exists inside unreachableLeadDiscount),
      // not at the sprint cap.
      const reachDiscount = unreachableLeadDiscount(
        perc.x,
        perc.y,
        mLead.x,
        mLead.y,
        c.x,
        c.y,
        rampedAvgSpeedClipped(
          mV0,
          mVTop,
          sprintSpeedMS(mPace, m.energy, m.injured),
          mTau,
          Math.hypot(mLead.x - c.x, mLead.y - c.y) / PASS_SPEED_M_S,
        ),
      );
      if (countStats && reachDiscount > 0) this.reachDiscountCount += 1;
      let score = scorePassTarget({
        relProg,
        open,
        roleBonus: roleBonus(c.input.position, m.input.position),
        lateralShare,
        // D3 (2026-11-01): distance-scaled GK penalty, GK targets only.
        // distToLead is the same carrier-to-lead distance the step-0
        // measurement bucketed (GK receivers barely move, so it tracks
        // carrier-to-GK distance). Short recycle (<= 30 m) unaffected.
        gkPenalty: m.input.position === "GK" ? gkTargetPenalty(distToLead) : 0,
      }) - (outLead ? 0.15 : 0) - reachDiscount;
      // P1-USE (§6): BLANK receiver → role prior + −0.15 score
      // penalty (PROVISIONAL, applyBlankPenalty). The penalty is
      // part of scoring (applies on the micro refresh too); only
      // the counter is gated on countStats.
      if (perc.blank) score = applyBlankPenalty(score);
      scored.push({ m, score });
      if (score > bestScore) {
        bestScore = score;
        target = m;
        lead = mLead;
        targetEst = { x: perc.x, y: perc.y };
      }
    }
    return { target, lead, scored, targetEst };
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
    // C2 (2026-11-01, joint calibration, vong-09): roll 7% -> 4%.
    // Measured post-C1: boxDec ~408/match, box shots 28.3/match
    // (14.2/team, over the 11-14 total-shot target by itself) —
    // joint with the GK base cut below, targets box shots
    // ~16/match, total ~26/match. PROVISIONAL: verify by
    // measurement, adjust once if outside the 22-28 window.
    const canShoot =
      distance < 16 &&
      (["STC", "AMC", "AML", "AMR"].includes(c.input.position) ||
        distance < 12);
    // Slice 2: a throw-in/indirect taker cannot shoot directly
    // (Laws 15/13) — the delivery must be a pass first.
    const noDirectShot = this.restartDelivery?.taker === c && this.restartDelivery.noShot;
    if (canShoot && c.input.position !== "GK" && !noDirectShot && this.rng.chance(0.04)) {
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
        // Stage H (2026-10-31): box xG scale 0.22 -> 0.045.
        // The 0.22 scale was calibrated for the OLD pre-roll pGoal
        // (higher conversion); under shot v2's two-tier (accuracy
        // x GK contest x blocks), box shots convert at only 3.0%
        // (10 seeds, n=231: mean xG 0.159 vs rate 0.030, ratio
        // 5.26) — so 0.22 overstated box xG fivefold and made
        // G-xG systematically negative. 0.045 is the EMPIRICAL
        // scale for the current regime (mean q 0.72 x 0.045 =
        // 0.032, matching the 0.030 rate); it must be re-done if
        // blocks, save rates, or on-target rates change. xG is a
        // recording only — this changes no behaviour. Headers
        // keep 0.22 and long shots/FKs keep 0.10 (small-n noise /
        // mechanism gaps there, not rescaled — see SHOT-TWO-TIER.md).
        shotXg: q * 0.045,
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
    if (canLongShoot && !noDirectShot && this.rng.chance(0.02)) {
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
    // Slice 2: a throw-in/indirect taker cannot dribble the dead
    // ball — the delivery must be a pass (goal-kick GKs may still
    // carry-hold; the 8 s rule bounds that).
    // Vong 03 (cycle 8h-video-compare): a GK carrier never takes the
    // dribble-only roll — a GK holding the ball must distribute on
    // its first decide(), not burn 35% rolls that can push the hold
    // past the 8 s corner (vong 02 diagnosis: 2 dribble rolls ->
    // gk_8s_corner, which the GK test oracle did not accept).
    if (this.rng.chance(0.35) && c.input.position !== "GK" &&
      !(this.restartRestriction && this.restartRestriction.taker === c &&
        this.restartRestriction.kind !== "goal_kick")) {
      this.emit(tick, "carry", c.side, c.input.name, `dribble-only decision, attack=${this.attackX(c.side, c.x).toFixed(0)}m`);
      return;
    }
    // Attacker-frame coordinate: EVERYTHING offside is judged in
    // the attacking side's frame (home attacks +x, away attacks
    // -x). The old helper used each player's OWN side frame, so a
    // home target at x=95 was compared against away defenders at
    // 110-x=20 — the "beyond secondLast+8" test was trivially
    // true and the margin did nothing. Fixed 2026-10-31, Stage D.
    const attackFrame = (p: SimPlayer) =>
      c.side === "home" ? p.x : PITCH_LENGTH - p.x;
    // P1-REC (DESIGN-P1 §5(a)(i)): pass-target scoring lives in
    // scorePassTargets (shared with the carrier micro-decide
    // refresh — scoring-only there, no rolls, no kick). decide()
    // keeps the shot rolls, the dribble roll, the tempo skip, and
    // the offside check + kick below.
    const { target, lead, scored, targetEst } = this.scorePassTargets(c, tick, true);
    // Anticipation store (design M2): top-K scored targets, kept for
    // the movement loop until the next decide(). GK receivers are
    // excluded (M2 never targets the GK); a null target clears the
    // store (no valid receivers this cycle). Stored even when the
    // offside check below fires — possession change invalidates it
    // in the movement loop. Assigned ONLY via updateAnticipation
    // (§5.0(1)) — never by direct assignment.
    this.updateAnticipation(this.buildAnticipationStore(c, scored, target), tick);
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
      // Slice 2, Law 11 exception: receiving directly from a goal
      // kick or a throw-in cannot be offside — the delivery pass
      // skips this check (indirect FKs are NOT exempt).
      const offsideExemptDelivery = this.restartDelivery?.taker === c && this.restartDelivery.offsideExempt;
      if (attackFrame(target) > 55 && attackFrame(target) > secondLast && !offsideExemptDelivery && this.rng.chance(0.25)) {
        this.emit(tick, "offside", c.side, target.input.name, `beyond line ${secondLast.toFixed(0)}m`);
        // Slice 2, item 6a (Law 11/13): an offside is an INDIRECT
        // free kick to the defending side, taken from the
        // offside player's spot — not a possession flip. Fouls
        // stay direct (slice 1); dangerous play / GK offences
        // are not modelled, so offside is the only indirect
        // source in this round.
        const defSide: TeamSide = c.side === "home" ? "away" : "home";
        this.takeIndirectFreeKick(tick, defSide, target.x, target.y, `indirect after offside by ${target.input.name}`);
        return;
      }
      // Geometry is read at the LEAD point: the ball travels there,
      // so pressure at the arrival point is what matters, not
      // pressure at the receiver's kick-time position.
      const passDist = dist(c.x, c.y, lead.x, lead.y);
      // P1-USE (§6): pressure at the receiver's kick-time position,
      // from the carrier's perceived opponents — never true coords.
      const targetNear = this.nearestOpponentAtPerceived(lead.x, lead.y, c.side, c, tick);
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
      // Slice 2, item 2: clearance under pressure. Placed here
      // (not at target selection) because the decision needs
      // passProb, not the target score: the best target's SCORE
      // is almost always >= 0.35 (max over 10 mates), so a score
      // threshold never fired (measured: 0 clearances). A
      // back-line carrier in the defensive third, closely
      // pressed, whose best pass is shaky (passProb < 0.80)
      // hoofs it out for a throw-in instead of attempting the
      // risky pass — the real throw-in source that pass exits
      // alone could not supply (receivers never run out, so
      // leads stay in-bounds). Separate action (not a pass: no
      // target player, no pass counters, no pass_failed on
      // exit), aimed upfield and past the nearest touchline so
      // the exit path routes it to a real takeThrowIn for the
      // opponents (the clearer touched it last). Restart takers
      // excluded — a throw-in/indirect delivery must be a pass.
      const isRestartTaker = this.restartRestriction?.taker === c;
      if (shouldClear(c.input.position, aFrom, isRestartTaker, carrierNear?.distance ?? null, passProb)) {
        const target = clearanceTarget(c.side, c.x, c.y);
        this.emit(tick, "clearance", c.side, c.input.name, `under pressure, shaky pass (p=${passProb.toFixed(2)})`);
        this.launchFlight("pass", c.x, c.y, target.x, target.y, 20, 12, tick, {
          passer: c,
          clearance: true,
        });
        return;
      }
      // P1-USE FAR (§8a): |estimated − true| of the chosen receiver
      // at the kick tick. targetEst is the estimate that drove the
      // decision (scorePassTargets, this same tick); both branches
      // below kick a pass to that target, so both count. This code
      // runs only on the decide path (scorePassTargets was called
      // with countStats=true above), so no extra gating is needed.
      this.falseAwarePassDen += 1;
      if (targetEst) {
        const err = dist(targetEst.x, targetEst.y, target.x, target.y);
        this.perceivedErrorAtKickCount += 1;
        this.perceivedErrorAtKick +=
          (err - this.perceivedErrorAtKick) / this.perceivedErrorAtKickCount;
        if (err > 3) this.falseAwarePassNum += 1;
      }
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
        // Slice 2: like the lead point, a mis-hit ball is not
        // clamped — a big enough error sends it out (real errant
        // passes), routed by the exit path to a real restart.
        // Plus the missing overshoot mode: the isotropic offset
        // alone only lands a failed ball NEAR the receiver — real
        // failures also run LONG past them. A forward component
        // (half the error magnitude, along the pass direction)
        // adds that mode without changing pass accuracy (the kick
        // roll already failed) or the error scale.
        const leadDist = Math.hypot(lead.x - c.x, lead.y - c.y) || 1;
        const over = Math.hypot(off.dx, off.dy) * 0.5;
        const perturbedX = lead.x + off.dx + ((lead.x - c.x) / leadDist) * over;
        const perturbedY = lead.y + off.dy + ((lead.y - c.y) / leadDist) * over;
        this.launchFlight("pass", c.x, c.y, perturbedX, perturbedY, PASS_SPEED_M_S, 3, tick, {
          passer: c,
          targetPlayer: target,
          kickSuccess: false,
          passProb,
          passDist,
          targetPressure,
          typeLabel,
          passTags,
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
    kind: "pass" | "shot" | "corner",
    startX: number,
    startY: number,
    targetX: number,
    targetY: number,
    speed: number,
    elevationDeg: number,
    tick: number,
    extra: Partial<Flight>,
  ): void {
    // Slice 2, item 5: the flight direction follows the AIM
    // (which equals the target for straight balls); the spin
    // comes from the caller (0 by default — straight balls).
    const aimX = extra.aimX ?? targetX;
    const aimY = extra.aimY ?? targetY;
    const dx = aimX - startX;
    const dy = aimY - startY;
    const len = Math.hypot(dx, dy) || 1;
    const dirX = dx / len;
    const dirY = dy / len;
    const f: Flight = {
      kind,
      ball: launchState(speed, elevationDeg, extra.spin ?? 0, 0, 0),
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
    // P1-SUB event-driven (DESIGN-P1 §2): a kick is seen by everyone —
    // every player's ball track becomes DIRECT at the kick point with
    // the ball's launch velocity (pitch frame; elevation shrinks the
    // horizontal component).
    const cosEl = Math.cos((elevationDeg * Math.PI) / 180);
    const bvx = f.dirX * speed * cosEl;
    const bvy = f.dirY * speed * cosEl;
    for (const p of this.players) {
      this.observeTrack(p.perception.ball, startX, startY, bvx, bvy, tick, "DIRECT");
    }
    // P1-CLK (§3(e)): a kick ends live intents — the ball (and the
    // ball track every intent target is built on) has just moved.
    // Micro-decide re-issues fresh intents within 6 ticks, so the
    // carrier-null flight window is covered almost immediately.
    for (const p of this.players) {
      if (p.offBallIntent !== null) this.endIntent(p, "event-kick");
    }
    // Slice 2: the restart taker's delivery pass ends the
    // restriction (ball in play) and clears the delivery flags.
    if (kind === "pass" && extra.passer && this.restartDelivery?.taker === extra.passer) {
      this.restartRestriction = null;
      this.restartDelivery = null;
    }
  }

  // D2 (2026-11-01, cycle-real-speed): pass-flight timeout scales
  // with physics instead of a fixed 90 ticks. Ball travel time at
  // 20 m/s with light drag (DRAG_K 0.012) is ~123 ticks for 80 m;
  // cap = travel time x 1.5 headroom (bounce/curve/lead drift),
  // floored at the old 90 — so passes up to 40 m behave exactly as
  // before (40/20x30x1.5 = 90) and only long balls get more time.
  // PROVISIONAL factor 1.5, to validate against measured flight
  // times. Clearance flights (no passDist) keep 90; corners (90)
  // and shots (150) are untouched by D2.
  private passFlightCap(f: Flight): number {
    const d = f.passDist;
    if (d === undefined) return 90;
    return Math.max(90, Math.ceil((d / PASS_SPEED_M_S) * this.config.ticksPerSecond * 1.5));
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
      // Slice 2: a ball wholly out of play is DEAD first — the
      // exit classification runs before any arrival check, so a
      // ball that crosses the line within 2 m of an out-of-bounds
      // target is a restart, not a (failed) reception in play.
      if (x < 0 || x > PITCH_LENGTH || y < 0 || y > PITCH_WIDTH) {
        // Basic rules slice 1 (file 69/71): a ball out of play is
        // NOT a generic possession flip. Classify the restart by
        // exit line and last touch, per Laws 15/16/17. Slice 2
        // turns the classification into a real action (takeThrowIn
        // / takeGoalKick / takeCorner) instead of a flip.
        this.ballX = clamp(x, 0, PITCH_LENGTH);
        this.ballY = clamp(y, 0, PITCH_WIDTH);
        const passer = f.passer!;
        const oppSide: TeamSide = passer.side === "home" ? "away" : "home";
        // Slice 2: a clearance going out is not a failed pass
        // (its purpose is to relieve pressure, and it has no
        // target player — the clearance event at kick time
        // already recorded it), so no pass_failed event.
        if (!f.clearance) {
          this.emit(tick, "pass_failed", passer.side, passer.input.name, `to ${f.targetPlayer!.input.name} ball out of play`, undefined, { ...f.passTags, expectation: f.passProb, outcomeFlag: "failed", leadX: f.intendedX ?? f.targetX, leadY: f.intendedY ?? f.targetY });
        }
        this.flight = null;
        resolved = true;
        if (y < 0 || y > PITCH_WIDTH) {
          // Touchline exit: throw-in to the opponents of the
          // last touch (Law 15) — a real action (slice 2), not
          // a possession flip. The spot is the touchline point
          // where the ball crossed (clamped ballX/ballY).
          this.takeThrowIn(tick, oppSide, this.ballX, this.ballY, `after pass out by ${passer.input.name}`);
        } else {
          // Goal-line exit: passer attacking that end -> goal kick
          // to the defenders (Law 16); passer defending that end
          // -> corner to the attackers (Law 17, via takeCorner).
          const attackingEnd = passer.side === "home" ? x > PITCH_LENGTH : x < 0;
          if (attackingEnd) {
            // Slice 2: a real goal-kick action (GK takes it from
            // the goal area), not a possession flip.
            this.takeGoalKick(tick, oppSide, this.ballY, `after pass out by ${passer.input.name}`);
          } else {
            this.takeCorner(tick, oppSide);
          }
        }
      } else if (distToTarget < ARRIVAL_RADIUS_M || speed < 1.0 || age > this.passFlightCap(f)) {
        // In-bounds arrival (or settle/timeout): the normal
        // reception contest. (Exit is checked first — see above.)
        this.resolvePassFlight(tick);
        resolved = true;
      }
      // Distribution over (success or failure) -> GK state clears.
      // Only on resolution: the flight continues otherwise.
      if (resolved && f.passer?.input.position === "GK" && f.passer.gkState === "Distributing") {
        f.passer.gkState = "Standing";
      }
    } else if (f.kind === "corner") {
      // Slice 2, item 3: a corner flight resolves at the delivery
      // zone (arrival, settle, or 90-tick timeout safety) with a
      // position contest — not an instant header.
      if (distToTarget < ARRIVAL_RADIUS_M || speed < 1.0 || age > 90) {
        this.flight = null;
        this.resolveCornerFlight(tick, f);
      }
    } else {
      // Slice 2, item 5: wall check (once, when the ball first
      // travels >= 9.15 m forward — f.ball.x is the along-track
      // distance). If the ball is below 1.8 m (the jumping
      // wall's height) and within the wall's half-span laterally
      // (offset from the wall centre along the wall segment),
      // the nearest wall player blocks it: block event, ball at
      // the wall point, loose-ball window with reason "blocked
      // shot" (second ball, like open-play blocks). Over the
      // wall (> 1.8 m) or curled around it (lateral > half-span)
      // continues to the normal shot-v2 arrival below.
      if (f.fkWall && !f.fkWallChecked && f.ball.x >= 9.15) {
        f.fkWallChecked = true;
        const w = f.fkWall;
        const off = Math.abs((x - w.cx) * f.perpX + (y - w.cy) * f.perpY);
        if (f.ball.y < 1.8 && off < w.halfSpan) {
          const blocker = w.players.reduce((best, p) =>
            dist(p.x, p.y, x, y) < dist(best.x, best.y, x, y) ? p : best);
          blocker.blocks += 1;
          this.emit(tick, "block", blocker.side, blocker.input.name, `blocked free kick xG=${f.shotXg!.toFixed(2)}`);
          this.flight = null;
          this.ballX = x;
          this.ballY = y;
          this.startLooseBall(tick, "blocked shot");
        }
      }
      // Shots resolve to their pre-rolled outcome on arrival (or on
      // settle/timeout/out-of-bounds fallbacks — the stored outcome
      // is never re-derived, so flight and outcome cannot contradict).
      if (
        this.flight &&
        (distToTarget < ARRIVAL_RADIUS_M ||
          speed < 1.0 ||
          age > 150 ||
          x < 0 || x > PITCH_LENGTH || y < 0 || y > PITCH_WIDTH)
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
      this.emit(tick, "pass_failed", passer.side, passer.input.name, `to ${target.input.name} p=${(f.passProb ?? 0).toFixed(2)} err=${err.toFixed(1)}m`, undefined, { ...f.passTags, expectation: f.passProb, outcomeFlag: "failed", leadX: f.intendedX ?? f.targetX, leadY: f.intendedY ?? f.targetY });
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
      this.emit(tick, "pass_failed", passer.side, passer.input.name, `to ${target.input.name} intercepted by ${oppNear.player.input.name}`, undefined, { ...f.passTags, expectation: f.passProb, outcomeFlag: "failed", interceptedBy: oppNear.player.input.name, leadX: f.intendedX ?? f.targetX, leadY: f.intendedY ?? f.targetY });
      this.changePossession(tick, "intercepted", undefined, true);
      return;
    }
    if (recvDist > CONTROL_RADIUS_M) {
      // Receiver never got to the landing point: loose ball.
      this.emit(tick, "pass_failed", passer.side, passer.input.name, `to ${target.input.name} receiver didn't reach landing`, undefined, { ...f.passTags, expectation: f.passProb, outcomeFlag: "failed", leadX: f.intendedX ?? f.targetX, leadY: f.intendedY ?? f.targetY });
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
      this.emit(tick, "pass_failed", passer.side, passer.input.name, `to ${target.input.name} first touch lost (control=${controlProb.toFixed(2)} ready=${readiness.toFixed(2)})`, undefined, { ...f.passTags, expectation: f.passProb, outcomeFlag: "failed", leadX: f.intendedX ?? f.targetX, leadY: f.intendedY ?? f.targetY });
      const pressCredit = this.players.some(
        (o) => o.side !== passer.side && o.pressing && dist(o.x, o.y, passer.x, passer.y) < 10,
      );
      this.changePossession(tick, "first touch lost", undefined, pressCredit);
      return;
    }
    // Controlled: apply the kick-time classification + counters.
    this.carrier = target;
    // P1-SUB event-driven (DESIGN-P1 §2): reception — the receiver
    // and the 2 nearest opponents scan at once.
    this.triggerScanNow(target, tick);
    const recvOpps = this.players
      .filter((o) => o.side !== target.side)
      .sort((a, b) => dist(a.x, a.y, target.x, target.y) - dist(b.x, b.y, target.x, target.y));
    for (const o of recvOpps.slice(0, 2)) this.triggerScanNow(o, tick);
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
    // Slice 2, item 4: penalties resolve in their own branch
    // (NOT gkSaveProb — its 0.83 base would save ~70% of
    // penalties) and skip the key-pass credit (a foul, not a
    // pass, created the penalty).
    if (f.penalty) {
      this.resolvePenaltyFlight(tick, f);
      return;
    }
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
      // Slice 2 (Law 16): an off-target shot behind the goal line
      // is a real goal-kick action (GK takes it from the goal
      // area near the exit side), not a possession flip. FK
      // off-targets keep the Stage G detail ("after free kick
      // off target") so the set-pieces test's same-tick pairing
      // still matches (the generic shot detail would break it).
      const defSide: TeamSide = side === "home" ? "away" : "home";
      const gkDetail = f.shotGoalDetail === "free kick"
        ? `after free kick off target by ${shooter.input.name}`
        : `after shot off target by ${shooter.input.name}`;
      this.takeGoalKick(tick, defSide, f.targetY, gkDetail);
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
  // Slice 2, item 4 (file 72): penalty as a separate MODE (Law
  // 14), replacing the instant roll (0.55 + penalty_taking/20 x
  // 0.30, no flight, no GK, no retake). Formation placement
  // (set-piece placement, like kickoff — not open-play
  // movement): the taker (best penalty_taking, GKs excluded) at
  // the spot (11 m out: (99,34) attacking the away goal, (11,34)
  // attacking home); the GK on the line (goalX, 34); everyone
  // else outside the box AND >= 9.15 m from the spot (box edge
  // first, then radial push — the box edge alone is only 5.5 m
  // from the spot centrally, so the radial step is what enforces
  // the 9.15 m). Launch immediately as a shot flight (11 m at
  // 25 m/s, ~0.44 s) with penalty fields (placement side, dive
  // side, on-target, GK early-leave, attempt). The GK dives to
  // his dive point during the flight (movement override, NOT
  // the normal shot-tracking that would perfectly track the
  // placement). At arrival, resolvePenaltyFlight decides (NOT
  // gkSaveProb — its 0.83 base would save ~70% of penalties).
  // Emits "penalty" at kick time (mode marker, expectation =
  // penalty xG, NO flag — outcome pending) and the "shot" event
  // at arrival (expectation + flag), so the goal<->shot pairing
  // holds.
  // Retakes (Law 14, kick-time flags applied at arrival): GK
  // early-leave + no goal -> retake; attacker encroachment +
  // goal -> retake; defender encroachment + no goal -> retake
  // (the other two cases do not retake). DEVIATION from the
  // file-72 sketch (documented): encroachment is judged at KICK
  // time, not arrival — players entering the box DURING the
  // flight (after the kick) are legal (the ball is in play), so
  // an arrival check would be rule-wrong. The placement enforces
  // Law 14 perfectly, so the encroachment flags are false by
  // construction today (a future "creep" mechanism could set
  // them); GK early-leave (10% structural roll) is the retake
  // trigger that can actually fire. Cap 2 attempts (original +
  // 1 retake), then the outcome stands.
  private takePenalty(tick: number, side: TeamSide, attempt = 1): void {
    const candidates = this.players.filter((p) => p.side === side && p.input.position !== "GK");
    candidates.sort(
      (a, b) => (b.input.attributes.penalty_taking ?? 10) - (a.input.attributes.penalty_taking ?? 10),
    );
    const taker = candidates[0];
    const gk = this.opponentGk(side);
    if (!taker || !gk) return;
    const gx = this.goalX(side);
    const spotX = side === "home" ? 99 : 11;
    const spotY = 34;
    taker.x = spotX;
    taker.y = spotY;
    taker.vx = 0;
    taker.vy = 0;
    this.resetL8State(taker); // L8 §4.1: penalty setup is a placement
    gk.x = gx;
    gk.y = 34;
    gk.vx = 0;
    gk.vy = 0;
    this.resetL8State(gk); // L8 §4.1: penalty setup is a placement
    gk.gkState = "Standing";
    const boxEdgeX = side === "home" ? 93.5 : 16.5;
    const inward = side === "home" ? -1 : 1; // toward midfield
    for (const p of this.players) {
      if (p === taker || p === gk) continue;
      if (side === "home" ? p.x > boxEdgeX : p.x < boxEdgeX) {
        p.x = boxEdgeX + inward * 1; // 92.5 / 17.5, just outside
      }
      const d = dist(p.x, p.y, spotX, spotY);
      if (d < 9.15) {
        const dd = d || 1;
        p.x = spotX + ((p.x - spotX) / dd) * 10.15;
        p.y = clamp(spotY + ((p.y - spotY) / dd) * 10.15, 0, PITCH_WIDTH);
        // Defensive guard (never binds: the push moves away from
        // the spot, i.e. toward midfield, i.e. out of the box).
        if (side === "home") p.x = Math.min(p.x, 92.5);
        else p.x = Math.max(p.x, 17.5);
      }
      p.vx = 0;
      p.vy = 0;
      this.resetL8State(p); // L8 §4.1: penalty setup is a placement
    }
    // Kick-time rolls from REAL attributes (penalty.ts).
    const pOnTarget = penaltyPOnTarget(taker.input.attributes.penalty_taking ?? 10);
    const correctProb = penaltyCorrectSideProb(this.attr(gk, "anticipation"));
    const saveProb = penaltySaveProb(this.attr(gk, "handling"));
    const xg = penaltyXg(pOnTarget, correctProb, saveProb);
    const placement = penaltyPlacementSide(this.rng.next());
    const dive = penaltyDiveSide(placement, correctProb, this.rng.next(), this.rng.next());
    const onTarget = this.rng.chance(pOnTarget);
    const gkEarly = penaltyGkEarlyLeave(this.rng.next());
    // A missed penalty goes WIDE (past the post on the placement
    // side; a centre miss goes wide either side) — not at the
    // placement target (which sits inside the goal mouth).
    const targetY = onTarget
      ? penaltySideY(placement)
      : placement === "L" ? 28 : placement === "R" ? 40 : this.rng.chance(0.5) ? 28 : 40;
    this.emit(tick, "penalty", side, taker.input.name, `attempt ${attempt} placement=${placement} dive=${dive} onTarget=${onTarget} gkEarly=${gkEarly}`, xg, { expectation: xg });
    this.launchFlight("shot", spotX, spotY, gx, targetY, SHOT_SPEED_M_S, 12, tick, {
      shooter: taker,
      shotSide: side,
      shotXg: xg,
      shotGoalDetail: "penalty",
      penalty: true,
      penaltyTaker: taker,
      penaltyGk: gk,
      penaltyPlacement: placement,
      penaltyDive: dive,
      penaltyTargetY: targetY,
      penaltyDiveY: penaltySideY(dive),
      penaltyOnTarget: onTarget,
      penaltySaveProb: saveProb,
      penaltyXg: xg,
      penaltyGkEarly: gkEarly,
      penaltyAttempt: attempt,
      penaltyAttackerEnc: false,
      penaltyDefenderEnc: false,
    });
  }

  // Slice 2, item 4: penalty arrival. Outcome first (off-target
  // -> miss; on-target + wrong dive -> goal; on-target + right
  // dive -> save roll (saved -> caught or parried; not saved ->
  // goal)), then the retake rule (kick-time flags + outcome,
  // cap 2 attempts). A retaken kick's outcome is VOID: its shot
  // event still emits (auditable) but with NO flag — a voided
  // kick has no counted outcome (file 54) — and the retake's
  // own penalty + shot events carry the count.
  private resolvePenaltyFlight(tick: number, f: Flight): void {
    const side = f.shotSide!;
    const taker = f.penaltyTaker!;
    const gk = f.penaltyGk!;
    const defSide: TeamSide = side === "home" ? "away" : "home";
    let goal = false;
    let saved = false;
    let parried = false;
    if (!f.penaltyOnTarget) {
      goal = false;
    } else if (f.penaltyDive !== f.penaltyPlacement) {
      goal = true;
    } else {
      saved = this.rng.chance(f.penaltySaveProb!);
      if (saved) {
        parried = !this.rng.chance(gkCatchProb(this.attr(gk, "handling")));
      } else {
        goal = true;
      }
    }
    const retake =
      f.penaltyAttempt! < 2 &&
      ((f.penaltyAttackerEnc && goal) ||
        (f.penaltyDefenderEnc && !goal) ||
        (f.penaltyGkEarly && !goal));
    if (retake) {
      this.emit(tick, "shot", side, taker.input.name, `penalty placement=${f.penaltyPlacement} dive=${f.penaltyDive} onTarget=${f.penaltyOnTarget} targetY=${f.penaltyTargetY} retaken (void)`, f.penaltyXg, { distance: 11, expectation: f.penaltyXg });
      this.takePenalty(tick, side, f.penaltyAttempt! + 1);
      return;
    }
    const detail = `penalty placement=${f.penaltyPlacement} dive=${f.penaltyDive} onTarget=${f.penaltyOnTarget} targetY=${f.penaltyTargetY}` + (saved ? ` saveProb=${f.penaltySaveProb!.toFixed(2)}` : "");
    this.emit(tick, "shot", side, taker.input.name, detail, f.penaltyXg, { distance: 11, expectation: f.penaltyXg, outcomeFlag: goal ? "success" : "failed" });
    if (goal) {
      if (side === "home") this.scoreHome++;
      else this.scoreAway++;
      this.emit(tick, "goal", side, taker.input.name, "penalty");
      this.kickoff(tick, side === "home" ? "away" : "home");
      return;
    }
    if (saved) {
      gk.saves += 1;
      gk.gkState = "Standing";
      if (!parried) {
        this.gkCatchSave(tick, gk, f.penaltySaveProb!);
      } else {
        gk.savesParried += 1;
        this.emit(tick, "save", gk.side, gk.input.name, `parried penalty saveProb=${f.penaltySaveProb!.toFixed(2)}`, undefined, { expectation: f.penaltySaveProb, outcomeFlag: "success" });
        this.startLooseBall(tick, "parried save");
      }
      return;
    }
    this.takeGoalKick(tick, defSide, f.penaltyTargetY!, `after penalty missed by ${taker.input.name}`);
  }

  // Stage G: direct free kick that actually shoots (instant-style,
  // like corners/penalties — set pieces are a separate MODE from
  // open-play flight; a flight-based FK with curl via Magnus is a
  // future step, not claimed here). Fired from the foul branch
  // when the foul spot is within 30 m of the attacked goal.
  // Taker = best long_shots: free_kick_taking is BLANK in the
  // fixture (see stat-provenance.ts), so long_shots is the
  // documented proxy — never presented as free_kick_taking.
  // xG uses the LONG-shot scale (distance-based, 0.10): an FK at
  // 20-30 m converts like a long shot, not a box shot. The wall
  // is approximated by nearest-opponent pressure (no wall
  // formation is modelled — stated simplification). On-target
  // shots face the GK contest at the GK's CURRENT position
  // (instant-style, like headers); a parried FK rebounds in play
  // (Take Ball window, secondBall = true — the detail prefix
  // matches the open-play parry so the second-ball identity in
  // sim.test.ts holds); an off-target FK goes for a goal kick
  // (sibling slice-1 event + possession flip; placement is
  // slice 2's job, not done here).
  // Slice 2, item 5 (file 72): direct free kick as flight with
  // Magnus, replacing the instant GK contest (Stage G). Keeps:
  // taker = best long_shots (free_kick_taking is BLANK —
  // documented proxy, same as Stage G); pOnTarget (0.30 +
  // longSkill x 0.40) x (1 - pressure x 0.3) clamped [0.20,0.70];
  // FK xG scale 0.10; shot detail prefix "free kick from" (the
  // set-pieces test asserts it). New: the taker is PLACED at the
  // foul spot (restart placement, GKs excluded — they stay in
  // goal); a wall of up to 3 nearest opponents (GK excluded) is
  // placed on the spot->goal-centre line at 9.15 m, spaced 1 m,
  // centred, and holds during the flight; the ball launches as
  // a shot flight (freekickLaunch via freekick.ts: speed 25,
  // elevation 10 + technique/20 x 12 (REAL technique), spin
  // technique/20 x MAX_SPIN toward the target side) aimed offset
  // by the bend estimate so the curled ball lands on its
  // intended target (goal mouth if on-target, wide if not).
  // The wall check (advanceFlight) blocks low, central balls;
  // balls over or around the wall continue to the normal shot-v2
  // arrival (target block check + GK contest at the GK's arrival
  // position — the saveProb moves from the shot detail (instant
  // style) to the save event (like open-play shots)). 2D limit
  // (pre-existing, same as open-play shots): no "over the bar" —
  // high arcs still resolve by the kick roll.
  private takeFreeKick(tick: number, side: TeamSide, fx: number, fy: number): void {
    const candidates = this.players.filter((p) => p.side === side && p.input.position !== "GK");
    candidates.sort(
      (a, b) => (b.input.attributes.long_shots ?? 10) - (a.input.attributes.long_shots ?? 10),
    );
    const taker = candidates[0];
    if (!taker) return;
    taker.x = fx;
    taker.y = fy;
    taker.vx = 0;
    taker.vy = 0;
    this.resetL8State(taker); // L8 §4.1: free-kick setup is a placement
    const gx = this.goalX(side);
    const fkDist = dist(fx, fy, gx, PITCH_WIDTH / 2);
    const angle = (2 * Math.atan(3.66 / Math.max(fkDist, 1)) * 180) / Math.PI;
    const near = this.nearestOpponent(taker);
    const pressure = near ? clamp(1 - near.distance / 20, 0, 1) : 0;
    const q = shotQualityEst(fkDist, angle, pressure);
    const fkXg = q * 0.10;
    const longSkill = (taker.input.attributes.long_shots ?? 10) / 20;
    const pOnTarget = clamp((0.30 + longSkill * 0.40) * (1 - pressure * 0.3), 0.20, 0.70);
    const onTarget = this.rng.chance(pOnTarget);
    const targetY = onTarget
      ? PITCH_WIDTH / 2 + this.rng.range(-3, 3)
      : PITCH_WIDTH / 2 + (this.rng.chance(0.5) ? -1 : 1) * this.rng.range(4.5, 9);
    // Wall: up to 3 nearest opponents (GK excluded) on the
    // spot->goal-centre line at 9.15 m, spaced 1 m, centred.
    const wallCands = this.players
      .filter((p) => p.side !== side && p.input.position !== "GK")
      .sort((a, b) => dist(a.x, a.y, fx, fy) - dist(b.x, b.y, fx, fy))
      .slice(0, 3);
    const wdx = gx - fx;
    const wdy = PITCH_WIDTH / 2 - fy;
    const wlen = Math.hypot(wdx, wdy) || 1;
    const wux = wdx / wlen;
    const wuy = wdy / wlen;
    const wpx = -wuy;
    const wpy = wux;
    const wcx = fx + wux * 9.15;
    const wcy = fy + wuy * 9.15;
    const n = wallCands.length;
    wallCands.forEach((p, i) => {
      const off = (i - (n - 1) / 2) * 1;
      p.x = wcx + wpx * off;
      p.y = clamp(wcy + wpy * off, 0, PITCH_WIDTH);
      p.vx = 0;
      p.vy = 0;
      this.resetL8State(p); // L8 §4.1: wall setup is a placement
    });
    // Solid-wall simplification (documented): the wall counts
    // as a barrier of half-span (n-1)/2 + 0.5 (players + gaps) —
    // no gap modelling (a ball through a 0.5 m gap between wall
    // players still counts as blocked).
    const halfSpan = (n - 1) / 2 + 0.5;
    // Curl: aim offset against the bend (ball-physics: +spin
    // bends toward +perp) so the ball lands on the intended
    // target instead of bending past it.
    const technique = taker.input.attributes.technique ?? 10;
    const curlDir = fkCurlDir(side, fy, targetY);
    const launch = fkLaunch(technique, curlDir);
    const bend = fkBend(launch.spin, launch.speed, fkDist);
    const tdx = gx - fx;
    const tdy = targetY - fy;
    const tlen = Math.hypot(tdx, tdy) || 1;
    const tpx = -tdy / tlen;
    const tpy = tdx / tlen;
    const bendSign = launch.spin >= 0 ? 1 : -1;
    const aimX = gx - tpx * bend * bendSign;
    const aimY = targetY - tpy * bend * bendSign;
    this.launchFlight("shot", fx, fy, gx, targetY, launch.speed, launch.elevationDeg, tick, {
      shooter: taker,
      shotSide: side,
      shotXg: fkXg,
      shotDetail: `free kick from ${fkDist.toFixed(0)}m pOnTarget=${pOnTarget.toFixed(2)} onTarget=${onTarget}`,
      shotDistance: Math.round(fkDist * 10) / 10,
      shotNearestDef: near ? Math.round(near.distance * 10) / 10 : undefined,
      shotGoalDetail: "free kick",
      shotOnTarget: onTarget,
      shotPOnTarget: pOnTarget,
      shotComingOut: false,
      aimX,
      aimY,
      spin: launch.spin,
      fkWall: { cx: wcx, cy: wcy, halfSpan, players: wallCands },
      fkWallChecked: false,
    });
  }

  // Group 3: corner routine. Best crossing player on the attacking
  // side delivers; a header shot follows, decided by heading +
  // jumping vs GK rating. Returns true if a goal was scored.
  // Slice 2, item 3 (file 72): corner as flight + position
  // contest, replacing the instant header. Award: the best
  // crosser (GKs excluded — they stay in goal) walks to the
  // corner arc (the arc on the side the ball went out — the exit
  // path clamps ballY to 0/68 — or the nearest touchline for 8s
  // corners, where the ball sits in the box); opponents stay
  // 9.15 m away until the kick (Law 17). At pickup, the taker
  // launches a flight to one of three zones (pickupRestart) and
  // the arrival contest (resolveCornerFlight) decides it.
  // Returns false at kick time — flight corners resolve
  // asynchronously, and all 5 callers ignore the return.
  private takeCorner(tick: number, side: TeamSide): boolean {
    const candidates = this.players.filter((p) => p.side === side && p.input.position !== "GK");
    candidates.sort(
      (a, b) => (b.input.attributes.crossing ?? 10) - (a.input.attributes.crossing ?? 10),
    );
    const taker = candidates[0];
    if (!taker) return false;
    const cornerX = this.goalX(side);
    const cornerY = this.ballY < 34 ? 0 : 68;
    // Slice 2 (corner-setup fix): pick the delivery zone NOW
    // (corner.ts, uniform thirds), so box players take box
    // positions during the taker's walk instead of chasing a 2 s
    // flight from 20-40 m out. The same zone is used at launch
    // (pickupRestart).
    const zone = pickCornerZone(this.rng.next(), side, cornerY);
    this.startRestart(tick, "corner", "corner", side, cornerX, cornerY, taker, "corner kick", zone);
    return false;
  }

  // Slice 2, item 3: corner arrival contest. Everyone within
  // the corner.ts contest radius (3.5 m) of the delivery zone contests it — outfield:
  // (heading + jumping_reach)/40 + RNG x 0.3 (both REAL fixture
  // attributes); GK: (aerial_reach + handling)/40 + RNG x 0.3.
  // 2D proximity contest: the ball's height is tracked but does
  // not gate it (documented approximation, same as open-play
  // headers). Outcomes: GK wins -> GK catches (gkCatchSave);
  // defender wins -> clearance event + ball at feet (no second
  // ball — a clearance is not a rebound); attacker wins -> the
  // old instant header's shot resolution at the winner (same
  // accuracy roll, same xG scale 0.22, same GK contest at the
  // GK's arrival position, same shot-event detail shape, so the
  // pipeline and the second-ball identity keep working);
  // nobody -> the ball drops loose in the box (restart
  // continuation, NOT a second ball).
  private resolveCornerFlight(tick: number, f: Flight): void {
    const side = f.cornerSide!;
    const gx = this.goalX(side);
    const defSide: TeamSide = side === "home" ? "away" : "home";
    let best: SimPlayer | null = null;
    let bestScore = -Infinity;
    // Slice 2 (corner-contest fix): the contest radius is the
    // corner.ts aerial-duel zone (3.5 m, not 2.5 m). At 2.5 m the
    // flight (2 s) plus jog left everyone just short — measured
    // 0 header shots from 12 corners.
    for (const p of this.players) {
      if (dist(p.x, p.y, f.targetX, f.targetY) >= CORNER_CONTEST_RADIUS_M) continue;
      const score = cornerContestScore(p.input.attributes, p.input.position === "GK", this.rng.next());
      if (score > bestScore) {
        bestScore = score;
        best = p;
      }
    }
    if (!best) {
      this.startLooseBall(tick, "corner");
      return;
    }
    if (best.side === defSide && best.input.position === "GK") {
      best.saves += 1;
      best.gkState = "Standing";
      // Expectation approximation (documented): the corner-catch
      // probability is not calibrated — the contest score,
      // clamped to [0,1], stands in so the save event keeps the
      // GK counter identity (saves = save events, gk.test.ts).
      this.gkCatchSave(tick, best, clamp(bestScore, 0, 1));
      return;
    }
    if (best.side === defSide) {
      this.emit(tick, "clearance", defSide, best.input.name, "corner cleared");
      this.closeSequence(tick);
      this.carrier = best;
      this.possession = defSide;
      this.ballX = best.x;
      this.ballY = best.y;
      best.receiptTick = tick;
      best.receiptX = best.x;
      best.receiptY = best.y;
      this.openSequence(tick, defSide);
      this.emit(tick, "possession_change", defSide, best.input.name, "corner cleared");
      return;
    }
    const head = ((best.input.attributes.heading ?? 10) + (best.input.attributes.jumping_reach ?? 10)) / 40;
    const targetNear = this.nearestOpponent(best);
    const headerDist = dist(best.x, best.y, gx, PITCH_WIDTH / 2);
    const pressureH = targetNear ? clamp(1 - targetNear.distance / 20, 0, 1) : 0;
    const qHeader = shotQualityEst(headerDist, 45, pressureH);
    const headerXg = qHeader * 0.22;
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
    } else if (onTargetHeader && !gkH) {
      // No GK to save it (unreachable 11v11 — the old code fell
      // through to a goal kick here, fixed while rewriting).
      headerGoal = true;
    }
    this.emit(tick, "shot", side, best.input.name, `header from corner pOnTarget=${pOnTargetHeader.toFixed(2)} onTarget=${onTargetHeader}` + (headerSaveProb !== undefined ? ` saveProb=${headerSaveProb.toFixed(2)}` : ""), headerXg, { distance: Math.round(headerDist * 10) / 10, nearestDef: targetNear ? Math.round(targetNear.distance * 10) / 10 : undefined, expectation: headerXg, outcomeFlag: headerGoal ? "success" : "failed" });
    if (headerGoal) {
      if (side === "home") this.scoreHome++;
      else this.scoreAway++;
      this.emit(tick, "goal", side, best.input.name, "header from corner");
      this.kickoff(tick, side === "home" ? "away" : "home");
      return;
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
      return;
    }
    this.takeGoalKick(tick, defSide, headerTy, "after header off target");
  }

  // Slice 2, item 1 (file 72): goal kick as its own action.
  // The GK takes the ball from the goal area (5.5 m off the line,
  // y near the exit side, clamped inside the box) and distributes
  // via decide(); opponents stay outside the penalty box until
  // the kick (restartRestriction), and the receiver of the GK's
  // distribution cannot be offside (Law 11 exception, via
  // restartDelivery). Replaces the slice-1 possession flip at
  // all four goal-kick sites (pass-out, shot off target, FK off
  // target, header off target).
  // Slice 2, item 2 (file 72): throw-in as its own action.
  // The nearest outfield player of the benefiting side walks to
  // the touchline spot (GKs do not take throw-ins — they stay in
  // goal) and delivers a pass: the throw itself is abstracted as
  // a pass (no throw animation exists in the sim — documented,
  // not hidden). Opponents must stay 2 m away until delivery
  // (Law 15), the receiver cannot be offside from the throw
  // (Law 11 exception), and no goal can be scored directly
  // (noShot), all enforced by the restart states.
  // Double-touch (thrower touching again before another player)
  // is unmodelled but unreachable: a pass either reaches a
  // teammate or is intercepted / goes out — it never rebounds
  // untouched to the thrower.
  private takeThrowIn(tick: number, side: TeamSide, spotX: number, spotY: number, detail: string): void {
    const candidates = this.players.filter((p) => p.side === side && p.input.position !== "GK");
    const idx = nearestCandidateIndex(candidates, spotX, spotY);
    if (idx < 0) {
      this.changePossession(tick, "throw_in");
      return;
    }
    this.startRestart(tick, "throw_in", "throw_in", side, clamp(spotX, 0, PITCH_LENGTH), clamp(spotY, 0, PITCH_WIDTH), candidates[idx], detail);
  }

  // Slice 2, item 6a (Law 11/13): indirect free kick as its own
  // action. The nearest outfield defender of the benefiting side
  // walks to the offence spot (GKs excluded — they stay in
  // goal); opponents stay 9.15 m away until delivery; the taker
  // cannot shoot before passing (noShot, Law 13) and the
  // delivery is NOT offside-exempt (Law 11 exempts only goal
  // kicks, throw-ins and corners — indirect FKs are not
  // exempt). Fouls stay direct (slice 1); offside is the only
  // indirect source in this round (dangerous play / GK offences
  // are not modelled).
  private takeIndirectFreeKick(tick: number, side: TeamSide, spotX: number, spotY: number, detail: string): void {
    const candidates = this.players.filter((p) => p.side === side && p.input.position !== "GK");
    const idx = nearestCandidateIndex(candidates, spotX, spotY);
    if (idx < 0) {
      this.changePossession(tick, "indirect free kick");
      return;
    }
    this.startRestart(tick, "indirect_fk", "free_kick", side, clamp(spotX, 0, PITCH_LENGTH), clamp(spotY, 0, PITCH_WIDTH), candidates[idx], detail);
  }

  // Slice 2, item 6b (Law 8): dropped ball. The drop spot is the
  // BALL's position when play stopped (not the injury spot —
  // the file-72 sketch said injury spot, corrected here to Law
  // 8: the ball is dropped where it was when play stopped). If
  // that spot is inside a penalty area, the ball goes to that
  // area's defending GK; otherwise to the nearest player of the
  // possession side (last-touch side). Pending walk (4 m
  // retreat for opponents), then live at pickup (no restriction,
  // no delivery flags — the taker plays on as in open play).
  private takeDroppedBall(tick: number, spotX: number, spotY: number, detail: string): void {
    const inHomeBox = spotX < 16.5 && spotY > 13.84 && spotY < 54.16;
    const inAwayBox = spotX > 93.5 && spotY > 13.84 && spotY < 54.16;
    let side: TeamSide;
    let taker: SimPlayer | undefined;
    if (inHomeBox) {
      side = "home";
      taker = this.players.find((p) => p.side === "home" && p.input.position === "GK");
    } else if (inAwayBox) {
      side = "away";
      taker = this.players.find((p) => p.side === "away" && p.input.position === "GK");
    } else {
      side = this.possession;
      const candidates = this.players.filter((p) => p.side === side);
      const idx = nearestCandidateIndex(candidates, spotX, spotY);
      taker = idx < 0 ? undefined : candidates[idx];
    }
    if (!taker) return; // cannot happen 11v11
    this.startRestart(tick, "dropped_ball", "dropped_ball", side, spotX, spotY, taker, detail);
  }

  private takeGoalKick(tick: number, side: TeamSide, spotY: number, detail: string): void {
    const gk = this.players.find((p) => p.side === side && p.input.position === "GK");
    if (!gk) {
      // Cannot happen 11v11; fall back to a flip rather than
      // stalling with no carrier (possession here is always the
      // attacking side, so the flip lands on the right side).
      this.changePossession(tick, "goal kick");
      return;
    }
    const spot = goalKickSpot(side, spotY);
    this.startRestart(tick, "goal_kick", "goal_kick", side, spot.x, spot.y, gk, detail);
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

  // Slice 2 restart infrastructure (file 71/72): restarts are real
  // ACTIONS, not possession flips. A restart has three phases:
  // (1) PLACEMENT — the ball is placed dead at the restart spot
  // (goal area / touchline / offence spot / stoppage spot) and the
  // taker walks to it if not already there (restartPending);
  // (2) HOLD — the taker holds the dead ball while opponents
  // respect the Law distance (restartRestriction: goal kick =
  // opponents outside the penalty box until kicked; throw-in =
  // opponents 2 m from the thrower until thrown; indirect FK =
  // opponents 9.15 m from the spot until kicked; dropped ball has
  // no hold phase — the ball is live at pickup);
  // (3) DELIVERY — the taker's first pass (restartDelivery): a
  // throw-in delivery cannot score directly (Law 15) and an
  // indirect-FK delivery cannot score directly (Law 13), so the
  // taker cannot shoot before passing (noShot); a goal-kick or
  // throw-in delivery cannot be offside (Law 11 exception —
  // corners share it, but corner deliveries are flights, so they
  // bypass decide()'s offside check on their own; indirect FKs
  // are NOT exempt). Restrictions end at delivery (launchFlight)
  // or on any possession change. No player ever teleports: the
  // taker walks to the spot, the ball sits dead until pickup.
  private restartPending: {
    kind: "goal_kick" | "throw_in" | "indirect_fk" | "dropped_ball" | "corner";
    side: TeamSide; x: number; y: number; taker: SimPlayer;
    // Slice 2 (corner-setup fix): the delivery zone, picked at
    // award time so box players can take box positions during
    // the taker's walk (not just chase during the 2 s flight).
    cornerZone?: { x: number; y: number };
    // ORBIT (DESIGN-ORBIT §4.2): watchdog state — tick the pending
    // state opened (set in startRestart) and whether the walk
    // latch has fired (set in step(), dies with the pending state).
    sinceTick: number;
    watchdogWalk: boolean;
  } | null = null;
  private restartRestriction: {
    kind: "goal_kick" | "throw_in" | "indirect_fk";
    side: TeamSide; taker: SimPlayer; x: number; y: number;
  } | null = null;
  private restartDelivery: {
    taker: SimPlayer; noShot: boolean; offsideExempt: boolean;
  } | null = null;

  // Restricted zone for a restart: opponents inside it retreat
  // (movement override) instead of pressing or marking.
  private restartZoneRadius(kind: string, side: TeamSide): number | "box" {
    if (kind === "goal_kick") return "box";
    if (kind === "throw_in") return 2;
    if (kind === "indirect_fk") return 9.15;
    if (kind === "corner") return 9.15; // Law 17: opponents 9.15 m from the corner arc
    return 4; // dropped ball: Law 8, all others 4 m away
  }

  private inRestartZone(p: SimPlayer, kind: string, side: TeamSide, x: number, y: number): boolean {
    const r = this.restartZoneRadius(kind, side);
    if (r === "box") {
      return side === "home" ? p.x < 16.5 : p.x > 93.5;
    }
    return dist(p.x, p.y, x, y) < r;
  }

  private retreatTarget(p: SimPlayer, kind: string, side: TeamSide, x: number, y: number, taker: SimPlayer): [number, number] {
    const r = this.restartZoneRadius(kind, side);
    if (r === "box") {
      return [side === "home" ? 17.5 : 92.5, p.y];
    }
    const d = dist(p.x, p.y, x, y);
    let ux: number;
    let uy: number;
    if (d < 0.5) {
      // ORBIT (DESIGN-ORBIT §4.3): degenerate case — the opponent
      // stands (almost) on the dead ball, so the direction from the
      // spot to the opponent is dominated by sub-metre noise and the
      // old `|| 1` fallback sent the target back onto the spot
      // itself. Use the direction AWAY from the taker instead.
      // Threshold 0.5 m: below it the true direction is noise;
      // above it the true direction is kept.
      const dTaker = dist(taker.x, taker.y, x, y);
      if (dTaker < 0.5) {
        // Taker is on the spot too — fall back to the pitch centre:
        // unit = normalize(sign(55 − x), sign(34 − y)); (0, 0)
        // guard (spot exactly at centre (55, 34)) → (1, 0). The
        // centre direction never degenerates at any corner (e.g.
        // spot (0, 68) → unit ≈ (0.71, −0.71), target ≈ (7.2, 60.8)).
        let cx = Math.sign(PITCH_LENGTH / 2 - x);
        let cy = Math.sign(PITCH_WIDTH / 2 - y);
        if (cx === 0 && cy === 0) { cx = 1; cy = 0; }
        const len = Math.hypot(cx, cy);
        ux = cx / len;
        uy = cy / len;
      } else {
        ux = (x - taker.x) / dTaker;
        uy = (y - taker.y) / dTaker;
      }
    } else {
      ux = (p.x - x) / d;
      uy = (p.y - y) / d;
    }
    return [clamp(x + ux * (r + 1), 0, PITCH_LENGTH), clamp(y + uy * (r + 1), 0, PITCH_WIDTH)];
  }

  private clearRestartStates(): void {
    this.restartPending = null;
    this.restartRestriction = null;
    this.restartDelivery = null;
  }

  // Shared restart start: emit the restart event, place the dead
  // ball, open the benefiting side's sequence, and either pick up
  // immediately (taker already at the spot) or open a pending walk.
  // eventType is the Law restart type (goal_kick/throw_in/
  // free_kick/dropped_ball); the caller supplies the detail.
  private startRestart(
    tick: number,
    kind: "goal_kick" | "throw_in" | "indirect_fk" | "dropped_ball" | "corner",
    eventType: string,
    side: TeamSide,
    x: number,
    y: number,
    taker: SimPlayer,
    detail: string,
    cornerZone?: { x: number; y: number },
  ): void {
    this.clearRestartStates();
    this.closeSequence(tick);
    this.possession = side;
    this.openSequence(tick, side);
    this.lastPossessionTick = tick;
    this.ballX = clamp(x, 0, PITCH_LENGTH);
    this.ballY = clamp(y, 0, PITCH_WIDTH);
    this.emit(tick, eventType as never, side, taker.input.name, detail);
    this.emit(tick, "possession_change", side, taker.input.name, detail);
    if (dist(taker.x, taker.y, this.ballX, this.ballY) < 1.5) {
      this.pickupRestart(tick, kind, side, taker, cornerZone);
    } else {
      this.carrier = null;
      this.restartPending = { kind, side, x: this.ballX, y: this.ballY, taker, cornerZone, sinceTick: tick, watchdogWalk: false };
    }
  }

  // Pickup: the taker reaches the dead ball and holds it. Goal-kick
  // GKs hold (Holding Ball, distribute via decide()); throw-in and
  // indirect takers hold under restriction until they deliver.
  private pickupRestart(
    tick: number,
    kind: "goal_kick" | "throw_in" | "indirect_fk" | "dropped_ball" | "corner",
    side: TeamSide,
    taker: SimPlayer,
    cornerZone?: { x: number; y: number },
  ): void {
    // Read the stored zone BEFORE nulling the pending state.
    const zone = cornerZone ?? this.restartPending?.cornerZone;
    this.restartPending = null;
    if (kind === "corner") {
      // Slice 2, item 3 (setup fix): the taker kicks the corner
      // — no carrier pickup, the ball goes straight into a
      // flight toward the zone picked at AWARD time (takeCorner),
      // so it matches where box players positioned during the
      // walk. Fallback (defensive, should not happen): pick a
      // fresh random zone here.
      let zx: number;
      let zy: number;
      if (zone) { zx = zone.x; zy = zone.y; }
      else {
        // Defensive fallback (should not happen): the ball sits
        // at the arc, so its y IS the corner arc y.
        const fallback = pickCornerZone(this.rng.next(), side, this.ballY);
        zx = fallback.x;
        zy = fallback.y;
      }
      this.launchFlight("corner", this.ballX, this.ballY, zx, zy, 20, 30, tick, {
        cornerSide: side,
        cornerTaker: taker,
      });
      return;
    }
    this.carrier = taker;
    this.ballX = taker.x;
    this.ballY = taker.y;
    taker.receiptTick = tick;
    taker.receiptX = taker.x;
    taker.receiptY = taker.y;
    if (kind === "goal_kick") {
      taker.gkState = "Holding Ball";
      this.restartRestriction = { kind, side, taker, x: this.ballX, y: this.ballY };
      this.restartDelivery = { taker, noShot: false, offsideExempt: true };
    } else if (kind === "throw_in") {
      this.restartRestriction = { kind, side, taker, x: this.ballX, y: this.ballY };
      this.restartDelivery = { taker, noShot: true, offsideExempt: true };
    } else if (kind === "indirect_fk") {
      this.restartRestriction = { kind, side, taker, x: this.ballX, y: this.ballY };
      this.restartDelivery = { taker, noShot: true, offsideExempt: false };
    }
    // Dropped ball: live at pickup, no restriction, no delivery
    // flags — the taker plays on as in open play.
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
    // Slice 2: any live turnover ends a restart (defensive clear —
    // restart flows use startRestart's own bookkeeping, never this).
    this.clearRestartStates();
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
    // P1-CLK (§3(e)): a turnover ends live intents (the possession
    // they were issued under is gone); micro-decide re-issues.
    for (const p of this.players) {
      if (p.offBallIntent !== null) this.endIntent(p, "event-turnover");
    }
    // P1-SUB event-driven (DESIGN-P1 §2): turnover — the new carrier
    // and the 2 nearest opponents scan at once.
    if (this.carrier) {
      this.triggerScanNow(this.carrier, tick);
      const opps = this.players
        .filter((o) => o.side !== this.carrier!.side)
        .sort(
          (a, b) =>
            dist(a.x, a.y, this.ballX, this.ballY) -
            dist(b.x, b.y, this.ballX, this.ballY),
        );
      for (const o of opps.slice(0, 2)) this.triggerScanNow(o, tick);
    }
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
    // Line-hold (§6.2): runs still open at full time close as "open"
    // (endTick stays null — the run never ended inside the match).
    for (const e of this.runLog) {
      if (e.endTick === null) e.endReason = "open";
    }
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
        sprintTicks: p.sprintTicks, jogTicks: p.jogTicks, walkTicks: p.walkTicks,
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
      // Line-hold (§6.2): NEW fields only — events, snapshots,
      // playerMetrics and tactical above are untouched, so
      // timeline-export.ts runs unchanged.
      lineHold: {
        ...this.lineHoldRecorder.export(),
        predictions: this.lineHold.predictions,
      },
      runLog: this.runLog,
    };
  }
}

export type { PlayerState };
