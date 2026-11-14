# REPORT — Line-hold mechanism, cycle-line-hold-2026-11-13 (T1 phase)

**Status: T1 CLOSED — design `green_bug_free` for T1 scope. T2/T3 NOT started.**
Reported 13/11 10:41 +07 by the cycle coordinator, per Danny's order (13/11 09:46):
report when T1 + QC are done. No hard gate stopped the cycle.

## 1. What was decided (REQ-LH-01..LH-07, Danny 13/11)
- LH-01 (09:25): KEEP fixture 4-2-3-1 (MU vs Arsenal), apply the line law.
- LH-02 (08:47): performance play over stat gates; 10,000 teams = 10,000 stats.
- LH-03 (09:01): shape must be displayable on the interface (UI Game chat, NOT this cycle).
- LH-04 (09:26): shape movement THROUGH the phase — continuous deformation,
  not static snapshots.
- LH-05 (09:41): per-player awareness is the core; stats were the WRONG focus.
- LH-06 (09:45): two levels — awareness (floor) + prediction (anticipate next
  phase/ball/run, move BEFORE the event).
- LH-07 (09:46): governing goal — a REAL football simulator; the only criterion
  is whether the sim plays like a real match, per player, vs real video.

## 2. T1 deliverable — design (verified on disk)
- **Design:** `DESIGN-LINE-HOLD-4231.md` — **1815 lines**, §§0–10.
  - §1: 4-2-3-1 line graph, **21 permanent + 2 phase + 2 mirror = 25 lines**,
    triangle check (10 unique triangles, areas machine-verified from the real
    fixture; only LDM—RDM—CAM = 0 m² — degenerate, managed defect, see §6).
  - §2A: **per-player two-level model (core mechanism)** — L1 awareness table
    for all 11 slots; L2 prediction P-a (phase) / P-b (ball) / P-c (next run);
    failure taxonomy; block = sum of 11 individual decisions.
  - §3: per-phase deformations (build-up 3-3-1-3, progression 2-4-1-3, final
    third 2-2-6, defence 4-4-2, transitions 0–8s def / 0–10s att) + §3.8 full
    25-line × 6-phase state matrix + rest-vs-transient law.
  - §4: line-state machine (GIỮ/CĂNG/CHÙNG/KÍCH HOẠT/NGẮT + NGẮT-rest) with
    geometric triangle law (`triangleArea()` shoelace, live NGẮT-đứt).
  - §5 (T1b): continuous shape movement through each phase (drift, stretch/
    slack order, triggers, re-formation, first-breaking lines) + measurement
    plan (1 Hz snapshots + 5 Hz trace ±10 s around phase switches).
  - §5.7/§6.4: per-player metrics P1–P5 (core) + diagnostics D1–D9; aggregates
    are diagnostics only, never the success criterion (LH-05/LH-07).
  - §6: implementation contract (`LineHoldInput`/`LineHoldState`/
    `LineHoldPlayerView`/`LinePrediction`, `Sim.lineHold`, `lineHoldTick` every
    6 ticks, `intentTarget(p, kind, tick, lineCtx?)`, `runLog`, `LineTraceRecorder`).
  - §7.1: **BLANKs B-01..B-23** (all unmeasured values; 0 invented numbers).
  - §8: open questions Q-01..Q-06 (each: chosen option + alternative + reason).
  - §9/§10: LH-05/06/07 rows + code citations (all verified by direct read).
- **LAP-10X log:** `LAP-10X-DESIGN.md` — **756 lines, rounds 1–23** (10 design
  rounds + fix rounds 11–23) + dated correction notes ("GHI CHÚ SỬA VÒNG 13",
  "VÒNG 14–16", "VÒNG 19"). Lesson banked: adversarial rounds must attack
  semantics, not re-parse structure; only independent QC declares findings closed.
- **Instruction check:** `INSTRUCTION-CHECK.md` — both sources re-read 13/11
  (Drive `.instruction` AGENTS.md byte-identical to mirror; mirror date
  recorded **2026-10-16**); no conflict between the two sources.

## 3. QC chain — 6 audit rounds, all verified on disk by the coordinator
| Round | File | Verdict | Findings |
|---|---|---|---|
| 1 | `audit/vong-01/audit_1.md` (117 lines) | FAIL | 15 (3 blocker, 6 major, 6 minor) — incl. F-01 no per-player model (REQ-LH-05) |
| 2 | `audit/vong-02/audit_2.md` (161 lines) | FAIL | 14/15 closed, F-02 partial + 11 new (3 major, 8 minor) |
| 3 | `audit/vong-03/audit_3.md` (149 lines) | PASS by cycle gate (0 Chặn) / 11 minors open | 12/12 closed + 11 new minors R3-01..R3-11 |
| 4 | `audit/vong-04/audit_4.md` (199 lines) | FAIL | 8/11 closed, 3 partial + 6 new (1 major R4-02, 5 minor) |
| 5 | `audit/vong-05/audit_5.md` (210 lines) | FAIL | 9/9 closed + 1 new minor R5-01 (GK-catch coordinate) |
| 6 | `audit/vong-06/audit_6.md` (159 lines) | **PASS — 0 open findings** | R5-01 CLOSED, 0 new, 0 reopened |

Fix reports: `audit/vong-01/fixReport_1.md` … `audit/vong-05/fixReport_5.md`
(114/99/116/99/85 lines). Every finding closed or explicitly carried as
out-of-scope (see §6). Builder never self-approved; each audit was a separate
independent QC subagent; the coordinator verified every deliverable on disk
(file sizes, greps, git status) before the next step.

## 4. T2 / T3 status — NOT STARTED
- **Implementation commit:** none. Branch `feat/line-hold-4231` NOT created yet.
  Base remains `feat/p1-perception` @ `7945e00` (suite 191/195).
- **Suite / A-B:** not run. Gate for T2: no NEW fails vs 191/195 baseline;
  hard-gate fail = STOP + diagnose, no deploy.
- **Shape measurements (T3):** not run. Measurement plan is in §5.7 (P1–P5
  per-player + D1–D9 diagnostics + 5 Hz traces); real-video anchors are
  stand 7.5%, recvStatic 17.1%, recvDisp median 2.3 m (references, not gates).
- **Next step:** T2 implementation per `DESIGN-LINE-HOLD-4231.md` §6, on new
  branch `feat/line-hold-4231` off `7945e00`, one mechanism at a time.

## 5. Constraints honoured (verified)
- Pre-existing uncommitted changes untouched (recal floor >4, DIAG/IMPLEMENT
  notes, FC27 queue, modern-football indexes, viewer timeline, untracked cycle
  files). `git status` at every step showed only the cycle dir as new;
  `engine/src/sim.ts` and the tactics spec `SHAPE-LINES-4-2-1-3.md` unmodified;
  still on `feat/p1-perception`; nothing committed/pushed/deployed; no viewer
  work; no second sim; no tuning to pass gates; BLANK discipline held
  (B-01..B-23, 0 invented numbers).

## 6. What remains open (not design findings — owned elsewhere)
- **F-02 root defect:** LDM—RDM—CAM triangle degenerate (0 m²) at rest anchors.
  The design manages it (geometric law + dynamic counting into P4); REMOVING it
  needs a tactics-chat/Danny decision (add a line / change pivot anchor).
- **Q-01..Q-06:** open design questions with chosen options (dropper = DM,
  10 s separate attack clock, pivot lateral split in defence, NO M1/M2 veto in
  v1, set-piece freeze, mirrored graph for both teams).
- **B-01..B-23:** 23 BLANKs awaiting real-tracking measurement.
- **CYCLE-README sync (parent owns the file — coordinator did not edit it):**
  T1 row lists LH-01/05/06 but not LH-07; T3 row lists LH-02/04/05 but not
  LH-06/LH-07. Both rows need updating for REQ-LH-06 (09:45) + REQ-LH-07 (09:46).
- **T2/T3:** implementation + measurement, per §4 above.

## 7. Key design findings worth Danny's attention
- The fixture XI is DM (Baleba) + MC (Mainoo) — both central, split by depth;
  LDM—RDM is a LONGITUDINAL line, and the lateral pivot split in defence is a
  prescribed phase deformation (distance BLANK B-04).
- Only 2 phase-activated lines, not 4: in 4-2-3-1 the wings are midfielders, so
  LW—LDM / RW—RDM are already permanent lines — they change STATE in defence
  instead of activating. Implementing all 4 as activations would be a bug.
- `phaseAt` returns attacking_transition for only 150 ticks (5 s) vs the spec's
  10 s window, and defensive_transition for only 5 s vs the 5–8 s counter-press
  burst — the design keeps separate `phaseClock` (0–300) + `defPhaseClock`
  (0–240) and does NOT touch `phaseAt`.
- Line-state decisions use `perceivedMate` positions; a BLANK endpoint means
  GIỮ-by-prior, never CĂNG/NGẮT. Measurement uses true snapshot positions.
- Hub loss (CAM absent through injury/red card) is unmodelled in v1 — the
  graph assumes 11v11.
