# QC ĐỘC LẬP — Vòng P1 Perception (dừng sau bước 5/7)

- **QC agent:** subagent độc lập (không phải builder vòng P1). Không sửa code, không sửa file báo cáo, không merge/deploy/push.
- **Ngày QC:** 2026-11-09 ~03:30 +07 (sau khi P1 dừng).
- **Phạm vi:** kiểm chứng báo cáo tạm dừng + chẩn đoán stall restart (orbit) trên disk bằng lệnh/grep/re-run probe — không tin lời báo cáo. Cơ sở quyết định: có mở vòng sửa orbit trước khi P1 resume hay không.
- **Tài liệu QC:** `DESIGN-P1.md` v4.1, `DIAG-STEP4-DRIBBLE.md`, `DIAG-STEP5-STALL.md`, `ORBIT-BRIEF.md`, `QC-DESIGN-P1*.md`, `suite-step{1,4,5,5-recal}.log`, `probe-*.ts` / `probe-*.json`, code `engine/src/sim.ts` + test.

## Verdict tổng thể

| Hạng mục | Verdict |
|---|---|
| (a) Chẩn đoán stall (orbit) — cơ chế + số đo + ca cụ thể | **PASS** |
| (b) Công việc bước 1–5 (M1, substrate, clocks, HOLD, 4 hiệu chuẩn test) | **PASS** |
| **Tổng thể** | **PASS — không có finding Chặn** |

Hai finding Cần sửa (QC-B-01, QC-B-02) là lỗi số/chú thích trong tài liệu chẩn đoán, không đổi kết luận nào. Bốn Khuyến nghị là làm rõ nguồn số và lưu trữ bằng chứng.

---

## 1. Số chính đã xác nhận / sửa

| Số | Báo cáo ghi | QC xác nhận | Ghi chú |
|---|---|---|---|
| HEAD branch | `6b6f354` trên `feat/p1-perception` | ✅ đúng | `git log` đúng 5 commit trên baseline `94697f0`, không commit thừa |
| Suite bước 1 | 176/180 (4 fail) | ✅ đúng | 2 d3-gk + foul-fields + goal-kick floor |
| Suite bước 4 | 179/181 (2 fail) | ✅ đúng | chỉ 2 d3-gk; foul-fields + goal-kick floor PASS từ bước 4 |
| Suite bước 5 (pre-recal) | 177/181 (4 fail) | ✅ đúng | 2 d3-gk + T8 + `gk.test.ts:95` |
| Suite bước 5 (post-recal, đã commit) | 178/181 (3 fail) | ✅ đúng | 2 d3-gk + `gk.test.ts:95`; T5 + dribble PASS trong log recal |
| M1 flank | 0 frame sai cánh | ✅ đúng | flank test re-run 3/3 PASS; ANCHORS DR `[25,58]`/DL `[25,10]` + mirror x+y |
| T5 (bước 1) | 81 flight, 1 flight 0-tick (Bruno, 0,39 m, seed 1), 80/80 còn lại snap tick 1 | ✅ đúng — **tự chạy lại** | probe `/tmp/qc-t5-count.ts` trên archive `ca7bf2f`: seed 42: 20/0, seed 1: 25/1 (Bruno 0,39), seed 2: 36/0; tổng 81, snap offset {1: 80} |
| T5 (baseline v10) | 49/49, 0 flight 0-tick | ✅ đúng — **tự chạy lại** | cùng probe trên worktree `94697f0`: 11+16+22 = 49, zeroTick 0, snap {1: 49} |
| pass_failed (bước 1) | tổng 540, mean 180,0; seed 42 = 91 | ✅ đúng — **tự chạy lại** | probe `/tmp/qc-passfail-count.ts` trên archive `ca7bf2f`: 91/217/232 = 540, mean 180,0; pass% mean-theo-seed 78,2% vs baseline 78,3% |
| pass_failed (baseline v10) | tổng 464, mean 154,7 | ✅ đúng | `measure-l8-ab-headline.json`: 154+169+141 = 464 |
| Dribble baseline 90 phút | 11/18/13 đoạn lùi (seed 42/1/2) | ✅ đúng | `probe-dribble-baseline-90min.json`: mảng dài 11/18/13 |
| Dribble bước 4, seed 42, 90 phút | DIAG ghi **11** đoạn | ❌ **sai — thực tế 10** | xem QC-B-01 |
| Bound xoay 180° | ≤ 103 tick | ✅ đúng | 0,6×(1+9,45/2) = 3,44 s = 103 tick; sprint tối đa 9,45 m/s từ công thức jog |
| T8 (GK tới đích) | tick 120 → (1,50, 30,00) | ✅ đúng — **tự chạy lại** | probe `/tmp/qc-t8-verify.ts` (kịch bản T8 tới 180 tick): 30→(5,85, 33,17), 60→(4,44, 32,14), 90→(3,03, 31,12), **120→(1,50, 30,00)**, giữ tới 180 |
| Stall — longest window | v10: 37.298 / 12.421 / 297 / 31.141 (seed 1/2/7/42); bước 4: 122 / 26.461 / 1.050; bước 5: 49.411 / 33.661 | ✅ đúng — **tự chạy lại toàn bộ 9 ô** | probe `probe-step5-stall3.ts`: mọi ô khớp từng tick; bước 4 seed 42 tự kết thúc (endTick 33719) |
| Stall — tổng tick restartPending (bước 5, seed 1) | 49.498 / 54.000 | ✅ đúng | probe `probe-step5-stall.ts`: 49.498 = **tổng**, khác 49.411 = **cửa sổ dài nhất** (xem QC-B-02) |
| Yoro (bước 5, seed 1) | FK gián tiếp tick 4590 sau việt vị Havertz; bóng (13,9, 30,3); Yoro cách bóng 6,5 m; kẹt tới hết trận | ✅ đúng | probe `probe-step5-taker.ts`: tick 4590 Yoro (20,21, 28,55), vCurr 5,24, sprint, distToBall 6,51, runKind=m1; tick 4620–4890 quỹ đạo 4,17–7,88 m, vCurr 5,24–7,65 |
| Havertz d = 0 | đứng đúng điểm bóng, dBall = 0, vCurr = 0 | ✅ đúng | probe `probe-step5-stall4.ts` tick 4700: Havertz (13,9, 30,3), dBall=0,0, vCurr=0,0, ep=override |
| Stall fraction | v10 seed 1: 69,1%; bước 5 seed 1: 91,5%; bước 5 seed 7: 62,3% | ✅ tính lại đúng | 37.298/54.000 = 69,07%; 49.411/54.000 = 91,50%; 33.661/54.000 = 62,34% |

**Đính chính cho brief giao QC (không phải lỗi của vòng P1):** brief ghi "đếm lại từ `suite-step5.log` — 178 pass, 3 fail". Thực tế `suite-step5.log` là **177/4** (pre-recal); con số **178/3** nằm trong `suite-step5-recal.log`. Số đúng, chỉ sai tên file. ORBIT-BRIEF trích đúng trạng thái post-commit (178/3).

---

## 2. Findings

### Cần sửa

#### QC-B-01 — DIAG-STEP4-DRIBBLE §2: số đoạn lùi bước 4 seed 42 là 10, không phải 11
- **Bằng chứng:** `probe-dribble-step4-90min.json` trên disk — mảng seed 42 dài **10** phần tử, field `count: 10`. DIAG §2 và brief giao QC đều ghi "bước 4 có 11 đoạn".
- **Ảnh hưởng:** không đổi kết luận. Baseline 90 phút seed 42 đã có 11 đoạn lùi (worst −2,58 m) — failure mode tồn tại sẵn ở baseline; bước 4 có 10 đoạn tức là **ít hơn** baseline, càng củng cố kết luận "test invariant mong manh theo quỹ đạo, không phải regression của P1-CLK".
- **Sửa:** đổi "11 đoạn" → "10 đoạn" trong `DIAG-STEP4-DRIBBLE.md` §2 (và ghi chú cho brief giao QC).

#### QC-B-02 — 49.498 vs 49.411: hai số đều đúng nhưng tài liệu không nói chúng đo khác nhau
- **Bằng chứng:**
  - `DIAG-STEP5-STALL.md` dòng 27: probe `probe-step5-stall.ts` (seed 1, bước 5) đếm **theo trạng thái** — `restartPending 49.498 / 54.000 tick` = **tổng** số tick ở trạng thái restartPending.
  - Bảng cùng file + ORBIT-BRIEF ghi **49.411** = **cửa sổ liên tục dài nhất** (probe `probe-step5-stall3.ts`, startTick 4590, endTick 54000).
  - QC chạy lại cả hai probe: 49.411 + 66 + 21 = **49.498** đúng từng tick — hai cửa sổ phụ 66 và 21 tick. Không có lỗi ghi số.
- **Vấn đề:** hai số đặt cạnh nhau trong cùng file/brief mà không giải thích khác biệt → người đọc (kể cả brief giao QC) thấy mâu thuẫn.
- **Sửa:** thêm một câu vào `DIAG-STEP5-STALL.md` §2.1 và `ORBIT-BRIEF.md` §1.4: "49.498 = tổng tick restartPending; 49.411 = cửa sổ liên tục dài nhất; chênh 87 tick là 2 cửa sổ phụ 66 + 21."

### Khuyến nghị

#### QC-R-01 — ORBIT-BRIEF §6: "trận kẹt 69% thời gian" chưa ghi nguồn số
- **Bằng chứng:** 69% = 37.298/54.000 = 69,07% — **cụ thể là v10 seed 1**. Brief không ghi đó là seed nào; bước 5 seed 1 thực tế là **91,5%**, seed 7 là 62,3%. Hướng kết luận đúng (trong lúc kẹt bóng chết + ~21/22 cầu thủ đứng yên, stand% bị stall chi phối hoàn toàn), nhưng con số cần ghi rõ trường hợp.
- **Sửa:** ghi "v10 seed 1 kẹt 69,1% thời gian (37.298/54.000 tick); bước 5 seed 1 kẹt tới 91,5%".
- **Liên quan:** thời gian stall trong **trận 90 phút** chưa đo trực tiếp — chỉ xác lập được cửa sổ kẹt **bắt đầu** từ tick 22860 trong quỹ đạo seed 42 (suy từ tính deterministic của prefix 1800 s; cửa sổ còn mở ở tick 54000). ORBIT-BRIEF §5.4 đã đề xuất kiểm tra 90 phút seed 42 trong vòng orbit — đó là follow-up đúng, không phải lỗ hổng của chẩn đoán hiện tại.

#### QC-R-02 — DIAG-STEP5-STALL.md đã cũ sau commit bước 5
- **Bằng chứng:** header DIAG ghi "CHƯA commit", suite bước 5 "177 pass, 4 fail", §3 ghi hiệu chuẩn T8 "chưa làm — chờ parent chốt". Thực tế commit `6b6f354` đã chứa bước 5 **kèm** hiệu chuẩn T8 (suite 178/3). ORBIT-BRIEF là bản tóm tắt hiện hành và đúng.
- **Sửa:** thêm một dòng đầu DIAG: "Trạng thái post-commit xem ORBIT-BRIEF.md — bước 5 đã commit kèm hiệu chuẩn T8, suite 178/181." Không viết lại DIAG (nó là snapshot chẩn đoán).

#### QC-R-03 — 8 probe bước 5 chưa commit, suite log bị gitignore
- **Bằng chứng:** `git ls-files cycles/cycle-p1-perception-2026-11-09/` chỉ có 13 file (DESIGN, DIAG, ORBIT-BRIEF, QC-DESIGN, probe-dribble). 8 file `probe-step5-*.ts` (dbg, gk, seed7, stall, stall2, stall3, stall4, taker) là **untracked**; `suite-step*.log` bị gitignore nên cũng không vào commit. Probe bước 4 thì đã commit trong `c42e37e`.
- **Rủi ro:** checkout commit `6b6f354` ở nơi khác sẽ mất script tái hiện bằng chứng stall — chẩn đoán không tái hiện được từ commit.
- **Sửa:** commit ít nhất 3 probe mang bằng chứng chính (`probe-step5-stall3.ts`, `probe-step5-taker.ts`, `probe-step5-seed7.ts`) + suite log (force-add hoặc đổi quy ước lưu log) trước khi mở vòng orbit.

#### QC-R-04 — Comment test T8 ghi nguồn tái hiện chưa chính xác
- **Bằng chứng:** `engine/test/amend-d.test.ts` ghi "Independently reproduced (probe-step5-gk.ts): tick 30 → … → 120 (1,50, 30,00) → 150/180 held". File `probe-step5-gk.ts` trên disk chỉ lặp tới tick 90. Giá trị tick 120 tới từ **re-run mở rộng** (DIAG §3 ghi đúng là "re-run mở rộng (180 tick)").
- **Ảnh hưởng:** không — QC đã chạy lại độc lập tới 180 tick và khớp từng điểm (xem bảng §1). Chỉ là chú thích trong test ghi sai tên nguồn.
- **Sửa:** đổi comment thành "re-run mở rộng của probe-step5-gk.ts tới 180 tick" hoặc lưu probe mở rộng thành file riêng.

---

## 3. Nhật ký kiểm chứng theo từng mục brief

### (1) Repo
- `git branch --show-current` → `feat/p1-perception`; `git log --oneline` từ baseline `94697f0`: đúng 5 commit `ca7bf2f` (M1), `3927d56` (perception.ts), `f11859e` (SimPlayer fields), `c42e37e` (P1-CLK), `6b6f354` (P1-HOLD); HEAD = `6b6f354`. Không commit ngoài 5 commit này trên branch.
- `git status`: working tree có thay đổi chưa commit nhưng **không** ở `engine/` hay cycle P1 (chỉ `modern-football/`, `FC27-MECHANISMS-QUEUE.md`, các cycle khác). Trong cycle P1 chỉ có 8 probe bước 5 untracked (xem QC-R-03). Không còn dấu debug: `grep __DBG_TAKER engine/src/` = 0 kết quả.
- Diff từng commit khớp phạm vi claim: `3927d56` chỉ thêm `perception.ts` + test; `f11859e` chỉ `sim.ts` (+221/−2); `6b6f354` chỉ `sim.ts` (+42 dòng: §4a lineShift + §4b GK depth), test T8, DIAG + ORBIT-BRIEF.

### (2) M1 fix
- Code thật trong branch: ANCHORS DR `[25,58]` / DL `[25,10]` (đổi nhau so với baseline DR `[25,10]` / DL `[25,58]`); `anchorFor` mirror cả hai trục cho away (`[PITCH_LENGTH - a[0], PITCH_WIDTH - a[1]]`); `anchorForPlayer` mirror cả custom anchor.
- Flank test re-run: 3/3 PASS, 0 frame sai cánh (Mazraoui, Shaw, Saka, Tzolis).

### (3) Suite bước 5
- `suite-step5.log`: 181 test, 177 pass, 4 fail = 2 d3-gk (`d3-gk` toGK/recycle = 0, design đã defer) + T8 + `gk.test.ts:95` (seed 7, 1800 s, 0 cú sút).
- `suite-step5-recal.log`: 181 test, 178 pass, 3 fail = 2 d3-gk + `gk.test.ts:95`; T5 + dribble PASS trong log recal.
- `suite-step4.log`: 181 test, 179 pass, 2 fail = chỉ 2 d3-gk → foul-fields + goal-kick floor PASS từ bước 4 (và vẫn PASS ở bước 5-recal). Tổng test 180 → 181 từ bước 4 do thêm test intent (khớp DIAG bước 4).

### (4) Bốn lần hiệu chuẩn test
- **(a) T5:** code `engine/test/amend-d.test.ts` có filter `postKickTicks` + comment ghi seed 1 Bruno 0,39 m, "other 80/81 snap at tick 1 (baseline 49/49)". QC tự viết probe `/tmp/qc-t5-count.ts` tái hiện đúng logic thu thập (không filter) và chạy trên archive `ca7bf2f` và worktree baseline: kết quả khớp từng số (xem bảng §1). Nguyên tắc đúng: flight 1-tick không có tick quan sát sau kick nên không thể đo "held at the line" — loại nó khỏi T5 là đúng, không phải nới cổng.
- **(b) pass_failed:** baseline tổng 464 từ `measure-l8-ab-headline.json` (154+169+141), mean 154,7 ✅. QC chạy lại trên archive `ca7bf2f` (`/tmp/qc-passfail-count.ts`): 91/217/232 = 540, mean 180,0 ✅; pass% mean-theo-seed 78,2% vs baseline 78,3% (cùng quy ước tính; pooled là 77,8% vs 78,3% — chênh ≤0,5pp, pass% thực chất không đổi). Ngưỡng >300 = thấp hơn baseline 464 khoảng 35% — hợp lý vì M1 làm lệch phân phối theo seed (seed 42 rơi xuống 91 trong khi mean tăng). Không phải tuning để pass.
- **(c) Dribble:** baseline 11/18/13 xác nhận từ JSON ✅. Bước 4 seed 42 = **10, không phải 11** (QC-B-01). Bound 180° ≤103 tick xác nhận: `engine/test/sim.test.ts:219`, sprint tối đa 9,45 m/s từ công thức jog (0,073+0,102)×30×1,8; 0,6×(1+9,45/2) = 3,44 s = 103 tick; drift chỉ nửa đầu ≤ ~52 tick; bỏ 3 cặp đầu (90 tick) bao phủ được. Recalibration có cơ sở số, không tune từ fail quan sát.
- **(d) T8:** QC tự chạy lại kịch bản T8 tới 180 tick (`/tmp/qc-t8-verify.ts`): khớp từng điểm DIAG §3. Cửa sổ 90→150 có cơ sở: GK tới đích tick 120, margin 30 tick; cửa sổ cũ 90 đo thời gian di chuyển cũ (4 m, chỉ y) chứ không phải hành vi sai. Diff test bước 5 cũng cập nhật assertion tx = 1,5 + depth (trước §4b là anchor x) và trường hợp ball sâu (tx ≈ 2,59) — nhất quán với code §4b.

### (5) Chẩn đoán stall — kiểm chứng sâu
- **(a) Bảng longest window:** QC chạy lại `probe-step5-stall3.ts` trên cả 3 code (v10 baseline worktree, bước 4 worktree, bước 5 hiện tại), 4 seed — **cả 9 ô khớp từng tick**: v10 37.298/12.421/297/31.141; bước 4 122/26.461/1.050 (seed 42 tự kết thúc endTick 33719 = orbit decay); bước 5 49.411/33.661. Đo bằng cách: duyệt từng tick, ghi cửa sổ restartPending liên tục dài nhất. Stall là **defect tiềm ẩn của v10** (kẹt 3/4 seed ở baseline), không phải regression bước 5: bước 5 chỉ đổi seed nào kẹt nặng nhất.
- **(b) 49.498 vs 49.411:** đã làm rõ — tổng vs cửa sổ dài nhất, 49.411+66+21 = 49.498 (QC-B-02). Không phải lỗi ghi số.
- **(c) Cơ chế limit cycle:** hằng số thật trong `sim.ts`: TURN_MAX = 300, TURN_K = 2,0, D_PIVOT = 3,0, ABRAKE = 4,0. Tính lại: TURN_RATE(6,5) = 300/(1+6,5/2) = 70,6 ≈ 71°/s ✅; v/r tại r=5, v=6,5: 6,5/5 = 1,3 rad/s = 74,5 ≈ 74°/s ✅; 74 > 71 ✅; 71°/s ≈ 2,4°/tick ✅ (heading 44°→115° trong 29 tick ≈ 2,45°/tick, nhất quán với cap). Ba đường thoát đều đóng trong code: pivot snap chỉ khi `p.vCurr < 0.5 || distToTarget <= D_PIVOT` (`:1040`) — Yoro không bao giờ < 0,5 m/s và không bao giờ vào trong 3 m (min 4,17 m); vAllow = √(2·ABRAKE·d) = 5,66–6,93 m/s ở d=4–6 m nên taker vẫn được sprint khi cách bóng 4–6 m; pickup < 1,5 m (`:2439`) — Yoro không bao giờ dưới 4,17 m. `movePlayer` clamp `stepLen = min(vCurr·dt, distToTarget)` (`:1064`) đúng như mô tả (không vượt mục tiêu). `currentRun` return null sớm khi `!carrier` (`:664`) → run m1 cũ không bao giờ bị invalidate trong lúc kẹt — khớp quan sát runKind=m1 stale suốt stall.
  - Lưu ý trung thực: bất đẳng thức 74 > 71 là phân tích **cục bộ** tại r≈5 m, v≈6,5 m/s; ở r lớn/v nhỏ nó đảo chiều (đúng như DIAG thừa nhận: có seed tự hết nhờ orbit decay). Cơ chế đủ giải thích ca Yoro, không phải chứng minh toàn cục — tài liệu đã nói rõ điểm này.
- **(d) Ca Yoro:** xác nhận đầy đủ từ `probe-step5-taker.ts` (xem bảng §1). Event log tick 4590: offside Kai Havertz + free_kick "indirect after offside by Kai Havertz". Chi tiết nhỏ: sample đầu tick 4590 có defState=Jockeying, các sample sau null — DIAG ghi "defState=null" là đúng cho phần lớn thời gian kẹt, chỉ lệch ở tick đầu. `restartPending` ở t=1800 s in `type=-` vì `.type` null — artifact hiển thị, không mâu thuẫn (state count vẫn tính tick 54000).
- **(e) retreatTarget suy biến d=0:** code `sim.ts:4488` — `const d = dist(p.x, p.y, x, y) || 1;` rồi `ux=(p.x-x)/d, uy=(p.y-y)/d` → d=0 cho target đúng điểm bóng ✅. Bằng chứng trực tiếp: `probe-step5-stall4.ts` tick 4700 — Havertz (13,9, 30,3) = đúng điểm bóng, dBall=0,0, vCurr=0,0, ep=override, intent=RECOVER. DIAG nói đúng: đây là trạng thái bất hợp lý nhưng **không phải nguyên nhân kẹt** (pickup chỉ kiểm tra khoảng cách taker). Ghi nhận là finding phụ hợp lệ, không phóng đại thành nguyên nhân.

### (6) DESIGN v4.1 + QC vòng 4
- `QC-DESIGN-P1-round4.md` dòng 9: "Verdict: PASS — KHÔNG CÒN CHẶN, implement được" — 0 Chặn, 5 Cần sửa (C23–C27) + 4 Khuyến nghị (R16–R19) ✅ đúng file.
- `DESIGN-P1.md` v4.1: grep xác nhận cả 9 finding đã xử lý trong text — C23 predicate `tick % 6 === microPhase` (§3a); C24 fallback chỉ khi carrier đổi cùng phía (§5.0(3)); C25 tiền điều kiện B9; C26 FAR loại clearance (`:2779`); C27 sửa số dòng; R16 hoist `ant`; R17 store-null semantics; R18 press-escape; R19 tiền điều kiện B10; appendix dòng 299–307 liệt kê đủ. QC vòng 4 PASS là thật, không phải tự ký.
- `perception.ts` thuần (không RNG): `grep Math.random|rng\.|random` = 0 kết quả — đúng luật R6 (perception không tiêu RNG).

### (7) STOP có chính đáng không
- Tính lại stall fraction (1800 s, 54.000 tick): v10 seed 1: 69,1%; bước 5 seed 1: **91,5%**; bước 5 seed 7: 62,3%; v10 seed 42: 57,7%; bước 4 seed 2: 49,0%. Trong lúc kẹt bóng chết và ~21/22 cầu thủ đứng yên (taker sprint quanh bóng) — stand% của trận bị stall chi phối trực tiếp: một trận kẹt 69% thời gian thì stand% ≈ 65–70% bất kể perception làm gì. A/B 3 seed trên nền này đo **vận may stall** (seed nào kẹt, kẹt bao lâu), không đo perception — chênh lệch do P1 (vài điểm %) chìm hoàn toàn trong nhiễu stall (23–91%). STOP sau bước 5 đúng luật loop (hard-gate fail → dừng + chẩn đoán, không deploy, không đi tiếp với fail đã biết).
- Lưu ý: con số "69%" trong ORBIT-BRIEF §6 là v10 seed 1, chưa ghi nguồn (QC-R-01) — nhưng không đổi kết luận STOP.

### (8) Khuyến nghị mở vòng orbit trước khi P1 resume
- **Theo đúng số đo, nên mở.** Căn cứ: (i) stall là defect tiềm ẩn của v10, kẹt 3/4 seed ở baseline — không phải do P1 gây ra, P1 không sửa được từ trong; (ii) stall làm nhiễu trực tiếp metric chính của P1 (stand%) tới mức A/B vô nghĩa (§7); (iii) fix chạm L8 locomotion (turn-cap / pivot / vAllow / pickup) — ngoài scope P1 (DESIGN v4.1 không chứa phần này), nên phải là vòng riêng; (iv) ORBIT-BRIEF trình 4 hướng fix **dưới dạng lựa chọn chưa đánh giá**, không kết luận trước — trung thực; (v) cổng đề xuất ở §5 hợp lý: longest-window làm metric chính (đã có probe đo được), `gk.test.ts:95` PASS làm cổng (test này fail đúng vì stall, không hiệu chuẩn nó), không regression các cổng cứng P1, và kiểm tra 90 phút seed 42 làm bước tùy chọn. Vòng orbit cần chốt ngưỡng longest-window sau khi đo phân phối thời gian restart bình thường (brief đã tự ghi lưu ý này — đúng, vì restart thường cũng tốn hàng trăm tick).
- Phương án (a) "đi tiếp với stall như fail đã biết" sẽ làm A/B bước 6–7 vô nghĩa; (c) "bỏ §4b" không sửa stall (GK depth không liên quan taker); (d) "revert bước 5" không sửa stall (baseline cũng kẹt). Chỉ (b) — dừng P1, fix orbit trước — khớp số đo.

---

## 4. Kết luận cho parent

- **Chẩn đoán stall PASS; công việc bước 1–5 PASS. Tổng thể PASS — không có finding Chặn.**
- Mở vòng orbit trước khi P1 resume là quyết định đúng theo số đo; ORBIT-BRIEF §5 là cổng khởi điểm hợp lý, vòng orbit tự chốt ngưỡng.
- Trước/song song vòng orbit, sửa 2 mục Cần sửa (QC-B-01: 11→10 đoạn lùi; QC-B-02: chú thích 49.498 tổng vs 49.411 cửa sổ dài nhất) và 4 Khuyến nghị (ghi nguồn "69%", chú thích DIAG đã cũ post-commit, commit probe bước 5, sửa comment T8). Không mục nào chặn việc mở vòng orbit.
- Bằng chứng QC tự chạy: `/tmp/qc-t5-count.ts`, `/tmp/qc-passfail-count.ts`, `/tmp/qc-t8-verify.ts` (probe QC, lưu ở /tmp — chạy lại được với cùng lệnh trong §3).
