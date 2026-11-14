# EVIDENCE — Architecture Docs Area Audit

Cycle: `cycle-full-system-audit-2026-11-13` · Auditor: ARCHITECTURE-DOCS (findings only, no edits)
Audited state: branch `feat/line-hold-4231` HEAD `ee7b290`; `main` `94697f0` (baseline v10).
Instruction check (coordinator): Drive `.instruction` AGENTS.md md5 `a97ea92186d5745812e84744b34c8b77`,
byte-identical with local mirror `~/workspace/instruction/AGENTS.md`, mirror date 2026-10-16, no conflict.
No instruction conflict spotted while working.
Method: every claim below was verified on disk by grep / line read / `git show main:` comparison,
or is explicitly marked UNVERIFIED. Line numbers are branch `ee7b290` unless marked `main:`.

Working-tree note (per task brief): `cycles/FC27-MECHANISMS-QUEUE.md` carries an UNCOMMITTED
2-line fix. This audit quotes the COMMITTED version and notes the diff where it matters (§3, C-02/C-03).
Other dirty files in the tree (line-hold, P1, orbit, sim.ts, viewer) were NOT audited as docs;
code facts are quoted from the committed branch HEAD except where `main:` is stated.

---

## (a) Ranked bottlenecks

### BTL-1 — MAPPING.md line anchors are stale against BOTH audited refs: unusable as an implementation reference without re-anchoring
- **What jams:** `MAPPING.md` (742 lines) pins its evidence to `file:line` anchors from the
  working tree at mapping time 2026-11-08 ~01:30 (its own header states this, with
  `sim.ts` md5 `a3c0faf3…`, `pass.ts` md5 `cdc8186c…`). Since then `sim.ts` grew
  4249 lines (`main:`) → 5608 lines (branch) through P1, orbit and line-hold.
  A scripted check of all 61 unique `sim.ts`/`pass.ts` anchors in the file:
  only **13/61 have identical line text on `main:` vs branch**; 48/61 differ.
  Sample spot-checks on `main:` (where the file should be closest to mapping time):
  `sim.ts:407` claimed `export class Sim` — on `main:` line 407 is an `fkWall?` field
  (class is at **411**); `sim.ts:2188` claimed `decide(tick)` — on `main:` it is an
  `emit("free_kick"...)` line (decide call is at **2215**); `sim.ts:3516` claimed
  `wallCands` — on `main:` it is at **3550**; `sim.ts:461` claimed 22-player init —
  on `main:` it is a comment line. Exact survivors on `main:`: `sim.ts:2614` offside RNG
  (`rng.chance(0.25)`, verified), `sim.ts:171` ANCHORS (verified), `pass.ts:13`
  `PASS_SPEED_M_S = 20` (verified — `pass.ts` md5 `cdc8186c` is UNCHANGED on main
  and branch, so all `pass.ts` anchors survive).
- **Measured how much:** 61 anchors; ≥48 moved on branch; on `main:` at least the 4 sampled
  `sim.ts` anchors above are wrong by 4–34 lines, while 3 named anchors survive exactly.
  `main:` `sim.ts` md5 is `d91d11b6`, not the recorded `a3c0faf3` — i.e. the anchor base
  is already stale against `main`, not only against the branch.
- **What unblocks it:** one re-anchor pass: re-run every `file:line` in MAPPING.md against
  a pinned ref (suggest `main` `94697f0` + branch `ee7b290`), record the new md5s in the
  header, and either (i) convert anchors to symbol-anchored refs (`grep`-stable names,
  e.g. `Sim.decide`, `takeFreeKick/wallCands`) or (ii) stamp a "valid-as-of" commit per
  section. The file's own QC-1 fix F-N2 already established the md5-stamp convention —
  it just needs re-running.
- **If it stays:** implementers following MAPPING.md land on wrong lines (e.g. reading a
  comment or an unrelated statement where they expect `decide`), and every future audit
  must re-derive anchors by hand. The verdicts (KEEP/REFACTOR/MISSING) were QC-passed
  and remain usable; the *evidence pointers* do not.
- **Verdict on task Q1: NO — MAPPING.md is NOT still usable as an implementation
  reference as written.** Usable as a verdict + reasoning record (QC-2..QC-5 PASS),
  not as a line-accurate code map. EP references: **0** — `grep -c -i 'EP[0-9]+'` on
  MAPPING.md returns 0 (confirmed), so the mapping is also unlinked from the EP corpus
  (see BTL-3).

### BTL-2 — The FC27 queue file is stale in three ways at once and contradicts itself on L9/L10
- **What jams:** `cycles/FC27-MECHANISMS-QUEUE.md` (committed, 80 lines) is the ordering
  authority for L5c–L11+, but:
  1. "Vòng đang chạy" still says `L5c … đang sửa nháp sau QC-1 FAIL (B1, B2)` (line 16).
     L5c/AMEND-D is closed: its work is inside baseline v10 (`main` `94697f0`,
     "Baseline v10 (L8 pivot b…)") and P1/orbit/line-hold all build on top of it.
  2. Top-5 table still lists `L8` as queued ("3 nấc rời rạc… không middle gear, không ramp",
     line 21) — L8 is DONE and is the v10 baseline itself (commit `94697f0`).
     No commit since 2026-11-08 touches L6/L7/L9/L10 (`git log --grep L6|L7|L9|L10|Inspire|game-state`
     returns nothing); L6's offside RNG is still live code on the branch
     (`engine/src/sim.ts:3868`, `rng.chance(0.25)` — plus `sim.ts:3375` penalty 25%
     and `sim.ts:4586` a third `chance(0.25)`).
  3. **Internal contradiction (committed):** Top-5 table line 22 labels the game-state
     machine **`L9`**, while the "Thứ tự đã xếp lại (sau lineage)" table line 79 labels
     the same item **`L10`** (and reserves L9 for Inspire, line 78). The uncommitted
     2-line fix corrects line 22 L9→L10 — i.e. the fix is known and pending, the committed
     file is wrong.
  4. The queue's own anchor for the offside RNG, `sim.ts:2124` (lines 19, 75), is wrong on
     both refs: on `main:` line 2124 is a `foulThirdMid` counter; on the branch it is
     `const dir = …`. The RNG is at `main:2614` / branch `3868`.
- **Measured how much:** 4 of the queue's load-bearing rows are wrong/stale (L5c, L8, L9/L10
  label, `sim.ts:2124` anchor); 0 of L6/L7/L9/L10 have any implementation commit.
- **What unblocks it:** apply the pending 2-line fix (L9→L10 + FK wall, see C-02/C-03),
  then a queue-refresh pass: mark L5c done, L8 done (baseline v10), re-anchor `sim.ts:2124`→
  current lines, and re-date the "Vòng đang chạy" row to the line-hold cycle.
- **If it stays:** the next cycle picks up the wrong "current" item (L8 looks unstarted;
  game-state looks like L9, colliding with Inspire's L9 slot in the reorder table),
  and L6's premise ("RNG hides run-generation errors") is quoted against a dead line number.
- **Longest-waiting items:** L6 (queued 2026-11-06, premise unchanged — RNG still present),
  L7 (same date, press still radius-gated: `sim.ts:1458` `pressRadius = 15 + pressIntensity*20`,
  no gate — see §2), L9 Inspire (queued 2026-11-06 via lineage; **zero** hits for `inspire`
  in `engine/src/*.ts`), L10 game-state (queued 2026-11-06; instruction is still static —
  `sim.ts:784-785` reads `ins.lineHeight`/`ins.pressIntensity` with no score/time modulation;
  no `gameState`/`instructionModulat*` symbol in `sim.ts`).

### BTL-3 — Module-to-EP traceability exists only in people's heads: MAPPING.md has 0 EP refs, and no design doc maps B-modules to EPs
- **What jams:** The EP corpus grew to EP01–EP65 (+ EP66 stub) with full text in
  `chatgpt-brain/nao-soccer-fulltext/` (catalog `nao-soccer-EP-catalog.md`, 98 lines),
  but the architecture docs never link modules to EPs. `grep -c EP[0-9]+ MAPPING.md` = 0.
  MAPPING.md §7 (§7 lines 511–543) tracks brain rounds 01–05 only as prose summaries and
  concludes "không có ý mới nào từ brain-round để đưa vào" — written before round-04's
  THR/OFF/TRN decisions and before EP55–EP65 arrived (13/11). Spot-check of 5 modules:
  | Module | EP that governs it | Traceable in docs? |
  |---|---|---|
  | B3 Perception | EP56 Player Awareness/Scanning (full text 13/11) + brain round-02 | NO — DESIGN-P1.md:11 explicitly says "không EP56 (chưa ra)"; nothing since links P1 to EP56 |
  | B6 Space | EP47 Spatial Control (full text) | NO — no EP47 ref in MAPPING.md or line-hold design |
  | B7 Conflict resolution | EP54 Cross-System Conflict Resolution (XC01–XC12) | NO — no EP54 ref anywhere in MAPPING.md; `grep conflict engine/src/*.ts` = 0 (only `resolveRunPrediction` in `line-hold.ts:471` and `resolveRole` in `safe-key.ts:109`, neither a conflict resolver) |
  | B9 Passing | EP37 Passing Intelligence & Receiver Sync | NO — MAPPING.md B9 cites only `pass.ts` lines, no EP |
  | B22 Fatigue | EP53 Fatigue/Load (FL01–FL08) | NO — no EP53 ref; and no fatigue test file exists (`ls engine/test/ | grep -i fatigue\|energy` = empty) |
  The only EP linkage found anywhere is incidental: PLAN-ENGINE-MISSING-FIFA.md mentions
  "EP48–54" as "tầng trên", and DESIGN-P1 mentions EP56 only to exclude it.
- **Measured how much:** 0/5 sampled modules traceable; 0 EP refs in the 742-line mapping;
  EP catalog lists 65 EPs, none cited by any B-module section.
- **What unblocks it:** a one-page module↔EP index (B1–B24 × EP01–EP65, with "no EP" marked
  explicitly), maintained in the blueprint cycle dir; backfill the 5 sampled links first
  (B3→EP56, B6→EP47, B7→EP54, B9→EP37, B22→EP53) and require every future design doc
  to name its EP(s) or state "no EP".
- **If it stays:** EP specs (notably EP56 scanning/attention-budget and EP54 conflict
  resolution) evolve in the brain chat while the engine implements from older prose;
  the next auditor cannot tell whether B3/B7 implement EP56/EP54 or predate them.
  No module's spec lives ONLY in an EP file (all 5 sampled have a design doc or code
  module) — but the reverse gap is real: EP47/EP54/EP56/EP37/EP53 have no consumer
  record in architecture docs.

### BTL-4 — Tactical store: 118-dimension claim does not survive across its own artifacts, and nothing in the engine reads it
- **What jams:** The store (`tactical-store/`, schema v1.0, 2026-11-03, QC PASS) is
  documented as "13 nhóm, 118 chiều" — but the count is artifact-dependent:
  - `tactical-store/schema.md` prose list: **118** exactly (8+8+10+10+10+10+12+8+10+8+8+8+8,
    counted by script from the `A01…M08` items).
  - `tactical-store/template.json` top-level fields: **120** — group A has 10 keys
    (`channel, date_posted, dossier_source, duration, name, single_source, source_type,
    tactic_id, verdict, video_url`) vs schema A's 8 dims: A05 (date+duration) is split
    into two fields and A08 (verdict+single-source) into two. The other 12 groups match.
  - `tactical-store/check-tactic.mjs` reports "template keys: **133**" (= 120 fields +
    13 group names, by its counting).
  So "118 dimensions" is true only of the prose list; the machine-readable template
  implements 120 fields. The cycle's QC ("QC độc lập đếm chiều", CYCLE.md:12) counted
  the prose list, not the template.
  - Coverage: `tactical-store/tactics/` contains **exactly 1 tactic**
    (`75-galovic-pep-patterns.json`). The validator PASSES it (133/133 template keys
    present, 37 explicit BLANK) but flags **47 extra keys** ("allowed, review") —
    per-phase nested sub-objects (`C_phases.shapes_per_phase.build_up`, …) that the
    template does not define. The single tactic already extends the schema ad hoc.
  - Consumption: `grep -ri 'tactical-store' engine/src/*.ts` = **0 hits**. No engine
    module imports, reads, or references the store, its schema, or any tactic JSON.
    The store's own README says it exists so the engine can "đọc thẳng" — that read
    path does not exist. Its `L_engine.module_map` dimension is a free-text field
    in one JSON file, not a loader contract.
  - PROVISIONAL vs decided: schema.md rules state every video-derived parameter is
    PROVISIONAL and BLANK is literal; the one tactic file carries 37 BLANKs of 133
    keys (validator count) — i.e. ~28% explicitly unknown. Nothing in the store is
    marked "decided/chốt" as an engine input.
- **Measured how much:** 118 vs 120 vs 133 (three counts for one claim); 1/150+ dossiers
  converted to a tactic JSON; 0 engine references; 47 unreviewed extra keys in the
  only tactic file.
- **What unblocks it:** (1) reconcile the count — either merge template A's split fields
  back to 8 or re-issue schema as 120 and re-QC; (2) decide the store's consumer: a
  loader/contract (even a read-only `loadTactic()` + test) or an explicit "knowledge-only,
  not an engine input" ruling; (3) review the 47 extra keys — either promote them into
  the template or reject them, before a second tactic copies the ad-hoc shape.
- **If it stays:** the store is a write-only archive: dossiers pile up in
  `modern-football/` (150 files), the JSON store stays at 1 tactic, and any future
  "engine reads tactics" work starts from a schema whose own field count is disputed
  and whose only instance already violates it.

### BTL-5 — B20 backtest is still MISSING and the harness it would formalize is scattered across ~17 ad-hoc scripts
- **What jams:** MAPPING.md B20 verdict MISSING, evidence "`grep backtest engine/src/` = 0".
  Re-verified 2026-11-13: `grep -ri backtest engine/src/*.ts engine/test/*.ts engine/*.ts`
  = **0 hits**. There is still no backtest module, API, or scenario fixture (no `SCN-*`
  file anywhere in the audit scope; B21's "SCN-style fixtures" note is still open).
  What exists instead: `engine/measure-*.ts` (17 scripts: measure-fatigue, measure-metrics,
  measure-pass-failures, …), A/B paired-seed scripts, `stats-pipeline.ts` (L0–L7),
  and `analytics.ts` — none of them a runnable backtest (no scenario in → gate report out).
  PLAN-ENGINE-MISSING-FIFA.md P7 (Measurement harness B20) explicitly defers this to
  AFTER P0–P6, so the gap is by plan, not by accident — but P0–P2 are now done and no
  P7 start is recorded anywhere.
- **Measured how much:** 0 backtest symbols in ~10k lines of engine code; 17 measure scripts
  with no common runner, no scenario registry, no gate report.
- **What unblocks it:** P7 start decision: formalize the existing measure scripts behind
  one runner + scenario fixtures (SCN-001→006 from the blueprint, still BLANK in
  BLUEPRINT-MODULES.md) + gate report. Until then every "regression" claim rests on
  hand-run scripts.
- **If it stays:** each loop re-proves its own gates by hand (as the P1 shot-drop diagnosis
  had to), and cross-loop comparability (L5c vs P1 vs line-hold numbers) keeps depending
  on prose, not a harness.

### BTL-6 — B6 Space is only partially present: line-hold is a graph, not pitch control
- **What jams:** MAPPING.md B6 = MISSING ("`grep voronoi|pitchControl` = 0; `laneClear` is
  a fragment, not a module"). Re-verified: `grep -ri voronoi engine/src/*.ts` = 0;
  `grep -ri 'pitch control|pitchControl' engine/src/*.ts` = 0. What arrived since:
  `engine/src/line-hold.ts` (827 lines, committed `ee7b290`) implements a line graph
  (`LINE_GRAPH_4231`, `SLOT_ANCHOR`, `REST_DEFENCE_BOX`, `phaseClock`/`defPhaseClock`)
  and `sim.ts` consumes it (`sim.ts:150-178` import, `:1857-1859` state, `:2168-2169`,
  `:2237-2239` pull). That is structure-holding (a B5/team-shape concern as much as B6),
  not pitch control: no Voronoi, no zone ownership, no passing-lane scoring in
  `scorePassTarget` (MAPPING.md B6's "không có hạng lane" still holds — `pass.ts:376`
  unchanged, md5 identical). EP47 (Spatial Control, full text) has no consumer.
- **Measured how much:** B6 goes from "0 fragments" to "1 graph module + lane-ray constants
  (`offball.ts:18-19` LANE_RAY_M=5, LANE_HALF_WIDTH_M=2.5)"; Voronoi/pitch-control/
  lane-scoring remain 0.
- **What unblocks it:** PLAN P2's stated scope (space control as decision input, not
  just a pull force) + EP47 as its spec; decide whether line-hold counts as P2-partial
  or is a separate B5 item, and record it — currently neither MAPPING.md nor the
  line-hold design claims a B6 verdict change.
- **If it stays:** B6 stays MISSING on paper while a space-adjacent module grows
  unclassified, and the next P2 implementer cannot tell what is done vs open.

### BTL-7 — B24 replay/debug: state hash still absent; determinism test still 180 s, not full-90
- **What jams:** MAPPING.md B24 = REFACTOR: "`grep stateHash|StateHash` = 0; determinism
  test only 180 s". Re-verified: `grep -ri stateHash engine/src/` = 0;
  `engine/src/replay.ts` is still 29 lines (`snapshotAt`/`eventsUpTo`/`replayAt`,
  playback-only, no re-run, no hash); `engine/test/sim.test.ts:35-42` still runs
  180 s / 5400 ticks (`config matchDurationSeconds: 180`, `run(123)` twice, deepEqual
  events+snapshots+score). EP62 (Determinism, DL1–DL5) now exists in full text and
  explicitly forbids claiming DL4/DL5 without real tests — no DL claim is recorded
  for the engine, which is honest but leaves the B24 gap open.
- **Measured how much:** 0 state-hash symbols; determinism coverage 180/5400 s (3.3% of a
  90-min match) in the only same-seed test.
- **What unblocks it:** P7 (BTL-5) is the natural home: add a state hash + extend the
  same-seed test to full 90 min as MAPPING.md B24 prescribes; record the DL level
  (EP62) the engine actually meets.
- **If it stays:** "same seed → same result" is proven only for 3 minutes; a
  nondeterminism that appears after minute 3 (e.g. in restart/line-hold paths) has
  no automated tripwire.

---

## (b) Conflicts (both sides + file:line + severity + resolving decision/measurement)

Severity: Chặn = blocks a decision/implementation; Lớn = wrong numbers or wrong
ordering in a live doc; Nhỏ = wording/count drift. Status: NEW = first recorded
here; KNOWN = recorded before, with current status.

### C-01 — MAPPING.md anchor base vs current code (staleness) — NEW, Lớn
- Side A — `cycles/cycle-blueprint-map-2026-11-08/MAPPING.md:20-27`: anchors are pinned
  to the 2026-11-08 working tree, `sim.ts` md5 `a3c0faf3…`, `pass.ts` md5 `cdc8186c…`.
- Side B — measured 2026-11-13: `main:` `sim.ts` md5 `d91d11b6` (4249 lines),
  branch `sim.ts` md5 `98751372` (5608 lines); only 13/61 anchors keep identical line
  text main-vs-branch; sampled `sim.ts:407/461/2188/3516` are wrong on `main:` too
  (true lines 411/—/2215/3550). `pass.ts` md5 `cdc8186c` unchanged — its anchors survive.
- Resolving decision/measurement: re-anchor pass against pinned refs (BTL-1) + record
  new md5s; until then treat MAPPING.md evidence pointers as historical, verdicts only.
  Severity Lớn (verdicts unaffected, pointers misleading).

### C-02 — FC27 queue: game-state machine is L9 (Top-5) vs L10 (reorder table) — NEW (as a committed-file contradiction), Chặn
- Side A — `cycles/FC27-MECHANISMS-QUEUE.md:22` (committed): `| L9 | **#5: game-state
  machine 2 lớp** …`.
- Side B — same file `:75-79` (committed): reorder table lists L9 = Inspire (line 78)
  and `| L10 | Game-state machine 2 lớp …` (line 79). MAPPING.md changelog
  (F-C2) already records the fix "game-state L9 → L10; thêm hàng Inspire L9".
- The UNCOMMITTED 2-line fix changes line 22 L9→L10, i.e. it resolves this side.
- Resolving decision: apply the pending fix (commit it); no Danny decision needed —
  the L10 label is already the QC-agreed one (MAPPING.md F-C2, QC-MAPPING-2 PASS).
  Severity Chặn for queue readers (two L9s: game-state and Inspire collide).

### C-03 — FC27 queue §2.11: "FK không wall" vs code "FK CÓ wall" — KNOWN, status: fix pending uncommitted, Lớn
- Side A — `cycles/FC27-MECHANISMS-QUEUE.md` §2.11 row (committed): "FK không wall,
  không GK set".
- Side B — code: wall built in `takeFreeKick`, `wallCands` at `main:3550` /
  branch `sim.ts` (MAPPING.md B17 cites `sim.ts:3516` at mapping time); QC-MAPPING-1
  F-C4 already ruled Side A wrong ("FK không wall là sai", wall present since L5c).
  The uncommitted fix changes the row to "FK có wall, không GK set" — resolving it.
  MAPPING.md B17 itself notes the queue needs this fix "ngoài cycle dir này nên báo
  parent xử lý".
- Resolving decision: apply the pending fix; remaining true gap is only "không GK set".
  Severity Lớn (a false premise in the set-piece row; the FK xG rescale in the same
  row depends on the wall premise).

### C-04 — B22 queue §2.12(b): "sprint speed chưa nối energy" vs code "ĐÃ nối" — KNOWN, status: still open, needs parent/QC confirm, Lớn
- Side A — `cycles/FC27-MECHANISMS-QUEUE.md` §2.12 row: "Nối energyFactor vào (a) tần
  suất press, (b) tốc độ sprint, (c) lỗi sai" — listed as work to do.
- Side B — code: sprint/jog speed already read energy — `engine/src/pass.ts:49,57`
  (`jogSpeedMS`/`sprintSpeedMS` take `energy`, md5 unchanged since mapping);
  `engine/src/sim.ts:1300-1330` `movePlayer` computes `baseSpeed = (0.073 + pace/20*0.102)
  * this.energyFactor(p)`; tackle `sim.ts:3278` and shot `sim.ts:3662` also read
  `energyFactor`. MAPPING.md B22 already flags this: "mục (b) … code hiện tại ĐÃ nối …
  cần parent/QC xác nhận lại trước khi gạch (b), mapping không tự gạch."
- By contrast (a) and (c) are genuinely open: press blocks (`sim.ts:1458-1465`,
  `:1623-1624`, `:2672-2680`) contain **0** `energy` references (verified), and
  `unforcedErrors` increments at `sim.ts:4084` (`nearDist > 8`) and `:4384` (`tp < 0.3`)
  with no energy term.
- Resolving decision/measurement: parent/QC confirms (b) done and strikes it from the
  queue; (a) press-frequency and (c) error-rate wiring remain B22 work (no test file
  for fatigue/energy exists — see BTL-3).
  Severity Lớn (the queue overstates B22 remaining work by one third; (a)/(c) are real).

### C-05 — E-1 run-start trigger: eye contact (T) vs lane open (C) — KNOWN, status: PROVISIONAL proposal only, Chặn
- Side A — `CARRIER-MERGED.md:379-381` (T-19, tactics): "Runner bắt đầu chạy SAU khi
  giao tiếp bằng mắt với carrier".
- Side B — same file `:381` (C-010, engine): "Runner chỉ bắt đầu chạy khi lane mở".
- Brain round-04 proposal (NOT a decision): `round-04-third-man-offside.md:179-220`
  + `BRAIN-SUMMARY.md:49` THR-02 — "Lane opening là cue không gian chính; passer intent
  là cue xác nhận (không AND/OR tuyệt đối, thay eye contact bằng passerIntentCue suy
  từ hướng thân/chân trụ/hướng nhìn)". BRAIN-SUMMARY.md:51 states explicitly:
  "Tất cả vẫn PROVISIONAL — cần ba/Architect chốt mới thành quyết định."
  The audit of the brain (`audit-nao-soccer/AUDIT-EP-GAPS.md:75`, G-EP05-02) agrees:
  "E-1/E-2/E-3 chỉ có đáp án đề xuất PROVISIONAL".
- Resolving decision/measurement: Danny/Architect picks AND / OR / priority (or accepts
  THR-02's passer-intent replacement); then measure trigger agreement from real video.
  Until then the engine must not hard-code either side. Severity Chặn (decides run-start logic).

### C-06 — E-2 late-run start: striker received (T) vs striker held firm (C) — KNOWN, status: PROVISIONAL proposal only, Chặn
- Side A — `CARRIER-MERGED.md:385-387` (T-26): late runner starts when "tiền đạo đã
  nhận bóng" (striker received).
- Side B — same file `:387` (C-034): late runner starts only when "striker giữ bóng
  chắc" (held firm) — "không chỉ chạm bóng".
- Brain round-04 proposal (NOT a decision): THR-03 (`BRAIN-SUMMARY.md:49`) — "late runner
  commit khi link player CONTROL_ESTABLISHED hoặc ACTION_READY (không đợi held firm;
  first contact chỉ arm)". Same PROVISIONAL status as C-05 (BRAIN-SUMMARY.md:51).
- Resolving decision/measurement: Danny/Architect picks the start tick (receipt vs
  control-established vs held-firm); measure Δt between receipt and control from video.
  Severity Chặn (decides late-run timing; the two ticks differ whenever the striker is
  challenged on receipt).

### C-07 — E-3 third-man timing: BLANK (T) vs a stated law (C) — KNOWN, status: PROVISIONAL, BLANK upheld by brain, Chặn
- Side A — `CARRIER-MERGED.md:391-393` (T-11): third-man start timing is **BLANK** —
  "trước hay sau khi trung gian nhận bóng — spec §7.1 BLANK — cần đo".
- Side B — same file `:393` (C-016): "Third man bắt đầu chạy đúng lúc trung gian nhận
  bóng (để presser kịp commit vào trung gian trước), không chạy trước khi trung gian
  có bóng" — a specific law where T records no measurement. CARRIER-MERGED.md itself
  warns C-016 is "lựa chọn thiết kế PROVISIONAL của engine, không phải số đo".
- Brain round-04: THR-04 (`BRAIN-SUMMARY.md:49`, `round-04:741-753`) sides with Side A
  in substance — "Timing third-man hiện là BLANK; cần tracking annotation" (2 independent
  annotators, Δt_contact/Δt_kick/Δt_release; 30 runs insufficient) — and THR-01 replaces
  a fixed kick/receipt mốc with progressive commitment (ARMED→PRE_RUN→COMMITTED→
  RELEASED→ABORTED). Still PROVISIONAL (BRAIN-SUMMARY.md:51).
- Resolving decision/measurement: annotation measurement per THR-04's method (M-07 in
  `audit-nao-soccer/PLAN-BO-SUNG-v2.md:91,127`, Cohen's κ for agreement); until then
  C-016 stays labelled PROVISIONAL and must not be read as measured.
  Severity Chặn (a law asserted over a BLANK; if C-016 were implemented as fact, the
  engine would bake in an unmeasured timing).

### C-08 — Q5 transition window: 5 s (file 61) vs 10 s (lỗ hổng 5) — KNOWN, status: PROVISIONAL proposal (split the window), Lớn
- Side A — `CARRIER-MERGED.md:436-444` (Q5): file 61 fixes the transition window at
  150 tick = 5 s (PROVISIONAL); 11 C-items carry the Q5 tag.
- Side B — same section: "lỗ hổng 5" proposes 10 s; the off-ball spec itself uses 10 s
  (`modern-football/off-ball-movement-around-carrier-spec.md:208`, §2.4 "Attacking
  transition (10 giây đầu sau đoạt bóng)") while T-58/T-72 record the window as BLANK.
- Brain round-04 proposal (NOT a decision): TRN-01/TRN-02 (`round-04:752-753`,
  `BRAIN-SUMMARY.md:49`) — "0–5s là counter-press window chính; 5–10s là extended
  transition/pressure window; transition kết thúc theo sự kiện, không theo đồng hồ;
  đo T_regain/T_escape, Kaplan–Meier". The brain audit (AUDIT-EP-GAPS.md:73, B-09)
  records Q5 as "ĐÃ CÓ ĐÁP ÁN ĐỀ XUẤT (dùng cả 5 s và 10 s cho hai khái niệm khác
  nhau) — vẫn PROVISIONAL".
- New wrinkle (NEW): the line-hold design now hard-codes a THIRD window in the same
  territory — defensive transition "0–8s → counter-press" (`DESIGN-LINE-HOLD-4231.md:574`,
  `:1112`; §5.5(c) burst "5–8 s", B-13 tick range [150, 240]) — which is neither
  TRN-01's 0–5 s nor file 61's 5 s nor the spec's 10 s, and is recorded as BLANK
  ("burst hết ở tick nào trong khoảng này là BLANK", `:1770`). So three windows
  (5 s / 5–8 s / 10 s) now coexist in three docs for the same transition.
- Resolving decision/measurement: Danny/Architect either adopts TRN-01/TRN-02 (and then
  line-hold's 0–8 s must be re-expressed as 0–5 s burst + 5–8 s extended, or rejected),
  or picks a single window; measure T_regain/T_escape distributions from real video.
  Severity Lớn (measurement windows decide V10/C-098; the 5–8 s variant is new and unexamined).

### C-09 — Q1–Q4: still OPEN with no proposal at all — KNOWN, status: open, Lớn
- Q1 — `CARRIER-MERGED.md:405-409`: open continuous clips to find pressing-trigger
  causes (T1–T6)? 8 C-items tagged. No proposal in BRAIN-SUMMARY (only Q5 is addressed).
- Q2 — `:413-417`: do T5/T6 enter the engine as ASSUMED behaviour, or wait for a positive
  case? (T-68 records T5 = 0, ASSUMED.) No proposal recorded.
- Q3 — `:421-425`: keep file 34's 5 m threshold, or switch to a qualitative threshold
  (frames + people + direction)? C-052, C-065. No proposal recorded.
- Q4 — `:429-433`: adopt the §5.4 priority order (C-082–C-088, 7 layers) as proposed,
  or measure from real matches first? No proposal recorded.
- CARRIER-MERGED.md §7 (lines 468-469) states the file itself answers none of Q1–Q5
  and decides none of E-1/E-2/E-3. Status unchanged since 2026-11-07.
- Resolving decision/measurement: Danny decisions for Q1–Q4 (Q5 at least has TRN-01/02
  to react to); Q2 in particular gates whether the engine may contain ASSUMED trigger
  behaviour at all. Severity Lớn (Q2 is a policy decision, not a measurement).

### C-10 — Tactical store count: 118 (schema) vs 120 (template) vs 133 (validator) — NEW, Nhỏ
- Side A — `tactical-store/schema.md:1` + CYCLE.md:12: "13 nhóm, 118 chiều" (QC counted
  the prose list; script recount confirms 118 items A01–M08).
- Side B — `tactical-store/template.json`: 120 top-level fields (group A split in two
  places, see BTL-4); `check-tactic.mjs` reports "template keys: 133" (120 + 13 group names).
- Resolving decision: single counting rule + re-issue (merge template A back to 8, or
  re-issue schema as 120 and re-QC the template). Severity Nhỏ (no engine consumer yet,
  so nothing reads the wrong count — but the "118" claim is the store's headline number).

### C-11 — BLUEPRINT-MODULES.md still says B22–B24 are BLANK, after MAPPING.md filled them from the full text — NEW, Nhỏ
- Side A — `cycles/cycle-blueprint-map-2026-11-08/BLUEPRINT-MODULES.md` (B22–B24 rows):
  "(chưa rõ tên) … BLANK — chờ toàn văn".
- Side B — `MAPPING.md:5-11` + §8: full text `chatgpt-blueprint-2d-full.md` obtained
  2026-11-08 ~01:45 (2205 lines, verified on disk), B22 = Fatigue & Performance Engine,
  B23 = Match Analytics Engine, B24 = Simulation Replay & Debug Engine, all REFACTOR,
  counts KEEP 5 / REFACTOR 15 / REPLACE 0 / MISSING 4 / BLANK 0 = 24 (MAPPING.md:427-433).
  BLUEPRINT-MODULES.md was never updated after the full text arrived (its header still
  warns the full text "CHƯA lấy được").
- Resolving decision: one-line update to BLUEPRINT-MODULES.md pointing at MAPPING.md §8
  (or a note that the file is superseded as the module list). Severity Nhỏ (anyone reading
  the blueprint file first gets the pre-full-text picture).

### C-12 — PLAN P0–P8 order vs FC27 queue order: L6-offside has no PLAN phase — NEW, Nhỏ
- Side A — `cycles/FC27-MECHANISMS-QUEUE.md:19,75`: L6 (offside deterministic + run
  generation) is the FIRST queued item after L5c, and PLAN-ENGINE-MISSING-FIFA.md:27
  records "Offside/trận 14.33 vs ≤ 4.5 — thiếu passer-side filter (L6 đã draft, chưa implement)".
- Side B — `PLAN-ENGINE-MISSING-FIFA.md:34-73` (P0→P8): P1 perception → P2 space →
  P3 decision+L10 → P4 conflict+GK → P5 locomotion → P6 restart → P7 harness → P8 feel.
  Offside deterministic (L6) is not a named phase; it is reachable only as part of P3/P4
  (passer-side filter OFF-01–04 lives in brain round-04, not in the PLAN's phase list).
  The PLAN's own P0 note says "nếu 1 vòng không xong thì park L8, lấy L6 trước" — i.e.
  L6 is treated as a fallback, not a phase.
- Resolving decision: record where L6 sits in PLAN order (P3? P4? before P2?) — the two
  orderings currently answer "what's next after P1" differently (queue: L6; PLAN: P2 space,
  which is what line-hold is doing in practice).
  Severity Nhỏ (both docs agree P1 first; the divergence only bites at the next pick).

### C-13 — CARRIER-MERGED §0: C-081 Q1/Q2 tag vs footer count (7 vs 8) — KNOWN, status: recorded, unfixed, Nhỏ
- Side A — `CARRIER-MERGED.md:22`: C-081 carries tag "Q1/Q2 MỞ", so Q1 = 8 items.
- Side B — `CARRIER-100.md` footer: Q1 lists 7 items (missing C-081), Q2 lists C-081, C-099.
  CARRIER-MERGED.md §0 flags it as "lỗi ghi tag/footer, không phải mâu thuẫn nội dung —
  ghi lại để ba/QC sửa footer, không tự sửa C-list."
- Resolving decision: fix the footer (or the tag) — a one-line correction; still unfixed
  at audit time. Severity Nhỏ.

---

## (c) What was checked and CLEARED

1. **Blueprint counts (task Q2, first half): KEEP 5 / REFACTOR 15 / REPLACE 0 / MISSING 4 /
   BLANK 0 = 24 — CLEARED as internally consistent.** MAPPING.md:427-433 table matches the
   per-module verdicts (B1,B2,B8,B19,B21 KEEP; B4,B5,B9–B18,B22,B23,B24 REFACTOR;
   B3,B6,B7,B20 MISSING). QC chain: QC-MAPPING-1 FAIL (5 Chặn F-C1–F-C5) → QC-MAPPING-2
   PASS (all 14 findings fixed) → QC-MAPPING-3 FAIL hẹp → QC-MAPPING-4 PASS hẹp →
   QC-MAPPING-5 PASS hẹp (F-R7 fixed). The chain is complete and each round is narrowly
   scoped to new material only.
2. **B3 Perception — was MISSING, now PARTIALLY PRESENT (P1).** `engine/src/perception.ts`
   (234 lines, pure module, FOV/scan/memory/BLANK-confidence) exists on the branch
   (NOT on `main:` — `git show main:engine/src/perception.ts` fails) and `sim.ts`
   wires it in (`sim.ts:88` import, `:393` field, `:580/:585` init, `:1966-2076` scan tick,
   `:625-698` perceived scoring). Tests: `engine/test/perception.test.ts`, `p1-rec.test.ts`,
   `p1-use.test.ts`. Verdict change B3 MISSING→(partial) is NOT yet recorded in MAPPING.md —
   recorded here as a doc lag, not a code gap. P1 is committed (`0ec19fd`, suite 188/189).
3. **B7 Conflict resolution — still MISSING, CLEARED as correctly diagnosed.**
   No resolver in `engine/src/*.ts`; only scattered hard rules (interception < 1.5 m,
   `CONTROL_RADIUS_M`, first-touch `controlProb`) plus per-situation arrival contests
   (`sim.ts:472,484,779,3961,4534,4916,4938` — comments, not a module). MAPPING.md B7
   verdict stands.
4. **B20 Backtest — still MISSING, CLEARED as correctly diagnosed** (see BTL-5).
5. **B22 fatigue wiring — partially verified, split verdict (see C-04).**
   Speed/shoot/tackle: WIRED (`pass.ts:49,57`; `sim.ts:1300-1330` movePlayer,
   `:3278` tackle, `:3662` shot). Press frequency / error rate: NOT wired (0 energy refs
   in press blocks; `unforcedErrors` at `:4084`/`:4384` distance/touch only). No
   fatigue/energy test file. MAPPING.md B22 REFACTOR stands; queue §2.12(b) is the
   only overstated sub-item.
6. **B23 analytics — REFACTOR claim CLEARED as accurate.** `engine/src/analytics.ts` is
   38 lines, `analyse()` counts exactly 7 metrics (goals, shots, passes, passesFailed,
   passCompletion, xgSum, possessionChanges — `analytics.ts:5-15`). `grep -ri third-man|
   thirdMan engine/src/*.ts` = 0 hits. `stats-pipeline.ts` L0–L7 exists (413 lines) but
   §29 interaction metrics (third-man, support availability, transition reaction) are absent.
7. **B24 replay — REFACTOR claim CLEARED as accurate.** `engine/src/replay.ts` = 29 lines
   (verified); `stateHash` = 0 hits; determinism test = 180 s / 5400 ticks only
   (`engine/test/sim.test.ts:35-42`, config `matchDurationSeconds: 180`). No full-90
   same-seed test.
8. **Tactical store coverage count — CLEARED with correction.** Schema prose = 118 dims
   in 13 groups (recounted by script). The "118" is correct for `schema.md`; the
   discrepancy is template-vs-schema (C-10), not a miscount of the schema.
9. **Carrier lists — CLEARED as counted.** T-list 100 items, C-list v1.1 100 items
   (CARRIER-MERGED.md §0); T-list 87 PROVISIONAL + 13 BLANK; C-list 72 PROVISIONAL +
   61 BLANK-parameter (§7). Off-ball spec (`modern-football/off-ball-movement-around-carrier-spec.md`,
   747 lines, §0–§8) and T-list files (`modern-football/offball-100/`, INDEX.md 100 rows)
   exist and match the merged file's citations.
10. **PLAN-ENGINE-MISSING-FIFA.md P0–P8 — CLEARED as a coherent phase order, status:**
    P0 orbit done (commit `7945e00`, on branch only — NOT an ancestor of `main:`);
    P1 perception done (`0ec19fd`); P2 space in-flight (line-hold, commit `ee7b290`,
    working tree dirty on top); P3–P8 not started (no commits, no design docs beyond
    the PLAN itself). P0's "L8 vs L6" decision note (PLAN:84, D-1) is recorded as
    Danny's call, not taken here.
11. **BLUEPRINT-MODULES.md module list — CLEARED as the correct 24-module base.**
    21 named + 3 BLANK at extraction time; the 3 names were later filled from the full
    text (MAPPING.md §8). The file's own warning that it is second-hand (browser-task
    read, not verbatim) is now outdated — full text exists (`chatgpt-blueprint-2d-full.md`,
    2205 lines) — see C-11.
12. **FC27 uncommitted 2-line fix — verified as correct against the evidence.**
    Hunk 1 (Top-5 row L9→L10) resolves C-02; hunk 2 (§2.11 "FK không wall"→"FK có wall")
    resolves C-03. Both match QC-MAPPING-1 findings F-C2/F-C4. The committed version
    audited here is the pre-fix version; the fix should be committed, not re-debated.
13. **Test-suite counts in MAPPING.md — stale but not wrong for their time.**
    MAPPING.md cites 25 test files / suite 139/141; the branch now has 31 test files
    (`ls engine/test/*.ts`). No suite re-run was done in this audit (out of scope for
    a docs audit); the count drift is noted, not scored.
14. **No new instruction conflict found.** Both instruction sources agree on the
    one-engine law, the loop law, and the audit-per-round rule; nothing in the
    architecture docs contradicts either source. The performance-play direction
    (13/11, governing) is consistent with the FC27 queue's ordering principle
    ("tác động tới giống trận thật") and with PLAN P0–P8's sequencing.

---

## Appendix — verification log (commands run, all read-only)

- `git rev-parse HEAD` = `ee7b290`, `main` = `94697f0`; `git status --short` (dirty files listed in header note); `git diff -- cycles/FC27-MECHANISMS-QUEUE.md` (2 hunks).
- `grep -c -i 'EP[0-9]+' MAPPING.md` = 0; anchor extraction script (61 unique anchors; 13/61 identical main-vs-branch); `git show main:engine/src/sim.ts` line reads (2614, 171, 407, 411, 2188, 2215, 3516, 3550); md5s (`sim.ts` main `d91d11b6`, branch `98751372`; `pass.ts` `cdc8186c` both).
- `grep -ri voronoi|pitchControl|backtest|stateHash|third-man|inspire engine/src/*.ts` = 0 each (backtest also 0 across `engine/*.ts` + `engine/test/*.ts`); `wc -l` analytics.ts 38, replay.ts 29, perception.ts 234, line-hold.ts 827, sim.ts 5608 (branch) / 4249 (main).
- `grep -n energyFactor sim.ts` (736, 1319, 1325, 3278, 3662, 3909); press-block energy counts 0/0/0 (lines 1458, 1623, 2672 regions); `unforcedErrors` increments at 4084/4384.
- Tactical store: python count of schema.md (118), template.json top-level (120), validator run `node check-tactic.mjs template.json tactics/75-galovic-pep-patterns.json` → PASS, 133/133, 37 BLANK, 47 extra keys; `grep -ri tactical-store engine/src/*.ts` = 0; `ls tactical-store/tactics/` = 1 file.
- Carrier: `sed -n 375-400, 405-475` CARRIER-MERGED.md (E-1/E-2/E-3, Q1–Q5); BRAIN-SUMMARY.md:49,51 (THR/TRN PROVISIONAL); AUDIT-EP-GAPS.md:73,75 (G-EP03-01, G-EP05-02); round-04 lines 179-220, 741-753.
- Queue: `git show HEAD:cycles/FC27-MECHANISMS-QUEUE.md | grep -n '^| L[0-9]'` (lines 19-22 vs 75-79); `git log --grep L6|L7|L9|L10|Inspire|game-state` = empty; offside RNG at branch `sim.ts:3868` (+3375, +4586).
- PLAN: `grep -n P[0-8] PLAN-ENGINE-MISSING-FIFA.md`; `git branch --contains 7945e00` = feat branches only, not main.
- QC chain: QC-MAPPING-1..5 verdict lines (FAIL → PASS → FAIL hẹp → PASS hẹp → PASS hẹp).

## Open items this audit does NOT resolve (for parent/coordinator)

- Danny/Architect decisions still owed: E-1, E-2, E-3 (accept THR-01–04 or pick sides); Q1–Q4 (no proposals exist); Q5 (accept TRN-01/TRN-02 split or pick one window); line-hold 0–8 s window vs TRN-01 0–5 s (C-08 wrinkle).
- Parent/QC confirm: B22 §2.12(b) already done (C-04); where L6 sits in PLAN order (C-12); P7 start (BTL-5).
- Mechanical follow-ups: re-anchor MAPPING.md (BTL-1); commit the FC27 2-line fix (C-02/C-03); reconcile store count 118/120/133 (C-10); update BLUEPRINT-MODULES.md B22–B24 (C-11); fix CARRIER-100.md Q1 footer (C-13).
