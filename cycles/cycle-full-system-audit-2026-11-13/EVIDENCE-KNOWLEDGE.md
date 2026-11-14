# EVIDENCE — KNOWLEDGE AREA (full-system audit, cycle-full-system-audit-2026-11-13)

- Auditor: KNOWLEDGE-BASE AREA AUDITOR (findings only, no edits).
- Scope: `cycles/cycle-blueprint-map-2026-11-08/chatgpt-brain/` (catalog, BRAIN-SUMMARY, fulltext EP01–EP65 + REPLY files, round-01..05, README-DRIVER) and `audit-nao-soccer/` (AUDIT-EP-GAPS v1/v3, PLAN-BO-SUNG v1/v2, scratch files, PLAN-ENGINE-MISSING-FIFA.md); watch state `~/workspace/goals/socceranalystai-football-simulation/hidden_files/chatgpt-brain-watch-state.md`.
- Audit target (per task): COMMITTED state — branch `feat/line-hold-4231` HEAD `ee7b290`; main `94697f0`; `feat/p1-perception` `7bc8927`. Git read-only; no commit/push/deploy; in-flight F-01 fix files untouched.
- Instruction check (coordinator-supplied, reused): Drive `.instruction` AGENTS.md md5 `a97ea92186d5745812e84744b34c8b77`, byte-identical with local mirror `~/workspace/instruction/AGENTS.md`, mirror date 2026-10-16, no conflict. No instruction conflict spotted while working.
- Method: every claim below was verified on disk by grep / line-count / file comparison, or is marked UNVERIFIED. File:line references are against the working tree at audit time.

---

## 0. Headline: the knowledge base is NOT in the committed state

`git ls-files cycles/cycle-blueprint-map-2026-11-08/chatgpt-brain/` returns **0 files**; `git check-ignore` on `BRAIN-SUMMARY.md` returns exit 1 (not ignored); `git status` shows the whole directory as untracked (`?? cycles/cycle-blueprint-map-2026-11-08/`). The repo as a whole has 6713 tracked files under `cycles/`, but the entire brain (catalog, all 66 fulltext files, all audits/plans, all rounds) exists **only on disk, in no commit on any branch**. The audit target is "the COMMITTED state" — for this area there is no committed state to audit. Everything below is therefore evidence about uncommitted working-tree files. This is Bottleneck B1.

---

## (a) Ranked bottlenecks for the knowledge area

### B1 — Knowledge base is entirely uncommitted (0/66+ files tracked) — SEVERITY: HIGH
- **What jams it:** nothing blocks a commit technically (not gitignored); it was simply never committed. The 13/11 EP55–EP65 intake (11 fulltext files + catalog update) also landed only on disk. Note the house rule from MEMORY: "Repo instructions CHỈ chứa init + rules chuẩn — evidence dự án để ở repo của chính dự án đó (vd SoccerAnalystAI)" — so committing here (SoccerAnalystAI) is the correct home, not `officialneaven/instructions`.
- **Measured how much:** `git ls-files …/chatgpt-brain/ | wc -l` = 0; `git status --porcelain` lists the directory as untracked; 66 files in `nao-soccer-fulltext/` (59 EP*.md + 7 REPLY*.md), plus catalog, BRAIN-SUMMARY, 5 rounds × 2, audit-nao-soccer (10 files), PLAN-ENGINE-MISSING-FIFA.md — all uncommitted.
- **What unblocks it:** one commit of the directory on the current branch (or a dedicated branch), after a pass confirming no secrets/PII in the files. No code change needed.
- **What happens if it stays:** a VM replace / disk loss wipes the only copy of the whole brain (EP01–EP65 fulltext is not reproducible from ChatGPT — the old thread is context-full and the new thread's earlier messages already fail to load in the browser, see B2/watch-state 19:32 note); the "committed state" audit target is vacuous for this area; no reviewer can diff knowledge changes.

### B2 — Intake is gated on Danny's next "Tiếp tục" prompt; the watch cron only watches — SEVERITY: MEDIUM
- **What jams it:** ChatGPT produces new EPs only when Danny sends a continue-prompt in thread "Não Soccer (1)". The cron `chatgpt-brain-watch-30m` (30-min cadence) only reads and reports; it never prompts. The last prompt was Danny's "Tiếp tục" 09:48 on 13/11 → one reply with EP55–EP65 + EP66 lead-in, completed 10:02–10:06. Since then the thread sits at 4 messages (2 user + 2 ChatGPT), tail = the EP66 lead-in sentence verbatim; watch-state checks at 18:03/18:32/19:07/19:32 on 13/11 all report "KHÔNG CÓ GÌ MỚI". EP66 (Match Engine Data Architecture & Canonical Schema Registry) exists only as that one lead-in sentence.
- **Measured how much:** 4 messages total; 0 new messages in ~9.5 hours since the EP55–EP65 reply completed (10:06 → 19:32); EP66 body = 0 sections on disk.
- **What unblocks it:** a Danny decision + one continue-prompt (or an explicit decision to pause intake — the FIFA plan already proposes pausing EP55+ implementation intake until P0–P2, but not stopping the spec writing; that decision is still open, see learning-watcher T13 "blocked").
- **What happens if it stays:** no new knowledge arrives, but nothing breaks — the binding constraint is downstream (B3: plan v2 has no home for EP61–EP65 anyway), so intake is not currently the critical path. The risk is the reverse: if Danny prompts again, EP66+ arrives into a plan that already cannot house EP61–EP65.
- **Secondary jam — extraction is NOT the jam:** extraction of EP55–EP65 was done the same morning (10:03–10:30) and the EP55 backfill completed 10:48 the same day (browser task 6f3d7cbd). No extraction backlog exists (see §7).
- **Watch-state verification risk (new, minor):** the 19:32 watch entry records that the browser could NOT load the first reply (EP48–EP54) in thread "(1)" that time ("EP48" not found on the loaded page; only references to EP54 remain visible) and flags it as a possible display/branch loading limit, not message loss — because earlier checks (18:03/18:32/19:07) verified EP48–EP54 against disk and the message count/tail still match. If a later check also fails to load reply 1, the on-disk EP47–EP54 fulltext becomes unverifiable against source. Worth one explicit re-verification, not a finding against the files.

### B3 — Plan v2 is the operative plan but cannot house EP61–EP65 and still keys to phantom/wrong-meaning codes — SEVERITY: HIGH
- **What jams it:** PLAN-BO-SUNG-v2 was written before EP55+ arrived. It covers EP55–EP60 only conditionally (via P0-1b "only when the cron reports the EP has arrived" + P0-2 + P0-3 owner table). There is no plan v3: `audit-nao-soccer/` contains no PLAN-BO-SUNG-v3.md, and v3's own findings (V3-B-01/B-02/B-03/B-13) explicitly defer the re-anchoring to "plan v3 (bảo trì plan, không phải lỗi engine)". Meanwhile v2's §4 still contains:
  - `PLAN-BO-SUNG-v2.md:189` R-PHYSICS: "B-43 (phần SP01/SP03 tốc độ chuyền (c))" — under the CORRECTED meaning (V3-A-01, verified in REPLY-05:283/285: SP01 = Space Occupancy, SP03 = Space Accessibility), neither SP01 nor SP03 is "tốc độ chuyền" (passing speed). That was the OLD WRONG catalog meaning (SP01 = "Passing Velocity" — a name that exists nowhere on disk). This line is live, wrong, and would misdirect R-PHYSICS work. See conflict K2.
  - `PLAN-BO-SUNG-v2.md:179` R-LINE: "Hoãn tới sau M1 và L6 A/B (DL01–DL10)" — DL01–DL10 is phantom (V3-B-02, known). EP49 really uses DL-F/DL-T + Step-up/Drop-off table.
  - `PLAN-BO-SUNG-v2.md:182` R-ROLES: "B-46 (phần EP50 TI01–TI09)" — TI01–TI09 is phantom (V3-B-03, known). EP50 really uses the 4-layer table at 50.2 + PB-F/PB-T.
  - `PLAN-BO-SUNG-v2.md:122,176,212` M-37 / R-SPACE / A-12 still key work to "SP01–SP10" / "SP01–SP04, SP06–SP10, trừ SP05" without stating which namespace — now that SP = Space (REPLY-05 §5), the R-SPACE split (SP05 Space Pressure → R-WING) is at least coherent, but the plan never records the re-anchoring, so a reader following v2 alone cannot tell whether SP means Space or the old wrong passing names.
- **Measured how much:** `grep -c "EP61\|EP62\|EP63\|EP64\|EP65" PLAN-BO-SUNG-v2.md` = **0**. EP61–EP65 concepts with NO home in plan v2: **11 of 11** (counted in §5 below). Phantom/wrong-meaning references still live in the operative plan: 3 distinct code families (SP-wrong-meaning in 1 line, DL01–DL10 in 1 line, TI01–TI09 in 1 line) + 3 further SP lines of ambiguous namespace.
- **What unblocks it:** write plan v3 (re-anchor per V3-B-01/B-02/B-03/B-13, add EP61–EP65 homes, re-issue §4), or at minimum a dated addendum to v2 striking the 3 lines above. The v3 audit already did the verification work; only the plan rewrite is missing.
- **What happens if it stays:** any R-PHYSICS / R-LINE / R-ROLES work started from v2 inherits phantom premises; EP61–EP65 (performance budget, determinism, telemetry, visual representation, benchmark) have no round, no phase, no owner — they will either be built ad hoc or silently dropped, including EP61's hard constraints (30 Hz / 33.333 ms tick budget / strategic cadence 90 ticks) and EP62's determinism levels that the engine's harness work (B20) depends on.

### B4 — P0-2 per-EP re-audit never produced; P0-3 owner table never built as a deliverable — SEVERITY: MEDIUM
- **What jams it:** plan v2 gates all EP-based design on P0-2 (re-audit hẹp từng EP) and P0-3 (owner table for overlapping slots: EP21/EP55, EP44/SP10, EP54/ADR-03/§10, EP17/EP27/EP60, EP33/EP15/EP27/EP51, EP37–EP46 × EP01–EP17, EP51×EP45×EP33). Audit v3 (V3-A-07, known) states P0-2 has no file: "audit v3 này chỉ ở mức danh mục, không thay thế RE-AUDIT-EPnn.md". No `RE-AUDIT-EP*.md` file exists anywhere under `chatgpt-brain/` (verified by filename listing). The P0-3 owner table is named in plan v2 §1 (line 73) and in QC-31 as a Phase-3 gate, but no standalone owner-table file exists — the phrase "bảng owner" appears only inside PLAN-BO-SUNG-v1/v2, AUDIT-EP-GAPS-v3, and scratch-qc-v1 (grep), never as its own deliverable.
- **Measured how much:** 0 RE-AUDIT-EP files; 0 owner-table files; 7 overlapping slots named in plan v2:73 still without an owner decision, including EP21/EP55 (analytics vs causality) and EP17/EP27/EP60 (three acceptance-gate systems).
- **What unblocks it:** one P0-2 pass per EP actually used by the next Phase-3 round (not all 65 at once), and one owner-table file deciding the 7 slots.
- **What happens if it stays:** every Phase-3 round that cites an EP rests on catalog-level (not re-audited) text; overlapping EPs will be implemented twice or contradictorily (EP21 analytics vs EP55 causality vs EP63 telemetry are the live triple-overlap — see conflict K7).

### B5 — BRAIN-SUMMARY.md is stale and contradicts the catalog on EP55 backfill status — SEVERITY: LOW–MEDIUM
- **What jams it:** BRAIN-SUMMARY was not updated after the 13/11 EP55–EP65 intake and backfill. `BRAIN-SUMMARY.md:5` still says: "chỉ EP55 còn vài khối code bị chế độ đọc cắt ngắn, ghi '[bị cắt trong chế độ đọc]', cần lấy bù sau." The catalog (`nao-soccer-EP-catalog.md`, EP55 line) records the backfill as DONE: "ĐÃ LẤY BÙ HẾT 13/11 10:48 — toàn bộ 7 chỗ cắt … đã đọc lại nguyên văn … file này hiện KHÔNG còn chỗ cắt nào." Verified on disk: `grep -c 'bị cắt trong chế độ đọc' nao-soccer-fulltext/` = 1, and that 1 hit is only the historical note in `EP55-*.md:7` describing the backfill, not a remaining cut. BRAIN-SUMMARY also still describes the new thread as ending at "EP47 đầy đủ + EP48–EP54 + lộ trình EP55–EP60", with no mention that the roadmap was superseded by real EP55–EP65 content.
- **Measured how much:** 1 stale sentence (EP55 backfill) + 1 stale thread description; the file's round summaries (rounds 1–5) spot-checked correct (see §6).
- **What unblocks it:** a 2-line update to BRAIN-SUMMARY.md (EP55 backfilled 13/11 10:48; thread now EP55–EP65 + EP66 lead-in). Five-minute fix; no decision needed.
- **What happens if it stays:** a reader trusting BRAIN-SUMMARY as the index will re-do the EP55 backfill (wasted browser work) or, worse, treat EP55 as incomplete and exclude it from R-ANALYTICS design.
- **Related stale item (same file, minor):** `learning-watcher/report.md:53` lists "[pending] T11: Sửa BRAIN-SUMMARY: tiêu đề EP33 cũ 'Full-Match Scenario Orchestration'" — still pending; the catalog already carries the corrected EP33 title, so this is a known pending cleanup, not new.

---

## (b) Conflicts

### K1 — NEW — Catalog EP45 §45.6 lists six rhythm names that do not exist in the EP45 fulltext — SEVERITY: HIGH
- **Side A (catalog):** `nao-soccer-EP-catalog.md` (EP45 line): "45.6 nhận diện 6 kiểu nhịp: Neutralization, Press Recovery Impact, Momentum Surge, Control Decay, Possession Misalignment, Rotation / Unforced Pattern Shift".
- **Side B (fulltext):** `nao-soccer-fulltext/EP45-match-tempo-possession-rhythm-natural-flow.md:155-165` (§45.6, "Nhận diện sáu kiểu nhịp trận đấu"): 1. Patient Circulation; 2. Explosive Transition; 3. High-Pressure Rhythm; 4. Controlled Low-Block Rhythm; 5. Game Management Rhythm; 6. Desperation / Chase Rhythm.
- **Evidence:** `grep -c "Neutralization\|Momentum Surge\|Control Decay\|Possession Misalignment\|Press Recovery Impact" EP45-*.md` = **0**; `grep -rn "Neutralization" nao-soccer-fulltext/` = **0 hits anywhere on disk**. The six catalog names exist nowhere except that catalog line. (They may come from a different draft or a mis-transcription; the source is not identifiable from disk — UNVERIFIED origin.)
- **What resolves it:** correct the catalog line to the six names above (a one-line fix, no decision needed — the fulltext is the source of truth per the catalog's own disclaimer); then grep downstream docs for the six phantom names in case any plan/round already cited them (grep over `chatgpt-brain/` for "Momentum Surge" etc. returned 0 outside the catalog line — checked).
- **Status: NEW** (not in v3; v3's catalog findings were V3-A-01/A-02/B-12 only).

### K2 — NEW — Plan v2 R-PHYSICS keys passing speed to SP01/SP03, contradicting the corrected SP meaning — SEVERITY: MEDIUM
- **Side A (plan v2):** `audit-nao-soccer/PLAN-BO-SUNG-v2.md:189` (R-PHYSICS): "B-43 (phần SP01/SP03 tốc độ chuyền (c))".
- **Side B (corrected source):** `nao-soccer-fulltext/REPLY-05-player-level-spec-items-1-13.md:283,285`: "SP01 | Space Occupancy | Ai đang chiếm không gian"; "SP03 | Space Accessibility | Khả năng tiếp cận vùng". V3-A-01 (known) already established SP01–SP10 are Space codes and the old "Passing Velocity" names do not exist anywhere.
- **Evidence:** SP01/SP03 have nothing to do with passing speed under the corrected meaning; the plan line preserves the OLD WRONG meaning that v3 struck from the catalog. The catalog fix (K-clear-1 below) was applied, but the plan was never re-anchored — so the fix did not propagate.
- **What resolves it:** plan v3 (or v2 addendum) re-anchoring R-PHYSICS per V3-B-01: passing-speed premises must cite EP37/EP32 (or be marked BLANK), not SP01/SP03.
- **Status: NEW as a live plan defect** (the underlying namespace error is known V3-A-01; the fact that it still lives in the operative plan's R-PHYSICS line is new evidence that the fix did not propagate).

### K3 — KNOWN (v3) — Plan v2 still keys R-LINE and R-ROLES to phantom code tables — SEVERITY: MEDIUM — status: UNFIXED, no plan v3
- **Side A (plan v2):** `PLAN-BO-SUNG-v2.md:179` R-LINE: "Hoãn tới sau M1 và L6 A/B (DL01–DL10)"; `PLAN-BO-SUNG-v2.md:182` R-ROLES: "B-46 (phần EP50 TI01–TI09)".
- **Side B (fulltext, verified):** EP49 has NO DL01–DL10 table — only the Step-up/Drop-off comparison at 49.4 + DL-F/DL-T tables (`REPLY-NEW-01-ep47-full-ep48-54.md:5` header note, verified against §§49.1–49.10 at lines 628–830); EP50 has NO TI01–TI09 — only the 4-layer table at 50.2 + PB-F/PB-T (`REPLY-NEW-01-…:5`; §§50.1–50.9 at lines 840–992). `grep -rn "DL01" nao-soccer-fulltext/` returns only the header note stating it does not exist; same for TI01.
- **What resolves it:** plan v3 per V3-B-02/B-03/B-13 (re-anchor R-LINE to DL-F/DL-T, R-ROLES to PB-F/PB-T).
- **Status: known (v3 V3-B-02, V3-B-03, V3-B-13), UNFIXED** — no plan v3 exists; the phantom codes remain in the operative plan.

### K4 — CLEARED (no contradiction) — EP37 vs EP45 vs EP61 on tempo / receiver speed / performance budget
- **EP37 side:** `EP37-passing-intelligence-receiver-synchronization.md:14`: "Không được đơn giản giảm khoảng cách lead hoặc tăng tốc receiver để ép chỉ số đạt ngưỡng." And §37.4 (lines 148–152): "Lead không phải một khoảng cách cố định đặt trước receiver. Lead là kết quả của việc giải bài toán thời gian tiếp xúc giữa bóng và receiver." And §37.7 (line 284): "giảm lead distance không sửa nguyên nhân."
- **EP45 side:** `EP45-*.md:14`: tempo includes "có lúc tăng tốc đột ngột"; §45.6 item 2 "Explosive Transition — Tăng tốc ngay sau khi đoạt bóng"; item 6 "Desperation / Chase Rhythm — … tăng tốc đưa bóng lên". §45.8 (line 187): "TempoIntent không rút ngắn thời gian chuẩn bị bắt buộc; Decision Tempo không được bỏ qua perception; Execution Tempo không được bỏ qua animation/action feasibility."
- **EP61 side:** `EP61-*.md` §61.2: "Simulation: 30Hz. Tick budget: 33.333ms. Strategic decision cadence: 90 ticks. Local event-driven reaction: theo sự kiện, không phải đợi strategic cycle." §61.4: priority P0–P5 "không được phép khiến một cầu thủ quan trọng bị bỏ qua chỉ vì ở xa bóng. Last defender, goalkeeper, runner sau lưng … phải được đánh thức theo dependency graph." Catalog EP61 note: "tối ưu hiệu năng không giảm độ trung thực (cấm âm thầm giảm cầu thủ/tần suất/collision/decision)".
- **Finding:** NO direct contradiction. The apparent tension (EP45 "tăng tốc" vs EP37 "không tăng tốc receiver") dissolves on scope: EP45's acceleration is a team tempo *intent* (when to speed up play), while EP37's ban is on faking the *receiver's physical speed / lead distance* to force a metric. EP45 §45.8 explicitly forbids skipping mandatory preparation/perception/action-feasibility — the same guard as EP37. EP61's 90-tick strategic cadence is numerically consistent with ADR-01's strategic 0.33 Hz (90 ticks at 30 Hz = 3 s) and its event-driven local reaction matches EP37's demand for real reachability timing. All three point the same way: do not game metrics, do not skip physical/perceptual constraints. No decision needed; record the scoping distinction in plan v3 so a future implementer does not misread EP45's "tăng tốc" as a licence to speed up receivers.

### K5 — CLEARED (tension resolved by design) — EP47 (reachability, NOT headcount) vs EP48 (numerical superiority)
- **EP47 side:** `REPLY-NEW-01-ep47-full-ep48-54.md:18`: "Một khu vực không thuộc về đội nào chỉ vì đội đó có nhiều cầu thủ đứng trong khu vực ấy. Quyền kiểm soát phải được đánh giá bằng khả năng tiếp cận, thời gian phản ứng, hướng cơ thể, áp lực, hỗ trợ, đường di chuyển và khả năng thực hiện hành động có ý nghĩa."
- **EP48 side:** `REPLY-NEW-01-…:370`: "NS01 | Numerical Superiority | Nhiều cầu thủ hơn trong khu vực"; `…:364`: "EP48 phải mô phỏng cả số lượng, chất lượng vị trí, khả năng tiếp cận, khả năng hỗ trợ, thời gian hành động và phản ứng của đối thủ."
- **Finding:** surface tension only, resolved inside the EPs themselves. EP47 §47.7 (lines 238–247) explicitly separates four superiorities — Numerical, Positional, Dynamic (time-to-reach), Functional (ability to act) — so numerical superiority is *one* of four, not the definition of control. EP48's own failure mode NS-F10 (line 595): "Chỉ xét số lượng, bỏ qua chất lượng | Hành vi chiến thuật sai", and test NS-T14 (line 612): "Cùng số lượng nhưng khác functional superiority." Plan v2 R-SPACE (line 176) correctly follows EP47: "Không đếm đầu người — đo bằng arrival time." No contradiction; the guardrails already exist. Keep the EP47/EP48 distinction explicit when R-SPACE is designed.

### K6 — KNOWN (v2 A-09 / v3) — EP53 (fatigue is not one number) vs EP22 + engine scalar energy — SEVERITY: MEDIUM — status: UNCHANGED
- **EP53 side:** `REPLY-NEW-01-…:1293+` EP53, §53.4 (lines ~1355–1370): "Fatigue không được tác động đồng đều" — 11 capabilities (Acceleration, Top speed, Deceleration, Turning, Balance, Repeated sprint, First touch, Passing execution, Shooting, Defensive reaction, Decision making) each degrade differently; "Không được tự động áp dụng tất cả các ảnh hưởng trên cùng lúc. Mỗi thay đổi phải có căn cứ về tải, trạng thái thể chất và loại hành động." §53.2: 8 load dimensions FL01–FL08 (Aerobic, Sprint, Acceleration, Change-of-direction, Collision, Jump/Aerial, Technical, Recovery Debt). §53.1 principle (catalog line 72, verified against file): "thể lực không phải một con số mà là quá trình tích lũy trạng thái."
- **EP22 side:** `EP22-*.md:71`: `currentFatigue: number;` (a scalar field in the player state); line 75: "Các giá trị tendency phải được điều chỉnh bằng dữ liệu và test. Không để `personality` trở thành một lớp random…"
- **Engine side (per audit v2 A-09 / scratch-gaps-C:271, not re-grepped in this audit — cited, not independently verified):** engine energy is a scalar 100 → ~61.7 by full time; `energyFactor` 0.55–1.00; press block does not read `energy`; no fatigue/energy test file.
- **Finding:** genuine architectural tension, already known (AUDIT-EP-GAPS.md A-09; plan v2 splits it into R-FATIGUE-a "nối energy vào press/lỗi trên scalar hiện tại" vs R-FATIGUE-b "thay mô hình tích lũy trạng thái EP53", gated on D-5). EP22's scalar `currentFatigue` is arguably just a state field, not a model — the real clash is EP53 vs the engine's scalar + uniform `energyFactor`, not EP53 vs EP22's personality model (EP22 personality = tendencies, which EP53 does not address; no contradiction there — CLEARED for the EP22-personality leg).
- **What resolves it:** D-5 (ba/Architect): keep scalar + wire behaviour (R-FATIGUE-a) or replace with accumulated-state model (R-FATIGUE-b), after M-04 measurement (press H1 vs H2 + error rate by energy). Unchanged since v2.
- **Status: known (v2 A-09, v3 carried), UNRESOLVED, awaiting D-5 + M-04.**

### K7 — KNOWN (plan v2 P0-3) — EP55 vs EP21 vs EP63: three overlapping event/analytics systems, owner undecided — SEVERITY: MEDIUM — status: OPEN
- **EP55 side:** `EP55-*.md:36-38`: three mandatory layers — Ground Truth (what really happened) / Event Interpretation / Statistical Attribution; §55.6 (line 235): "Một cầu thủ chạm bóng không đồng nghĩa đội của cầu thủ đó đã kiểm soát bóng." (§§55.1–55.12 verified present, lines 16–395.)
- **EP21 side:** `EP21-*.md:16`: pipeline "Committed World State, Interaction Trace và Rule Events → Event Collector → Canonical Match Event Stream → Event Classification → Metric Aggregation → …"; line 71: "Không được tạo một event analytics độc lập nếu nó không thể truy ngược về interaction hoặc committed state tương ứng."
- **EP63 side:** `EP63-*.md` §§63.1–63.8 (verified present); §63.3 `SimulationTelemetryRecord` with `recordType: STATE | DECISION | INTENT | EXECUTION | EVENT | PERFORMANCE | ERROR`, `relatedEventIds`, `payloadReference`; catalog EP63 note: "EP43 giữ giao diện/logic replay-debugger, EP63 chỉ cung cấp telemetry — cấm tạo debugger thứ hai."
- **Finding:** no direct contradiction — EP55 defines *truth/attribution rules*, EP21 defines the *analytics pipeline*, EP63 defines the *observability/telemetry contract*; EP63 explicitly avoids duplicating EP43. But the three overlap on the same seam (what counts as an event, who owns the canonical event stream, whether telemetry EVENT records duplicate EP55 canonical events). Plan v2 already flagged the owner slot "EP21/EP55" in P0-3 (line 73) and R-ANALYTICS (line 164) — and the owner table was never built (B4). EP63 has no owner slot at all in plan v2 (0 mentions of EP63 in plan v2 — see §5).
- **What resolves it:** P0-3 owner decision covering EP21/EP55/EP63 (one canonical event stream; telemetry references it by id, per EP63's `relatedEventIds` design, rather than minting a second stream).
- **Status: known (plan v2 P0-3), OPEN; widened by EP63's arrival (EP63 was not in plan v2's overlap list).**

### K8 — NEW (boundary gap, not a direct contradiction) — EP59 forbids weight-tweaking to hide errors; round-03 prescribes tuning weights with no boundary rule — SEVERITY: MEDIUM
- **EP59 side:** `EP59-*.md:30`: "Không được dùng việc tăng hoặc giảm trọng số để che giấu lỗi cơ chế." Failure mode `EP59-*.md:164`: "CR-F02 | Chỉnh weight để ép metric | Không sửa root cause".
- **Other side (brain round, not an EP):** `round-03-pressing-contain.md` (BRAIN-SUMMARY round-3 section, verified as the round file's content summary): press trigger gate "P_press = 0,24A+0,20G+0,18V+0,16T+0,12D+0,10C − λ·ShapeCost (trọng số tuning, KHÔNG phải từ SoccerTrack)". No EP prescribes weight tuning (`grep -rn "tune.*weight\|chỉnh.*weight\|điều chỉnh trọng số" nao-soccer-fulltext/ round-0*.md` excluding EP59 = 0 hits; the only other weight statements are EP20:116 "Nếu cần tổng điểm, phải công khai trọng số…" and REPLY-05:411 "Các trọng số phải được hiệu chỉnh bằng benchmark, không hardcode…", both consistent with EP59).
- **Finding:** no EP contradicts EP59. The gap is that the brain's own round-03 output prescribes a weighted trigger gate while EP59 forbids weight adjustment "to hide errors" — and no rule anywhere defines the boundary between legitimate calibration (REPLY-05:411: calibrate by benchmark) and forbidden error-hiding (EP59/CR-F02). A future implementer cannot tell whether tuning the P_press weights after a failed A/B is calibration or a CR-F02 violation.
- **What resolves it:** one boundary rule (Architect/ba): weights may be set only from measured benchmarks with the measurement cited, never adjusted post-hoc to pass a gate; any weight change after a gate failure requires a root-cause note. Record it in plan v3 alongside EP59.
- **Status: NEW.**

### K9 — KNOWN (v3 V3-A-06) — Plan v2 Phase 3 sequencing vs FIFA plan P0–P8 order — SEVERITY: HIGH — status: KNOWN, PARTIALLY OVERTAKEN BY EVENTS, STILL UNRESOLVED
- **FIFA plan side:** `PLAN-ENGINE-MISSING-FIFA.md` — "Plan: P0 gỡ kẹt và khóa độ tin cậy → P1 perception → P2 space → P3 decision → P4 conflict + GK → P5 locomotion làm lại cho đúng → P6 restart → P7 harness đo → P8 feel. Không làm ngược thứ tự." P8: "Tempo EP45, possession structure EP46, spatial control EP47, rồi mới EP48–54. Chỉ bắt đầu khi P0–P3 xong." P0 exit: "10 seed chạy xong, 0 deadlock, cánh đúng, suite xanh. Không đạt thì không đi tiếp."
- **Plan v2 side:** `PLAN-BO-SUNG-v2.md` §4 Phase 3 table order (lines 163–186): R-HARNESS, R-ANALYTICS, R-M1, R-L6, R-SHOT, R-REACH, R-L8, R-LOCO, R-PRESS, R-RESOLVER, R-THIRD, **R-PERCEPTION**, R-UTILITY, R-SPACE, R-WING, R-RESTART, R-LINE, R-L9, R-L10, R-ROLES, R-FATIGUE-a/b, R-ATTR, R-SUBS. Perception (R-PERCEPTION) sits 12th, after locomotion (R-LOCO), pressing (R-PRESS) and the harness — the reverse of FIFA's P1-first order. Plan v2 §0 principle 2 also blocks new implementation rounds while L8 is gate-blocked (except measurement / non-locomotion design), while FIFA P0 explicitly allows "park L8, lấy L6 trước" — the two plans gate the same work differently (plan v2 §3.1 branch (d) does define the park-L8 path, so this leg is partially reconciled on paper).
- **What has changed since v3 (verified against task brief + MEMORY, not re-measured in this audit):** P1 perception step 7 is DONE (committed `0ec19fd`, deployed live 12/11 as version `d57d3f8d`, seed 8 MU 3–1 Arsenal); the orbit stall fix is DONE but UNCOMMITTED with a waiver (commit `7945e00` on its branch; suite 191/195, 3 fails waived); line-hold work is IN FLIGHT on `feat/line-hold-4231` (HEAD `ee7b290`). That means work has in practice followed NEITHER plan's order cleanly: perception (FIFA P1) shipped while the goal-kick floor question (FIFA P0 exit) is still open — goal-kicks measured 7 vs the old floor ">12", with recalibration to ">5" proposed and undecided — so FIFA P0's exit condition ("10 seed, 0 deadlock, suite xanh") has not been demonstrated as met, yet P1 work proceeded and deployed.
- **What resolves it:** a single sequencing decision (ba/Architect): which plan drives order — FIFA P0–P8 or plan v2 Phase 3 — and whether the P1 deployment retroactively satisfies/waives FIFA P0 exit. Until then, each new round can legitimately cite either plan for its priority.
- **Status: known (v3 V3-A-06), UNRESOLVED; factual position has moved (P1 done, orbit done, line-hold in flight) but the decision has not been taken.**

### K10 — CLEARED — EP60 (never self-convert PENDING→ACCEPTED) vs plan docs claiming Done/green — NO VIOLATION FOUND
- **EP60 side:** `EP60-*.md:108`: "Không được tự động chuyển PENDING thành ACCEPTED chỉ vì các module đã được đánh dấu complete." Line 127: "Không được dùng trạng thái green_bug_free nếu chưa có bằng chứng kiểm thử tương ứng." Line 139: "FM-F07 | PENDING bị coi là PASS | Release giả". (§§60.1–60.9 verified present, lines 11–159.)
- **Plan side:** `PLAN-BO-SUNG-v2.md:5`: "Mọi kết luận EP là **PROVISIONAL** cho tới khi đo kiểm chứng. **Không ghi green_bug_free / Done.**"; `AUDIT-EP-GAPS-v3.md:6` and `AUDIT-EP-GAPS.md:7`: same disclaimer; all three scratch files carry the same "không ghi green_bug_free / Done" header. `grep -n "ACCEPTED\|PENDING" PLAN-BO-SUNG-v2.md` = 0 hits — plan v2 never claims a release state at all.
- **Finding:** CLEARED. No plan or audit doc in scope converts PENDING→ACCEPTED or claims Done/green for EP work. (Note: this clearance covers the knowledge-area docs only; release claims in engine/viewer docs are other auditors' scope.)

---

## (c) What was checked and CLEARED

### C-1 — Catalog EP46 fix (V3-A-01) — VERIFIED APPLIED AND ACCURATE
- `nao-soccer-EP-catalog.md` EP46 line now reads: "LƯU Ý SỬA V3-A-01/A-02: SP01–SP10 KHÔNG thuộc EP46 — đó là mã Space của Player-Level spec (REPLY-05 §5); WP50–WP54/SP51–SP53 là mã ma (0 hit toàn fulltext)."
- Verified: `REPLY-05-*.md:283–292` lists SP01–SP10 as Space codes (Occupancy, Control, Accessibility, Exploitability, Pressure, Value, Ownership Prediction, Lane Availability, Defensive Coverage Map, Dynamic Space Recalculation); EP46 fulltext (§§46.1–46.14, lines 12–378) contains no SP01–SP10 table. The catalog fix is correct. (Residual: the fix did not propagate to plan v2 — see K2.)

### C-2 — Phantom codes WP50–WP54 / SP51–SP53 (V3-A-02) — VERIFIED STILL 0 HITS
- `grep -r "WP50\|WP51\|WP52\|WP53\|WP54\|SP51\|SP52\|SP53" nao-soccer-fulltext/` = **0**. `grep -rn "WP5\|SP5" PLAN-BO-SUNG-v2.md PLAN-BO-SUNG-v1.md` = 0 hits for the phantom codes (the only "SP5" hits in plan v2 are the SP05/SP01–SP10 Space-code references discussed in K2/B3, not WP50–54/SP51–53). Plan v2 keys nothing to WP50–WP54/SP51–SP53. CLEARED as still-absent; the v3 finding holds.

### C-3 — Catalog vs fulltext spot-check: 10 EPs (titles + section ranges + code tables)
| EP | Catalog claim | Fulltext verified | Verdict |
|---|---|---|---|
| EP01 | Build-up vs High Press | `EP01-*.md:1` title matches; §§14–19 | PASS |
| EP05 | Central Combination & Third-man Interaction | title matches | PASS |
| EP09 | Set Pieces & Restart Interaction | title matches (header note records an earlier wrong "Offside & The Final Third" lead-in was corrected) | PASS |
| EP17 | Acceptance Gates cho toàn bộ engine | title matches; G1 11 + G2 10 + G3 11 = 32 checkbox items per header note | PASS |
| EP22 | Player Identity, Attributes & Behavioural Personality | title matches | PASS |
| EP29 | Simulation Tick 30Hz | title matches | PASS |
| EP37 | Passing Intelligence & Receiver Synchronization | title matches; §§37.4/37.7/37.8 as quoted in K4 | PASS |
| EP45 | Match Tempo… (45.1–45.14; 6 rhythm types) | Title + §§45.1–45.14 (lines 12–255) PASS; **the six rhythm NAMES in the catalog are wrong — see K1** | **FAIL on 45.6 names only** |
| EP46 | Possession Structure… (46.1–46.14; PS01–PS12 + CI01–CI12 + PS-F01–F12 + PS-T01–T20; 8 structure types; 9 support types) | §§46.1–46.14 (lines 12–378) PASS; PS01/PS12/CI01/CI12/PS-F01/PS-T01/PS-T20 each present (grep count 1 each); `PossessionStructureType` union has exactly 8 members (BUILD_UP, CIRCULATION, PROGRESSION, FINAL_THIRD, BOX_ATTACK, COUNTERATTACK, SECURE_POSSESSION, DISORGANIZED, lines 59–66); §46.5 Support Network lists the support types (9-row table region) | PASS |
| EP47 | Spatial Control… (full 47.1–47.13; SZ01–SZ10) | §§47.1–47.13 present (`REPLY-NEW-01-…:20–337`); SZ01 and SZ10 each present (grep count 2 each); SZ06 table row seen at line 29 | PASS |
| EP48–EP54 (extra checks) | NS01–NS10; 48.1–48.10 … 54.1–54.8; NO DL01–DL10 / TI01–TI09 / RE01–RE08 / SB01–SB07 / FT01–FT08 / IG01–IG08 | §§48.1–48.10 (350–616), 49.1–49.10 (628–830), 50.1–50.9 (840–992), 51.1–51.8, 52.1–52.7 (7 sections), 53.1–53.8 (8 sections), 54.1–54.8 (8 sections) all present in `REPLY-NEW-01-ep47-full-ep48-54.md`; NS01/NS10, FL01/FL08 present; DL01/TI01 return only the header note stating non-existence | PASS (and this also clears v3-B-12: catalog now writes "48.1–48.10", not "48.2–48.10") |
| EP55–EP65 (extra checks) | §§55.1–55.12; 56.1–56.10; 57.1–57.10; 58.1–58.10; 59.1–59.10; 60.1–60.9; 61.1–61.8; 62.1–62.8; 63.1–63.8; 64.1–64.8; 65.1–65.4 | All section counts verified by grep (§55: 12, §56: 10, §57: 10, §58: 10, §59: 10, §60: 9, §61: 8, §62: 8, §63: 8, §64: 8, §65: 4 + "Tiến trình kiến trúc tiếp theo"); endpoint code tables verified present (EV-F01/EV-T20, PA-F01/PA-T16, OA-F01/OA-T15, TM-F01/TM-T11, CR01/CR12, FM01/FM15, PC01/PC12, DE-F01/DE-T10, OB01/OB10, AN-F01/AN-T13 — each endpoint code grep count ≥ 1) | PASS — **no NEW drift in the EP55–EP65 intake** (the intake's catalog lines match their files) |

### C-4 — Truncation markers: no live content gaps in fulltext
- `grep -rn '\[\.\.\.\]' nao-soccer-fulltext/` = 56 hits, but **all** are in file headers (lines 4–7, status notes describing past backfills) or in closing notes that explicitly state "không còn […]" — only 2 hits occur past line 10, and both are meta-notes (`REPLY-05:759`, `REPLY-NEW-01:1644`) stating no truncation remains. Zero `[...]` markers in actual EP content. `grep -rn 'bị cắt trong chế độ đọc' nao-soccer-fulltext/` = 1 hit, the historical EP55 backfill note only. EP55–EP65 files: `[...]` count = 1 (EP55, the historical note), 0 in EP56–EP65. The EP55 backfill (7 cut spots, completed 13/11 10:48) is confirmed on disk. CLEARED.

### C-5 — BRAIN-SUMMARY factual spot-checks (3 claims)
1. "round-05 … (133 dòng, kiểm chứng)" — `wc -l round-05-mean-lead-not-reached.md` = **133**. PASS.
2. "round-01 … (439 dòng)" — `wc -l` = **439**. PASS. ("round-03 (517 dòng)" = 517, "round-04 (779 dòng)" = 779 — both also verified while checking; round-02 = 444 lines, summary does not state a line count for it.)
3. "Đoạn cũ … 22 tin (11 người dùng + 11 ChatGPT)" — matches the catalog's visual bubble count (21:18–21:34, 08/11); the catalog itself documents the earlier miscounts (20, then 18, then 16) and the correction method. The count is internally consistent across catalog + summary; independent re-verification against the ChatGPT thread was not possible from this subagent (no live browser) — marked as CONSISTENT-ON-DISK, not independently re-proved.
- **One stale claim (not a wrong fact at time of writing):** see B5 (EP55 backfill sentence). The summary's round content (ADR/PER/PRS/THR/RCH decisions, 7 measurement items, lead definition 6.31m from `measure-l5c-lead.ts:4,69`) was not re-verified against code in this audit — out of knowledge-area scope for the code half; the text half matches the round files.

### C-6 — README-DRIVER.md
- Read (60 lines). It is a driver/orientation note, not a source of EP claims; no factual conflict with the catalog found. No finding.

### C-7 — EP60 vs Done/green — see K10 (cleared, no violation).

---

## §5 — EP55–EP65 coverage gap in plan v2 (plan written before EP55+ arrived)

Plan v2's coverage, verified by grep (`grep -n "EP5[5-9]\|EP6[0-5]" PLAN-BO-SUNG-v2.md`):

| EP | Concept (catalog) | Home in plan v2? |
|---|---|---|
| EP55 | Event Causality & Statistical Truth | PARTIAL — R-ANALYTICS (line 164, conditional on P0-1b + P0-2 + P0-3 owner), M-16 (line 100); owner slot EP21/EP55 in P0-3 (line 73, unbuilt — B4) |
| EP56 | Awareness, Scanning & Attention Budget | PARTIAL — R-PERCEPTION (line 174, conditional on P0-1b + P0-2), M-03 (line 86, cites "§6 EP56") |
| EP57 | Adaptive Opponent Interaction | PARTIAL — R-L10 (line 181, "EP57 (phần adaptation)" only; no dedicated round) |
| EP58 | Team Tactical Memory & Collective Learning | PARTIAL — R-MEMORY (line 187, gated on D-4 "EP58 'learning' là gì"); D-4 still open |
| EP59 | Calibration Lab & Causal Benchmarking | PARTIAL — R-HARNESS (line 163, "phần EP59 chờ P0-1b + P0-2"); C-14 dependency "EP55 chặn EP59/EP60" noted in P0-3 (line 73) but the dependency graph itself (QC-31 deliverable ii) was never built |
| EP60 | Full Match Acceptance & Release Contract | PARTIAL — R-GATES (line 191, "gộp cổng acceptance EP17/EP27/EP60 thành một bảng", conditional on P0-1b + P0-2 + R-HARNESS) |
| EP61 | Simulation Performance, Computational Budget & Real-time Scheduling | **NO HOME — 0 mentions in plan v2** |
| EP62 | Determinism, Randomness Governance & Reproducibility | **NO HOME — 0 mentions in plan v2** |
| EP63 | Data Pipeline, Telemetry & Observability | **NO HOME — 0 mentions in plan v2** |
| EP64 | Visual Representation, Motion Continuity & Animation Sync | **NO HOME — 0 mentions in plan v2** |
| EP65 | Integrated Tactical Football Benchmark & Reference-Game Behaviour Mapping | **NO HOME — 0 mentions in plan v2** |

**Count: 5 of 11 EP55–EP65 concepts have NO home in plan v2 (EP61, EP62, EP63, EP64, EP65); the other 6 have only conditional/partial homes gated on P0-1b (intake), P0-2 (re-audit, never done — B4) and P0-3 (owner table, never built — B4).** Note EP61–EP65 were outside even the roadmap plan v2 knew (roadmap was EP55–EP60 only), so this is a scope gap, not a plan error — but it is now the operative gap: EP61's tick-budget/priority rules and EP62's determinism levels are prerequisites for the harness work (R-HARNESS/B20) that plan v2 schedules, and EP65's benchmark contract is the answer to FIFA-plan hard truth #8 / audit finding C-04 ("chưa có benchmark hành vi engine-vs-game").

---

## §7 — Knowledge-intake state (watch thread "Não Soccer (1)")

- **Thread:** "Não Soccer (1)", https://chatgpt.com/c/6af00827-c178-83ec-90fe-2b44df4bdde7 (account Tran Anh Tu, Free). Old thread "Não Soccer" context-full, closed.
- **State at last watch check (13/11 19:32, per watch-state file):** 4 messages (2 user + 2 ChatGPT). Last ChatGPT message = EP55–EP65 + EP66 lead-in, complete (no Stop button, "Latest response", input empty, no context-full warning in this thread). Tail verbatim: "Không tuyên bố engine tốt hơn hoặc giống một game thương mại nếu chưa có dữ liệu so sánh tương ứng." / "EP66 tiếp theo: Match Engine Data Architecture & Canonical Schema Registry — …". No user question awaiting reply → no stop condition (b) triggered.
- **What jams it:** the human prompt. Intake advances exactly one Danny "Tiếp tục" at a time; the 30-min watch cron cannot prompt. Extraction is not the jam (EP55–EP65 extracted 10:03–10:30, backfilled 10:48, same day as arrival).
- **Backlog:** zero content backlog in fulltext (see C-4: 0 live `[...]` in content). The only backlog is *future* content: EP66 body (lead-in only) and whatever follows. No EP file is missing for EP01–EP65 (59 EP files + 7 REPLY files = 66 files; EP47's old-thread file is correctly labelled OUTLINE, with the full EP47 in REPLY-NEW-01).
- **Open decision blocking intake policy:** FIFA plan's proposal to pause EP55+ *implementation* intake until P0–P2 (learning-watcher T13, still "blocked") — Danny has not decided; intake of *spec writing* continues by default each time he says "Tiếp tục".

---

## §8 — PROVISIONAL discipline

- **Standing rule (catalog + BRAIN-SUMMARY + every audit/plan header):** all EP conclusions are PROVISIONAL until measured; no `green_bug_free` / `Done` for EP work. Verified upheld inside the knowledge-area docs: plan v2:5, audit v3:6, audit v1:7, all three scratch files, and scratch-qc-v1:247 all carry the disclaimer explicitly; K10 found zero violations.
- **One place where EP concepts are treated as decided/implemented without measurement:** `learning-watcher/report.md` (outside the brain directory, but the watcher is the intake pipeline's own tracker) — its check table marks items ✅ PASS for reply-mapping correctness, which is fine; however its pending list (T11 EP33 title fix, T13 pause-EP55+ decision, T15 EP29 header fix) shows the tracker's own follow-ups are still open while the catalog has already moved on — a process lag, not a PROVISIONAL violation. No EP concept was found cited as an implemented requirement in engine/design docs outside the brain: `grep -rln "EP37\|EP45\|EP47\|EP55\|EP59\|EP60" --include="*.md"` outside `chatgpt-brain/` returns only `learning-watcher/report.md` (the tracker itself). CLEARED with the one process-lag note above.
- **Counter-example of good discipline worth keeping:** plan v2 §0 principle 2 (no new implementation round while L8 is gate-blocked) and R-PERCEPTION line 174 ("Nếu M-03 BLANK: FOV là tham số mô phỏng, PROVISIONAL") — the plan correctly refuses to hard-code unmeasured numbers.

---

## Summary tables for the coordinator

### Top 5 bottlenecks (knowledge area)
1. **B1 — Brain entirely uncommitted** (0 files tracked) — loss risk + vacuous "committed state" target.
2. **B3 — Plan v2 cannot house EP61–EP65 (5/11 no home) and still keys to phantom/wrong-meaning codes** (R-PHYSICS SP01/SP03, R-LINE DL01–DL10, R-ROLES TI01–TI09); no plan v3 exists.
3. **B2 — Intake gated on Danny's next continue-prompt** (EP66 lead-in only; cron watches, never prompts).
4. **B4 — P0-2 per-EP re-audit (0 files) and P0-3 owner table (0 files) never built** — all EP-based design rests on catalog-level text; 7 overlap slots undecided.
5. **B5 — BRAIN-SUMMARY stale on EP55 backfill** (says "cần lấy bù sau"; backfill done 13/11 10:48) + thread description frozen at the EP55–EP60 roadmap.

### Top 5 conflicts (knowledge area)
1. **K1 (NEW, HIGH)** — Catalog EP45 §45.6 six rhythm names (Neutralization, Momentum Surge, …) exist nowhere on disk; fulltext has six different names.
2. **K9 (KNOWN V3-A-06, HIGH, UNRESOLVED)** — FIFA P0–P8 order vs plan v2 Phase 3 order (perception 1st vs 12th); P1 shipped while FIFA P0 exit (goal-kick floor) still open.
3. **K2 (NEW, MEDIUM)** — Plan v2 R-PHYSICS "SP01/SP03 tốc độ chuyền" contradicts corrected Space meaning (SP01 = Space Occupancy, SP03 = Space Accessibility).
4. **K3 (KNOWN V3-B-02/B-03/B-13, MEDIUM, UNFIXED)** — Plan v2 R-LINE (DL01–DL10) and R-ROLES (TI01–TI09) still cite phantom tables.
5. **K6 (KNOWN v2 A-09, MEDIUM, UNRESOLVED)** — EP53 non-uniform fatigue vs engine scalar energy; awaits D-5 + M-04. (EP22-personality leg cleared.)
- Also: K7 (KNOWN, EP55/EP21/EP63 overlap, owner undecided — widened by EP63); K8 (NEW boundary gap: EP59 vs round-03 tuning weights, no boundary rule). Cleared, no contradiction: K4 (EP37/EP45/EP61), K5 (EP47/EP48), K10 (EP60 vs Done/green).

### What was checked and cleared (short list)
- V3-A-01 catalog EP46 fix: applied and accurate (SP01–SP10 = REPLY-05 Space codes).
- WP50–WP54/SP51–SP53: still 0 hits in fulltext; plan v2 keys nothing to them.
- 10-EP catalog spot-check: all titles + section ranges + code tables match, except K1 (EP45 §45.6 names).
- EP55–EP65 intake: no new drift; all section ranges and endpoint code tables verified present.
- Truncation: 0 live `[...]` in EP content; EP55 backfill complete.
- BRAIN-SUMMARY round line counts (133/439/517/779) verified; 22-message count consistent on disk.
- No Done/green_bug_free claim in any knowledge-area plan/audit doc; PROVISIONAL discipline upheld; no EP concept cited as implemented requirement outside the brain (only the watcher's own tracker file).
