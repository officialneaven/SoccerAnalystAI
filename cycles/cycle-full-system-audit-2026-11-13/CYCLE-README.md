# CYCLE-README — Full-system audit 2026-11-13

- **Cycle:** `cycle-full-system-audit-2026-11-13`
- **Ordered by:** Danny, 19:45 +07 2026-11-13 — "Audit lại full hệ thống theo kiến trúc của ba xem bottleneck ở đâu, conflict kiến thức như nào."
- **Coordinator:** audit coordinator subagent (findings only)
- **Status:** ☑ Done — QC round 3 PASS 2026-11-13 20:48 +07 (`audit/vong-03/audit_3.md`, 0 blocker / 0 major / 0 minor; tally 66 files / 38 PASS / 28 FAIL / 391 findings stands; usable as basis for decisions)

## Instruction check (C15)

- Both sources re-read before the audit. Drive `.instruction` `AGENTS.md` md5
  `a97ea92186d5745812e84744b34c8b77` — byte-identical with local mirror
  `~/workspace/instruction/AGENTS.md` (same md5, verified this round); mirror date
  **2026-10-16**. The Drive value was last re-verified byte-identical by QC round 7
  at 19:30 the same day; no conflict found between the two sources.
- Audit rule: findings only. No edits to engine code, designs, or existing docs.
  Writes only inside this cycle dir. Git read-only.

## Architecture reference (Danny's — the audit standard)

- ONE match engine, no parallel sim; visualisation/UI only reads engine output.
- Real stats in, meaningful numbers out; missing data = BLANK, never invented,
  never 0-as-proxy; file-54 flags only where outcome ≥ expectation; numbers split
  by phase; L0–L7.
- 3 pillars: (1) engine 3D; (2) meaningful numbers (event contract
  time/phase/team/player/action/x/z/expectation/result/source, L0–L7, stats by
  phase, file-54 flags, event → numbers pipeline); (3) UI reads output directly.
- Module law: each module one job, clear name, talks through the common event
  contract, never peeks at another module's internal state, never computes the
  same thing twice, each module has its own test; constants PROVISIONAL with a
  source, no floating magic numbers.
- Phase laws: no inverse inference; asymmetric pair state_A ≠ state_B always;
  throw-in / GK goal kick → BUILD-UP first; every phase switch carries a reason
  + evidence.
- Loop law: measure real → name the mechanism → amend design + independent QC →
  implement with A/B on fixed seeds → re-measure → KEEP or REVERT. One mechanism
  at a time; no tuning numbers to look pretty.
- Performance-play direction (13/11, governing): focus on how the team plays
  (shape, phase awareness, purposeful movement), NOT chasing stat gates; 10,000
  teams = 10,000 different stat profiles.
- Builder never self-approves; independent QC; never write Done/green_bug_free
  while findings/evidence/rounds are missing.

## Committed state audited (not the working tree)

- Branch `feat/line-hold-4231` HEAD `ee7b290` (T2 line-hold, g_pull=0).
- `main` `94697f0` (L8 v10 baseline). `feat/p1-perception` `7bc8927`.
- Remote: line-hold still `507808f` (ee7b290 NOT pushed at audit start).
- Working tree at audit start has UNCOMMITTED changes: the in-flight F-01 fix
  round (`engine/src/line-hold.ts`, `sim.ts`, `types.ts`,
  `engine/test/line-hold.test.ts` — REST_DEFENCE_BOX, isSetPieceFrozen,
  restDefenceWarnings) plus the parked goal-kick recal (`restarts.test.ts`
  floor >4) and other pre-existing modifications. The audit targets the
  COMMITTED state and notes where the working tree differs.

## Scope

- Engine: `engine/src/` + `engine/test/` + fixture + constants.
- Knowledge: EP catalog EP01–EP65, BRAIN-SUMMARY, fulltext, rounds 1–5,
  `audit-nao-soccer/` (v3 + plan v2 + FIFA plan).
- Architecture docs: BLUEPRINT-MODULES, MAPPING, FC27 queue, modern-football
  (carrier spec, offball-100, CARRIER-MERGED), tactical store.
- Cycles + status: P1, orbit, line-hold (incl. MEASURE-LINE-HOLD.md 19:45),
  L5c/L6/L8, learning-watcher.
- Data: soccertrack-data, player-database, fm84-exports.
- Viewer/deploy: viewer-3d (canonical), cloudflare-viewer (patches + build
  script), live deploy chain. UI Game's in-flight 21-line shape drawing
  (task sent 19:35) is NOT audited — only the pipeline it lands in.
- The decision queue itself (F-02, F-05, D-2–D-9, tactics shape approval,
  Q3 camera, goal-kick floor, …).

## Workers (evidence files in this dir)

| Area | Evidence file |
|---|---|
| Engine code | `EVIDENCE-ENGINE.md` |
| Knowledge base (EP) | `EVIDENCE-KNOWLEDGE.md` |
| Architecture docs | `EVIDENCE-ARCHITECTURE.md` |
| Cycles + decision queue + watcher | `EVIDENCE-CYCLES-DECISIONS.md` |
| Data | `EVIDENCE-DATA.md` |
| Viewer / deploy | `EVIDENCE-VIEWER-DEPLOY.md` |

## Deliverables

- `AUDIT-SYSTEM.md` — **FILED 2026-11-13 ~20:20 +07** (464 lines): 12 ranked
  bottlenecks, 25 ranked conflicts, condensed decision-queue table, cleared
  items, coordinator verification notes (incl. 2 corrections: engine worker's
  C9 phrasing on the goal-kick log, QC7's 4.6M perceivedMate arithmetic).
  Top bottleneck: the decision queue (~21 awaiting Danny, 25 rows). Top new conflict: two PL
  2026/27 universes differing by 3 teams (data C-D1).
- Evidence files above.
