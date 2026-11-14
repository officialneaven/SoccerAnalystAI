# Audit vòng 1 — QC độc lập: Full-system audit 2026-11-13

- **Ngày**: 13/11/2026 (~20:20–21:15 +07)
- **Người audit**: QC độc lập (subagent riêng, không viết audit, không viết evidence)
- **Đối tượng**: `cycles/cycle-full-system-audit-2026-11-13/AUDIT-SYSTEM.md` (463 dòng)
  + `CYCLE-README.md` (90 dòng) + 6 file `EVIDENCE-*.md` (1.765 dòng)
- **Bar áp cho verdict**: PASS = 0 blocker + 0 major + 0 minor mở (cùng bar QC vòng 6–7 line-hold)
- **Phạm vi**: verify lại trên disk mọi claim load-bearing (số liệu, file:line, mâu thuẫn),
  đối chiếu HEAD đã commit; working tree chỉ ghi nhận khác biệt (xem §4), không dùng làm bằng chứng.
- **Không sửa**: file audit/evidence không bị chạm vào; chỉ file này được viết mới.

## C15 — Kiểm tra instruction (đọc lại cả hai nguồn trước khi audit)

- Drive `.instruction/AGENTS.md`: **tải trực tiếp từ Drive và verify byte-identical**
  (file id `1aQWgjL1Yx-7vc0taSG4JK_-VTlD9uvOk`, 6.896 B, tải 13/11 20:11 +07),
  md5 `a97ea92186d5745812e84744b34c8b77` = md5 của mirror local
  `~/workspace/instruction/AGENTS.md`. Mirror date **2026-10-16** (mtime 2026-10-16 04:12 UTC).
- Repo `officialneaven/instructions` (bản copy local `~/workspace/instructions-repo/AGENTS.md`,
  không phải git checkout): md5 `98de8ce905c281787ebf7922cecdebeb` — khác mirror vì là tài liệu
  khác (framework 8 agent + CHU-TRINH), **không phải mâu thuẫn**.
- **Không có mâu thuẫn instruction.** Cả hai nguồn đã đọc; audit này tuân thủ cả hai.

## Verdict: **FAIL** — 0 blocker, **1 major**, **4 minor**

Audit đúng ở hầu hết claim load-bearing — cả hai mâu thuẫn MỚI (X-04, X-06) đều thật,
mọi số bottleneck top-5 kiểm được đều đứng — nhưng **số liệu QC throughput ở §5 là sai
đếm** (66 file verdict, không phải 54; ~322 findings, không phải ~233). Số này là headline
của B-11 và của báo cáo chính, nên phải sửa rồi mới được dùng làm căn cứ. 4 minor còn lại
là staleness/mâu thuẫn nội bộ đã được coordinator tự sửa một nửa ở báo cáo chính nhưng
chưa sửa trong file evidence / decision queue.

## §1. Bảng verify (claim → bằng chứng tự kiểm → kết quả)

| # | Claim của audit | Bằng chứng tự kiểm (disk / HEAD) | KQ |
|---|---|---|---|
| V-01 | C15: mirror date 2026-10-16, md5 `a97ea921…` | Drive tải trực tiếp 20:11 +07, md5 trùng mirror; repo md5 `98de8ce9…` | PASS |
| V-02 | B-01: decision queue 25 hàng | `grep -c "^| [0-9]"` toàn file = 62 = 37 (bảng cycle) + 25 (queue); Rank 1 = 5, Rank 2 = 8 (đọc trực tiếp) | PASS (số hàng); headline xem F-QC-04 |
| V-03 | B-02: uncommitted 48 items | `git status --porcelain` = 16 modified + 32 untracked = 48 | PASS |
| V-04 | B-03: suite 31 phút, trận 9 s → 51 s (~5,7×), trace ~233 MB | `IMPLEMENT-LINE-HOLD.md:16,214` (89 s/10 trận → 515 s/10 trận; 8 phút → 31 phút; probe-trace-size ~233 MB); `lh-suite-final.log` chứa đủ 5 duration B4: 483.9 / 432.1 / 366.6 / 163.7 / 99.2 s (trích bằng regex số) | PASS |
| V-05 | B-04: 15.001 frame thật | `gsr-window-press-10min.json`: `len(frames)` = **15.001** | PASS |
| V-06 | B-05: stand 27,0% vs thật 7,5%; T3 526 dòng | `MEASURE-LINE-HOLD.md` = 526 dòng (wc -l); số stand là số T3 đã đo (không đo lại ở vòng này) | PASS |
| V-07 | X-04: hai vũ trụ PL 2026/27, 3/20 đội khác nhau | `teams-2026-27.json`: Coventry, Hull, Ipswich; `fm84-exports/premier-league-clubs.csv`: Burnley, West Ham, Wolves; JSON không có field `club_uid` (keys đã liệt kê) | PASS — mâu thuẫn MỚI, thật |
| V-08 | X-06: phase law vs code | HEAD `sim.ts:1695-1712` (`phaseAt`, `recentRegain = tick - lastPossessionTick <= 150`); HEAD `startRestart` `:5283-5303`: `openSequence` + `lastPossessionTick = tick` **trước** `emit(eventType)` → event restart mang phase `attacking_transition`, không phải build-up | PASS — mâu thuẫn MỚI, thật |
| V-09 | X-11: catalog EP45 §45.6 sai tên | 6 tên catalog (`Neutralization`, `Press Recovery Impact`, `Momentum Surge`, `Control Decay`, `Possession Misalignment`, `Rotation/Unforced Pattern Shift`) = **0 hit** trong EP45 fulltext; §45.6 `:155-165` có 6 tên khác (`Patient Circulation`, `Explosive Transition`, `High-Pressure Rhythm`, `Controlled Low-Block Rhythm`, `Game Management Rhythm`, `Desperation/Chase Rhythm`) | PASS — mâu thuẫn MỚI, thật |
| V-10 | X-01: pull formula vs prose | HEAD `line-hold.ts:223` (comment `c = −sign(e)·g·\|e\|·û`) + `:242` (`const c = -Math.sign(d) * gPull * Math.abs(d)`) | PASS |
| V-11 | X-02: floor "đã hiệu chuẩn" vs uncommitted | HEAD `restarts.test.ts:65` assert `total > 12`; WT assert `total > 4`; `IMPLEMENT-P1.md:216` ("Cổng goal-kick floor đã hiệu chuẩn") + `:221` (">4") | PASS |
| V-12 | X-12: FC27 game-state L9 vs L10 | HEAD `FC27-MECHANISMS-QUEUE.md:22` = `\| L9 \| **#5: game-state machine 2 lớp**`; bảng reorder `:79` = L10, `:78` L9 = Inspire | PASS |
| V-13 | X-13/X-14: FC27 fatigue + FK | HEAD `:31` "FK không wall, không GK set"; `:32` "Nối energyFactor vào (a) tần suất press, (b) tốc độ sprint, (c) lỗi sai" | PASS |
| V-14 | X-10: plan v2 mã phantom | `PLAN-BO-SUNG-v2.md:179` R-LINE "(DL01–DL10)", `:182` R-ROLES "TI01–TI09", `:189` R-PHYSICS "SP01/SP03 tốc độ chuyền"; `grep EP61–EP65` = 0 | PASS |
| V-15 | X-19: MatchEvent thiếu `z` | HEAD `types.ts:164-227`: chỉ có `x: number; y: number`, không có `z` | PASS |
| V-16 | B-08: MAPPING 0 EP ref; store 120/133 | `grep -c EP` MAPPING.md = 0; template sum = 120 field (13 nhóm); validator: "template keys: 133", "133/133", "explicit BLANK: 37", 47 extra keys, PASS | PASS |
| V-17 | B-09: watcher drift | `policy.json`: 9 entries, entry cuối `when` "2026-11-08 22:50 → 2026-11-09 00:01"; `steps.json` current = P1 in_progress; `tasks.json`: 15 task = 1 done / 3 in_progress / 5 blocked / 6 pending; T10 title "Sửa catalog: '18 tin' → '20 tin'" + note "9=EP29–EP44" (sai); T15 note sai split; `catalog:8` = "22 tin"; `EP29:3` = "9=EP29–EP33"; `BRAIN-SUMMARY.md:5` vẫn nói EP55 "cần lấy bù sau" (đã backfill xong 10:48) | PASS |
| V-18 | B-06: build script hardcode + 57 patch + diff 345 dòng | `build-deploy-seed8.py:900` (title L5b), `:904` (MU 2–2), `:906` (4 bàn Šeško/Fernandes/Rice/Saka); `replace_once(` = 34 lần (1 def + 33 hard, exit khi anchor ≠ 1) + `replace_once_or_skip` = 25 lần (1 def + 24 conditional); log 13 SKIP → 44 applied; `diff viewer-3d/demo-timeline.js cloudflare-viewer/public/demo-timeline.js` = 56 dòng `<` + 289 dòng `>` | PASS |
| V-19 | Sửa C9 (engine worker): log goal-kick pass dưới WT `>4` | `lh-suite-final.log:172` goal-kick test PASS (99.224 s); log mtime 2026-11-13 06:46 UTC **sau** `restarts.test.ts` WT mtime 01:45 UTC → suite chạy với assert `>4`, pass với total 5 là nhất quán | PASS (nội dung sửa đúng; wording evidence xem F-QC-03) |
| V-20 | Sửa QC7: perceivedMate ~2,7M, không phải ~4,6M | `LINE_GRAPH_4231` 25 line (`line-hold.ts:92-118`, đếm trực tiếp: 21 permanent + 2 phase + 2 mirror); mọi cạnh tam giác đều là line → union = 50 directed pairs/side → 50 × 2 × 27.000 = 2,70M; fix round đo thật 321.850/600 s → ≈2,90M | PASS |
| V-21 | HEAD line counts: sim.ts 5.568, line-hold.ts 692, types.ts 326, perception.ts 234 | `git show HEAD:… | wc -l` = 5568 / 692 / 326 / 234 | PASS |
| V-22 | Branch heads: main 94697f0, line-hold HEAD ee7b290, remote line-hold 507808f | Đã verify bằng `git ls-remote` trong cùng vòng QC này (~20:20 +07); WT diff-stat khớp HEAD ee7b290 | PASS |
| V-23 | Evidence 1.765 dòng; AUDIT-SYSTEM 463; CYCLE-README 90 | `wc -l`: 501+343+182+235+233+271 = 1.765; 463; 90 | PASS |
| V-24 | B-08 anchors MAPPING re-grep ở v10 | main `94697f0`: `sim.ts:2614` offside RNG `rng.chance(0.25)`; `:171` `const ANCHORS`; `pass.ts:13` `PASS_SPEED_M_S = 20`; `:2500` comment toGK | PASS |
| V-25 | QC tally 54 file / 30 PASS / 24 FAIL / ~233 findings | Đếm lại toàn bộ file verdict dưới `cycles/` (xem F-QC-01): **66 file, 39 PASS / 27 FAIL, ≈322 findings** | **FAIL — F-QC-01 (major)** |
| V-26 | "1 genuine open loop (line-hold vong-07)" + "fixReport_7.md does not exist" | `fixReport_7.md` **tồn tại**, 195 dòng, xuất hiện 12:48 UTC / 19:48 +07 trong lúc audit chạy | **FAIL — F-QC-02 (minor)** |
| V-27 | "25+ decisions waiting on Danny" (exec summary / B-01) | Queue đủ 25 hàng, nhưng item 2 (F-01) đã DECIDED 19:36, item 3 đã decided-chưa-commit, item 21 là việc agent, item 22–23 theo F-01 → chờ ba thật ≈ 20–21 (chính §3 ghi "~21 distinct") | **FAIL — F-QC-04 (minor)** |
| V-28 | Decision-queue hàng 5 (F-05): "~4,6M calls/match" | Audit tự sửa 4,6M → ~2,7M ở EVIDENCE-ENGINE.md:40 + AUDIT-SYSTEM.md:98,440 — nhưng hàng 5 vẫn ghi 4,6M | **FAIL — F-QC-05 (minor)** |

## §2. Findings

### F-QC-01 (major) — QC tally đếm thiếu 12 file verdict: 54 → 66; 30/24 → 39/27; ~233 → ≈322

- **Vị trí**: `EVIDENCE-CYCLES-DECISIONS.md` §5.1 (dòng ~232–237) + `:341`
  ("Counts verified by script: QC verdict tally (54 files, 30 PASS / 24 FAIL, via verdict-line
  grep + manual resolution of 10 regex misses)") + `AUDIT-SYSTEM.md:269-270` + B-11.
- **Claim sai**: "54 QC/audit files (incl. line-hold `audit_*.md` ×7, mapping QC ×5, carrier QC ×2,
  amend QC A–E ×16, L8 QC ×10, P1 design QC ×4, pose QC ×2, real-speed QC ×6, 8h QC ×2)"
  với header "Count (all audit/QC files under `cycles/`, verified by reading verdict lines)".
  Tổng các category liệt kê = 54 đúng số học (7+5+2+16+10+4+2+6+2), nhưng **không phải "all"**:
  12 file verdict khác tồn tại dưới `cycles/` và không nằm trong list nào:
  - `chatgpt-brain/audit-nao-soccer/scratch-qc-v1.md` — FAIL (11 Chặn, 34 findings; không có dòng
    verdict đơn nhưng 11 blocker = FAIL theo bar 0-blocker)
  - `chatgpt-brain/audit-nao-soccer/scratch-qc-v3.md` — "VERDICT: PASS" (2 findings)
  - `cycle-p1-perception-2026-11-09/scratch-qc-p1-step7.md` — "Verdict: PASS"
  - `cycle-p1-perception-2026-11-09/scratch-qc-p1-step7-fix.md` — "Verdict tổng thể: PASS" (5 findings C-01/C-02/R-01–R-03)
  - `cycle-p1-perception-2026-11-09/scratch-qc-p1-step6.md` — "Verdict tổng thể: PASS" (4 khuyến nghị)
  - `cycle-p1-perception-2026-11-09/scratch-qc-p1-partial.md` — "Tổng thể | PASS" (6 findings: 2 Cần sửa + 4 Khuyến nghị)
  - `cycle-p1-perception-2026-11-09/scratch-qc-implement-orbit.md` — "✅ PASS" (11 findings: 4 Cần sửa + 7 Khuyến nghị)
  - `cycle-p1-perception-2026-11-09/scratch-qc-design-orbit.md` — "❌ FAIL" (14 findings: F1–F5 + R1–R9)
  - `cycle-p1-perception-2026-11-09/scratch-qc-design-orbit-recheck.md` — "❌ FAIL (CÓ ĐIỀU KIỆN)" (3 điểm mới)
  - `cycle-p1-perception-2026-11-09/scratch-qc-design-orbit-recheck2.md` — "✅ PASS"
  - `cycle-ramp-branches-2026-11-08/scratch-qc-ramp-branches.md` — "Verdict: PASS"
  - `cycle-ramp-calibration-2026-11-08/scratch-qc-calib-turn-cap.md` — "Verdict: PASS" (5 findings: 4 Cần sửa + 1 khuyến nghị)
- **Đếm lại của QC này**: `find cycles/ -iname "*qc*.md" -o -iname "audit_*.md"` = 76 file
  = 54 (audit đếm) + 12 (verdict bị sót, kể trên) + 10 FIX-QC/fixReport (không phải verdict,
  audit đếm riêng — đúng). Trong 12 file sót: **9 PASS + 3 FAIL**.
- **Số đúng**: **66 file verdict, 39 PASS / 27 FAIL (41% FAIL, không phải 44%)**.
  Findings: ~233 chỉ cộng 35 vòng đã đếm; 12 vòng sót đặt tên thêm ≈ +89 findings
  (34+14+11+6+5+5+4+2+3+3, cộng recheck2/ramp chưa đếm chi tiết) → **tổng thật ≈ 322 findings
  trên 47 vòng** (không phải ~233 trên 35 vòng).
- **Mức độ**: major, không phải blocker — không kết luận nào của audit lật vì sửa số này
  (B-11: "QC verdict speed is not the bottleneck" vẫn đứng: verdict vẫn ra cùng ngày,
  cái lag là fix/decision/commit). Nhưng đây là số headline của §5, B-11 và báo cáo chính
  (AUDIT-SYSTEM.md:269-270), và coordinator đã ghi rõ tally "rests on worker evidence
  (not re-verified by the coordinator)" (AUDIT-SYSTEM.md ~:446) — nay QC độc lập verify
  thì nó sai. Audit còn tự trích các file này làm bằng chứng QC ở bảng cycle (orbit QC,
  step-7 QC) trong khi loại chúng khỏi tally.
- **Sửa**: đếm lại §5.1 + `:341` + `AUDIT-SYSTEM.md:269-270` + B-11 thành 66 file / 39 PASS /
  27 FAIL / ≈322 findings trên 47 vòng (ghi rõ phương pháp đếm: mọi file verdict dưới
  `cycles/`, trừ FIX-QC/fixReport). Hoặc thu hẹp claim về đúng các category đã liệt kê
  và ghi rõ scratch-qc rounds bị loại + lý do — nhưng lý do phải thuyết phục, vì chúng
  là QC rounds độc lập có verdict như các file đã đếm.

### F-QC-02 (minor) — Evidence §0 + bảng cycle hàng 20 stale về `fixReport_7.md`

- **Vị trí**: `EVIDENCE-CYCLES-DECISIONS.md` §0 ("1 genuine open loop (line-hold vong-07)")
  và hàng 20 bảng cycle ("fixReport_7.md does not exist").
- **Thực tế**: `cycles/cycle-line-hold-2026-11-13/audit/vong-07/fixReport_7.md` **tồn tại**,
  195 dòng (`wc -l`), xuất hiện trên disk 2026-11-13 12:48 UTC / 19:48 +07 — trong lúc audit chạy,
  sau khi cycles worker kiểm tra. Coordinator đã sửa đúng ở báo cáo chính (timing note trong
  "Audited state") nhưng **không cập nhật file evidence**.
- **Sửa**: cập nhật §0 + hàng 20: vong-07 đã có fixReport (fix round đang chạy, chưa commit);
  không còn "genuine open loop" nào ở vong-07 vì thiếu fixReport.

### F-QC-03 (minor) — EVIDENCE-ENGINE.md C9 giữ suy luận sai (đã được sửa ở báo cáo chính)

- **Vị trí**: `EVIDENCE-ENGINE.md` C9 ("log shows goal-kick test passing" vs "WT comment says
  measures 5" — "both cannot be true").
- **Thực tế**: `lh-suite-final.log:172` goal-kick test PASS, log mtime 2026-11-13 06:46 UTC,
  **sau** `engine/test/restarts.test.ts` WT mtime 01:45 UTC (lúc áp recal `>4`) → suite chạy
  với assert WT `>4`, pass với total 5 là nhất quán, không có gì mâu thuẫn. Coordinator đã sửa
  nội dung ở AUDIT-SYSTEM.md (verification notes) nhưng evidence file giữ nguyên suy luận sai.
- **Sửa**: sửa C9 theo bản sửa ở báo cáo chính (log pass dưới assert WT `>4`, không phải `>12`).

### F-QC-04 (minor) — Headline decision queue đếm quá: "25+ decisions waiting on Danny"

- **Vị trí**: executive summary + B-01 (`AUDIT-SYSTEM.md`).
- **Thực tế**: queue đủ 25 hàng (đã đếm, V-02), nhưng item 2 (F-01) **đã DECIDED 19:36**
  ("Sửa công thức theo lời văn"), item 3 (goal-kick floor) đã decided, chỉ thiếu commit,
  item 21 (T12) là việc agent, item 22–23 theo sau F-01. Chờ ba thật ≈ **20–21** —
  chính §3 của evidence ghi "~21 distinct" mới đúng.
- **Sửa**: headline thành ~21 quyết định đang chờ ba (25 hàng gồm cả đã quyết / execution /
  follow-on). Không đổi nội dung queue.

### F-QC-05 (minor) — Decision-queue hàng 5 lặp lại con số 4,6M mà chính audit đã bác

- **Vị trí**: `EVIDENCE-CYCLES-DECISIONS.md:117` (hàng 5, F-05): "(i) Optimise `perceivedMate`
  (~4,6M calls/match; match 9 s → ~51 s, ~5,76×; suite 8 min → 31 min)".
- **Thực tế**: audit tự sửa 4,6M → ~2,7M ở `EVIDENCE-ENGINE.md:40` (50 directed pairs/side × 2 ×
  27.000 chu kỳ = 2,70M; fix round đo thật 321.850/600 s → ≈2,90M) và `AUDIT-SYSTEM.md:98,440` —
  nhưng không áp sửa đó vào decision queue. Các số còn lại trong hàng (9 s → 51 s, 5,76×,
  8 phút → 31 phút, 233 MB) đều đúng; chỉ số calls là số cũ sai.
- **Sửa**: `:117` đổi "~4,6M" thành "~2,7M (đo thật ≈2,90M)".

## §3. Cần sửa trước khi audit được dùng làm căn cứ

1. **F-QC-01 (major)**: đếm lại QC tally (§5.1, `:341`, `AUDIT-SYSTEM.md:269-270`, B-11)
   thành 66 file / 39 PASS / 27 FAIL / ≈322 findings trên 47 vòng, kèm phương pháp đếm.
2. **F-QC-02**: cập nhật evidence §0 + hàng 20 (fixReport_7.md đã tồn tại).
3. **F-QC-03**: sửa C9 trong EVIDENCE-ENGINE.md theo bản sửa ở báo cáo chính.
4. **F-QC-04**: headline decision queue → ~21 chờ ba (25 hàng tổng).
5. **F-QC-05**: `:117` đổi 4,6M → ~2,7M.
6. Sau khi sửa: **QC lại vòng 2** (verify riêng tally đã sửa + 4 minor đã đóng), rồi mới
   tuyên bố audit này PASS.

Không có finding nào yêu cầu viết lại bottleneck/conflict: B-01..B-12 (trừ headline B-01
ở F-QC-04) và X-01..X-25 đã verify đều đứng trên bằng chứng; hai mâu thuẫn mới X-04, X-06
đã verify từ đầu (V-07, V-08).

## §4. Trạng thái đã audit: COMMITTED (HEAD) — working tree khác ở đâu

Audit này kiểm chứng **HEAD đã commit** (`ee7b290`, branch `feat/line-hold-4231`).
Mọi trích dẫn line trong §1 đều lấy từ `git show HEAD:` / `git show 94697f0:` trừ khi ghi WT.
Working tree tại thời điểm audit có **48 items** (`git status --porcelain`: 16 modified +
32 untracked — khớp B-02), trong đó khác HEAD ở những chỗ sau; **không chỗ nào trong số
này được dùng làm bằng chứng cho verdict trên**:

- **Fix round 7 (F-01) đang chạy, chưa commit**: `engine/src/line-hold.ts` (+187 dòng diff),
  `engine/src/sim.ts` (+62, gồm freeze set-piece §3.9/Q-05 + REST_DEFENCE_BOX trong `lineHoldTick`),
  `engine/src/types.ts`, `engine/test/line-hold.test.ts` (+121),
  `cycles/cycle-line-hold-2026-11-13/IMPLEMENT-LINE-HOLD.md` (thêm OF-16),
  `measure-line-hold-ab.ts`, `audit/vong-07/fixReport_7.md` (mới, 195 dòng),
  `b21-fixed-sign.log`, `b21-fixed-sign-partial.log`, `run-fix7-chain.sh`.
  Vì vậy mọi số line `sim.ts`/`line-hold.ts` trong báo cáo audit (vd `phaseAt :1695-1712`,
  `startRestart :5283-5303`, `lineHoldTick :2289`) là **HEAD** — WT đã lệch +40 dòng trước
  `startRestart` (WT `:5323`).
- **Parked từ trước 13/11 (chưa commit, không phải của fix round 7)**:
  `engine/test/restarts.test.ts` (floor `>12` → `>4` + comment recal),
  `cycles/cycle-p1-perception-2026-11-09/IMPLEMENT-P1.md` (`:216,221`),
  `DIAG-SHOT-DROP.md`, `IMPLEMENT-ORBIT.md`,
  `cycles/FC27-MECHANISMS-QUEUE.md` (fix 2 dòng: line 22 L9→L10 đã áp ở WT;
  HEAD vẫn là L9 — V-12 verify trên HEAD),
  `engine/run-sim-export-full-l5c.ts`, `modern-football/knowledge-update-state.md`,
  `viewer-3d/demo-timeline.html`, `viewer-3d/demo-timeline.js`,
  `viewer-3d/timelines/mu-ars-full-seed8-l5c.json` (timeline live line-hold),
  `engine/src/sim.ts.orbit-bak`, `soccertrack-data/engine-window-p1s7-seed8.json`,
  các cycle dir untracked (`cycle-blueprint-map`, `cycle-ramp-branches`,
  `cycle-ramp-calibration`, `learning-watcher/`, …).
- **Không commit/push/deploy nào được thực hiện trong vòng QC này** (git read-only;
  chỉ đọc + `find`/`grep`/`wc`/`diff`, 1 lần tải Drive read-only cho C15, 1 lần `mkdir`
  cho thư mục audit này).

## §5. Ghi chú thêm (không phải finding)

- **"Checked and cleared" — spot-check 2 mục, cả hai đứng**:
  (a) goal-kick log: log `:172` + mtimes chứng minh pass dưới assert WT `>4` (V-19);
  (b) "5.7× slowdown stands": `IMPLEMENT-LINE-HOLD.md:214` (89 s → 515 s / 10 trận)
  và `EVIDENCE-ENGINE.md:40` (88.5 s → 509.5 s, ~5.76×) cùng kết luận ~5,7× — chênh
  89/515 vs 88.5/509.5 là hai lần đo/runSeconds khác nhau, không đổi kết luận.
- **UNVERIFIED list đầy đủ và trung thực** trong phạm vi QC này kiểm được: không mục nào
  trong list được trình bày như fact ở chỗ khác — trừ chính tally QC, mà coordinator đã
  ghi rõ là "rests on worker evidence (not re-verified)" (AUDIT-SYSTEM.md ~:446); nay
  QC độc lập verify thì nó sai (F-QC-01). Không phát hiện mục unverified nào khác bị sót
  khỏi list.
- **Không có mâu thuẫn nội bộ khác** ngoài F-QC-04/F-QC-05; không có item audit trước nào
  bị báo lại như mới (X-04, X-06, X-11 đều mới và đã verify thật).
- **Giới hạn của vòng này**: bảng cycle 37 hàng đã verify đủ số hàng + tên dir (37 dir trên
  disk, khớp từng tên); status từng hàng chỉ spot-check (hàng 14, 20, 25) — phần còn lại
  dựa trên worker evidence như coordinator đã ghi. Số findings ≈322 là ước lượng từ
  finding counts đã verify từng file sót (v1 34, design-orbit 14, orbit-impl 11, partial 6,
  step7-fix 5, calib 5, step6 4, v3 2, recheck 3 mới, step7 3); recheck2/ramp chưa đếm
  chi tiết — vòng fix tally nên đếm chính xác 2 file này rồi chốt số cuối.
