# Instruction check — cycle-line-hold-2026-11-13 (13/11 09:28 +07)

Per CORE LAW (C15): both sources re-read before work; version applied =
mirror sync date; record the date here.

## Source 1 — Drive `.instruction`
- Folder found: `.instruction` (Drive id `1PjECFsM1gx-F94V-LBrjMGAm-4XuSOVU`),
  connected account, listed 13/11 09:27 +07.
- Top-level contents match the mirror: AGENTS.md, README.md, CLAUDE.md,
  00-QUY-TRINH-DONG-BO-MD-HTML, docs/, skills/, scripts/, framework/.
- AGENTS.md downloaded from Drive and diffed against the mirror:
  **byte-identical**. No conflict between the two sources on the files checked.

## Source 2 — repo mirror `~/workspace/instruction/`
- Read 13/11 09:27–09:28: `framework/CHU-TRINH-XAY-DUNG.md`,
  `docs/plan/architect/skills/QUY-TRINH-LAP-10X.md`,
  `docs/execute/QCAgent/skills/QUY-TRINH-AUDIT-THEO-VONG.md`,
  `AGENTS.md` (C7–C15).
- Mirror file dates: AGENTS.md + audit process 2026-10-16; CHU-TRINH +
  LAP-10X 2026-10-07. **Mirror date recorded for this cycle: 2026-10-16**
  (latest material in the mirror).

## Rules applied to this cycle
- CYCLE-01 contract + REQ→TASK→impl→TEST→evidence→gate matrix: in
  `CYCLE-README.md`.
- LAP-10X: design runs 10 rounds, each with a `.md` log; ref fixed before
  round 1 = SHAPE-LINES §1–§2 + CYCLE-README task matrix.
- Audit per round: `audit/vong-NN/audit_N.md` → `fixReport_N.md` →
  `audit_N+1.md`, never overwrite; 10 QC rounds, last round 0 open findings.
- Builder never self-approves; QC is a separate independent subagent.
- No `☑ Done` / `green_bug_free` without evidence; un-run product stays
  `☐ Not done`.
- GATE-01 adapted to this cycle (engine-only, no FE/DB layer): designer
  LAP-10X 10 rounds; implementer 2 rounds recheck; QC 10 rounds. Security /
  Platform: no quota rounds; scope note — no secrets, no network, no deploy
  in this cycle (no push/deploy at all), so their check is N/A with reason
  recorded here.
- C11: design carries the phase/line-state flow (state machine) before code.
- C10 design tokens: N/A — no visual component in this cycle (viewer is out
  of scope, UI Game chat's territory).
- Missing distances/thresholds stay BLANK (measure from real tracking).

## T2 re-check (13/11 10:52 +07, coordinator)
- Drive `.instruction` AGENTS.md re-queried: id `1aQWgjL1Yx-7vc0taSG4JK_-VTlD9uvOk`,
  modifiedTime 2026-10-16T05:18:07Z, md5 `a97ea92186d5745812e84744b34c8b77`,
  size 6896 — **byte-identical to mirror** (`md5sum` match). No change since
  the T1 check (09:27–09:28); no conflict between sources. Mirror date
  recorded for this cycle remains **2026-10-16**.
- T2 proceeds on that basis; implementer + QC children re-verify in their own briefs.
