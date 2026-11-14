# CYCLE — Line-hold mechanism on the 4-2-3-1 fixture (cycle-line-hold-2026-11-13)

## REQ
- **REQ-LH-01** (Danny, 13/11 09:25, chat SmartAnalysis): "Giữ 4-2-3-1, áp luật
  line lên fixture này" — keep the engine fixture MU 4-2-3-1 vs Arsenal 4-2-3-1,
  apply the line-holding law to it.
- **REQ-LH-02** (Danny, 13/11 08:47, performance-play direction): focus on how
  the team actually plays — shape, phase awareness, purposeful movement — NOT
  on chasing stat gates. 10,000 teams = 10,000 different stats.
- **REQ-LH-03** (Danny, 13/11 09:01): the shape must be displayable on the
  interface (viewer side — UI Game chat's territory, NOT this cycle).
- **REQ-LH-04** (Danny, 13/11 09:26 — NHẤN MẠNH): look especially at how the
  formation block / shape of lines MOVES throughout the phase. The phase
  shapes in the spec (§2: 3-3-1-3, 2-4-1-3, 2-2-6, 4-4-2) are static
  snapshots — this cycle must cover the CONTINUOUS movement: how the line
  network deforms, shifts, stretches and slacks over time WITHIN a phase,
  when each line changes state (GIỮ → CĂNG → CHÙNG → KÍCH HOẠT/NGẮT), what
  triggers the change (ball position, phase clock, opponent pressure), and
  whether the block moves as one connected network or breaks into loose parts.
  Measurement must trace line lengths/angles + block compactness over time
  inside each phase, not only snapshot shapes.
- **REQ-LH-05** (Danny, 13/11 09:41 — SỬA HIỂU SAI): trước giờ con chú trọng
  thông số stats là HIỂU SAI. Cái cần xem là TỪNG PLAYER awareness phase of
  play thế nào để di chuyển theo khối đội hình shape of line ba gửi: mỗi cầu
  thủ riêng lẻ biết phase hiện tại + vai trò của mình trong mạng lưới line ở
  phase đó → di chuyển theo khối. Stats (stand %, aggregates) chỉ là nền
  chẩn đoán, KHÔNG phải trọng tâm thiết kế và KHÔNG phải tiêu chí thành công.
  Thiết kế phải định nghĩa theo từng cầu thủ/vai trò: họ nhận biết gì (phase
  + trạng thái line), họ quyết định gì (giữ/căng/chùng/di chuyển), và điều đó
  tạo ra chuyển động của khối ra sao. Đo cũng đo theo từng cầu thủ: so chuyển
  động thực với chuyển động kỳ vọng theo vai trò phase + line của họ, chỉ rõ
  cầu thủ/vai trò nào thiếu awareness và thiếu thế nào.
- **REQ-LH-06** (Danny, 13/11 09:45): cầu thủ hiện đại cần phải GIỎI
  AWARENESS — và giỏi hơn awareness là PREDICTION. Mô hình per-player có 2
  tầng: (1) AWARENESS — biết phase hiện tại + vai trò/line của mình lúc này
  (REQ-LH-05); (2) PREDICTION — đoán trước phase tiếp theo, điểm đến của
  bóng, nước đi tiếp theo của đồng đội/đối phương → di chuyển TRƯỚC khi sự
  kiện xảy ra (đón bóng, đón phase, đón đường chạy), chứ không chỉ phản ứng
  sau khi phase đã đổi. Thiết kế phải định nghĩa cả 2 tầng theo từng cầu thủ:
  awareness đo bằng gì, prediction đo bằng gì (đoán đúng phase/bóng/chạy
  trước bao lâu, tỉ lệ đoán đúng), và prediction sai thì hệ quả gì (vỡ line,
  mất tam giác). Nối với P1 Perception đã có: mental map + anticipation store
  (bước 6) là nền của tầng prediction — không xây lại từ đầu, kế thừa và mở
  rộng.
- **REQ-LH-07** (Danny, 13/11 09:46 — MỤC TIÊU BAO TRÙM): cái ba cần là một
  FOOTBALL SIMULATOR THẬT SỰ. Awareness (LH-05) và prediction (LH-06) không
  phải tính năng trừu tượng — chúng là thứ THỰC TẾ ĐÒI HỎI ở cầu thủ thật, nên
  engine muốn giống thật thì bắt buộc phải có. Mọi thiết kế và đo đạc trong
  cycle này đều phục vụ một tiêu chí duy nhất: trận sim có đá như trận thật
  không — từng cầu thủ có hành xử như cầu thủ thật không (awareness +
  prediction theo phase + line) — chứ không phải stats đẹp hay mô hình hay.
  Thước đo cuối cùng là đối chiếu với video/trận thật, theo từng cầu thủ.

## Sources (read before designing)
- `cycles/cycle-p1-perception-2026-11-09/SHAPE-LINES-4-2-1-3.md` §1–§2 — the
  21-line law (19 original + LDM—LW, RDM—RW) + phase deformations
  (build-up 3-3-1-3, progression 2-4-1-3, final third 2-2-6, defence 4-4-2,
  transitions 0–5s / 0–10s), tactics-checked 13/11 09:04. READ-ONLY: do not
  edit this file — it belongs to the tactics chat; spec changes go back as a
  note in the report.
- Instruction sources (CORE LAW): Drive `.instruction` + repo
  `officialneaven/instructions` (local mirror `~/workspace/instruction/`) —
  re-read both before working; conflict → report, never pick a side.

## Base
- Branch `feat/p1-perception` @ `7945e00` (orbit fix + waiver, suite 191/195).
- New branch for this cycle: `feat/line-hold-4231`.
- **Working tree has pre-existing uncommitted changes** (recal floor >4 in
  `engine/test/restarts.test.ts`, DIAG/IMPLEMENT notes, FC27 queue,
  modern-football indexes, viewer timeline, untracked cycle files incl.
  `SHAPE-LINES-4-2-1-3.md` + `probe-p1-ab.ts`): DO NOT commit, revert, or
  touch them. Check `git status` before every commit; commit ONLY this
  cycle's own files.

## Task matrix (REQ-ID → TASK-ID → implementation → TEST-ID → evidence → gate)

| REQ | TASK | Implementation | TEST | Evidence | Gate |
|-----|------|----------------|------|----------|------|
| LH-01/05/06/07 | T1 design 4-2-3-1 line graph | `DESIGN-LINE-HOLD-4231.md` — explicit 4-2-3-1 line graph (LAM/CAM/RAM flat three behind ST; wings are midfielders who track back), per-phase deformations adapted from §2, line states (GIỮ/CĂNG/CHÙNG/KÍCH HOẠT/NGẮT), shape metrics to measure; PER-PLAYER awareness model (LH-05): for each player/role, what they perceive (phase + line states) → what they decide (hold/stretch/slack/move) → how that produces the block's movement; TWO LEVELS (LH-06): (1) awareness — current phase + role; (2) prediction — anticipate next phase, ball destination, teammates'/opponents' next moves → move BEFORE the event; define how each level is measured and what a wrong prediction costs (broken line, lost triangle); build on P1 Perception (mental map + anticipation store, step 6), do not rebuild from scratch | design review | design file + triangle check (every line in ≥1 triangle) | independent QC PASS (0 Chặn) |
| LH-04 | T1b shape movement through phase | design section: for each phase, the CONTINUOUS movement of the line network — how the block moves/shifts/deforms over time within the phase, line-state transition triggers (ball position, phase clock, opponent pressure), whether the block stays one connected network | design review + measurement plan | movement traces defined (line length/angle over time, block compactness over time) | independent QC PASS (0 Chặn) |
| LH-01 | T2 implement line-hold | engine change on `feat/line-hold-4231` (one mechanism at a time) | suite + A/B fixed seeds | `IMPLEMENT-LINE-HOLD.md` | suite: no NEW fails vs 191/195 baseline; hard-gate fail = STOP + diagnose, no deploy |
| LH-02/04/05/06/07 | T3 measure shape | shape metrics: stand %, line stretch/slack distribution, triangle breaks, receiver movement — vs real video (stand 7.5%, recvStatic 17.1%, recvDisp median 2.3 m); PLUS time-traces of line lengths/angles + block compactness WITHIN each phase (REQ-LH-04); PLUS per-player measurement (LH-05): for each player, actual movement vs expected phase-role + line-holding movement — name which players/roles lack awareness and how | measurement scripts | `MEASURE-LINE-HOLD.md` | improvement in shape quality without breaking match integrity; NO tuning numbers to pass gates |
| LH-01/02 | T4 report | report to parent (SmartAnalysis) | — | `REPORT-LINE-HOLD.md` | parent verifies on disk before telling Danny |
| LH-01/02/04/05/06/07 | T4 awareness + movement fix (14/11, Danny verdict 07:57 "awareness khá kì / di chuyển ko đúng", frame t=2706) | `DESIGN-T4-DELTA.md` + LAP-10X-T4 — step 0 ship pull g=0.25 (A/B 10 seed + suite) → hysteresis B-03 (A/B-select N) → REST_POS provisional 7 cells (structural, B-19 stays BLANK — LAP R1: 5 → 7) → LDM—RDM geometry (pivot split + N-rest no-veto) → prediction generation P-b/P-c (F-02 partial; P-a deferred B-24) → D7-causal redefinition | design review + suite + A/B fixed seeds + T3 re-measurement (same metrics, same t=2706 frame) | `DESIGN-T4-DELTA.md`, `LAP-10X-T4.md`, `MEASURE-T4.md`, `IMPLEMENT-T4.md`, `audit/vong-10/` (design QC FAIL 4 Chặn/7 Cần sửa/4 Khuyến nghị + fixReport_10 + LAP focused §5 F-R1/F-R2/F-R3) + `audit/vong-17/` (design re-QC #7 **PASS 0 Chặn/0 Cần sửa/3 Khuyến nghị** + fixReport_17 tidy Q17-01/Q17-02, Q17-03 ghi nhận) + `audit/vong-18/` (implementation QC, gồm kiểm chứng §11 F-A7: script + JSON CLUSTER-10 trên disk + probe vòng 18 gồm tick 690/1410/2706; + §11.8 đầu vào Chiến thuật PROVISIONAL: benchmark settled-play BLANK, r=8 m đã đo 1,84%, §11.3 không trích làm benchmark; + §11.9 đo carrier (ĐỔI HƯỚNG): DEF-10 settled 1,0% vs 19,5% (L7 headline), TM-10 0,0% vs 0,6% (T4 — đừng sửa đồng đội bu bóng), t=2706 là 5 hậu vệ MU quanh Saka không phải đồng đội; + §11.10 đính chính ba 10:20: mốc amateur 1,0% KHÔNG khóa gate (PL pressing gắt + giữ shape; DEF-10 số đích chờ chuẩn PL, chỉ giữ hướng giảm; L7 chờ 2 đầu vào PL: nghiên cứu sâu City–Liverpool bên Chiến thuật + xem lại 94 phút frame hệ thống); Codex ở Step 0 (baseline chạy PID 2165, script A/B xong, flip chưa làm) — design QC17 PASS xong mới spawn, đúng luật nhà; + §11.11 video City–Liverpool full match (đầu vào (b) §11.10.2 ĐÃ VỀ: 47 frame mẫu đều, 0/37 frame có >2 người trong ~5 m, block giữ nhờ rest defence + cánh xa + goal-side; (a) Chiến thuật vẫn CHỜ; không đổi cơ chế nên không mở lại design QC, kiểm chứng gộp vòng 18 mục 10–12; + §11.12 nghiên cứu sâu Chiến thuật (đầu vào (a) §11.10.2 ĐÃ VỀ: catalog 52 hàng, 26 episode đạt chuẩn đều 1 người, T5=T6=0, trigger BLANK, reset 5–8 s; 8 luật L1–L8 PROVISIONAL chờ ba duyệt cho vòng L7; mâu thuẫn ground truth M-LIV/M-1/M-2 chờ ba quyết, không đưa số bàn vào gate; không đổi cơ chế nên không mở lại design QC, kiểm chứng gộp vòng 18 mục 13–16) | design re-QC PASS (0 Chặn) → implement → implementation QC PASS (0 Chặn) → parent deploys + reports Danny; no push/deploy by coordinator  + §11.13 STOP ở Step 0 (14/11 ~14:50, implementer #2 STOP đúng luật): baseline 210/213 chốt; A/B FAIL — offsides seed 3: −7, seed 8: −12, seed 9: +3 (băng [−6,+2]), corners seed 5: +2 (băng [−2,+1]); D9 FAIL hẹp — seed 3 +1,17% vượt cap 1,0% (pooled (a)/(b) + 9/10 seed PASS); suite 212/213 — 1 fail mới là test :369 hard-code v1 (pull [−0,737, 0,205]), 3 fail cũ nay PASS; flip ?? 0.25 vẫn trên disk, CHƯA revert/commit/push; §2–§6 CHƯA làm; phân tích coordinator: offsides 9/10 seed GIẢM về phía chuẩn thật (trung bình 12,4→9,3) — băng suy từ 3 seed B-21 có thể quá chặt; CHỜ BA QUYẾT (a) revert hay (b) giữ flip + hiệu chuẩn lại cổng (offsides [−12,+2], corners [−2,+2], D9 cap 1,5%, sửa test :369) — cần ba duyệt + design QC xác nhận phần cổng đã đổi; T3 tái đo + QC vòng 18 CHẶN sau quyết này |

## Rules
- Loop law: measure → mechanism → design + independent QC → implement →
  A/B fixed seeds → re-measure → KEEP or REVERT.
- Builder never self-approves: QC is a separate independent subagent.
- LAP-10X + per-round audit files for the design (`audit/vong-NN/`).
- No push, no deploy, no viewer/UI changes. No second sim — one engine only.
- Missing distances/thresholds stay BLANK (measure from real tracking, never
  invent numbers into the spec).

## Roles
- Owner: coordinator (this cycle's subagent).
- Reviewer: independent QC subagent (separate from builder).
- Parent: SmartAnalysis (Minh Triết) — verifies on disk, reports to Danny.
- Status: ☐ Not done (T1 CLOSED 13/11 10:41 — design green_bug_free for T1 scope, QC round 6 PASS 0 open findings; T2/T3 NOT started, awaiting Danny's word).
- T1 evidence: `DESIGN-LINE-HOLD-4231.md` (1815 lines), `LAP-10X-DESIGN.md` (756 lines, rounds 1–23), `REPORT-LINE-HOLD.md`, `INSTRUCTION-CHECK.md`, `audit/vong-01/` … `audit/vong-06/`.
