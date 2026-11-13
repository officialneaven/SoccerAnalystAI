// Shared types for the sim core. Pure data, no DOM, no Three.js.
export type TeamSide = "home" | "away";

export interface Attributes {
  pace: number;
  acceleration: number;
  passing: number;
  vision: number;
  finishing: number;
  tackling: number;
  work_rate: number;
  stamina: number;
  decisions: number;
  // v0.7 foundation: FULL FM84 attribute set (52 fields), all optional
  // so old fixtures still load (sim defaults missing values to 10).
  // Source: engine/data/pl-players.json (1462 PL players, FM84).
  dribbling?: number;
  crossing?: number;
  heading?: number;
  long_shots?: number;
  marking?: number;
  off_the_ball?: number;
  anticipation?: number;
  positioning?: number;
  teamwork?: number;
  strength?: number;
  jumping_reach?: number;
  composure?: number;
  first_touch?: number;
  technique?: number;
  handling?: number;
  reflexes?: number;
  aerial_reach?: number;
  command_of_area?: number;
  one_on_ones?: number;
  penalty_taking?: number;
  communication?: number;
  kicking?: number;
  throwing?: number;
  flair?: number;
  corners?: number;
  long_throws?: number;
  eccentricity?: number;
  rushing_out?: number;
  punching?: number;
  free_kick_taking?: number;
  leadership?: number;
  dirtiness?: number;
  balance?: number;
  bravery?: number;
  consistency?: number;
  aggression?: number;
  agility?: number;
  important_matches?: number;
  injury_proneness?: number;
  versatility?: number;
  natural_fitness?: number;
  determination?: number;
  concentration?: number;
}

export interface TeamInstructions {
  // Group 2 (v0.6): all 0-1, default 0.5. Sakura's own versioned
  // parameters (FM instructions are proprietary, file 01 audit).
  lineHeight?: number; // 0 = deep, 1 = high defensive line
  pressIntensity?: number; // 0 = passive, 1 = aggressive press
  tempo?: number; // 0 = slow, 1 = fast decisions
  width?: number; // 0 = narrow, 1 = wide
}

export interface PlayerInput {
  name: string;
  position: string;
  ca: number;
  pa: number;
  age: number;
  attributes: Attributes;
  // Formation anchor in home orientation [x, y] (pitch 110x68, home
  // attacks x=110). Away mirrors x and y. Absent = position anchor.
  // Required for formations with duplicate positions (two DCs, two
  // AMCs), which previously shared one anchor and overlapped exactly.
  anchor?: [number, number];
}

export interface TeamInput {
  club: string;
  players: PlayerInput[]; // exactly 11, in formation order
  // Club strength index 0-100 (file 22, provisional). Absent = 1.0 factor.
  strength?: number;
  instructions?: TeamInstructions;
}

export interface MatchConfig {
  seed: number;
  matchDurationSeconds: number; // default quick match: 180
  ticksPerSecond: number; // fixed timestep: 30
  engineVersion: string;
  datasetVersion: string;
  tacticVersion: string;
  // Line-hold (DESIGN-LINE-HOLD-4231.md §6.2, B-21): pull gain g_pull.
  // BLANK in v1 — default 0 (no pull). Only the B-21 experiment script
  // passes a non-zero value; the shipped path never sets it.
  lineHoldGPull?: number;
}

export interface Manifest {
  seed: number;
  engineVersion: string;
  datasetVersion: string;
  tacticVersion: string;
  matchDurationSeconds: number;
  ticksPerSecond: number;
  totalTicks: number;
  homeClub: string;
  awayClub: string;
}

// Phase vocabulary (file 55/66): the play's phase, not a team's
// formation label. "build_up"/"progression"/"organised_attack" are the
// possessing team's thirds; "attacking_transition" = possession side
// regained <= 5 s ago; "defensive_transition" = the other side just
// regained; "organised_defence" = settled defending. The demo timeline
// (viewer-3d/demo-timeline.html) renders these via PHASE_VN.
export type PhaseLabel =
  | "build_up"
  | "progression"
  | "organised_attack"
  | "attacking_transition"
  | "defensive_transition"
  | "organised_defence";

export type EventType =
  | "kickoff"
  | "pass"
  | "pass_failed"
  | "shot"
  | "goal"
  | "tackle"
  | "foul"
  | "free_kick"
  | "corner"
  | "penalty"
  | "offside"
  | "yellow_card"
  | "second_yellow"
  | "red_card"
  | "injury"
  | "substitution"
  | "possession_change"
  | "second_ball"
  | "full_time"
  // 2026-10-31 implementation round (pillar 2, file 66 contract):
  | "save" // GK stops an on-target shot (catch or parry)
  | "block" // outfield defender blocks a shot mid-flight
  | "throw_in" // dead-ball restart from the touchline
  | "goal_kick" // dead-ball restart by the GK after a goal-line exit
  | "dropped_ball" // Law 8: play stopped (injury), ball dropped where it was (slice 2, item 6b)
  | "gk_8s_corner" // Law 12/17 2025/26: GK held ball >8s, corner to opponents (slice 1, file 71)
  | "take_ball" // loose-ball win (parry rebound, kickoff contest)
  | "clearance" // defender clears danger (corner cleared, goal-line)
  | "press" // close-press episode start (presser <= 10 m, file 34)
  | "carry"; // dribble-only decision (carrier keeps advancing)

export interface MatchEvent {
  tick: number;
  type: EventType;
  team: TeamSide | null;
  player: string | null;
  x: number;
  y: number;
  // Shot-only fields. xG here is the Sakura provisional shot_quality_est
  // (see modern-football/11-xg-calculation.md), NOT Opta xG.
  xg?: number;
  detail?: string;
  // Contract fields (file 51 + file 54), wired in sim event emits.
  // All optional: old events and pass_failed/goal events leave
  // inapplicable fields absent (BLANK), never invented.
  // xGoT is INTENTIONALLY absent: no post-shot model exists in
  // the sim, so no xGoT value may be written here (file 54: event
  // thiếu trường thì cờ BLANK, không suy từ proxy).
  distance?: number; // pass/shot distance in metres
  progressive?: boolean; // pass advanced >= 10 m toward goal
  underPressure?: boolean; // nearest opponent <= 3 m at pass time
  breaksPress?: boolean; // a pressing opponent within 10 m at pass time
  third?: "own" | "mid" | "final"; // carrier's third at pass time
  lineBroken?: boolean; // pass crossed >= 2 opponents (between >= 2)
  intoBox?: boolean; // pass target inside the box (x > 88, central)
  keypass?: boolean; // set retrospectively when a shot follows <= 90 ticks
  nearestDef?: number; // shot: nearest defender distance at shot time
  isCross?: boolean;
  completedToBox?: boolean; // cross only: reached a teammate in the box
  secondBallTrigger?: string; // second_ball only: what made the ball loose
  // Pillar-2 event contract (file 66, 2026-10-31 implementation round):
  // every event carries time + phase + source so the stats pipeline
  // can compute L0-L7, phase stats and file-54 flags from the stream
  // alone. Fields that do not apply stay ABSENT (BLANK, file 62) —
  // never 0, never a guessed value.
  tSec?: number; // match time in seconds (tick / ticksPerSecond)
  phase?: PhaseLabel; // play phase at emit time (file 55/66)
  source?: string; // always "engine" for sim events
  // File 54: an outcome flag is meaningful ONLY with its expectation
  // recorded alongside. outcomeFlag is therefore set ONLY where a
  // numeric expectation exists (pass kick prob, shot xG, tackle pWin,
  // penalty pScore, save prob). Events without an expectation carry
  // NO flag — a bare flag is forbidden.
  expectation?: number; // probability (or xG for shots) expected at the time
  outcomeFlag?: "success" | "failed"; // outcome vs expectation
  interceptedBy?: string; // pass_failed only: who cut the pass out
  // D4 (2026-11-01): lead point for pass/pass_failed, pitch metres.
  // All five pass_failed emits carry intendedX/Y (the lead aimed at),
  // falling back to targetX/Y only if intendedX/Y is absent — every
  // pass flight sets intendedX/Y, so the fallback does not trigger
  // for pass_failed in practice. Absent elsewhere.
  leadX?: number;
  leadY?: number;
  // D4 (2026-11-01): foul-only mechanism fields — the exact inputs
  // the foul-intent logic already computes at emit time. foulThird
  // is the FOULER's defensive third (low/mid/high) and is deliberately
  // NOT MatchEvent.third (carrier-attack thirds: own/mid/final) —
  // the two perspectives differ and must not share a field name.
  // All five are BLANK (absent) on every non-foul event.
  intent?: string; // foul only: counter-stop / dangerous-stop / buildup-stop / other
  foulThird?: "low" | "mid" | "high"; // foul only
  ticksSincePossession?: number; // foul only: ticks since last possession change
  chainPassCount?: number; // foul only: consecutive passes in current chain
  distToFoulerGoal?: number; // foul only: metres, ball to fouler's goal centre, 1dp
}

export interface PlayerState {
  name: string;
  position: string;
  side: TeamSide;
  x: number;
  y: number;
  // v0.7: energy and injury at snapshot time, for attrition analysis.
  energy?: number;
  injured?: boolean;
  // Pillar 3: GK/defender state at snapshot time (GK: Standing,
  // Preparing for Save, Diving, Coming Out, Holding Ball,
  // Distributing, Returning to Goal; defenders: Jockeying, Covering,
  // Marking, Guarding, Pressing). Only set where the sim actually
  // tracks a state — never a guessed label.
  state?: string;
  // Stage F: team-assigned structural role at snapshot time
  // (BuildUp/Progress/Attack/Press/HoldLine/Cover/Guard/Mark).
  // Role (assigned) vs state (executed) is the two-tier gap the
  // stats pipeline reads for role adherence.
  role?: string;
}

export interface Snapshot {
  tick: number;
  ballX: number;
  ballY: number;
  /** Ball height (m) during flight; grounded snapshots carry 0.11. */
  ballH?: number;
  carrier: string | null;
  possession: TeamSide;
  scoreHome: number;
  scoreAway: number;
  players: PlayerState[];
  /** Play phase at snapshot time (possession side's phase, file 55).
   * The timeline exporter reads this straight into frame phase. */
  phase?: PhaseLabel;
}

export interface PlayerMatchMetrics {
  name: string;
  position: string;
  side: TeamSide;
  distSprint: number; distJog: number; distWalk: number;
  // Stage I: effort ticks (one per player per tick in assignEffort).
  sprintTicks: number; jogTicks: number; walkTicks: number;
  distH1: number; distH2: number;
  pressDist: number; pressDistHigh: number; pressDistMid: number; pressDistLow: number;
  pressEpisodes: number;
  pressEffective: number; pressBypassed: number; pressSoloEpisodes: number; pressCoordinatedEpisodes: number;
  unforcedErrors: number; outOfShapeTicks: number;
  sprintToStealDist: number; sprintToStealCount: number;
  tacklesAttempted: number; tacklesWon: number;
  foulCounter: number; foulDangerous: number; foulBuildup: number; foulOther: number;
  foulThirdLow: number; foulThirdMid: number; foulThirdHigh: number;
  passThrough: number; passOneTouch: number; passShort: number; passLong: number; passCross: number; passNormal: number;
  progPass: number; lineBreakPass: number; keyPass: number; pressEscape: number; pressTurnover: number;
  finalThirdPass: number; intoBoxPass: number; cutbackPass: number;
  wideTackle: number; widePass: number; carryProg: number; carryProgCount: number;
  // 2026-10-31 round: GK + defending counters (pipeline GK link).
  saves: number; savesCaught: number; savesParried: number;
  blocks: number; takeBallWins: number;
  peakSpeedInstant: number; // max per-tick speed (m/s), Stage K
  energyEnd: number; injured: boolean;
}

export interface TacticalTeam {
  side: TeamSide;
  sequences: number; finalThirdEntries: number;
  avgBuildUpSec: number | null; avgSequenceSec: number | null;
  progPass: number; lineBreakPass: number; keyPass: number; pressEscape: number; pressTurnover: number;
  finalThirdPass: number; intoBoxPass: number; cutbackPass: number;
  widePass: number; wideTackle: number; carryProg: number; carryProgCount: number;
}

export interface MatchResult {
  manifest: Manifest;
  events: MatchEvent[];
  snapshots: Snapshot[]; // one per second (every 30 ticks) + final tick
  scoreHome: number;
  scoreAway: number;
  totalTicks: number;
  playerMetrics?: PlayerMatchMetrics[];
  tactical?: TacticalTeam[];
  // Line-hold (DESIGN-LINE-HOLD-4231.md §6.2): NEW in v1, additive only.
  // Shapes mirror engine/src/line-hold.ts (LineTransition / LineSample /
  // LineSummary / PhaseWarning / RestDefenceWarning / LinePrediction /
  // RunLogEntry) but are declared structurally here so types.ts stays
  // dependency-free.
  lineHold?: {
    transitions: Array<{ tick: number; team: TeamSide; line: string; from: string; to: string; triAreas: number[]; otherEdgesActive: boolean[] }>;
    samples: Array<{ tick: number; team: TeamSide; line: string; state: string; lenNow: number; lenPhaseStart: number; blank: boolean; frozen: boolean; triAreas: number[] }>;
    summaries: Array<{ tick: number; team: TeamSide; phase: PhaseLabel; counts: Record<string, number>; meanAbsE: number | null; blankLines: number }>;
    phaseWarnings: Array<{ tick: number; team: TeamSide; line: string; phase: PhaseLabel; areas: number[] }>;
    restDefenceWarnings: Array<{ tick: number; team: TeamSide; line: string; phase: PhaseLabel; from: string; to: string }>;
    summaryByPhase: Record<string, { cycles: number; transitions: number; breaks: number; p4b: number }>;
    predictions: Array<{ playerName: string; playerSide: TeamSide; kind: string; predictedAtTick: number; predictedEvent: string; eventTick: number | null; correct: boolean | null; leadTicks: number | null; note: string | null }>;
  };
  // Run log (§6.1, R3-01c + R4-02): one entry per off-ball run.
  runLog?: Array<{ playerName: string; playerSide: TeamSide; runKind: "m1" | "m2"; startTick: number; startX: number; startY: number; endTick: number | null; endX: number | null; endY: number | null; endReason: string | null }>;
}
