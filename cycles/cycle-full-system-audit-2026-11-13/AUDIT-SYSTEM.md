# AUDIT-SYSTEM — Full-system audit 2026-11-13

- **Cycle:** `cycle-full-system-audit-2026-11-13`
- **Ordered by:** Danny, 19:45 +07 2026-11-13 — "Audit lại full hệ thống theo kiến trúc của ba xem bottleneck ở đâu, conflict kiến thức như nào."
- **Coordinator:** audit coordinator subagent. Findings only — nothing edited, nothing committed/pushed/deployed.
- **Status:** ☐ Not done (audit report filed; findings open until decided/fixed and re-verified)

## Instruction check (C15)

Both sources re-read before the audit. Drive `.instruction` `AGENTS.md` md5
`a97ea92186d5745812e84744b34c8b77`, byte-identical with local mirror
`~/workspace/instruction/AGENTS.md` (same md5, verified this round); mirror date
**2026-10-16**. No conflict between the two sources. No worker reported an
instruction conflict.

## Audited state

- Branch `feat/line-hold-4231` HEAD `ee7b290` (T2 line-hold, g_pull=0);
  `main` `94697f0` (L8 v10 baseline); `feat/p1-perception` `7bc8927`.
  Remote line-hold still `507808f` (ee7b290 NOT pushed).
- Working tree at audit start: **48 git-status items** (verified by coordinator).
  The in-flight F-01 fix round (uncommitted changes to `engine/src/line-hold.ts`,
  `sim.ts`, `types.ts`, `engine/test/line-hold.test.ts`) and the parked goal-kick
  recal (`restarts.test.ts` >4) are working-tree state, NOT the audited committed
  state. Line numbers in this report are HEAD numbers unless marked WT.
- **Timing note:** `audit/vong-07/fixReport_7.md` (195 lines) appeared on disk at
  12:48 UTC during this audit, after the cycles worker's check. This audit treats
  the vong-07 fix as in-flight; QC round 8 must verify the fix report's contents.
- Evidence files (all in this cycle dir, 1,765 lines total):
  `EVIDENCE-ENGINE.md`, `EVIDENCE-KNOWLEDGE.md`, `EVIDENCE-ARCHITECTURE.md`,
  `EVIDENCE-CYCLES-DECISIONS.md`, `EVIDENCE-DATA.md`, `EVIDENCE-VIEWER-DEPLOY.md`.
  Inputs also used: T3 `MEASURE-LINE-HOLD.md` (526 lines, 19:45 13/11) and QC
  round 7 `audit/vong-07/audit_7.md` (FAIL, 13 findings).

## Executive summary

The system is not blocked by one broken part. It is blocked by **accumulation**:
~21 decisions waiting on Danny (25 queue rows incl. decided / execution / follow-on items; oldest engine item 6 days) while work routes
around them; 48 uncommitted items including the entire knowledge base and the
watcher; a measurement loop that now costs 31 minutes a suite and 233 MB a
match; real tracking covering 10 minutes of one match against 23 BLANKs; and a
deploy chain held together by one build script that currently prints a false
match description on the live page. The engine itself is honest — the
bit-identical A/B, the BLANK discipline, the module import hygiene all check
out — but the loop around it (decide → commit → measure → deploy) is where the
system jams. The single most dangerous finding is not a code bug: the whole
knowledge base (`chatgpt-brain/`, 66 fulltext files) exists only on disk, 0
files tracked in git, and the old thread it came from is context-full
(unrecoverable except from the saved files). The second
is the decision queue: Danny decides within hours when asked with options, so
the queue is an *asking* problem, not a latency problem — and it is growing by
1–3 items per QC round.

## Ranked bottlenecks

Ranked by impact on the governing goal: a real simulator, judged per player
against real video.

### B-01 — Decision queue: ~21 awaiting Danny (25 rows), oldest engine item 6 days (HIGH)

- **What jams:** ~21 decisions awaiting Danny (25 queue rows: item 2 F-01 decided 19:36, item 3 goal-kick floor decided-not-committed, item 21 agent work, items 22–23 follow F-01; 21 distinct if E/Q counted as
  batches, ~28 if counted separately); oldest engine items 6 days (L5c next
  direction, carrier E-1–E-3/Q1–Q5, Q3 camera — all 07/11); median engine age
  5 days; 6 workstreams blocked; all 15 `steps.json` pool items queued.
  Full table in §4.
- **Measured:** cycles worker counted from files (§3 of
  `EVIDENCE-CYCLES-DECISIONS.md`).
- **What unblocks it:** ask in batches with options + evidence. Danny's record
  in the same window: D-1, option 6, P1 (b), orbit (b), goal-kick >5, >4, T2
  approval — all decided within hours when asked. The queue needs a *question*
  cadence, not more analysis.
- **If it stays:** the system keeps routing around blocks (P1, orbit, line-hold
  all ran while L5c waited) instead of clearing them; each routed-around block
  becomes permanent accepted debt (v10 baseline) or a parked cycle (L6).

### B-02 — Uncommitted state: 48 items; brain + watcher never committed (HIGH)

- **What jams:** `git status --porcelain` = 48 items (verified by coordinator).
  HEAD `ee7b290` unpushed (remote `507808f`); `git ls-files
  …/chatgpt-brain/` = **0** (verified by coordinator) — the whole knowledge
  base (66 fulltext files + catalog + plans) exists only on disk, and the old
  ChatGPT thread is context-full while the new thread's EP48–EP54 reply already
  failed to load in a watch check; `learning-watcher/` 0 tracked files; 3 cycle
  dirs fully untracked (`cycle-blueprint-map-2026-11-08/`,
  `cycle-ramp-branches-2026-11-08/`, `cycle-ramp-calibration-2026-11-08/`).
  Goal-kick >4 decided 08:44, still uncommitted ~11 h; fix round 7
  uncommitted 7+ h.
- **What unblocks it:** a commit/push pass. Smallest valuable unit: commit the
  >4 recal + fix round 7 + push `ee7b290` (or record why not) + commit the
  knowledge base on SoccerAnalystAI (its correct home per the 13/11 rule).
- **If it stays:** committed state and working tree diverge further; a VM
  replacement or bad revert loses the watcher, the blueprint map, and both ramp
  cycles entirely.

### B-03 — Measurement throughput: suite 31 min, match ~51 s, trace 233 MB (HIGH)

- **What jams:** `lineHoldTick` recomputes perceived positions every cycle:
  ~2.7M `perceivedMate` calls/match (coordinator correction: QC7's "~4.6M (86
  pairs)" was wrong arithmetic — the union of queried directed pairs is exactly
  50/side; the fix round measured 321,850/600 s → ≈2.90M total; the 5.7×
  conclusion stands). Match 8.3–11.4 s → 46.2–54.8 s; suite 8 min → 31 min.
  Trace ~233 MB/match serialised (probe 25.9 MB/600 s ×9; ~1.30M samples,
  ~120k transitions; 10 seeds ≈ 2.3 GB). The ±10 s window policy overlaps to
  96–97% coverage, so it is effectively unbounded. Suite is dominated by a few
  full-match tests (99–484 s each, e.g. "ball-out restarts…" 483.9 s).
  Call sites at HEAD: `sim.ts:2289-2316, 2494`; `perceivedMate` at `:631-660`
  does a linear `players.indexOf` per call.
- **What unblocks it:** F-05 decision (optimise `perceivedMate` / memoise per
  cycle, or accept line-hold as measurement-only + cap/sample the trace).
  Deciding is the unblock; the optimisation itself is a later round.
- **If it stays:** every A/B and QC re-run pays 31 min + 233 MB; routine
  10-seed full-trace runs become impractical; default-on line-hold is blocked.

### B-04 — Data coverage: 10 minutes of 1 match; sim reads only a frozen cut (HIGH)

- **What jams:** unique real player-position frames: **15,001** (GSR 1500–16500,
  min 1:00–11:00, half 1, match 117093) — 22% of one half; 0 for half 2, min
  11–45, or any other match. The 8 `vong02–09` windows are duplicates inside
  the press window, not extra coverage. Ball-only npz covers full half 1
  (67,625 frames); BAS labels cover the full match (2,252 actions); full GSR
  source (~2.7 GB) is Drive-only. Line-hold BLANKs: **1 of 23 fully measurable
  today** (B-17), 7 partially, 13 not measurable; 21/23 are in principle
  obtainable from real tracking — the gap is coverage, not impossibility.
  `sim.ts` has **zero file I/O**; the only runtime read is
  `engine/src/fixtures.ts:14` loading one hand-cut JSON (22 players, 29/52
  attrs — 1.5% of the 1,462-player DB). The DB, FM84 exports, file 22, MW8
  table, and all tracking never reach the sim.
- **What unblocks it:** stream per-phase windows via existing `stream_gsr.py`
  (cheapest first step: phase-label the 10-min window already on disk); a
  coded XI-cut generator from `pl-players-full.json` + strength read from a
  file; an explicit architectural decision — accept the frozen-cut contract or
  build the generator (conflict X-05).
- **If it stays:** every phase-conditional claim stays BLANK; T3-style
  measurement cannot extend past the 10 minutes; "10,000 teams" has no data
  path (1 fixture pair; `pl-clubs.json` has zero readers).

### B-05 — Stationary-play plateau 27.0% vs real 7.5%; shape measured bad (HIGH)

- **What jams:** TURN_MAX 450/600, TURN_K 3/4 all land stand 27.1–27.9%;
  ABRAKE 6.0 → 27.5%. The remaining gap is L9's (receiving/off-ball), not
  locomotion tuning — further TURN/ABRAKE A/B is closed work. T3 on ee7b290
  (MEASURE-LINE-HOLD.md) puts numbers on Danny's 19:26 verdict: midfield axis
  collapsed to a straight line (LDM/RDM/CAM/ST all y≈34; two pivots 0.5 m
  apart in organised_attack); 5 MU players on one point at t=2706 s;
  LDM—RDM breaks 401×/match; lines in correct §3.8 rest state only ~⅓ of the
  time; attack stands 45–50%; build-up 1.4% of frames; flicker 42.1% of
  transitions flip back within 5 s (no hysteresis). T3's §10 fix order:
  (1) phase-varying anchors B-19 (currently null), (2) F-01, (3) LDM—RDM
  geometry rule, (4) pressing/contain layer, (5) hysteresis before any gain
  tuning, (6) L9 off-ball, (7) build-up must occur first, (8) redefine D7.
- **What unblocks it:** the T3 order itself — B-19 anchors first (the engine
  currently has no "want" for shape deformation), then F-01, then the geometry
  rule. ABRAKE non-monotonicity (4.0→46.2%, 6.0→27.5%, 8.0→36.1%, ∞→36.1%)
  plus `peakSpeedInstant` 146.75 m/s blocks any further arrival-braking
  calibration until diagnosed.
- **If it stays:** the sim keeps standing still ~4× real; no gain tuning will
  fix it because the gap is not in the tuned parameters.

### B-06 — Deploy chain: manual, SPOFs, no freshness gate; live text lies (HIGH)

- **What jams:** export → build → wrangler is 3 manual steps. Export
  invocation is unrecorded (no npm script, no doc); wrangler binary exists only
  under `~/workspace/nhatrangtour/`; token only in
  `~/workspace/nhatrangtour/.env`; no freshness gate — a skipped export
  silently ships the old match as new. Build script hardcodes L5b / MU 2–2 /
  4 goals (Šeško 8:18, Fernandes 27:57, Rice 66:18, Saka 86:31) at
  `cloudflare-viewer/build-deploy-seed8.py:900,904,906` (verified by
  coordinator) while the live timeline says line-hold T2 / 0–1 / 1 goal (Eze
  8:39) — stale across 2 deploys. Timeline 23,902,500 B = **91.2% of the 25
  MiB** single-file limit; any growth (e.g. `lineHold` fields) can fail the
  deploy with no chunking plan. Canonical ↔ deployed divergence: 44 live-only
  patch applications, 289 added / 56 removed lines; the entire pose system
  (P14, 16 sub-patches) exists only in the build script. Three-way split,
  undetected by any gate: live timeline = uncommitted file; committed timeline
  is the old 2–2 match; local `public/` was rebuilt 12:41 with uncommitted
  SHAPE code and is undeployed.
- **What unblocks it:** one wrapper script with `set -e` + timeline mtime/meta
  check + curl verify; generate title/warn/detail from timeline `meta` at
  build time; commit timeline + exporter relabel before the next deploy; sync
  P14 into canonical (as P15 was) or formally designate the script as viewer
  source.
- **If it stays:** the next rebuild from HEAD silently reverts the live match
  to 2–2; the next deploy can fail on size; canonical QC never exercises
  deployed pose code.

### B-07 — Knowledge planning gap: plan v2 cannot house EP61–65 (HIGH)

- **What jams:** `grep EP61–EP65` in plan v2 = 0; 5 of 11 EP55–EP65 concepts
  have no home (EP61–65), the other 6 only conditional homes. Plan v2 still
  keys to phantom/wrong-meaning codes (R-PHYSICS "SP01/SP03 tốc độ chuyền",
  R-LINE DL01–DL10, R-ROLES TI01–TI09). No plan v3 exists. Intake is gated on
  Danny's next "Tiếp tục" — thread "Não Soccer (1)" at 4 messages, EP66
  lead-in only, 0 new messages in ~9.5 h; the 30-min cron only watches, never
  prompts. P0-2 per-EP re-audit (0 files) and P0-3 owner table (0 files) never
  built; 7 overlap slots undecided. BRAIN-SUMMARY still says EP55 "cần lấy bù
  sau" though the backfill finished 13/11 10:48.
- **What unblocks it:** plan v3 (reconcile FIFA sequencing vs plan v2, re-anchor
  SP-keyed rounds to §46.x, rewrite phantom-code columns) + the D-2–D-9
  decisions + a P0-2 re-audit pass.
- **If it stays:** every EP-based design rests on catalog-level text; new EP
  output accumulates with nowhere to land; the next implementation round will
  key to codes that do not mean what the plan says.

### B-08 — Architecture references stale or unread (MEDIUM–HIGH)

- **What jams:** `MAPPING.md`: 0 EP references (verified by coordinator);
  only 13/61 line anchors keep identical text main-vs-branch; sampled `sim.ts`
  anchors already wrong on `main:` (407→411, 2188→2215, 3516→3550) while
  `sim.ts:2614` offside RNG, `:171` ANCHORS, `pass.ts:13` survive exactly.
  FC27 queue is stale 3 ways (lists L5c as "đang sửa nháp" and L8 as queued —
  both done) and self-contradictory (game-state L9 vs L10). Tactical store:
  schema prose says 118 dimensions, template.json has 120 fields, validator
  reports 133; only 1 tactic JSON in `tactics/`; `grep tactical-store
  engine/src/*.ts` = 0 hits — nothing reads it. B20 backtest still MISSING
  (`grep -ri backtest` = 0 across engine src/test/scripts; no SCN fixtures);
  measurement is 17 scattered scripts. B6 pitch control still 0 (line-hold is
  a graph, not Voronoi/pitch-control/lane-scoring).
- **What unblocks it:** a re-anchor pass against pinned md5s; commit the
  verified-correct 2-line FC27 fix; a decision on what the tactical store is
  for (and a reader, or a statement that it is a design-only artefact); start
  P7/B20 after P0–P6 per plan (P0–P2 are done with no P7 start recorded).
- **If it stays:** MAPPING.md misleads the next implementer; the queue misleads
  the next planner; the store rots as a write-only artefact.

### B-09 — Watcher drift: THÔNG on a scope frozen at 08–09/11 (MEDIUM–HIGH)

- **What jams:** watcher ran 13/11 19:48, verdict THÔNG, C1–C7 all PASS — but
  baseline is still L5c (07/11); 0 mentions of line-hold/orbit/P1/EP56–65 in
  any watcher file; `policy.json` last entry 09/11 00:01 (4+ days of decisions
  unrecorded: P1 (b), orbit waiver, goal-kick >5/>4); `steps.json` still says
  P1 in_progress; 5/15 tasks stale (T01/T09/T10/T11/T15), 2 prescribing
  factually wrong fixes (T10: catalog is 22 tin, not 20; T15: reply 9 =
  EP29–EP33, not EP29–EP44). `state.json` was 4.8 days stale before this
  audit's run. The RL watcher cron was never created (decision-queue item 20),
  so the watcher only runs when a human runs it.
- **What unblocks it:** approve the cron + extend scope to P1/orbit/line-hold/
  EP56+ (new baseline round) + refresh `tasks.json` (close T09/T11/T15,
  rewrite T10) + record the missing policy entries.
- **If it stays:** the watcher keeps reporting THÔNG on a snapshot that no
  longer describes the system; the next real drift will not be caught because
  the watcher is not looking at current work.

### B-10 — Goal-kick floor loop: 3 floors in 2 days, headroom 1 kick (MEDIUM)

- **What jams:** >12 → >5 → >4 in 26 hours; headroom shrank 14 → 2 → 1 kicks.
  Correct sequence (cycles worker's correction, verified from files): the >5
  decision (12/11 21:12) was correct at decision time on measured **7**; the
  orbit fix then moved the measurement to **5** and broke the strict `> 5`
  assert; Danny chose >4 (13/11 08:44) on measured 5. The >4 change is still
  uncommitted, so a clean checkout of HEAD `ee7b290` still FAILs the gate
  (>12, got 5). P1 A/B blocked 4 days behind it. A gate re-cut to sit just
  above the latest measurement cannot discriminate a real regression from
  noise — it can only catch a collapse to ~0–2.
- **What unblocks it:** commit >4 now; then replace the point-floor with a
  collapse-tripwire (labelled as such) or a rate/band gate, so the next engine
  change does not re-trigger the loop.
- **If it stays:** a fourth recalibration after the next restart-touching
  change; P1 A/B stays blocked; every clean-checkout suite run keeps failing a
  gate Danny already decided to move.

### B-11 — QC evidence gaps: PASS rounds with open items, bar changed mid-cycle (MEDIUM)

- **What jams:** line-hold vong-03 PASS by cycle gate "0 Chặn" with 11 minors
  open; vong-04+ applied the stricter bar (0 blocker + 0 major + 0 open
  minor) — a PASS at vong-03 is not comparable to a PASS at vong-06. L8
  QC-8/9/10: 11 "Cần sửa" items, 0 standalone fix files (folded into draft
  v9/v10, unverified by file pairing). Amends A–E: 16 QC rounds, 0 fixReport
  files (by design — the fix is a new draft version — but unverifiable by file
  pairing). 66 QC/audit files counted: 38 PASS / 28 FAIL (42% FAIL);
  391 new findings raised across 66 rounds, mean ~5.9/round (method in
  EVIDENCE-CYCLES-DECISIONS.md §5.1, corrected in fixReport_2). QC verdict speed is
  NOT the bottleneck (rounds are same-day throughout) — fix + decision +
  commit closure is.
- **What unblocks it:** record the bar change in the cycle README; write
  fixReports for PASS rounds with open "Cần sửa" items (or record the
  draft-version diff that closed them in the QC file itself).
- **If it stays:** "Cần sửa" items in PASS rounds silently age out; a later
  audit cannot distinguish "fixed in draft v9" from "never fixed".

### B-12 — Loop-law gaps: A/B can be vacuous; charter 5+ days behind (MEDIUM)

- **What jams:** P1 A/B never ran (postponed by Danny order 06:55 09/11; both
  clearing conditions — orbit committed, F1–F4 fixed + QC PASS — are now met,
  yet A/B still has not run; it is now blocked only by the uncommitted
  goal-kick recal, with no owner for re-opening it). Orbit's design QC was
  only a scratch recheck, no numbered round. Line-hold T2's A/B ran but was
  vacuous: bit-identical at g_pull=0, so the loop's step 4 measured nothing
  about the pull mechanism; the sign error survived A/B and was caught only by
  QC re-derivation + B-21. `LOOP.md`'s round log ends at L6 — it does not
  record L8-v10's override, P1, orbit, or line-hold.
- **What unblocks it:** a loop-law precondition — step-4 A/B must exercise the
  mechanism under test (shipped default ≠ disabled), or the round must name
  its real mechanism test (here: the B-21 gain sweep) as the step-4 evidence;
  update `LOOP.md`'s round log with the v10 override and the P1/orbit/
  line-hold outcomes.
- **If it stays:** the loop keeps its form while its steps go empty; the
  charter that judges compliance describes work from 5+ days ago.

## Ranked conflicts

Severity: Chặn = blocks a mechanism or a gate; Lớn = blocks a plan branch;
Trung bình = blocks a round or a measurement; Nhỏ = documentation only.
Status: KNOWN (prior audit, with status) or NEW (first recorded here).

### Chặn

| # | Conflict | Side A | Side B | Severity / status | What resolves it |
|---|---|---|---|---|---|
| X-01 | Pull formula vs its own prose | DESIGN §6.2:1610 prose: "kéo p về phía đầu kia khi line CĂNG" (restoring) | Same §6.2 formula `c = −sign(e)·g·\|e\|·û` (anti-restoring both ways); B-21 meanAbsE 4.781→5.793 m as gain 0→1.0 | Chặn / **KNOWN, DECIDED** — Danny 19:36 13/11: fix the formula to match the prose; fix round in flight | QC round 8 verifies the sign flip + B-21 re-run + gain selection |
| X-02 | Goal-kick floor claimed calibrated vs uncommitted | `IMPLEMENT-P1.md:216` (and :221): floor "đã hiệu chuẩn" | `engine/test/restarts.test.ts` carries >12→>4 only in the working tree; clean checkout of HEAD still FAILs (>12, got 5) | Chặn (for P1 A/B) / KNOWN (cycles C1) | Commit the recal, or reword :216 to "đã chốt >4 ngày 13/11 08:44, CHƯA commit" |
| X-03 | FIFA P0–P8 order vs plan v2 Phase 3 | FIFA plan: perception 1st (P1), locomotion redo P5 | Plan v2 Phase 3: perception 12th, locomotion early | Lớn / **KNOWN (V3-A-06), UNRESOLVED** — overtaken by events: P1 shipped (0ec19fd, live d57d3f8d) while FIFA P0 exit (goal-kick floor) is still open; orbit done-but-uncommitted; line-hold in flight | Ba/Architect sequencing decision + plan v3 writing |
| X-04 | Two PL 2026/27 universes | `teams-2026-27.json`: Coventry/Hull/Ipswich in; Burnley/West Ham/Wolves out | FM84 PL: the reverse. 3/20 teams differ; no join key | Lớn / **NEW** (data C-D1) | Danny's decision on canonical membership + a club join key |
| X-05 | "Real stats in" vs frozen cut | Architecture: real stats in, meaningful numbers out | `sim.ts` has zero file I/O; sole runtime read is `fixtures.ts:14` (one hand-cut 22-player JSON) | Lớn / **NEW** (data C-D3) | Explicit architectural decision: accept the frozen-cut contract, or build the XI-cut generator |
| X-06 | Phase laws vs code: transition window + restarts | Design: attack transition 10 s, counter-press 5–8 s; throw-in/GK → BUILD-UP first | Code: `phaseAt` returns 5 s (150 ticks) for both transitions (`sim.ts:1695-1712` at HEAD); `startRestart` resets `lastPossessionTick`, so `phaseAt` returns `attacking_transition` for the first 5 s after every restart — including the restart event's own phase field | Lớn / **NEW** (engine C2/C3) | Design decision: single 5 s window (then fix the design text), or implement the asymmetric windows + exempt restarts from the transition return |
| X-07 | Carrier E-1/E-2/E-3 | T-list vs C-list disagree on run-start cue (eye contact vs open lane), late-run start (receives vs secures), third-man timing (C-016 states what T-11 marks BLANK) | Brain round-04 proposals exist (THR-02 lane-opening + passer-intent cue; THR-03 CONTROL_ESTABLISHED/ACTION_READY; THR-04 timing still BLANK + annotation method) | Lớn / **KNOWN, still PROVISIONAL** — BRAIN-SUMMARY.md:51: all PROVISIONAL until Danny/Architect decides | Danny/Architect decision per contradiction, or measurement (annotation protocol for THR-04) |
| X-08 | Transition window: 5 s vs 10 s vs 0–8 s | File 61 / Q5: 5 s or 10 s? | Brain TRN-01/TRN-02 propose split (0–5 s counter-press, 5–10 s extended) — still PROVISIONAL. **New wrinkle:** line-hold design hard-codes a *third* window, 0–8 s (burst 5–8 s, recorded BLANK), matching neither | Lớn / **KNOWN + NEW wrinkle** | Decide the window model once (single definition across file 61, brain, line-hold) |
| X-09 | Live page vs live match; committed vs live timeline; pose deploy-only | Build script hardcodes L5b / MU 2–2 / 4 goals (`build-deploy-seed8.py:900,904,906`); committed timeline is the old 2–2 match; pose system (P14) exists only in the build script | Live timeline says line-hold T2 / 0–1 / 1 goal (Eze 8:39); live timeline is an uncommitted file; canonical `demo-timeline.js` is anim-keyed with no pose | Lớn / **NEW** (viewer C-1/C-2/C-3) | Build-time generation from timeline `meta`; commit timeline + exporter relabel before next deploy; sync P14 into canonical or formally designate the script as viewer source |

### Lớn (plan-branch level)

| # | Conflict | Side A | Side B | Severity / status | What resolves it |
|---|---|---|---|---|---|
| X-10 | Plan v2 keys to phantom/wrong-meaning codes | Plan v2 R-PHYSICS:189 "SP01/SP03 tốc độ chuyền"; R-LINE "(DL01–DL10)"; R-ROLES "TI01–TI09" | Corrected meaning: SP01 = Space Occupancy, SP03 = Space Accessibility (REPLY-05:283/285); EP49 uses DL-F/DL-T; EP50 uses PB-F/PB-T; DL01–DL10 / TI01–TI09 are phantom tables (0 hits) | Lớn / **KNOWN (V3-A-01/B-02/B-03/B-13), UNFIXED** — the V3 catalog fix never propagated to the plan | Plan v3 rewrite of the §4 columns + re-anchor to §46.x (V3-B-01) |
| X-11 | Catalog EP45 §45.6 rhythm names | Catalog lists six names (Neutralization, Press Recovery Impact, Momentum Surge, Control Decay, Possession Misalignment, Rotation/Unforced Pattern Shift) | The file's §45.6 has six different names (Patient Circulation, Explosive Transition, …); catalog names score **0 hits in the entire fulltext** | Trung bình / **NEW** (knowledge K1) | One-line catalog fix (verify against the file first) |
| X-12 | FC27 queue: game-state L9 vs L10 | Top-5 table `:22` says game-state is L9 | Reorder table `:79` says L10 (L9 = Inspire); QC already agreed L10 (MAPPING F-C2) | Chặn (for queue order) / **NEW** (architecture C-02) | Commit the verified-correct uncommitted 2-line fix |
| X-13 | B22 fatigue: "sprint speed not wired" vs code | FC27 queue §2.12(b) says sprint speed is not wired to energy | `pass.ts:49,57` + `sim.ts:1300–1330` movePlayer prove (b) is done | Lớn / **KNOWN** | Parent/QC confirm before striking (b); (a) press-frequency (0 energy refs in all press blocks) and (c) error-rate (`unforcedErrors` at `:4084`/`:4384`, no energy term) are genuinely open |
| X-14 | "FK không wall" vs code | FC27 queue: "FK không wall" | Code: FK HAS a wall (`wallCands` sim.ts:3516, wall hold :763–764); only GK set is missing | Lớn / **KNOWN** (QC-1 F-C4 already ruled the queue wrong) | Commit the verified-correct uncommitted fix; remaining true gap is only "không GK set" |
| X-15 | EP53 fatigue vs engine energy | EP53 §53.4: 11 capabilities degrade differently (non-uniform) | Engine: scalar energy (100 → 61.7 late match, factor 0.55–1.00 wired into speed/shoot/tackle/injury) | Trung bình / **KNOWN (v2 A-09), UNRESOLVED** | D-5 + M-04 (real H1/H2 fatigue curve) |
| X-16 | EP59 vs round-03 on weight tuning | EP59: "forbidden to tweak weights to hide errors" | Brain round-03 prescribes tuning weights for the pressing trigger gate | Trung bình / **NEW** (knowledge K8) | A boundary rule: which weight changes are calibration (allowed) vs error-hiding (forbidden), and who judges |
| X-17 | Strength is hand-copied prose | Fixture strength 85.8/92.0 matches file 22 today | `pl-clubs.json` is dead data (zero code readers); fixture values will not track file-22 changes | Lớn / **NEW** (data C-D2) | Read strength from a file (or accept the frozen-cut contract — same decision as X-05) |

### Trung bình (round / measurement level)

| # | Conflict | Side A | Side B | Severity / status | What resolves it |
|---|---|---|---|---|---|
| X-18 | D9 label is a drift proxy, not D9 | DESIGN §5.7-D9: (a) \|e\| remaining after one pull cycle for lines that *received* pull; (b) share of lines with \|e\| *increased after being pulled* | `measure-line-hold-ab.ts` `d9FromSamples` measures mean \|e\| over *all* samples and increase-rate over *all* consecutive pairs — at g=0 (zero pulls) it still reports "%\|e\| tăng sau kéo" = 68.7% | Trung bình / **KNOWN (F-04)** | Implement D9 literally in the B-21 re-run, or label the proxy honestly |
| X-19 | Event contract missing `z` | Architecture standard requires x/z in the event contract | `MatchEvent` (`types.ts:164-227` at HEAD) has x/y only; ball height lives only on snapshots (`ballH`) and viewer frames | Trung bình / **NEW** (engine C5) | Add `z` to the event (or amend the contract to x/y + ballH-on-snapshot) |
| X-20 | Degenerate triangle vs line law | Design line law: every line in ≥1 triangle; LDM—RDM—CAM area 0 m² (F-02, managed defect) | T3 measurement: LDM—RDM breaks 401×/match (66.5% of all breaks); the line is NGẮT-đứt 89% of organised_defence regardless of where the pivots stand, because its only triangle is degenerate and its two neighbours are N-rest in defence | Lớn for the shape / **KNOWN (F-02), now measured** | Geometry rule for LDM—RDM (second triangle / treat N-rest edges as active) — T3 §10 item (3); needs a tactics/design decision, not a tuning change |
| X-21 | D-2 asks for work already done | Plan v2 D-2: separate M1 fix round, "chờ ba quyết" | P1 step 1 (`ca7bf2f`) already fixed the anchor; M1 0 wrong-flank frames | Trung bình / **KNOWN (cycles C3)** | Danny confirms D-2 MOOT and closes it — or states the separate round is still wanted for the measurement half (M-21) |
| X-22 | Watcher THÔNG on a frozen scope | Watcher verdict THÔNG, C1–C7 all PASS (run 13/11 19:48) | Evaluated against the 08/11 snapshot; line-hold F-01–F-13, T3, orbit, EP56–65 invisible to it (0 mentions) | Lớn (for the watcher as a control) / **KNOWN (cycles C7)** | Scope the verdict explicitly, then extend scope (see B-09) |
| X-23 | v10 adopted despite A/B FAIL | LOOP.md: "vòng nào không qua ngưỡng thì không vào engine" | v10 entered as baseline by Danny option 6 (08/11 22:06) after suite 164/168 + A/B FAIL | Trung bình / **KNOWN (cycles C8)** — lawful override, record it | Record in LOOP.md's round log with the accepted-debt list (stand 46.2%, shots 14.0, goals 2.0, offsides 19.67, save 50.0% on 3 seeds) |
| X-24 | Line-hold A/B formally run but substantively vacuous | Loop law step 4: A/B on fixed seeds validates the mechanism | A/B 10 seed bit-identical at g_pull=0 — the shipped default disables the mechanism, so A/B measured nothing about it; the sign error survived A/B | Trung bình / **KNOWN (cycles C10)** | Loop-law precondition (see B-12) |
| X-25 | D-7 numbering premise | Plan v2 QC-21: D-7 is only a numbering gate, not a design gate | `MAPPING.md:434,437,438` frames the 3 buckets as "cần ba duyệt" as if numbering gated design work | Nhỏ / **KNOWN (cycles C11)** | Align wording: numbering is a commit/deploy gate (QC-21 wins) |

## Decision queue (condensed — full table in EVIDENCE-CYCLES-DECISIONS.md §3)

25 queue rows; ~21 decisions awaiting Danny (E/Q as batches) or ~28 (counted
separately). Ranked by blocking impact. Ages to 2026-11-13.

**Rank 1 — blocks the engine loop itself:**

| # | Item | First asked | Blocks | Age |
|---|---|---|---|---|
| 1 | L5c next direction (a) passer-side filter / (b) §3 throw-in trade-off / (c) measure lead/NOT_REACHED breakdowns / (d) other | 07/11 | L6 (no base), R-L6/R-PRESS/R-SHOT, T03 re-measurement, T04 deploy, whole FC27 order | 6 days |
| 2 | F-01 pull formula — **DECIDED 19:36 13/11** (fix formula to match prose); fix in flight, QC round 8 to verify | 13/11 | Any gain > 0; B-21 re-run + gain selection; T2 closure | 0 days |
| 3 | Goal-kick floor >4 — **DECIDED 08:44 13/11, UNCOMMITTED** | 13/11 | P1 A/B (waiting since 09/11); orbit closure; every clean-checkout suite run | Decided 0 days; STOP 2 days old |
| 4 | F-02 prediction generation rule, or defer prediction | 13/11 | T3 P2/P3 (0 predictions in every trace); REQ-LH-06 | 0 days |
| 5 | F-05 perf/trace: optimise, or accept measurement-only + cap trace | 13/11 | Default-on line-hold; routine 10-seed runs; suite runtime | 0 days |

**Rank 2 — blocks whole plan branches (D-2–D-9, plan v2, first asked 08/11):**
D-2 M1 separate round (possibly MOOT — see X-21); D-3 order L6/L8/P0-reachability
(evidence-gated on M-20); D-4 EP58 "learning" scope; D-5 EP53 fatigue model;
D-6 EP48 "Defensive" scope; D-7 split 3 buckets for numbering; D-8 EP52
bench/squad model; D-9 tactical foul / advantage. All 5 days old. D-1 decided
(b) 08/11 19:09.

**Rank 3 — blocks a deliverable or a sync:** tactics shape approval — 21-line
graph + phase shapes (13/11, 0 days); Q3 camera pan vs fixed-wide (07/11, 6
days); carrier E-1–E-3 + Q1–Q5 (07/11, 6 days); T13 pause EP55+ intake
(08/11, 5 days); EP56 into line-hold / R-PERCEPTION (date unverified, content
since 13/11 10:15); plan v3 write (08/11, 5 days, unwritten); RL watcher cron
(08/11, 5 days).

**Rank 4 — smaller items:** T12 stale H1 labels (08/11, 5 days); F-03/F-04
follow F-01 (13/11); F-06–F-13 close in the next code touch (13/11); viewer
capsule close-up camera (01/11, 12 days — oldest item found); mobile landscape
layout 844×390 (07/11, 6 days).

## What is NOT a problem (checked and cleared)

- **Engine honesty:** A/B bit-identical at g_pull=0 verified independently by QC
  round 7 (all 120 play-metric cells equal); BLANK discipline holds
  (`REST_LENGTH`/`REST_POS` all null, no BLANK filled as a constant); module
  import hygiene holds (no cross-module private peeking; plain-value boundary
  into line-hold); event emission goes through a single `emit()` path.
- **Knowledge cleared:** EP37 vs EP45 vs EP61 — no contradiction (tempo intent
  ≠ receiver speed; all three forbid metric-gaming); EP47 vs EP48 — resolved
  inside the EPs (four superiorities + NS-F10 guard); EP60 vs Done/green — zero
  such claims in any knowledge-area doc; V3-A-01 catalog EP46 fix verified
  applied and accurate; WP50–WP54/SP51–SP53 still 0 hits and keyed to nothing;
  10-EP catalog spot-check passes except X-11; zero live `[...]` truncation
  markers in EP content; EP22-personality leg of the fatigue conflict cleared.
- **Architecture cleared:** blueprint counts 5/15/0/4/0 = 24 with a complete QC
  chain (QC-1 FAIL → QC-2 PASS → QC-3 narrow FAIL → QC-4/5 PASS); B3 now
  partially present via P1 (`perception.ts`, 234 lines, branch-only); B7 still
  MISSING (correct); B23 analytics = exactly 7 counters (38-line file); B24
  replay = 29 lines, no state hash, determinism test still 180 s only.
- **Cycles cleared:** Maisha Ep 22 learned 09/11; D-1, option 6, P1 (b), orbit
  (b), goal-kick >5/>4, T2 approval, 4-2-3-1 fixture — all decided; watch cron
  healthy (last check 19:32 13/11, 256 entries, no errors); watcher run healthy
  (exit 0, dashboard regenerated); L5/L5b/L3/L4 reverts correctly closed; no
  cycle claims Done while a QC FAIL is open; line-hold vong-06 missing
  fixReport is NOT an open loop (PASS, 0 open findings).
- **Data cleared:** fixture-vs-DB integrity (0 mismatches in 638 checks);
  ball npz completeness; BAS full-match coverage; GSR internal consistency;
  file-62 BLANK discipline in derived data (nulls, never 0-fill); MW8/file-22
  provisional labels; all doc-cited data filenames exist except `squad.csv` /
  `career.fm` (stale prose references, no code reads them).
- **Viewer cleared:** timeline structure confirmed (5,401 frames @1 fps, 22
  players/frame, 3,640 events, `action` keys; lineHold/runLog = 0 matches);
  shape drawing is NOT blocked (frames carry all slot geometry; DC LCB/RCB
  disambiguation by kickoff z verified for both teams); slide pose never fires
  on the live timeline (0/76 tackles — possible `speedAround` integer-second
  edge, LOW, not isolated).
- **T3 partially cleared:** rest-defence box holds on attack (only 2 breaks
  while attacking) — the F-08 worry is NOT confirmed by measurement. The real
  breaks are in build_up (10.9% samples NGẮT-đứt) and GK—CB lines in defence.
  Receiver movement is fine (recvDisp median 1.74 m vs real 2.3 m; recvStatic
  10.3% vs real 17.1%) — the problem is the block and the attack's standing,
  not receiving.

## Coordinator verification notes (what I checked myself)

- Verified on disk this round: all 6 evidence files exist (1,765 lines);
  mirror md5 + date; git HEADs + remote (`ee7b290` unpushed); 48 git-status
  items; brain 0 tracked files; MAPPING.md 0 EP references; build-script
  hardcode lines 900–906 (L5b / 2–2 / 4 goals); HEAD line counts (sim.ts
  5,568; line-hold.ts 692; types.ts 326; perception.ts 234; 24 src files;
  31 test files); T3 report 526 lines; `fixReport_7.md` appearing mid-audit.
- **Correction to the engine worker's C9:** the worker wrote that
  `lh-suite-final.log` "shows the >12 goal-kick test passing at ee7b290".
  My check: HEAD `restarts.test.ts:65` asserts `total > 12`; the working-tree
  file asserts `total > 4` (:75) with the comment "ngặt `> 5` (got 5). Sàn mới
  >4 (ba chốt 13/11 08:44): đo được 5"; the log line 172 shows the goal-kick
  test passing under the **working-tree `>4` assert**, not under `>12`. The
  worker's phrasing was imprecise; the substance stands — a clean checkout of
  HEAD still FAILs the gate (got 5), which is the cycles worker's C1 / X-02.
  Re-running `restarts.test.ts` alone on committed HEAD remains a fair
  verification, but the assert text already establishes the outcome.
- **Correction to QC7's arithmetic (via the engine worker, confirmed by the
  fix round's measurement):** "~4.6M perceivedMate calls (86 pairs)" is wrong
  — the union of queried directed pairs is exactly 50/side, ≈2.7M calls/match;
  the fix round measured 321,850/600 s → ≈2.90M total. The 5.7× slowdown is
  undisputed by all three measurements.
- **Rests on worker evidence (not re-verified by the coordinator):** the
  per-file line references inside the six evidence files (each worker verified
  its own on disk); the EP-vs-EP readings; the carrier contradiction quotes;
  the QC tally (66 files, 38 PASS / 28 FAIL, 391 new findings — corrected in fixReport_2) and the 37-cycle status table.
  Where a worker marked an item UNVERIFIED, this report carries it as
  UNVERIFIED rather than as a finding.

## Unverified items carried forward (not findings)

- Exact wording/options of Danny's option-6 widget (only the outcome is in
  files); first-asked date for EP56-into-line-hold (no dated record);
  whether L8 QC-8/9/10 "Cần sửa" items were fixed inside draft v9/v10 (no
  file pairs them); export duration/invocation, total Cloudflare version
  count + delete claim, live rendering state for `271e54c0`, gzip serving of
  the timeline; whether sim formulas honour `attrOrNull()` vs the `?? 10`
  fallback (data C-D7); whether LFS resolves the `.npz` on a fresh clone
  (`git lfs ls-files` returned 0 rows in the data worker's check); v8.9 QC
  verdict, label-collision screenshot, and F-NB-R2-1 artefacts (not in this
  repo); QC hour01/02/04/06/07 of cycle-8h-improvement (only hour03/hour05
  read).
