#!/usr/bin/env python3
"""DIAG-L5 instrumentation patcher (scratch builds ONLY — never the live engine).

Applies read-only diagnostic logging to a copy of engine/src/sim.ts:
- no RNG calls, no logic changes, no mutation of state the sim reads.
- only appends to diag-only arrays/fields and reads pure values.
Usage: instrument-diag-l5.py <scratch-sim.ts> <l5|pre>
"""
import sys

path, mode = sys.argv[1], sys.argv[2]
assert mode in ("l5", "pre"), mode
with open(path) as f:
    s = f.read()
orig = s
applied: list[str] = []


def rep(old: str, new: str, name: str) -> None:
    global s
    n = s.count(old)
    assert n == 1, f"{name}: anchor found {n}x (expected 1): {old[:90]!r}"
    s = s.replace(old, new, 1)
    applied.append(name)


# ---------- A. imports ----------
rep(
    """import {
  shouldClear,
  clearanceTarget,
  touchlineSpotY,
} from "./throwin.ts";""",
    """import {
  shouldClear,
  clearanceTarget,
  touchlineSpotY,
  BACK_LINE_POSITIONS,
  CLEAR_DEFENSIVE_THIRD_X,
  CLEAR_PRESS_DIST_M,
  CLEAR_SHAKY_PASS_P,
} from "./throwin.ts";""",
    "A1-throwin-constants",
)
if mode == "pre":
    rep(
        """} from "./throwin.ts";""",
        """} from "./throwin.ts";
import { secondLastAttackX } from "./offball.ts";""",
        "A2-pre-secondLast-import",
    )

# ---------- B. diag declarations ----------
rep(
    "  private snapshots: Snapshot[] = [];",
    """  private snapshots: Snapshot[] = [];
  // DIAG-L5 (scratch build only — read-only instrumentation, never in the live engine).
  private diagSLHome: number[] = [];
  private diagSLAway: number[] = [];
  private diagClearEvals: any[] = [];
  private diagOffFlags: any[] = [];
  private diagFlights: any[] = [];
  private diagCrossings: any[] = [];
  private diagShots: any[] = [];
  private diagDecides: any[] = [];
  private diagLastPossGain: { tick: number; reason: string; side: TeamSide } | null = null;""",
    "B-diag-declarations",
)

# ---------- C. per-tick second-last series ----------
rep(
    "    this.assignEffort();",
    """    this.assignEffort();
    // DIAG-L5 (scratch): per-tick second-last line for both attacking sides (read-only; pure).
    {
      const slH = secondLastAttackX(this.players.filter((o) => o.side === "away"), "home", PITCH_LENGTH);
      const slA = secondLastAttackX(this.players.filter((o) => o.side === "home"), "away", PITCH_LENGTH);
      this.diagSLHome.push(slH);
      this.diagSLAway.push(slA);
    }""",
    "C-sl-series",
)

# ---------- D. launchFlight: shot record + flight kick-time record ----------
rep(
    """    this.flight = f;
""",
    """    // DIAG-L5 (scratch): shot-launch record + pass-flight kick-time record (read-only).
    if (kind === "shot" && extra.shooter) {
      const sh = extra.shooter;
      const sd = (extra as any).shotDetail ?? "";
      const sgd = (extra as any).shotGoalDetail ?? "";
      this.diagShots.push({
        tick, shooter: sh.input.name, pos: sh.input.position, role: sh.teamRole,
        attackX: this.attackX(sh.side, sh.x),
        distToGoal: Math.hypot(sh.x - (sh.side === "home" ? PITCH_LENGTH : 0), sh.y - PITCH_WIDTH / 2),
        shotKind: (extra as any).penalty ? "penalty" : sd.startsWith("long shot") || sgd === "long shot" ? "long" : sd.startsWith("q=") ? "box" : sd.includes("header") ? "header" : "other",
        ticksSinceReceipt: tick - sh.receiptTick,
        receiptThrough: (sh as any).diagLastReceipt?.through ?? null,
        ticksSinceThrough: (sh as any).diagLastReceipt ? tick - (sh as any).diagLastReceipt.tick : null,
        shotDetail: sd,
      });
    }
    if (kind === "pass" && (extra as any).targetPlayer && !(extra as any).clearance) {
      const tp = (extra as any).targetPlayer as SimPlayer;
      const liveRun = (tp as any).runKind != null && (tp as any).runPossSide === this.possession && (tp as any).runCarrier === (extra as any).passer;
      const slK = secondLastAttackX(this.players.filter((o) => o.side !== tp.side), tp.side, PITCH_LENGTH);
      (f as any).diagF = {
        kickTick: tick, passer: (extra as any).passer?.input.name ?? null,
        receiver: tp.input.name, recvPos: tp.input.position, recvRole: tp.teamRole,
        recvX: tp.x, recvY: tp.y, recvVx: tp.vx, recvVy: tp.vy,
        recvPace: tp.input.attributes.pace ?? 10, recvEnergy: tp.energy, recvInjured: tp.injured,
        runKind: (tp as any).runKind ?? null, runSpeed: (tp as any).runSpeed ?? "jog", liveRun,
        branch: liveRun ? ((tp as any).diagRun?.branch ?? null) : null,
        leadX: targetX, leadY: targetY,
        leadDist: dist(tp.x, tp.y, targetX, targetY),
        attackXAtKick: tp.side === "home" ? tp.x : PITCH_LENGTH - tp.x,
        secondLastAtKick: slK,
        wallClampedAtKick: ((tp as any).diagClampTick ?? -1) === tick,
        recvPath0: tp.distanceCovered,
        passDist: (extra as any).passDist ?? null,
        targetPressure: (extra as any).targetPressure ?? null,
        effType: (extra as any).effType ?? null,
        sprintTicks: 0, jogTicks: 0, walkTicks: 0,
      };
    }
    this.flight = f;
""",
    "D-launchFlight-diag",
)

# ---------- E. flight effort counting ----------
rep(
    """      if (this.flight?.kind === "pass" && this.flight.targetPlayer === p) {
        tx = this.flight.targetX;
        ty = this.flight.targetY;""",
    """      if (this.flight?.kind === "pass" && this.flight.targetPlayer === p) {
        tx = this.flight.targetX;
        ty = this.flight.targetY;
        // DIAG-L5 (scratch): count receiver effort ticks during flight (read-only).
        {
          const df = (this.flight as any).diagF;
          if (df) {
            if (p.effort === "sprint") df.sprintTicks += 1;
            else if (p.effort === "jog") df.jogTicks += 1;
            else df.walkTicks += 1;
          }
        }""",
    "E-flight-effort-ticks",
)

# ---------- F. line-crossing tracker ----------
rep(
    """      if (!p.pressing) {
        const [ax2, ay2] = this.adjustedAnchor(p);
        if (dist(p.x, p.y, ax2, ay2) > 20) p.outOfShapeTicks += 1;
      }
    }
    // Loose-ball win check (after movement, before flight/decision""",
    """      if (!p.pressing) {
        const [ax2, ay2] = this.adjustedAnchor(p);
        if (dist(p.x, p.y, ax2, ay2) > 20) p.outOfShapeTicks += 1;
      }
    }
    // DIAG-L5 (scratch): line-crossing tracker — every false->true crossing of the offside line with context (read-only).
    {
      const slH = secondLastAttackX(this.players.filter((o) => o.side === "away"), "home", PITCH_LENGTH);
      const slA = secondLastAttackX(this.players.filter((o) => o.side === "home"), "away", PITCH_LENGTH);
      for (const p of this.players) {
        if (p.input.position === "GK") continue;
        const sl = p.side === "home" ? slH : slA;
        const ax = p.side === "home" ? p.x : PITCH_LENGTH - p.x;
        const beyond = ax > sl;
        if (beyond && !(p as any).diagPrevBeyond) {
          const liveRun = (p as any).diagRun as any;
          const rec = { tick, player: p.input.name, side: p.side, pos: p.input.position, role: p.teamRole, attackX: +ax.toFixed(2), secondLast: +sl.toFixed(2), margin: +(ax - sl).toFixed(2), duringFlight: this.flight?.kind === "pass" && this.flight.targetPlayer === p, runKind: (p as any).runKind ?? null, branch: liveRun?.branch ?? null, effort: p.effort };
          this.diagCrossings.push(rec);
          (p as any).diagLastCrossing = rec;
        }
        (p as any).diagPrevBeyond = beyond;
      }
    }
    // Loose-ball win check (after movement, before flight/decision""",
    "F-crossing-tracker",
)

# ---------- G. offside flag record ----------
rep(
    """      if (attackFrame(target) > 55 && attackFrame(target) > secondLast && !offsideExemptDelivery && this.rng.chance(0.25)) {
        this.emit(tick, "offside", c.side, target.input.name, `beyond line ${secondLast.toFixed(0)}m`);""",
    """      if (attackFrame(target) > 55 && attackFrame(target) > secondLast && !offsideExemptDelivery && this.rng.chance(0.25)) {
        // DIAG-L5 (scratch): capture the flag with run + crossing context (read-only snapshots).
        {
          const liveRun = (target as any).diagRun as any;
          const prevRuns = (((target as any).diagRunHist as any[]) ?? []).slice(-3).map((r: any) => ({ ...r }));
          const lastCross = (target as any).diagLastCrossing as any;
          this.diagOffFlags.push({
            tick, side: c.side, receiver: target.input.name, pos: target.input.position,
            role: target.teamRole, runKind: (target as any).runKind ?? null,
            attackX: attackFrame(target), secondLast, d: secondLast - attackFrame(target),
            liveRun: liveRun ? { ...liveRun } : null, prevRuns,
            lastCrossing: lastCross ? { ...lastCross } : null,
            backstopTick: (target as any).diagBackstopTick ?? null,
            clampTick: (target as any).diagClampTick ?? null,
          });
        }
        this.emit(tick, "offside", c.side, target.input.name, `beyond line ${secondLast.toFixed(0)}m`);""",
    "G-offside-flag",
)

# ---------- H. shouldClear eval record ----------
rep(
    """      const isRestartTaker = this.restartRestriction?.taker === c;
      if (shouldClear(c.input.position, aFrom, isRestartTaker, carrierNear?.distance ?? null, passProb)) {""",
    """      const isRestartTaker = this.restartRestriction?.taker === c;
      // DIAG-L5 (scratch): log every shouldClear evaluation with all inputs + possession source (read-only; shouldClear is pure).
      const scResult = shouldClear(c.input.position, aFrom, isRestartTaker, carrierNear?.distance ?? null, passProb);
      this.diagClearEvals.push({
        tick, carrier: c.input.name, pos: c.input.position, aFrom, isRestartTaker,
        nearDist: carrierNear?.distance ?? null, passProb,
        passDist, targetPressure, energy,
        cBackLine: BACK_LINE_POSITIONS.includes(c.input.position),
        cOwnThird: aFrom < CLEAR_DEFENSIVE_THIRD_X,
        cNotRestart: !isRestartTaker,
        cHasNear: carrierNear?.distance != null,
        cPressed: (carrierNear?.distance ?? Infinity) < CLEAR_PRESS_DIST_M,
        cShaky: passProb < CLEAR_SHAKY_PASS_P,
        result: scResult,
        possGainReason: this.diagLastPossGain?.reason ?? "kickoff",
        ticksSincePossGain: tick - (this.diagLastPossGain?.tick ?? 0),
      });
      if (scResult) {""",
    "H-clear-evals",
)

# ---------- I. flight finalize helper ----------
rep(
    "  private advanceFlight(tick: number): void {",
    """  // DIAG-L5 (scratch): finalize a pass-flight record into diagFlights.
  // Read-only w.r.t. sim state (only appends); nulls diagF so a flight
  // can never be finalized twice. ballX/ballY MUST be passed explicitly
  // by resolvePassFlight (the resolve position), because every branch
  // there mutates this.ballX/ballY afterwards.
  private diagFinalizeFlight(f: any, tick: number, outcome: string, recvDist?: number, ballX?: number, ballY?: number): void {
    const df = f?.diagF;
    if (!df) return;
    const tp = f.targetPlayer as SimPlayer | undefined;
    this.diagFlights.push({
      ...df,
      resolveTick: tick, flightTicks: tick - df.kickTick, outcome,
      recvDist: recvDist ?? null,
      ballX: ballX ?? this.ballX, ballY: ballY ?? this.ballY,
      recvX1: tp ? tp.x : null, recvY1: tp ? tp.y : null,  // resolve-time receiver pos (kick-time recvX/recvY in ...df must survive)
      recvPath1: tp ? tp.distanceCovered : null,
    });
    f.diagF = null;
  }

  private advanceFlight(tick: number): void {""",
    "I-finalize-helper",
)

# ---------- J. finalize calls ----------
rep(
    """          if (!this.restartPending && !this.restartRestriction) {
            this.flight = null;""",
    """          if (!this.restartPending && !this.restartRestriction) {
            if (this.flight) this.diagFinalizeFlight(this.flight, tick, "CANCELLED_INJURY");
            this.flight = null;""",
    "J1-injury-cancel",
)
rep(
    """        this.flight = null;
        resolved = true;
        if (y < 0 || y > PITCH_WIDTH) {""",
    """        if (this.flight) this.diagFinalizeFlight(this.flight, tick, "OOB");
        this.flight = null;
        resolved = true;
        if (y < 0 || y > PITCH_WIDTH) {""",
    "J2-oob",
)
rep(
    """  private resolvePassFlight(tick: number): void {
    const f = this.flight;
    if (!f) return;
    this.flight = null;""",
    """  private resolvePassFlight(tick: number): void {
    const f = this.flight;
    if (!f) return;
    this.flight = null;
    // DIAG-L5 (scratch): capture the resolve ball position BEFORE any branch mutates it.
    const resBallX = this.ballX;
    const resBallY = this.ballY;""",
    "J3-resolve-entry",
)
rep(
    """      this.emit(tick, "pass_failed", passer.side, passer.input.name, `to ${target.input.name} p=${(f.passProb ?? 0).toFixed(2)} err=${err.toFixed(1)}m`, undefined, { ...f.passTags, expectation: f.passProb, outcomeFlag: "failed", leadX: f.intendedX ?? f.targetX, leadY: f.intendedY ?? f.targetY });""",
    """      this.diagFinalizeFlight(f, tick, "KICK_FAILED", Math.hypot(resBallX - target.x, resBallY - target.y), resBallX, resBallY);
      this.emit(tick, "pass_failed", passer.side, passer.input.name, `to ${target.input.name} p=${(f.passProb ?? 0).toFixed(2)} err=${err.toFixed(1)}m`, undefined, { ...f.passTags, expectation: f.passProb, outcomeFlag: "failed", leadX: f.intendedX ?? f.targetX, leadY: f.intendedY ?? f.targetY });""",
    "J4a-kick-failed",
)
rep(
    """      this.emit(tick, "pass_failed", passer.side, passer.input.name, `to ${target.input.name} intercepted by ${oppNear.player.input.name}`, undefined, { ...f.passTags, expectation: f.passProb, outcomeFlag: "failed", interceptedBy: oppNear.player.input.name, leadX: f.intendedX ?? f.targetX, leadY: f.intendedY ?? f.targetY });""",
    """      this.diagFinalizeFlight(f, tick, "INTERCEPTED", recvDist, resBallX, resBallY);
      this.emit(tick, "pass_failed", passer.side, passer.input.name, `to ${target.input.name} intercepted by ${oppNear.player.input.name}`, undefined, { ...f.passTags, expectation: f.passProb, outcomeFlag: "failed", interceptedBy: oppNear.player.input.name, leadX: f.intendedX ?? f.targetX, leadY: f.intendedY ?? f.targetY });""",
    "J4b-intercepted",
)
rep(
    """      this.emit(tick, "pass_failed", passer.side, passer.input.name, `to ${target.input.name} receiver didn't reach landing`, undefined, { ...f.passTags, expectation: f.passProb, outcomeFlag: "failed", leadX: f.intendedX ?? f.targetX, leadY: f.intendedY ?? f.targetY });""",
    """      this.diagFinalizeFlight(f, tick, "NOT_REACHED", recvDist, resBallX, resBallY);
      this.emit(tick, "pass_failed", passer.side, passer.input.name, `to ${target.input.name} receiver didn't reach landing`, undefined, { ...f.passTags, expectation: f.passProb, outcomeFlag: "failed", leadX: f.intendedX ?? f.targetX, leadY: f.intendedY ?? f.targetY });""",
    "J4c-not-reached",
)
rep(
    """      this.emit(tick, "pass_failed", passer.side, passer.input.name, `to ${target.input.name} first touch lost (control=${controlProb.toFixed(2)} ready=${readiness.toFixed(2)})`, undefined, { ...f.passTags, expectation: f.passProb, outcomeFlag: "failed", leadX: f.intendedX ?? f.targetX, leadY: f.intendedY ?? f.targetY });""",
    """      this.diagFinalizeFlight(f, tick, "CONTROL_LOST", recvDist, resBallX, resBallY);
      this.emit(tick, "pass_failed", passer.side, passer.input.name, `to ${target.input.name} first touch lost (control=${controlProb.toFixed(2)} ready=${readiness.toFixed(2)})`, undefined, { ...f.passTags, expectation: f.passProb, outcomeFlag: "failed", leadX: f.intendedX ?? f.targetX, leadY: f.intendedY ?? f.targetY });""",
    "J4d-control-lost",
)
rep(
    """    this.lastPassEvent = this.emit(""",
    """    this.diagFinalizeFlight(f, tick, "SUCCESS", recvDist, resBallX, resBallY);
    // DIAG-L5 (scratch): receipt record for shot-context analysis (read-only).
    (target as any).diagLastReceipt = { tick, through: f.effType === "through" };
    this.lastPassEvent = this.emit(""",
    "J4e-success",
)
rep(
    """    this.emit(totalTicks, "full_time", null, null);""",
    """    if (this.flight) this.diagFinalizeFlight(this.flight, totalTicks, "UNRESOLVED_AT_FT");
    this.emit(totalTicks, "full_time", null, null);""",
    "J5-unresolved-at-ft",
)

# ---------- K. possession-gain tracking ----------
rep(
    """    this.carrier = candidates[0] ?? null;
    this.possession = newSide;""",
    """    this.carrier = candidates[0] ?? null;
    this.possession = newSide;
    // DIAG-L5 (scratch): last possession gain (read-only record).
    this.diagLastPossGain = { tick, reason: detail, side: newSide };""",
    "K1-changePossession",
)
rep(
    """    this.closeSequence(tick);
    this.carrier = null;
    this.possession = side;""",
    """    this.closeSequence(tick);
    this.carrier = null;
    this.possession = side;
    this.diagLastPossGain = { tick, reason: "kickoff", side };""",
    "K2-kickoff",
)
rep(
    """      this.closeSequence(tick);
      this.carrier = best;
      this.possession = defSide;""",
    """      this.closeSequence(tick);
      this.carrier = best;
      this.possession = defSide;
      this.diagLastPossGain = { tick, reason: "corner cleared", side: defSide };""",
    "K3-corner-cleared",
)
rep(
    """    this.closeSequence(tick);
    this.carrier = gk;
    this.possession = gk.side;""",
    """    this.closeSequence(tick);
    this.carrier = gk;
    this.possession = gk.side;
    this.diagLastPossGain = { tick, reason: "save caught", side: gk.side };""",
    "K4-save-caught",
)
rep(
    """    this.clearRestartStates();
    this.closeSequence(tick);
    this.possession = side;""",
    """    this.clearRestartStates();
    this.closeSequence(tick);
    this.possession = side;
    this.diagLastPossGain = { tick, reason: eventType, side };""",
    "K5-startRestart",
)
rep(
    """    if (sideChanged) {
      this.closeSequence(tick);
      this.possession = winner.side;""",
    """    if (sideChanged) {
      this.closeSequence(tick);
      this.possession = winner.side;
      this.diagLastPossGain = { tick, reason: "loose ball won", side: winner.side };""",
    "K6-loose-ball-win",
)

# ---------- L. decide-exposure hooks ----------
rep(
    """      this.launchFlight("shot", c.x, c.y, shotTx, shotTy, SHOT_SPEED_M_S, 12, tick, {""",
    """      // DIAG-L5 (scratch): decide-exposure record (read-only).
      this.diagDecides.push({ tick, carrier: c.input.name, pos: c.input.position, role: c.teamRole, distance, canShoot: true, canLongShoot: false, noDirectShot, shotLaunched: true });
      this.launchFlight("shot", c.x, c.y, shotTx, shotTy, SHOT_SPEED_M_S, 12, tick, {""",
    "L1-box-shot",
)
rep(
    """      this.launchFlight("shot", c.x, c.y, longTx, longTy, SHOT_SPEED_M_S, 12, tick, {""",
    """      // DIAG-L5 (scratch): decide-exposure record (read-only).
      this.diagDecides.push({ tick, carrier: c.input.name, pos: c.input.position, role: c.teamRole, distance, canShoot: false, canLongShoot: true, noDirectShot, shotLaunched: true });
      this.launchFlight("shot", c.x, c.y, longTx, longTy, SHOT_SPEED_M_S, 12, tick, {""",
    "L2-long-shot",
)
rep(
    """    // Dribble-only decision (35%): the carrier keeps the ball and
    // advances, instead of passing every single decision. Without this,""",
    """    // DIAG-L5 (scratch): decide-exposure record (read-only).
    this.diagDecides.push({ tick, carrier: c.input.name, pos: c.input.position, role: c.teamRole, distance, canShoot, canLongShoot, noDirectShot, shotLaunched: false });
    // Dribble-only decision (35%): the carrier keeps the ball and advances, instead of passing every single decision. Without this,""",
    "L3-dribble-hook",
)

# ---------- O. run() return diag fields ----------
rep(
    """      snapshots: this.snapshots,""",
    """      snapshots: this.snapshots,
      diag: {
        slHome: this.diagSLHome,
        slAway: this.diagSLAway,
        clearEvals: this.diagClearEvals,
        offFlags: this.diagOffFlags,
        flights: this.diagFlights,
        crossings: this.diagCrossings,
        shots: this.diagShots,
        decides: this.diagDecides,
      },""",
    "O-run-return-diag",
)

# ---------- L5-only: run episodes + wall tick tracking ----------
if mode == "l5":
    rep(
        """    const issue = (
      dirX: number,
      dirY: number,
      capM: number,
      kind: "m1" | "m2",
      speed: Effort,
    ): { dirX: number; dirY: number } | null => {
      if (dirX === 0 && dirY === 0) return null;
      const [rx, ry] = reflectAtEdge(p.x, p.y, dirX, dirY, PITCH_LENGTH, PITCH_WIDTH);""",
        """    const issue = (
      dirX: number,
      dirY: number,
      capM: number,
      kind: "m1" | "m2",
      speed: Effort,
      branch: string,
    ): { dirX: number; dirY: number } | null => {
      if (dirX === 0 && dirY === 0) return null;
      const [rx, ry] = reflectAtEdge(p.x, p.y, dirX, dirY, PITCH_LENGTH, PITCH_WIDTH);
      // DIAG-L5 (scratch): finalize the previous live run record, then open a new one (read-only).
      {
        const prev = (p as any).diagRun as any;
        if (prev) {
          prev.endTick = this.tick;
          prev.endReason = dist(p.x, p.y, prev.startX, prev.startY) >= prev.capM ? "cap" : "invalidated";
          const hist = ((p as any).diagRunHist as any[]) ?? ((p as any).diagRunHist = []);
          hist.push(prev);
          if (hist.length > 5) hist.shift();
        }
        const slIssue = secondLastAttackX(opps, p.side, PITCH_LENGTH);
        const axIssue = p.side === "home" ? p.x : PITCH_LENGTH - p.x;
        const endX = clamp(p.x + rx * capM, 0, PITCH_LENGTH);
        const endAttack = p.side === "home" ? endX : PITCH_LENGTH - endX;
        (p as any).diagRun = {
          issueTick: this.tick, kind, branch, capM,
          startX: p.x, startY: p.y, attackXIssue: axIssue, slIssue,
          dIssue: slIssue - axIssue, clampedAtIssue: endAttack > slIssue,
          endTick: null, endReason: null,
        };
      }""",
        "M1-issue-branch",
    )
    rep(
        '        const run = issue(mdx, mdy, RUN_CAP_M2_M, "m2", speed);',
        '        const run = issue(mdx, mdy, RUN_CAP_M2_M, "m2", speed, "m2");',
        "M2a-m2-call",
    )
    rep(
        '        return issue(gate.dirX, gate.dirY, gate.capM, "m1", sprint ? "sprint" : "jog");',
        '        return issue(gate.dirX, gate.dirY, gate.capM, "m1", sprint ? "sprint" : "jog", gate.branch);',
        "M2b-attack-call",
    )
    rep(
        '        return issue(dx, dy, RUN_CAP_M1_M, "m1", "jog");',
        '        return issue(dx, dy, RUN_CAP_M1_M, "m1", "jog", role);',
        "M2c-progress-call",
    )
    rep(
        """    // Invalidate on possession or carrier change.
    if (p.runKind === null || p.runPossSide !== this.possession || p.runCarrier !== carrier) {
      p.runKind = null;
    }""",
        """    // Invalidate on possession or carrier change.
    if (p.runKind === null || p.runPossSide !== this.possession || p.runCarrier !== carrier) {
      // DIAG-L5 (scratch): finalize the live run record (read-only).
      const live0 = (p as any).diagRun as any;
      if (live0 && p.runKind !== null) {
        live0.endTick = this.tick;
        live0.endReason = "invalidated";
        const hist0 = ((p as any).diagRunHist as any[]) ?? ((p as any).diagRunHist = []);
        hist0.push(live0);
        if (hist0.length > 5) hist0.shift();
        (p as any).diagRun = null;
      }
      p.runKind = null;
    }""",
        "M3-invalidation",
    )
    rep(
        """      if (p === this.carrier) {
        p.runKind = null; // carriers hold no off-ball run
        continue;
      }""",
        """      if (p === this.carrier) {
        // DIAG-L5 (scratch): finalize the live run record (receipt ends the run; read-only).
        const liveC = (p as any).diagRun as any;
        if (liveC) {
          liveC.endTick = this.tick;
          liveC.endReason = "became-carrier";
          const histC = ((p as any).diagRunHist as any[]) ?? ((p as any).diagRunHist = []);
          histC.push(liveC);
          if (histC.length > 5) histC.shift();
          (p as any).diagRun = null;
        }
        p.runKind = null; // carriers hold no off-ball run
        continue;
      }""",
        "M4-carrier-finalize",
    )
    rep(
        "              if (clamped !== tx) this.wallTargetClampCount += 1;",
        "              if (clamped !== tx) { this.wallTargetClampCount += 1; (p as any).diagClampTick = tick; }",
        "N1-clamp-tick",
    )
    rep(
        "            this.wallBackstopCount += 1;",
        """            this.wallBackstopCount += 1;
            (p as any).diagBackstopTick = tick;""",
        "N2-backstop-tick",
    )

with open(path, "w") as f:
    f.write(s)
print(f"OK {mode}: {len(applied)} patches applied to {path}")
for a in applied:
    print("  ", a)
print(f"bytes: {len(orig)} -> {len(s)} (+{len(s) - len(orig)})")
