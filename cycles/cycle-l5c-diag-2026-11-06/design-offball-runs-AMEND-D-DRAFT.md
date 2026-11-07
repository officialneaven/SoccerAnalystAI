# Thiết kế sửa L5c (AMEND-D) — DRAFT

- **Trạng thái: ĐỀ XUẤT, đã sửa theo re-QC vòng 3 (FAIL, 2 chặn mới trong T6), đã PASS re-QC vòng 4 (qc-amend-D-4.md, 0 chặn, 2 không chặn N11/N12) — N11/N12 đã sửa trong lúc implement (xem changelog dưới).** Re-QC vòng 4 tập trung vào T6 viết lại (B4, B5); B1, B2, N1–N7 đã được kiểm chứng độc lập ở vòng 2, B3 (trừ B4/B5) + N8/N9/N10 đã được kiểm chứng độc lập ở vòng 3 (đúng, không finding mới).

## Changelog — sửa N11/N12 theo qc-amend-D-4.md (re-QC vòng 4: PASS) trong lúc implement

| Finding | Cách sửa |
|---|---|
| **N11 (§3.6 T6)** — điểm đánh giá P0/P1 chưa ghi tường minh (SAU decide() ở tick biên mở cửa sổ) | Thêm một câu vào §3.6 (ngay sau dòng mở đầu tiền điều kiện): P0/P1 được đánh giá SAU decide() ở tick biên mở cửa sổ (store/role chi phối cửa sổ đó được gán tại decide() đó; đọc trước khi step tick biên sẽ đọc store chu kỳ trước). |
| **N12 (§3.6 T6, ca suy biến (ii))** — số giải thích leg 2 sai (+0,45 / +1,5m không thể xảy ra: cần shiftedRef.x = 36, vi phạm cap 6m) | Sửa số thành ≈ 0 (carrier đứng yên) / ≈ 0,1 (carrier dribble) và ΔattackX ≈ 0–0,6m (cap 6m của shiftedReference chặn shiftedRef.x ≤ 32); kết luận "không assert độ dời" giữ nguyên. |
- **Cycle:** `cycles/cycle-l5c-diag-2026-11-06/` (chương trình 24h, tới ~17:01 07/11).
- **Điểm xuất phát:** engine live L5b (AMEND-C đã triển khai, suite fix1 119 pass + 2 d3-gk đỏ đã biết). L5b ĐƯỢC GIỮ theo lệnh ba (2026-11-06 ~20:35) — vòng này sửa tiếp trên nền L5b, KHÔNG revert.
- **Nguồn đo:** DIAG-L5b (`cycles/cycle-l5c-diag-2026-11-06/DIAG-L5b.md`, tái tạo PASS từng chữ số). Mọi số trong nháp này đều lấy từ DIAG-L5b (ghi rõ §), AMEND-B/C, hoặc tính tay có ghi công thức — không số nào tự bịa.

## Changelog — sửa theo qc-amend-D-1.md (re-QC vòng 1: FAIL, 2026-11-06 ~21:11)

| Finding | Cách sửa (ghi rõ trong § liên quan) |
|---|---|
| **B1 (§1.5)** — cổng mean lead ≤ 5,5m + recvDisp median band đặt bằng scale tuyến tính 0,77×, chỉ đúng cho flight away-geometry; vòng sẽ trượt trên code sửa đúng | Chọn cách (a): **chạy hàm hai pha trên mẫu flight đã ghi trong `diag-l5b-raw.json`** (script `compute-b1.py`, `compute-b1b.py`, `validate-c.ts` trong thư mục cycle). Kết quả: mean lead 6,27m → **[5,92, 6,00]m** (tỉ lệ thật ~0,95, KHÔNG phải 0,77); sprint-run mean 10,64m → **[9,70, 9,91]m**. Cổng mới: mean lead (pooled 3 seed) **≤ 6,15m** + cổng mới sprint-run mean lead **≤ 10,1m**; recvDisp median hạ xuống **watch [4,0, 4,5]m**. §1.2 viết lại toàn bộ phần dự kiến từ hàm chạy; §1.6 bỏ dự báo goals số học (xem §1.6). |
| **B2 (§3.3 thay đổi 2)** — mở shifted reference cho DC/DL/DR là no-op về hướng; lý do "bước lên hỗ trợ" sai hình học | Chọn cách (a): **hướng BuildUp RIÊNG cho DC/DL/DR** — hàm pure mới `m1BuildUpDirectionBackLine` trong `offball.ts`: hướng = `norm(shiftedRef − playerPos)`, có chứng minh dấu cho scenario chuẩn (CB ở anchor, carrier ở trước → attack-component > 0, hướng trỏ về support point ≤ 6m trước anchor; run dài tới cap 10m như M1). Thay đổi 2 giữ lại với lý do ĐÚNG (shift định nghĩa support point của CB; một mình nó không đổi hướng). T6 viết lại bằng assert dấu; watch back-line attackX hai phía. |
| **N1** — M_GATE 0,54m làm tròn xuống 0,5m sai chiều biên an toàn | **0,55m (làm tròn LÊN)** khắp nháp (§2.2, §2.4, T3, §2.6, Phụ lục A). |
| **N2** — `retreatLive` giới hạn m1 không lý do (M2 cũng retreat, 2 cờ) | Mở cho **m1 + m2** (chỉ cần `runBranch === "retreat"`); T5 thêm ca m2-retreat. |
| **N3** — T4 ghi "Unit" nhưng `issue()` là closure private; thiếu điểm khởi tạo | T4 thành test **helper pure `runBranchFromDir`** (export từ `offball.ts`) + grep xác nhận `runBranch: null` ở cả hai object literal constructor (`sim.ts` ~418/423) và khai báo `let retreatHeld = false` cạnh `runDecided` (~1149–1151). |
| **N4** — số suite sai ("119 test, 117 pass") | **121 test** (116 `test(` + 5 `it(`, đếm tĩnh trên disk); log L5b: **119 pass + 2 fail** (d3-gk). Sửa ở §4 T9, §5.3, Phụ lục B (ghi chú quyết định sửa). |
| **N5** — lý do "nửa đường" của cổng 55% tính sai (nửa đường thật ~44%) | Giữ ngưỡng 55%, sửa lý do: **mốc bước đầu** (~22pp giảm từ 76,8%, ~1/3 đường về mức MF 11,9%; nửa đường thật ≈ 44% cho DF, ≈ 47% cho GK). |
| **N6** — tương tác GK sweep × save chưa phân tích | §3.4 bổ sung phân tích: check `dangerAttack ≤ 73` tường minh (danger là `if` độc lập, không phải else-if); cờ mới `gkShotHandled` — shot-tracking thắng sweep; sweep chỉ ±4m ngang, không đổi tx; save giữ là cổng §7 + watch phần 3. |
| **N7** — cổng JOINT_NEITHER "~75%+" chưa trích tỉ lệ thật | Tính từ `diag-l5b-raw.json` bằng classifier v2: **20/21 cờ (95%) có dIssue < 0,55m** (median 0,23m, max 0,62m). Cổng JOINT_NEITHER thắt lại **≤ 3/3 seed** (§2.6). |

## Changelog — sửa theo qc-amend-D-2.md (re-QC vòng 2: FAIL, 2026-11-06 ~21:59)

| Finding | Cách sửa (ghi rõ trong § liên quan) |
|---|---|
| **B3 (§3.6 T6)** — assert dấu hướng chạy sau một decide cycle FAIL trên code sửa đúng: run lật sang leg recovery ở tick 65–70 (CB tươi pace 14–16) | T6 viết lại: (a) lấy mẫu dấu ở **leg đầu** (tick đầu tiên trong 30 tick đầu mà `runKind === "m1"`, trước flip sớm nhất tick 65); (b) assert dấu **độ dời ròng** sau 90 tick ∈ **(0, 10,5m]** (tính từ code thật: CB tươi +6,1 đến +7,2m, CB mệt tối đa ~10,2m); ca recovery và suy biến viết lại cùng cách lấy mẫu. Xem §3.3 (sửa cả câu "hướng luôn là hướng lên" — sai) và §3.6. |
| **N8** — script `compute-b1b.py` ghi sai setup ca "toward" (dir −1,0 là away, không phải toward) | Sửa setup toward thành dir=(+1,0) (chạy về phía carrier) + thêm ca lateral; chạy lại script — cả ba số canonical (away 10,38m; toward 5,73m; lateral 8,45m) nay tái tạo được từ script. |
| **N9** — biên watch theo seed 6,3m/10,6m (+0,28m/+0,35m) không ghi nguồn | Ghi nguồn: biên = biên reselection pooled × √3 (n mỗi seed ≈ pooled/3, sai số chuẩn ∝ 1/√n), làm tròn lên 1 chữ số thập phân: 0,13×√3 ≈ 0,23 → 6,02+0,23 = 6,25 → **6,3m**; 0,19×√3 ≈ 0,33 → 10,25+0,33 = 10,58 → **10,6m**. Biên phán đoán có quy tắc, không phải đo — tái tạo đúng hai số đã ghi. Xem §1.5. |
| **N10** — dao động CB quanh support point chưa định lượng; watch mean-shift ngồi đúng ngưỡng kỳ vọng | §3.3 định lượng dao động: **±5m quanh support point, chu kỳ ~4,3–4,6s** ở jog. §3.7 thay watch mean-shift bằng hai watch: (a) mean (attackX − anchorX) kỳ vọng [+2m, +6m], watch ngoài [+1m, +7m]; (b) max (attackX − anchorX) kỳ vọng ≤ +11m, watch > +12m. |

## Changelog — sửa theo qc-amend-D-3.md (re-QC vòng 3: FAIL, 2026-11-06 ~22:21)

| Finding | Cách sửa (ghi rõ trong § liên quan) |
|---|---|
| **B4 (§3.6 T6)** — T6 không ghim role/phase của CB → PASS được trên bản chỉ-bỏ-exclusion: role DC phụ thuộc phase (`team-roles.ts` — `attacking_transition` → Progress, `build_up`/`progression` → BuildUp); cách dựng tự nhiên nhất qua kickoff cho role Progress (dirX +0,71, độ dời +9,13m — QC-3 V2), PASS cả trên bản thiếu helper | Ghim **`cb.teamRole === "BuildUp"` ở đầu cửa sổ (tiền điều kiện P0)** + cách dựng possession ổn định: `lastPossessionTick` lùi xa (vd. −1000, như QC-3 V1) để `recentRegain` sai, bóng ở own/middle third (`build_up`/`progression`); **KHÔNG dựng qua kickoff** (kickoff → `attacking_transition` → Progress). Sửa khẳng định dòng 318 cũ: FAIL trên bản chỉ-bỏ-exclusion CHỈ đúng khi CB ở role BuildUp. Ca recovery (i) và suy biến (ii) cũng ghim P0 (ở role Progress, assert dấu < 0 và assert lateral sẽ trượt trên code đúng — QC-3 §2(d)/(e)). Xem §3.6. |
| **B5 (§3.6 T6)** — T6 không kiểm soát M2 → FAIL được trên code sửa đúng: nhánh M2 xét ĐẦU TIÊN mỗi lần run hết hạn, store top-K (K = 3) KHÔNG bị tiêu thụ → CB trong store nhận leg M2 nối tiếp vô hạn (đo được QC-3 V3: `runKind="m2"` 90/90 tick, độ dời −12,75m, hành vi M2 y hệt code sửa đầy đủ); giả định "M2 cap 3m, hết trong ~20 tick" chỉ đúng cho một leg, sai cho chuỗi | Kiểm soát M2 bằng **tiền điều kiện P1: CB ∉ anticipation store ở đầu cửa sổ** (cửa sổ không thỏa thì không tính). Store chỉ được gán lại trong decide() nên CB ∉ store ở đầu cửa sổ thì không có leg M2 nào trong suốt cửa sổ (một decide cycle). M2-cho-back-line không phải đối tượng của T6 — đo bằng watch `backLineRunCount` ở A/B (§3.3); P1 kiểm soát biến nhiễu, không che lỗi M2. Xem §3.6. |

## §0. Ba cơ chế gốc và cấu trúc ba phần

| # | Cơ chế gốc (DIAG-L5b) | Cổng trượt nó giải thích | Phần sửa |
|---|---|---|---|
| 1 | **Long-lead overshoot** — lead chiếu fixed-point dài gấp ~2× thật (sprint-run lead 10,93m; recvDisp median 4,42m vs thật 2,3m) | Goals 4,33; shots 34; throw-in 46 (qua shouldClear); stand không bóng 46,6% (qua far-ball composition) | **§1 DAMP-LEAD** — chiếu lead hai pha (sprint tới t0, jog sau đó) |
| 2 | **Wall holes** — (a) cổng phát run không biên an toàn (dIssue median 0,23m < 1 bước); (b) nhánh flight ghi đè retreat + backstop miễn trừ flight receiver | Offsides 48 cờ (15/16/17) | **§2 WALL-HOLES** — (a) biên an toàn M_GATE; (b) flight tôn trọng retreat |
| 3 | **Static-target back line + GK** — hậu vệ + GK không có run model, target là điểm tĩnh ("the standing trap") | Stand 44,4% — sàn đứng; DF+GK = 62,9% tổng stand | **§3 BACK-LINE-RUNS** — (a) M1 mở rộng cho DC/DL/DR; (b) GK sweep drift |

### Số nền (3 seed 42/1/2, MU–Arsenal, 5400s — DIAG-L5b §0)

| Chỉ số | PRE | L5b | Thật (đã đo) |
|---|---|---|---|
| Goals / trận | 2,4 | **4,33** (4/5/4) | — |
| Shots / trận | 25,6 | **34** | — |
| Offsides / trận | 7/4/5 (16 cờ) | **15/16/17** (48 cờ) | 2–3 |
| Throw-in / trận | 12/4/5 | **48/56/34** (46) | — |
| Stand | 44,9% | **44,4%** | 7,5% |
| recvStatic | 60,9% | **24,6%** | 17,1% |
| recvDisp median (exact) | 0m (mean 1,21) | **4,42m** (mean 6,23) | 2,3m (mean ~4,0) |
| Mean lead (successful, exact) | 1,24m | **6,27m** | — |
| NOT_REACHED / trận | 0/1/0 | 0/0/0 | — |
| Pass% | 0,772 | 0,793 | — |
| Save (locked) | 0,688 | 0,698 | — |
| Through-ball completions / trận | 115,7 | 131,7 | — |

### Tách phần (quyết định của drafter)

Ba phần sửa ba cơ chế khác nhau, ở ba chỗ code khác nhau, mỗi phần có cổng riêng — triển khai được từng phần độc lập:

| Phần | Chỗ code | Phụ thuộc chéo |
|---|---|---|
| §1 DAMP-LEAD | `pass.ts` `computeLeadPoint` + `taperPoint` (pure) | Không — chỉ đổi cách chiếu lead; `decide()` không đổi chữ nào |
| §2 WALL-HOLES | `offball.ts` `attackRunGate` (pure) + `sim.ts` flight branch + backstop + 1 field run state mới | Không đổi lead; chỉ dùng `secondLast` đã có + helper `wallClampTargetX`/`wallBackstopX` đã có |
| §3 BACK-LINE-RUNS | `sim.ts` movement loop (scope nhánh possession) + GK subsystem block | Dùng `currentRun` + `m1Direction` đã có + hàm pure mới `m1BuildUpDirectionBackLine` (`offball.ts`); không đổi lead, không đổi tường |

- **Thứ tự triển khai khuyến nghị: §1 → §2 → §3**, suite chạy lại sau mỗi phần. Mỗi phần có unit test + counter riêng (§4) để A/B quy trách nhiệm đúng phần.
- **Độc lập là về triển khai/kiểm thử/quy trách nhiệm, KHÔNG phải ship từng phần riêng:** A/B của vòng đo cả ba phần cùng lúc; trượt 1 cổng cứng (§5) là dừng vòng theo luật — không ship phần đạt khi vòng trượt.
- **GRF trio KHÔNG nằm trong vòng này.** DIAG-L5b kết luận rõ: velocity states / sticky actions / accel ramp chỉ sửa phía *thực thi* (cầu thủ chạy như thế nào), KHÔNG tự sửa được độ dài lead (10,93m là bài toán *chiếu* fixed-point, không phải bài toán trạng thái tốc độ). GRF trio vẫn xếp hàng vòng sau; vòng này tách rõ hai việc.

## §1. Phần 1 — DAMP-LEAD: sửa độ dài lead (cơ chế 1)

### 1.1. Cơ chế (DIAG-L5b Q1/Q2/Q5)

Lead được chiếu bằng tốc độ thực thi × thời gian bay với lặp fixed-point: `tₙ₊₁ = dist(carrier, leadₙ)/20`. Với lead chạy ra xa carrier, thời gian bay tự phình theo lead, và lead lại dài thêm theo thời gian bay — hệ số khuếch đại `1/(1 − exec/20)`: sprint pace 15 (exec 8,073) → **1,677×**; sprint pace 20 (exec 9,45) → **1,896×**. Kết quả đo: sprint-run lead mean **10,93m**, receiver chạy hết 10,58m (exactDisp) — gấp ~2× median thật (2,3m). Chuỗi nhân quả đã đo: lead dài → play kéo lên cao + ra biên (8,7% lead trong 4m touchline vs 0% PRE; mean |leadY−34| 12,46m vs 7,31m) → decide trong tầm box 1929 vs 1255 (1,54×) → box shots 86 vs 46, conversion 0,12 vs 0,02 (receiver trống trải hơn: nearOpp 13,44 vs 10,72m; q 0,814 vs 0,731) → goals 4,33; đồng thời mục tiêu tốt nhất bị kéo xa (shaky passDist 64,27m) → passProb < 0,80 → shouldClear nổ (P(shaky|prev) 0,587 vs 0,102) → clearance ra biên → throw-in 46/trận.

Đã tách (DIAG-L5b): KHÔNG phải through-ball (chỉ 2/13 bàn sau through-ball ≤90 ticks); KHÔNG phải box roll (0,04 nguyên vẹn, launch rate trong box chỉ 3,7% → 4,5%); KHÔNG phải pressing tăng (P(pressed) giảm 0,817 → 0,762; targetPressure của shaky THẤP hơn không-shaky).

### 1.2. Cơ chế sửa: chiếu lead hai pha (DAMP-LEAD)

**Luật chuyển động mới (thay cho giả định "receiver giữ nguyên exec suốt flight"):** receiver chạy ở tốc độ thực thi `exec` chỉ trong thời gian bay ban đầu `t0` (carrier→receiver / 20); với mọi thời gian bay thêm do lead kéo dài (`t − t0`), receiver chạy ở tốc độ jog — tốc độ check/control để chuẩn bị nhận bóng. Đây là điều cầu thủ thật làm: sprint để thoát ra / tới điểm nhận, rồi giảm tốc để khống chế bóng — không ai sprint hết cả flight.

**Công thức (trong `computeLeadPoint`, nhánh AMEND-B — `pass.ts` ~150–213):**

- Displacement dọc hướng chạy `dir` tại thời gian `t`: `D(t) = exec × min(t, t0) + jog × max(0, t − t0)`, với `jog = jogSpeedMS(pace, energy, injured)` (cùng pace/energy/injured với exec — không hằng số mới, không tốc độ mới).
- Lặp fixed-point giữ nguyên cấu trúc: `t ← dist(carrier, lead)/20`, lead `← pointAt(t)`, tối đa 8 lần, tiêu chí dừng |Δlead| < 0,1m. Hệ số co nay là `jog/20 ≤ 0,26` (thay vì `exec/20 ≤ 0,47`) — hội tụ nhanh hơn, cap 8 lần vẫn đủ.
- `pointAt(t)` là vị trí trên quỹ đạo hai pha **kèm luật biên (edge stop) như `taperPoint` hiện tại**: tính thời gian chạm biên trên từng trục trên quỹ đạo hai pha (trước t0: tốc độ exec; sau t0: tốc độ jog — tính `pos(t0)` trung gian rồi cộng phần jog), lấy biên chạm sớm nhất; lead dừng ĐÚNG tại giá trị biên (quy tắc snap L5b fix1 giữ nguyên — tọa độ biên là giá trị analytic, không phải clamp output).
- Nhánh legacy (không có `execSpeedMS`) KHÔNG ĐỔI. `unreachableLeadDiscount` KHÔNG ĐỔI (dùng lead mới; vNeed tự nhỏ lại — discount sẽ nổ ít hơn, đó là hệ quả đúng, không phải bug).

**Tính tay hiệu ứng (ghi rõ để QC kiểm chứng, không phải số đo):**

Trường hợp chuẩn, hình học away (lead chạy thẳng ra xa carrier), carrier–receiver 20m → t0 = 1,0s, sprint pace 15 (exec 8,073; jog 4,485):
- Chưa sửa: `L = exec×t0/(1 − exec/20) = 8,073/0,596 = 13,54m`.
- Hai pha: `L = exec×t0 + jog×(L/20)` → `L = 8,073/(1 − 0,224) = 10,41m`. Tỉ lệ **0,77×**.
- Pace 20 (exec 9,45; jog 5,25): chưa sửa 17,90m → hai pha 12,81m, tỉ lệ **0,72×**.

Áp tỉ lệ này lên số đo DIAG-L5b là SAI — đó chính là lỗi QC-1 B1 chỉ ra, và phần dưới đây là bản sửa theo cách (a): **chạy hàm hai pha trên mẫu flight đã ghi** (không scale tuyến tính nữa). Các tính tay trường hợp chuẩn ở trên vẫn đúng như *minh họa cơ chế* (hàm chạy cho away pace 15: 10,38m so với tính tay 10,41m; toward: 5,73m so với 5,75m; lateral: 8,45m so với một tốc độ 8,82m — sai lệch ≤ 0,03m là dung sai dừng lặp |Δlead| < 0,1m, giống code thật) — lỗi duy nhất là áp tỉ lệ away (0,77×) lên toàn bộ mean.

**Phương pháp chạy hàm trên dữ liệu đã ghi (`compute-b1.py`, `compute-b1b.py` trong thư mục cycle):** carrier tại tick kick được khôi phục KHÔNG cần chạy lại sim — đường chuyền bay thẳng (spin = 0, aim = target), nên vị trí bóng B tại một snapshot 1s trong flight nằm đúng trên đoạn carrier→lead; |B − carrier| là quãng đường bóng đã bay, tính từ bản mirror Python của `stepBall` (Euler dt = 1/30; launch 20 m/s góc 3°; sau MỘT lần nảy bóng lăn ở ~16,9 m/s, không phải 20 — đây là hệ số ~0,9 thấy trong dữ liệu mẫu); carrier = lead − unit(lead − B) × |lead − carrier|. Sau đó chạy hàm hai pha `two_phase_lead` (mirror đúng công thức §1.2, kể cả lặp fixed-point 8 lần + dung sai 0,1m) trên từng flight SUCCESS (n = 2265).

**Kiểm chứng phương pháp (2 lớp, độc lập):**
- (1) Đồng nhất thức trên flight sạch (không chạm biên): `L == exec × |P − C| / 20` với P = lead đã ghi, C = carrier khôi phục — median residual **+0,006m**, mean +0,007m, p10 −0,003m, p90 +0,019m, **981/981 trong 0,15m, 0 residual lớn**. Spread đa-snapshot (cùng flight, nhiều snapshot 1s): median 0,000m, p90 0,030m, max 0,199m. 0 flight giải thích được bằng injured = True (injured = False khớp khắp nơi).
- (2) Kiểm chứng end-to-end bằng code thật: chạy hàm `computeLeadPoint` THẬT từ `engine/src/pass.ts` (live) trên 25 case đã khôi phục (carrier, receiver, hướng, exec) — **25/25 trong 0,15m, sai số lớn nhất 0,006m** (`validate-c.ts`). Chuỗi khôi phục + hình học đã đúng tới milimet.

**Kết quả chạy hàm (mẫu SUCCESS, exact-tick join, 3 seed — cùng mẫu với cổng AMEND-C §5.1):**
- Mean lead: L5b **6,27m → hai pha [5,92, 6,00]m** (1610 flight tính trực tiếp + 655 flight không khôi phục được carrier — flight ngắn/kick nối tiếp nhau, không có snapshot trong flight — được chặn trên/dưới bằng [L × r_min, L] với r_min = (1 − exec/20)/(1 − jog/20); bề rộng khoảng chỉ 0,08m vì các flight thiếu này lead ngắn, mean 3,0m). Theo seed: [5,89, 5,97] / [5,95, 6,02] / [5,93, 6,01]. **Tỉ lệ damping thật trên mean ≈ 0,95, KHÔNG phải 0,77.**
- Sprint-run mean lead: L5b **10,64m → hai pha [9,70, 9,91]m**; theo seed: [9,42, 9,65] / [10,04, 10,25] / [9,66, 9,87]. (Số 10,93m trong DIAG-L5b Q5 là mean sprint-run trên TẤT CẢ flight n = 1058; số 10,64m là trên mẫu SUCCESS n = 844 — khác mẫu, không mâu thuẫn; cổng mới dùng mẫu SUCCESS exact-tick.)
- L2 median (toàn mẫu, có chặn): **[4,29, 4,42]m** so với L5b 4,42m — median gần như không nhúc nhích.
- **Vì sao damping yếu hơn tính tay:** tỉ lệ 0,77× chỉ đúng cho flight away-geometry; flight chạy VỀ PHÍA carrier thì damping không tác dụng (1,0× — lead ngắn lại thì thời gian bay cũng ngắn lại, không có phần "thêm" nào để jog gánh), lateral ~0,96×. Phân phối hình học đã đo (s = cos(hướng chạy, hướng R→carrier)): trong sprint-run, away (s < 0) **63%** (375/596), strong-away (s < −0,5) 50%, toward 37%; toàn bộ flight 68% away / 32% toward. Sprint-run chiếm 37,3% SUCCESS (844/2265; theo seed 38,1%/35,5%/38,2% — nay truy vết được tới raw JSON, thay cho con số "~38% seed 42" không truy vết được trong bản nháp cũ).
- **Hệ quả thẳng thắn:** damping hai pha sửa đúng *cơ chế chiếu* (fixed-point không còn khuếch đại bằng exec), nhưng hiệu ứng trên mean chỉ ~5% — lead sprint-run sau sửa vẫn ~9,8m, còn xa median thật 2,3m. Khoảng cách còn lại thuộc về *scorer chọn mục tiêu xa* (lever vòng sau, §1.2) và *thực thi* (GRF trio) — phần 1 không đóng được một mình, xem §1.6.

**Hướng đã xét và KHÔNG chọn:**
- **(b) Cap cứng lead theo dải thật (vd. ≤ 6m):** KHÔNG CHỌN. Cap là clamp output — trái triết lý thiết kế đã ghi (taper là thay đổi mô hình chuyển động, KHÔNG phải clamp output; QC-1 B2 AMEND-B). Cap cũng không sửa cơ chế: passer vẫn chấm mục tiêu xa nhất (scorer không đổi), chỉ bị cắt ngọn — và giá trị cap (6m) là tuning chưa đo (real recvDisp n=35, p90 chưa đo được). Nếu sau vòng này lead vẫn dài, cap là lever của vòng sau với số đo trong tay — không phải vòng này.
- **(c) Chiếu theo vận tốc trung bình (vAvg = k×exec, k cố định):** KHÔNG CHỌN. Không có mô hình tăng tốc trong sim (đó là phạm vi GRF trio) nên k là hằng tuning không có cơ sở đo; hai pha dùng đúng hai tốc độ đã có trong mô hình (exec, jog) và mốc thời gian đã có (t0), không thêm hằng nào.
- **Sửa scorer (giảm trọng số relProg 0,55):** KHÔNG CHỌN trong vòng này. Scorer thưởng lead xa là một phần của chuỗi, nhưng DIAG-L5b tách được rằng lead dài tự nó (qua fixed-point) đã đủ giải thích overshoot; sửa scorer cùng lúc sẽ làm nhiễu phép đo (hai cơ chế một vòng). Ghi lại làm lever vòng sau nếu A/B cho thấy passer vẫn chọn mục tiêu xa sau khi lead đã ngắn.

### 1.3. Thay đổi code cụ thể

| Vị trí | Thay đổi |
|---|---|
| `pass.ts` `computeLeadPoint` (~150–213), nhánh AMEND-B | Thay displacement một tốc độ bằng displacement hai pha `D(t)` (xem §1.2); lặp fixed-point giữ nguyên cấu trúc; `pointAt(t)` mới (pure) thay `taperPoint` trong nhánh này, kèm luật biên hai pha + snap giá trị biên |
| `pass.ts` `taperPoint` (~94–113) | KHÔNG ĐỔI (nhánh legacy vẫn dùng) — hoặc tách phần tính thời gian chạm biên dùng chung nếu implementer thấy trùng lặp; ghi rõ trong báo cáo nếu tách |
| `pass.ts` `unreachableLeadDiscount`, `decide()` (`sim.ts` ~1995–2050) | KHÔNG ĐỔI chữ nào |
| Không thêm hằng số mới nào | Damping dùng `exec` + `jog` đã có; không thêm hằng tuning |

### 1.4. Test bắt buộc (§1)

- **Unit — hồi quy lead hai pha (pass.test.ts):** 3 ca tái tạo từ DIAG-L5b (sprint-run / jog-run / no-live-run, input cụ thể carrier/receiver/vận tốc/hướng như AMEND-C §4.2). Kỳ vọng = output của hàm đã sửa, **chạy hàm mà lấy số — KHÔNG đặt số từ suy luận tuyến tính** (bài học QC-1 B1 AMEND-C: kỳ vọng tuyến tính mâu thuẫn với hành vi fixed-point). Mỗi test phải FAIL trên code L5b hiện tại (lead dài hơn kỳ vọng mới) và PASS trên code sửa. Ghi rõ trong test: kỳ vọng là output fixed-point hai pha, không phải `exec × t_thực`.
- **Unit — bất biến:** lead hai pha ≤ lead một tốc độ cùng input (damping không bao giờ làm lead dài thêm); khi `t ≤ t0` thì lead hai pha = lead một tốc độ (không đổi hành vi flight ngắn); lead không vượt biên (taper hai pha).
- **Sim-level — cổng §1.5 đo trong A/B** (không phải unit test): mean lead + sprint-run mean lead + recvDisp median (watch) + NOT_REACHED breakdown.

### 1.5. Cổng riêng phần 1 (PROVISIONAL, nguồn ghi rõ — ĐÃ SỬA theo QC-1 B1)

| Cổng | Ngưỡng | Loại | Nguồn |
|---|---|---|---|
| Mean lead (successful, exact-tick join, pooled 3 seed) | **≤ 6,15m** | **CỨNG** | PROVISIONAL — kỳ vọng từ **chạy hàm hai pha trên dữ liệu đã ghi: [5,92, 6,00]m** (§1.2) + 0,13m biên cho reselection (tập SUCCESS ở A/B sẽ khác tập đã đo — flight vào/ra tập khi lead ngắn lại; 0,13m là biên phán đoán, KHÔNG đo được); vẫn thấp hơn no-damping 6,27m đúng 0,12m — cổng này bắt được "damping không được implement", nhưng biên mỏng: **nếu A/B ra trong [6,00, 6,15]m thì vòng vẫn PASS cổng này, nhưng implementer phải báo kèm thành phần reselection** (bao nhiêu flight vào/ra tập SUCCESS so với L5b, theo runState) để QC vòng sau đối chiếu. Watch theo seed: không seed nào > 6,3m (upper bound theo seed cao nhất 6,02m + biên phán đoán 0,23m = biên reselection pooled 0,13m × √3 — n mỗi seed ≈ pooled/3 nên sai số chuẩn lớn hơn √3 lần; 6,02 + 0,23 = 6,25, làm tròn LÊN 1 chữ số thập phân → 6,3m). |
| Sprint-run mean lead (successful, pooled 3 seed) | **≤ 10,1m** | **CỨNG** | PROVISIONAL — kỳ vọng từ chạy hàm: **[9,70, 9,91]m** (§1.2) + 0,19m biên reselection; thấp hơn no-damping 10,64m đúng 0,54m — đây là cổng NHẠY của phần 1 (mean lead tổng chỉ cách no-damping 0,12m, cổng này mới phân biệt được code sửa/không sửa). Watch theo seed: không seed nào > 10,6m (upper bound theo seed cao nhất 10,25m + biên phán đoán 0,33m = 0,19m × √3; 10,25 + 0,33 = 10,58, làm tròn LÊN → 10,6m). |
| recvDisp median (successful, exact) | **[4,0m, 4,5m]** | **Watch** (hạ từ CỨNG) | PROVISIONAL — kỳ vọng từ chạy hàm: median L2 có chặn **[4,29, 4,42]m** (§1.2); band cũ [1,5, 3,5]m sẽ TRƯỢT trên code sửa đúng nên không được làm cổng cứng. recvDisp phụ thuộc cả động học thực thi trong flight, không chỉ phép chiếu — không dùng làm cổng cứng cho phần 1. |
| NOT_REACHED / trận | ≤ 10 | **CỨNG** (giữ §7/AMEND-B) | Lead ngắn hơn → dễ tới hơn; nếu NOT_REACHED tăng thì damping đang làm hỏng phía tới được — phân rã theo runSpeed lúc kick như AMEND-B §5.3 |
| reachDiscountCount | Báo kèm (watch) | Xem | Lead ngắn → vNeed nhỏ → discount nổ ít hơn; chỉ là tín hiệu |

### 1.6. Tác động dự kiến lên các cổng khác (dự đoán, không phải bảo đảm — ĐÃ SỬA theo QC-1 B1)

**Bỏ dự báo goals số học của bản nháp cũ.** Dự báo cũ (goals 4,33 → ~3,3–3,8; box decides 1929 → ~1600–1700; box shots 86 → ~70) được xây trên tỉ lệ tuyến tính 0,77× — tỉ lệ này đã bị bác: damping thật trên mean lead chỉ ~5% (6,27m → [5,92, 6,00]m, §1.2), không phải ~15%. Khoảng cách box-decides 1,54× giữa PRE và L5b (1255 → 1929) sinh ra từ thay đổi lead RẤT LỚN (1,24m → 6,27m); không có cơ sở nào để nội suy tuyến tính độ co của box-entry theo một thay đổi lead 5% — độ đàn hồi này chưa đo. Vì vậy: **goals sau phần 1 KHÔNG dự báo số — A/B đo.** Tương tự, shots không đặt số (giảm theo chuỗi box-entry, A/B đo).

Nói thẳng và rõ hơn bản cũ: **phần 1 là sửa đúng phép chiếu (fixed-point không còn khuếch đại bằng exec), KHÔNG phải lever đóng cổng goals.** Sau sửa, sprint-run lead vẫn ~9,8m — còn xa median thật 2,3m. Nếu A/B cho thấy goals vẫn cao, lever tiếp theo là scorer (relProg — đã xếp hàng, §1.2), không phải damping thêm. Throw-in giảm theo cùng chuỗi (mục tiêu tốt nhất ngắn lại → shaky passProb giảm → shouldClear giảm từ 135 TRUE/3 seed xuống — dự kiến định hướng, không đặt số). Stand không bóng giảm theo far-ball composition (mẫu >35m giảm). Cổng stand §7 vẫn cần phần 3 — phần 1 không đóng được một mình.

## §2. Phần 2 — WALL-HOLES: vá 2 lỗ tường việt vị (cơ chế 2)

### 2.1. Cơ chế (DIAG-L5b Q3)

Tường KHÔNG yếu: mỗi trận tường kẹp 159.812 target + 3.670 backstop; số lần vượt vạch 30.658 (PRE 628) nhưng chỉ 48 cờ — tường bắt gần hết. 48 cờ phân rã (classifier v2, đồng nhất thức `dFlag = runnerMove − lineDrop − dIssue`, độ lệch tối đa 0,000m):

| Lớp cờ | Số | Đặc điểm đo được |
|---|---|---|
| **JOINT_NEITHER** | **21/48** | dIssue median **0,23m** (mean 0,20) — cổng phát run ở trạng thái runner đã sát vạch (< 1 bước chân 0,14–0,39m); runnerMove 0,13m, lineDrop −0,15m, dFlag 0,12m — cả hai cùng nhích nhẹ, cờ rơi |
| **RETREAT_SLOW** | **18/48** | dIssue median **−9,96m** — runner đang retreat từ SÂU bên kia vạch, chỉ về chưa kịp: 12/18 lastCrossing trong flight, 14/18 lead flight trước vượt vạch, **backstopSinceIssue 0/18**, clampedAtIssue 9/18 |
| LINE_DROP | 5/48 | Vạch lùi — KHÔNG SỬA trong vòng này (đã tách) |
| JOINT_BOTH | 3/48 | Cả hai cùng lỗi — nằm trong 2 lớp trên |
| ALREADY_BEYOND | 1/48 | Runner đã ở ngoài vạch lúc issue — nhỏ, không sửa |
| FLIGHT_CROSS / RUNNER | 0/48 | Không có runner xuyên thẳng qua tường — tường đúng nghĩa vẫn giữ |

Role: Attack 44, Progress 4. **(a) Margin-less gate** là lỗ thứ nhất: `attackRunGate` cho goalward với mọi `d > 0` — kể cả `d = 0,08m` (DIAG-L4B: cap = dIssue, median 0,08m, nhưng một bước chân đã 0,14–0,39m). **(b) Flight exemption** là lỗ thứ hai: nhánh flight (`sim.ts` ~1316) ghi đè tx,ty = lead point và set `flightFired = true; runDecided = false`, backstop chỉ nổ khi `runDecided && !flightFired && runAttackComp > 0` — một receiver đang retreat (runAttackComp < 0) trong flight bị miễn trừ cả hai lớp: target flight của nó vượt vạch, và backstop không bao giờ nổ cho nó. Đây là trường hợp mâu thuẫn nội bộ: retreat là hành động ĐÚNG (đang quay về), nhưng flight branch đẩy họ ra khỏi vị trí onside.

### 2.2. Cơ chế sửa (a): biên an toàn M_GATE khi phát run goalward

**Quy tắc mới trong `attackRunGate` (`offball.ts`):** goalward chỉ phát khi `d ≥ M_GATE_M`; `0 ≤ d < M_GATE_M` → lateral (như `d = 0` hiện tại: `[0, flank]` jog, cap RUN_CAP_M1_M). Retreat (`d < 0`) KHÔNG ĐỔI.

```
M_GATE_M = 0.55m   (PROVISIONAL — xem nguồn dưới)
attackRunGate:
  d = secondLast - attackX
  if (d >= M_GATE_M) → goalward {dirX: dir, dirY: 0, capM: min(10, d)}
  if (0 <= d < M_GATE_M) → lateral {dirX: 0, dirY: flank, capM: 10}
  if (d < 0) → retreat {dirX: -dir, dirY: 0, capM: min(10, -d)}
```

**Nguồn của 0,55m (đo, không phải tuning mù):** bước chân tối đa 0,39m (DIAG-L4B, pace cao nhất) + lineDrop median −0,15m (Q3) = 0,54m → làm tròn **LÊN 0,55m**. Làm tròn lên là đúng chiều của biên an toàn: biên phải PHỦ được tổng hai thành phần (0,54m); làm tròn xuống 0,5m để hở 0,04m không được phủ — đó là lỗi của bản nháp cũ (QC-1 N1), đã sửa. Biên này phủ cả hai thành phần của JOINT_NEITHER: runner bước qua (0,14–0,39m) và vạch lùi nhẹ trong lúc chạy. dIssue median 0,23m < 0,55m — biên phủ 20/21 cờ JOINT_NEITHER đã đo (95%, xem §2.6). Chi phí: runner ở 0–0,55m trước vạch nay chạy lateral dọc vạch thay vì goalward — mất một ít thâm nhập ở đúng vạch; đây là cái giá đã tính (lateral vẫn giữ runner ở gần vạch, không lùi).

### 2.3. Cơ chế sửa (b): flight branch tôn trọng retreat + backstop áp cho runner đang retreat trong flight

**Field mới trong SimPlayer run state (`sim.ts` ~251–254):** `runBranch: "goalward" | "lateral" | "retreat" | null` — suy ra từ hướng chạy ĐÃ LƯU (không phải từ role/gate): trong `issue()`, sau `reflectAtEdge`, lấy `attackComp = runDirX × attackDir(side)` → `> 0` goalward, `< 0` retreat, `= 0` lateral. (Vì `issue()` lưu hướng ĐÃ reflect, branch khớp đúng hướng di chuyển thực tế — kể cả corner reflectAtEdge.) Xóa khi `runKind` bị xóa (mọi nơi set `runKind = null` phải set kèm `runBranch = null` — implementer grep toàn bộ site). **Khởi tạo:** `runBranch: null` trong cả hai object literal constructor của SimPlayer (`sim.ts` ~418 home / ~423 away, cạnh `runKind: null` đã có) — không có khởi tạo này thì field là `undefined`, không phải `null`, và mọi check `=== "retreat"` vẫn đúng nhưng check `=== null` sẽ sai. **Khai báo local:** `let retreatHeld = false` đặt cạnh `let runDecided / runAttackComp / flightFired` (`sim.ts` ~1149–1151), reset mỗi tick như các local cùng nhóm — không phải field lâu dài.

**Thay đổi nhánh flight (`sim.ts` ~1316–1332):**

```
if (flight?.kind === "pass" && flight.targetPlayer === p) {
  retreatLive = p.runBranch === "retreat"
    && p.runPossSide === this.possession
    && p.runCarrier === this.flight.passer;
  if (retreatLive && sl !== null) {
    // mục tiêu flight bị kẹp tại vạch — receiver retreat không bị đẩy ra ngoài vạch
    tx = wallClampTargetX(p.side, flight.targetX, sl, PITCH_LENGTH);
    ty = flight.targetY;
    retreatHeld = true;   // local mới của tick, reset mỗi vòng loop
  } else {
    tx = flight.targetX; ty = flight.targetY;   // KHÔNG ĐỔI cho mọi receiver khác
  }
  flightFired = true; runDecided = false;   // KHÔNG ĐỔI
}
```

- **Lý do bỏ giới hạn m1 (sửa QC-1 N2):** giới hạn `runKind === "m1"` không có cơ sở đo. Cơ chế M2 phát run về phía mục tiêu chuyền dự kiến — mục tiêu này có thể ở sau lưng runner (hướng retreat); không có gì trong cơ chế M2 ngăn hướng retreat. Dữ liệu: 18 cờ RETREAT_SLOW đều có liveRun m1, nhưng **2 cờ khác có liveRun m2** (cả hai LINE_DROP; dIssue −2,52m và +0,46m) — chứng tỏ run m2 CÓ xuất hiện trong tình huống việt vị, và nhãn `branch` đã ghi cho m2 chỉ là `"m2"` (M2 không có gate branch như M1) nên dữ liệu không cho biết hướng của 2 run này. Vì `runBranch` suy ra từ hướng đã reflect nên nó phân biệt retreat đúng cho mọi kind — giới hạn theo kind là thừa và để lại lỗ chưa đo. (Ghi chú trung thực: QC-1 viết "M2 cũng có thể retreat, 2 cờ" — diễn đạt này chưa chính xác; 2 cờ là liveRun m2, không phải cờ retreat-m2 đã đo. Cách sửa không đổi: mở cho cả hai kind.)
- Điều kiện `retreatLive` dùng đúng mẫu đã có của rule (a) (`runPossSide === this.possession && runCarrier === flight.passer` — `sim.ts` ~882) — run state bị đóng băng ở tick kick vì `currentRun` không chạy trong flight (carrier null), nên trạng thái đọc được ở đây chính là trạng thái lúc kick.
- `sl` = `wallSecondLast[p.side]` đã tính đầu tick (~1121); nếu `sl === null` (< 2 đối thủ) thì không kẹp (giữ đúng hành vi tường hiện tại).
- **Backstop (`sim.ts` ~1460):** điều kiện nổ thành `(runDecided && !flightFired && runAttackComp > 0) || retreatHeld`. Với `retreatHeld`, `wallBackstopX` snap attack coordinate về `secondLast` — đúng cho runner đang retreat ở bên kia vạch; nếu runner đã onside thì `wallBackstopX` trả nguyên vị trí. Phần recompute vx,vy từ displacement đã kẹp trong block backstop giữ nguyên.
- **Receiver KHÔNG retreat (goalward/lateral/no-run) KHÔNG ĐỔI:** flight target không bị kẹp, backstop vẫn miễn trừ — bảo toàn through-ball (AMEND-B B2 fix giữ nguyên; through-ball completions 131,7 là cổng watch, không được giảm).
- **Cơ chế phân biệt rõ ràng:** `runBranch` là cờ duy nhất phân biệt retreat với các run khác; `retreatHeld` là local của tick (không phải field lâu dài) — nó chỉ nói "tick này có một flight receiver đang retreat bị kẹp", không mang state qua tick khác.

### 2.4. Thay đổi code cụ thể

| Vị trí | Thay đổi |
|---|---|
| `offball.ts` `attackRunGate` | Thêm biên `M_GATE_M = 0.55` (PROVISIONAL): `0 ≤ d < 0,55` → lateral; `d ≥ 0,55` → goalward cap min(10, d); `d < 0` retreat không đổi |
| `offball.ts` | Helper pure mới `runBranchFromDir(dx, dy, attackDir)` (export): `(+,0)→"goalward"`, `(−,0)→"retreat"`, `(0,±1)→"lateral"` — dùng cho T4 unit test; `issue()` gọi nó sau `reflectAtEdge` |
| `sim.ts` SimPlayer run state (~251–254) | Thêm `runBranch: "goalward" \| "lateral" \| "retreat" \| null`; set trong `issue()` từ hướng đã reflect (qua `runBranchFromDir`); clear kèm mọi `runKind = null` |
| `sim.ts` constructor (~418 home / ~423 away) | Thêm `runBranch: null` trong cả hai object literal SimPlayer (cạnh `runKind: null`) — không có dòng này field là `undefined`, check `=== null` sai |
| `sim.ts` movement loop (~1149–1151) | Thêm `let retreatHeld = false` cạnh `let runDecided / runAttackComp / flightFired`, reset mỗi tick như các local cùng nhóm |
| `sim.ts` nhánh flight (~1316) | Thêm `retreatLive` check + kẹp target bằng `wallClampTargetX` + set `retreatHeld = true` (local per-tick) |
| `sim.ts` backstop (~1460) | Điều kiện nổ thêm `\|\| retreatHeld`; counter `retreatBackstopCount` |
| Counters mới (A/B attribution) | `marginLateralCount` (gate trả lateral do biên), `retreatFlightClampCount` (target bị kẹp), `retreatBackstopCount` |

### 2.5. Test bắt buộc (§2)

- **Unit — attackRunGate margin (offball-runs.test.ts):** `d = 0,23 → lateral` (median đo được); `d = 0,54 → lateral` (ngay dưới biên mới); `d = 0,55 → goalward cap 0,55`; `d = 2 → goalward cap 2`; `d = −1 → retreat cap 1` (margin không chạm retreat). Mỗi test FAIL trên L5b (gate cũ trả goalward cho d=0,23/0,54) và PASS trên code sửa.
- **Unit — runBranch (helper pure, sửa QC-1 N3):** `runBranchFromDir` (export từ `offball.ts`, KHÔNG test qua `issue()` — `issue()` là closure private trong Sim, không gọi trực tiếp được từ test): `(+1, 0)` với attackDir +1 → `"goalward"`; `(−1, 0)` → `"retreat"`; `(0, ±1)` → `"lateral"`; attackDir −1 đảo dấu tương ứng. Thêm check tĩnh bằng grep trong báo cáo implement: `runBranch: null` có mặt ở cả hai object literal constructor (`sim.ts` ~418/423) và `let retreatHeld = false` cạnh `runDecided` (~1149–1151); grep toàn bộ site set `runKind = null` đều set kèm `runBranch = null`. Hành vi `issue()` (ghi branch theo hướng đã reflect, kể cả corner reflectAtEdge) được phủ gián tiếp bởi test sim-level T5.
- **Sim-level — retreat trong flight:** scenario một receiver có live retreat run (issue trước kick), flight target vượt vạch: (i) target di chuyển của receiver bị kẹp tại vạch (không vượt); (ii) backstop nổ nếu receiver đã ở bên kia vạch khi flight bắt đầu; (iii) receiver goalward cùng setup KHÔNG bị kẹp (through-ball sống); **(iv) ca m2-retreat** (sửa QC-1 N2): receiver có live run m2 hướng retreat (mục tiêu dự kiến ở sau lưng) cũng được kẹp như m1 — test này FAIL trên L5b và FAIL trên bản chỉ mở m1, PASS trên code sửa. Test FAIL trên L5b (receiver retreat vượt vạch), PASS trên code sửa.
- **Sim-level — cổng §2.6 đo trong A/B:** offside breakdown theo classifier v2 (JOINT_NEITHER, RETREAT_SLOW, LINE_DROP, …) — cùng classifier DIAG-L5b, không viết lại.

### 2.6. Cổng riêng phần 2 (PROVISIONAL)

| Cổng | Ngưỡng | Loại | Nguồn |
|---|---|---|---|
| Offsides / trận (10 seed) | **≤ 4,5** | **CỨNG** (§7 giữ nguyên) | — |
| Offsides / seed (3 seed A/B) | 1 chữ số / seed | **CỨNG** (hướng) | L5b 15/16/17 |
| JOINT_NEITHER / 3 seed | **≤ 3** | **CỨNG** (diagnostic) | PROVISIONAL — từ 21; đo từ raw data bằng classifier v2: **20/21 cờ (95%) có dIssue < 0,55m** (median 0,23m, max 0,62m — chỉ 1 cờ ở 0,62m nằm ngoài biên); biên 0,55m phủ 95% này → dự kiến còn ≤ 1 cờ do cờ ngoài biên + nhiễu reselection, cổng ≤ 3 giữ biên an toàn |
| RETREAT_SLOW / 3 seed | **≤ 5** | **CỨNG** (diagnostic) | PROVISIONAL — từ 18; 14/18 do lead flight vượt vạch — kẹp + backstop xử trực tiếp lớp này |
| LINE_DROP / 3 seed | Báo kèm (watch) | Xem | Không sửa trong vòng này; nếu LINE_DROP tăng lên thì đó là tín hiệu biên đang đẩy vấn đề sang lớp khác |

### 2.7. Tác động dự kiến lên các cổng khác

Offsides giảm → **ít lần tấn công bị cắt hơn** (mỗi cờ việt vị là một indirect FK cho đội phòng ngự, cắt đợt tấn công). Tác động ròng lên goals là mơ hồ: ít đợt tấn công bị giết (goals có thể tăng) nhưng cũng ít cơ hội ở vị trí việt vị hơn (goals có thể giảm). **Nháp này KHÔNG dự đoán hướng ròng cho goals từ phần 2** — A/B đo, và §7 goals quyết định. Tác động lên stand: nhỏ, không đáng kể. Tác động lên throw-in: không trực tiếp (throw-in là chuỗi của lead dài — phần 1). Cổng watch: through-ball completions không được giảm (131,7 L5b) — nếu giảm thì kẹp đang giết through-ball, vòng dừng để chẩn đoán.

## §3. Phần 3 — BACK-LINE-RUNS: run model cho back line + GK (cơ chế 3)

### 3.1. Cơ chế (DIAG-L5b Q4)

Hậu vệ + GK không có run model: scope M1 ban đầu chỉ tiền vệ + tiền đạo; nhánh possession trong movement loop (`sim.ts` ~1175–1190) loại GK/DC/DL/DR/WBL/WBR ra khỏi `currentRun`, cho họ chạy theo điểm tĩnh (anchor + offset cố định — comment code `sim.ts` ~1176: "a static offset point is exactly the standing trap"). Số đo: **BuildUp 91,4% đứng, GK 81,3% có bóng, DF có bóng 76,8%** — gần y hệt PRE (91,3%/82,8%/73,8%), tức L5/L5b chưa hề chạm tới lớp này. **DF+GK = 62,9% tổng stand**; back-line stand 58,8%; stand theo runState (có bóng): jog-run 12,4%, sprint-run 11,1%, **no-live-run 69,1%** — và 67% của pool no-live-run là BuildUp + GK (47.094 + 16.200 mẫu). Kết luận: sàn stand 44% là sàn của nhóm không có run — không thể phá sàn này mà không cho back line một run model.

**Ghi chú về cách đọc "GK 81,3% có bóng":** "có bóng" trong Q4 là *đội của GK có bóng* (team possession), không phải GK là carrier — GK hầu như không bao giờ là carrier; carrier bỏ qua movement loop. Vì vậy GK sweep drift (§3.3) đúng là cơ chế cần, không phải thay đổi hành vi carrier.

### 3.2. Phạm vi quyết định (drafter định scope — QC xét)

| Nhóm | Scope vòng này | Lý do |
|---|---|---|
| **DC / DL / DR** | **Mở rộng M1** — vào `currentRun` với role đã gán | Role của họ đã có trong `team-roles.ts`: BuildUp trong build_up/progression/organised_attack, Progress trong attacking_transition. Không cần role mới — chỉ bỏ exclusion trong loop |
| **GK** | **Sweep drift** (§3.3) — không phải M1 | GK có subsystem riêng (line positioning / shot tracking); M1 không phù hợp cho GK |
| **WBL / WBR** | **HOÃN, không làm vòng này** | Role của họ thành **Attack** trong organised_attack / attacking_transition (`team-roles.ts`) — cho họ vào `currentRun` nguyên trạng sẽ cho wingback sprint goalward (overlap thật, nhưng là thay đổi cân bằng phòng ngự cần thiết kế + cổng riêng). A/B phải báo stand theo vị trí để định lượng phần dư này |
| **DM** | Không đổi | DM đã có run (không nằm trong exclusion) |

**Đây là mở rộng scope so với thiết kế gốc** (M1 ban đầu cố ý loại back line): vòng này mở rộng có kiểm soát — chỉ DC/DL/DR + GK, có cổng stand riêng (§3.5), và wingback được hoãn có ghi lý do. QC có quyền thu hẹp scope (vd. chỉ DC) hoặc yêu cầu tách wingback thành phần 4.

### 3.3. Cơ chế sửa (a): M1 mở rộng cho DC/DL/DR

**Thay đổi 1 — bỏ exclusion trong movement loop (`sim.ts` ~1175–1190):** điều kiện loại trừ từ `GK || DC/DL/DR/WBL/WBR` thành `GK || WBL/WBR` (GK xử lý bởi §3.3; WBL/WBR hoãn). DC/DL/DR nay đi qua `currentRun` như MF/FW: M2 trước (top-K anticipation — nay cũng mở cho back line, guard line của M2 vẫn nguyên), rồi M1 theo role đã gán (BuildUp/Progress).

**Thay đổi 2 — hướng BuildUp RIÊNG cho DC/DL/DR + mở shifted reference với lý do đúng (ĐÃ SỬA theo QC-1 B2):**

Lý do của bản nháp cũ là SAI và bị bỏ hoàn toàn: mở shifted reference một mình là **no-op về hướng** — chứng minh từ code thật: `shifted − carrier = (1−k)×(anchor − carrier)` với k ∈ (0; 0,25], nên hướng BuildUp sau normalize là `norm(anchor − carrier)` — giống hệt có hay không có shift; shift chỉ đổi check suy biến |v| < 1m. Cả hai trường hợp đều cho hướng carrier→anchor, tức CB chạy LÙI về vạch nhà khi carrier đứng trước CB (trường hợp thường gặp) — không phải "bước lên hỗ trợ". Test cũ cũng sai theo (chỉ assert "di chuyển theo hướng carrier→shifted" — PASS cả khi CB lùi). Vì vậy thay đổi 2 được tách thành hai việc riêng:

**(a) Hàm pure mới `m1BuildUpDirectionBackLine` (`offball.ts`, export để test):** hướng BuildUp của CB tính từ VỊ TRÍ CẦU THỦ, không phải từ carrier:
```
m1BuildUpDirectionBackLine(playerPos, shiftedRef, carrierPos, flank):
  v = shiftedRef − playerPos
  if (|v| < 1m) → [0, flank]                     // suy biến, như BuildUp
  if (dist(playerPos, carrierPos) < 5m) → [0, flank]  // quá gần carrier, lateral như BuildUp
  return norm(v)
```
**Chứng minh dấu cho scenario chuẩn** (CB đứng tại anchor, carrier ở trước CB 20m, cùng trục x): `shiftedRef = anchor + k×(carrier − anchor)` với k ∈ (0; 0,25] (công thức Vong-08) → `shiftedRef − CBpos = k×(carrier − anchor)` → attack-component = k×20m > 0 — hướng run trỏ LÊN về phía support point (nằm tối đa 6m trước anchor — cap shift 6m). Run dài tới cap 10m như M1, nên CB có thể vượt qua support point trong một decide cycle. **Lưu ý — hướng PHÁT RA khác hướng LIVE-RUN (sửa theo QC-2 B3):** chứng minh dấu trên là về hướng PHÁT RA ở decide time (trỏ lên, về support point). Hướng live-run KHÔNG giữ nguyên cả chu kỳ: run hết hạn ngay khi đi đủ cap 10m (`sim.ts:556`, `currentRun` gọi mỗi tick từ movement loop `sim.ts:1186`) và run mới issue ngay với hướng tính lại từ vị trí hiện tại. CB tươi pace 14–16 (jog 4,33–4,64 m/s theo `jogSpeedMS`, `pass.ts:49`) chạm cap 10m ở **tick 65–70** của chu kỳ 90 tick, rồi leg recovery hướng XUỐNG (`shiftedRef − playerPos = −5m`); CB mệt (energy ~50) lật muộn hơn, tick ~84–90 (pace 14 lật ở tick 90, ngay đầu chu kỳ sau — mô phỏng rời rạc từng tick: pace 14 energy 50 đi ròng +10,07m sau 90 tick, run chỉ hết hạn ở tick 90). Vì vậy **dấu hướng live-run ở CUỐI chu kỳ không phải là tính chất để assert** — nó là leg recovery, và tick lật còn phụ thuộc pace × energy nên càng không ổn định. Tính chất đúng để assert là (a) dấu của leg ĐẦU (lấy mẫu trong ~30 tick đầu — an toàn với mọi pace ≤ 20 ở mọi energy ≥ 50, vì flip sớm nhất là pace 20 tươi ở tick ~57) và (b) dấu độ dời ròng sau 90 tick (xem T6). **Dao động quanh support point — định lượng (theo QC-2 N10):** CB chạy lên 10m (tới anchor+10m) rồi lùi 10m (về anchor), dao động **±5m quanh support point (anchor+5m), chu kỳ ~4,3–4,6s** ở jog (20m khứ hồi / 4,33–4,64 m/s) — hành vi có biên, không hành quân lên cao vô hạn; biên độ lớn so với shuffle thật của CB, đo bằng watch §3.7 (mean + biên độ, không đo mean-shift như bản cũ). **Scenario ngược (recovery):** CB đã ở TRƯỚC support point (vd. sau một pha dâng cao) → `shiftedRef − CBpos` có attack-component < 0 — CB lùi về support point; đây là hành vi ĐÚNG (trở về shape), không phải lỗi — test T6 assert cả hai dấu.

**(b) `currentRun` dispatch (`sim.ts` ~546–665):** với DC/DL/DR ở role BuildUp, gọi `m1BuildUpDirectionBackLine` thay cho `m1Direction`; role Progress của CB vẫn dùng `m1Direction` như cũ (Progress đã là hướng lên + chéo, không có vấn đề lùi). Role Attack không áp cho CB trong build_up (xem §3.2).

**(c) Mở shifted reference cho DC/DL/DR (`sim.ts` ~618–623) — giữ lại với lý do ĐÚNG:** shift định nghĩa support point của CB (anchor + 25% về phía carrier, cap 6m) và ảnh hưởng check suy biến |v| < 1m; một mình nó KHÔNG đổi hướng — hướng đúng đến từ (a). Nếu (a) đã có mà không mở shift thì `shiftedRef = anchor` và CB chạy về đúng anchor (đứng yên có hướng); nếu mở shift mà không có (a) thì CB chạy lùi (lỗi B2). Hai thay đổi đi cùng nhau, thiếu một là sai.

**Bảo vệ đã có, không cần thêm:** run jog, cap 10m, re-issue mỗi decide cycle (90 tick) như M1 hiện tại; wall clamp + backstop áp theo hướng (goalward component > 0) — CB ở gần vạch đối phương trong attacking_transition vẫn bị tường kẹp. `attackRunGate` chỉ áp cho role Attack — CB BuildUp/Progress không qua gate này (đúng: gate là cho tiền đạo).

**Tác dụng phụ đã biết:** DC/DL/DR nay có thể nhận M2 run (pre-pass anticipation) — guard line của M2 (endpoint ≤ secondLast) vẫn nguyên; A/B báo `backLineRunCount` để thấy M2 cho back line nổ bao nhiêu.

### 3.4. Cơ chế sửa (b): GK sweep drift

**Thay đổi trong GK subsystem block (`sim.ts` ~1336+), làm fallthrough khi không có danger/shot:**

- Điều kiện: GK không phải carrier (carrier bỏ qua loop anyway) + `dangerAttack ≤ 73` (không vào nhánh line positioning) + không có shot nhắm vào GK này + không phải penalty dive.
- Mục tiêu mới: `tx = ax` (x giữ nguyên tại adjusted anchor — KHÔNG kéo GK ra khỏi vạch), `ty = clamp(ballY, 30, 38)` — cùng clamp y mà nhánh line positioning đã dùng. GK shuffle ngang theo bóng trong build-up, thay vì đứng chết ở tâm khung thành.
- Đặt sau nhánh danger/shot trong GK block (fallthrough), trước các override loose-ball/restart/corner (các override này đặt sau GK block nên vẫn thắng — đúng thứ tự hiện tại).
- Không thêm hằng số mới (clamp [30,38] đã có; anchor x đã có).

**Phân tích tương tác sweep × save (bổ sung theo QC-1 N6 — bắt buộc đọc trước khi implement):**
- **Check `dangerAttack ≤ 73` phải tường minh, không suy ra từ thứ tự nhánh.** `dangerAttack > 73` là một `if` ĐỘC LẬP trong GK block (`sim.ts` ~1336+), KHÔNG phải else-if của chuỗi shot-tracking — vì vậy "không vào nhánh danger" không tự động đúng chỉ vì sweep đặt sau nhánh shot. Điều kiện sweep phải ghi rõ `dangerAttack ≤ 73` trong code (không dựa vào thứ tự `if`).
- **Shot-tracking thắng sweep — bằng cờ tường minh, không bằng thứ tự.** Chuỗi shot-tracking là if/else-if riêng sau nhánh danger (penalty dive trước, rồi shotAtMe, rồi reset gkState). Sweep chỉ chạy khi KHÔNG nhánh shot nào nổ. Vì hôm nay chưa có cờ nào ghi "một nhánh shot đã nổ", implementer phải thêm cờ local **`gkShotHandled`** (set true khi bất kỳ nhánh shot-tracking nào nổ — penalty dive, shotAtMe, hoặc reset gkState — và sweep chỉ chạy khi `!gkShotHandled`). Không dùng thứ tự code để suy ra quan hệ này.
- **Biên độ an toàn của sweep:** sweep chỉ đổi ty trong [30, 38] — tối đa ±4m quanh tâm khung thành (34m) — và KHÔNG đổi tx (giữ tại anchor x). GK không bao giờ bị kéo ra khỏi vạch hay lên cao bởi sweep. Vị trí chuẩn bị cản phá khi có shot sắp tới KHÔNG bị chạm: khi shot-tracking nổ, sweep tắt hoàn toàn (gkShotHandled), GK ở đúng vị trí shot-tracking đặt.
- **Tác động lên cổng save §7 (68,8% ± 5pp):** sweep chỉ chạy trong build-up của đội mình (không danger, không shot) — GK không ở trong tình huống cản phá khi sweep chạy, nên sweep không trực tiếp đổi xác suất cản phá của một cú sút đang bay. Tác động gián tiếp duy nhất: vị trí GK lúc shot-tracking bắt đầu có thể lệch ±4m so với anchor (nếu bóng vừa ở biên trước khi sút) — shot-tracking đặt lại vị trí GK khi shot nổ (penalty dive / shotAtMe / reset) nên vị trí bắt đầu của GK không phải vị trí cản phá cuối. Save vẫn là cổng §7 đo ở A/B 10 seed; nếu save trượt kèm gkSweepTicks cao thì đó là tín hiệu chẩn đoán phần 3, không phải lỗi sweep mặc định. Watch: `gkSweepTicks` + save theo seed.

### 3.5. Thay đổi code cụ thể

| Vị trí | Thay đổi |
|---|---|
| `sim.ts` movement loop, nhánh possession (~1175–1190) | Exclusion `GK \|\| DC/DL/DR/WBL/WBR` → `GK \|\| WBL/WBR`; DC/DL/DR vào `currentRun` |
| `offball.ts` | Hàm pure mới `m1BuildUpDirectionBackLine(playerPos, shiftedRef, carrierPos, flank)` (export): hướng = `norm(shiftedRef − playerPos)`, quy tắc suy biến như BuildUp (\|v\| < 1m hoặc distToCarrier < 5m → `[0, flank]`); `currentRun` gọi nó cho DC/DL/DR role BuildUp thay cho `m1Direction` |
| `sim.ts` shifted-reference block (~618–623) | Mở danh sách vị trí áp Vong-08 shift: thêm DC/DL/DR (công thức không đổi) — shift định nghĩa support point của CB; hướng đúng đến từ `m1BuildUpDirectionBackLine`, KHÔNG phải từ shift (§3.3) |
| `sim.ts` GK subsystem block (~1336+) | Thêm fallthrough sweep drift: `tx = ax; ty = clamp(ballY, 30, 38)` khi `dangerAttack ≤ 73` (check tường minh) + `!gkShotHandled` (cờ local mới: true khi bất kỳ nhánh shot-tracking nào nổ — penalty dive / shotAtMe / reset gkState) |
| Counters mới | `backLineRunCount` (số run đã issue cho DC/DL/DR, chia theo M1/M2), `gkSweepTicks` (số tick GK đang sweep) |

### 3.6. Test bắt buộc (§3)

- **Sim-level — CB có run trong build-up (ĐÃ SỬA theo QC-3 B4/B5 — T6 phải ghim role BuildUp và kiểm soát M2; assert dấu cuối chu kỳ FAIL trên code sửa đúng — xem §3.3):** scenario đội có bóng ở build-up, CB (DC) đứng ở anchor, carrier ở trước CB 20m cùng trục. **Tiền điều kiện (assert ở đầu cửa sổ đo; cửa sổ nào không thỏa thì KHÔNG tính, lấy cửa sổ sạch tiếp theo):** **P0/P1 được đánh giá SAU decide() ở tick biên mở cửa sổ (tick % 90 === 0)** — store/role chi phối cửa sổ đó được gán tại decide() ở tick biên; đọc store TRƯỚC khi step tick biên sẽ đọc store của chu kỳ TRƯỚC (sai). (N11, qc-amend-D-4.)
  - **P0 — `cb.teamRole === "BuildUp"` ở đầu cửa sổ.** Role của DC phụ thuộc phase (`team-roles.ts`, `roleInPossession`): `attacking_transition` → Progress; `build_up`/`progression`/`organised_attack` → BuildUp. Helper mới CHỈ áp cho role BuildUp (§3.3(b) — role Progress vẫn dùng `m1Direction` như cũ, hướng lên-chéo +0,71). Cách dựng possession ổn định: đặt `lastPossessionTick` lùi xa (vd. −1000, như QC-3 V1) để `recentRegain` (≤150 tick sau regain, `sim.ts:930–938`) sai, và bóng ở own/middle third (`ballAttack < 36,67` → `build_up`, `< 73,33` → `progression`). **KHÔNG dựng qua kickoff** — kickoff nằm trong 150 tick sau regain → `attacking_transition` → CB là Progress, và T6 khi đó đo hành vi Progress (dirX +0,71, độ dời +9,13m trên bản chỉ-bỏ-exclusion — QC-3 V2), PASS cả trên bản thiếu helper.
  - **P1 — CB ∉ anticipation store ở đầu cửa sổ.** Nhánh M2 được xét ĐẦU TIÊN mỗi lần run hết hạn (`sim.ts:581–606`); store là top-K (K = 3) từ decide() scoring gần nhất (`sim.ts:2080`) và KHÔNG bị tiêu thụ — decide() return sớm (tempo-skip `sim.ts:1789`, dribble-only 35% `sim.ts:1935`) giữ nguyên store cũ. CB trong store nhận leg M2 3m nối tiếp vô hạn chừng nào guard đạt (đo được QC-3 V3: `runKind="m2"` 90/90 tick, không leg M1 nào, độ dời −12,75m — hành vi M2 y hệt trên code sửa đầy đủ). Cửa sổ đo là một decide cycle (90 tick, biên tick % 90 === 0) và store chỉ được gán lại trong decide() nên CB ∉ store ở đầu cửa sổ thì không có leg M2 nào trong suốt cửa sổ. M2-cho-back-line KHÔNG phải đối tượng của T6 — nó được đo bằng watch `backLineRunCount` ở A/B (§3.3); tiền điều kiện này kiểm soát biến nhiễu, không che lỗi M2 (nếu M2 cho back line hỏng thì A/B watch bắt được, không phải T6).
  - **P2 — carrier giữ bóng cả chu kỳ** (như cũ): đổi carrier reset `runKind` theo `sim.ts:550` và làm mất hiệu lực bound độ dời; nếu carrier chuyền giữa chu kỳ thì cửa sổ đó không tính, lấy chu kỳ sạch tiếp theo.
  Hai assert, cả hai đều phải PASS trên code sửa và FAIL trên L5b + trên bản chỉ làm thay đổi 1 — **với cùng tiền điều kiện P0+P1+P2** (khẳng định FAIL trên bản chỉ-bỏ-exclusion CHỈ đúng khi CB ở role BuildUp và ∉ store; QC-3 V1: BuildUp + store null → leg M1 đầu dirX −1,00, độ dời −12,91m → FAIL/FAIL; V2 Progress + store null → dirX +0,71, độ dời +9,13m → PASS/PASS trên bản chỉ-bỏ-exclusion, và y hệt trên code sửa đầy đủ):
  - **(a) Dấu leg đầu:** tại tick đầu tiên trong 30 tick đầu của chu kỳ mà `runKind === "m1"` (với P1, leg đầu tiên trong cửa sổ đã là leg M1 — không có leg M2 nào chen vào; nếu sau 30 tick vẫn không có run M1 thì test FAIL), dấu của attack-component của hướng chạy (`runDirX × attackDir`) phải **> 0** (hướng lên về phía support point). Vì sao lấy mẫu sớm: run lật sang leg recovery khi chạm cap 10m — CB tươi pace 14–16 lật ở tick 65–70, CB mệt lật ở tick ~84 trở đi — nên dấu hướng live-run ở cuối chu kỳ là leg recovery, không phải hướng đã phát; lấy mẫu trong 30 tick đầu thì an toàn với mọi pace ≤ 20 ở mọi energy ≥ 50 (flip sớm nhất: pace 20 tươi lật ở tick ~57).
  - **(b) Dấu + bound độ dời ròng:** độ dời attack-component của CB sau một decide cycle (90 tick) phải **∈ (0, 10,5m]** — tính từ code thật (mô phỏng rời rạc từng tick, `jogSpeedMS` + cap 10m + `currentRun` mỗi tick): CB tươi pace 14 → **+7,22m**, pace 15 → **+6,58m**, pace 16 → **+6,18m** (leg lên 10m rồi leg recovery xuống ~2,9–3,9m); CB mệt không lật trong chu kỳ đi tối đa cap 10m + một bước tick (≤ 0,18m) ≈ **10,2m** — bound 10,5m phủ cả hai trường hợp và vẫn bắt được chạy vượt vô hạn.
  - Test phải **FAIL trên L5b** (CB không bao giờ có run — `runKind` null, độ dời 0) **và FAIL trên bản chỉ làm thay đổi 1** (bỏ exclusion mà không có `m1BuildUpDirectionBackLine` — với P0+P1+P2: CB chạy lùi, dấu leg đầu < 0, độ dời ròng −12,91m đo được ở QC-3 V1) — chỉ PASS trên code sửa đầy đủ. Thêm 2 ca, cùng tiền điều kiện P0+P1+P2 và cùng cách lấy mẫu leg đầu + độ dời ròng: **(i) recovery** — CB đã ở TRƯỚC support point (attackX > shiftedRef, vd. anchor+10m) → dấu leg đầu < 0 (lùi về support point, đúng) và độ dời ròng ∈ **[−10,5m, 0)** (tính tay: pace 15 → −6,58m; CB mệt không lật → tối đa −10,2m). Lưu ý: ca (i) KHÔNG phân biệt được bản chỉ-bỏ-exclusion (hướng xuống là đúng cho cả hai — `m1Direction` cũng cho hướng xuống khi CB ở trước support point); ca này kiểm tra code sửa không làm hỏng hành vi recovery, không phải để bắt lỗi B2. **(ii) suy biến** — CB trong 1m của shiftedRef (carrier xa, ≥ 5m) → hướng leg đầu là lateral `[0, flank]` (attack-component của `runDirX` = 0); chỉ assert hướng leg đầu, KHÔNG assert độ dời cuối chu kỳ cho ca này (leg 2 sau khi chạm cap lateral có thể mang thành phần attack > 0 — do carrier di chuyển làm shiftedRef trôi: thành phần attack ≈ 0 khi carrier đứng yên, ≈ 0,1 khi carrier dribble, ΔattackX cuối chu kỳ ≈ 0–0,6m — cap 6m của shiftedReference chặn shiftedRef.x ≤ 32 nên không thể lớn hơn; N12, qc-amend-D-4). Ca (ii) phân biệt được bản chỉ-bỏ-exclusion (ở đó `m1Direction` cho hướng xuống vì |shiftedRef − carrier| = 15m ≥ 1m và distToCarrier = 15m ≥ 5m — xem `offball.ts:94–95`). Cả hai ca đều chịu B4 như ca chính: ở role Progress, assert dấu < 0 của ca (i) và assert lateral của ca (ii) sẽ trượt trên code đúng — vì vậy P0 áp cho cả hai ca.
- **Sim-level — CB không xuyên tường:** CB ở attacking_transition với Progress run về phía vạch đối phương → run target bị kẹp tại `secondLast` (wall clamp áp như MF/FW).
- **Sim-level — GK sweep:** scenario đội có bóng, bóng ở biên (ballY ≈ 20 hoặc 48), không danger: GK di chuyển ngang theo bóng (ty theo `clamp(ballY,30,38)`) trong khi tx giữ tại anchor x; khi dangerAttack > 73, nhánh line positioning (1,5m off line) vẫn thắng. **Thêm ca (sửa QC-1 N6): khi có shot nhắm vào GK, shot-tracking thắng sweep** — GK ở vị trí shot-tracking đặt (penalty dive / shotAtMe), không bị sweep kéo đi; assert `gkShotHandled == true` và sweep không chạy trong tick đó. Test FAIL trên L5b (GK đứng yên tại anchor), PASS trên code sửa.
- **Sim-level — cổng §3.7 đo trong A/B:** stand theo vị trí/role; back-line mean (attackX − anchorX) + max (attackX − anchorX) theo phase (hai watch mới, xem §3.7).

### 3.7. Cổng riêng phần 3 (PROVISIONAL)

| Cổng | Ngưỡng | Loại | Nguồn |
|---|---|---|---|
| Stand tổng | **≤ 40,0%** | **CỨNG** (§7) | — |
| DF có bóng (team possession) stand | **≤ 55%** | **CỨNG** (diagnostic) | PROVISIONAL — từ 76,8%; dự kiến CB chạy như MF (MF có bóng stand 11,9%) nhưng CB di chuyển ít hơn — **ngưỡng 55% là mốc bước đầu, KHÔNG phải nửa đường**: giảm ~22pp từ 76,8%, khoảng 1/3 đường về mức MF 11,9% (nửa đường thật ≈ 44%). Giữ ngưỡng, sửa lý do (QC-1 N5) |
| GK có bóng (team possession) stand | **≤ 55%** | **CỨNG** (diagnostic) | PROVISIONAL — từ 81,3%; sweep ±4m đủ để GK shuffle qua lại khi bóng di chuyển ngang — **55% cũng là mốc bước đầu** (giảm ~26pp; nửa đường thật về mức MF 11,9% ≈ 47%), không phải nửa đường |
| Back-line mean (attackX − anchorX) theo phase | Báo kèm (watch) | Xem | Vị trí trung bình của CB quanh support point: kỳ vọng **∈ [+2m, +6m]** (≈ support point = anchor + 25% về phía carrier, cap 6m; carrier trong build-up thường ở trước 8–40m → support ở +2 đến +6m). **Watch ngoài [+1m, +7m]** (±1m dung sai quanh kỳ vọng). Bắt CB không bước lên (< +1m — lỗi B2 nếu hướng sai) HOẶC cắm cao (> +7m). Ngưỡng watch, không phải cổng cứng — thay watch mean-shift cũ (ngồi đúng ngưỡng kỳ vọng +5m, xem QC-2 N10) |
| Back-line max (attackX − anchorX) theo phase | Báo kèm (watch) | Xem | Biên độ dao động: kỳ vọng **≤ +11m** (support cap +6m + nửa biên độ 5m); **watch > +12m** — CB chạy vượt biên dao động thiết kế (support point trôi lên hoặc run không flip). Ngưỡng watch, không phải cổng cứng |
| Stand WBL/WBR | Báo kèm (watch) | Xem | Định lượng phần dư của scope hoãn — để quyết có làm wingback ở vòng sau không |

### 3.8. Tác động dự kiến lên các cổng khác

Stand tổng là cổng hưởng trực tiếp: DF+GK chiếm 62,9% tổng stand; nếu DF có bóng 76,8% → ~50% và GK 81,3% → ~50% thì stand tổng 44,4% → **~38–40%** (tính định hướng: phần còn lại MF/FW không đổi nhiều). Tác động lên offsides: CB đẩy lên trong transition có thể làm vạch phòng ngự dâng cao hơn — nhưng vạch việt vị là vạch của ĐỐI PHƯƠNG, không phải của mình; tác động trực tiếp lên offsides của mình là nhỏ. Rủi ro chính là **chuyển trạng thái phòng ngự**: CB ở cao hơn khi mất bóng → đối phương có không gian sau lưng; watch metric back-line attackX (§3.7) + goals/shots trong A/B sẽ thấy nếu rủi ro này thành hiện thực — nếu goals tăng vì lý do này, đó là tín hiệu vòng sau phải làm wingback/transition defence, không phải lỗi của phần 3. Tác động lên throw-in/pass%: nhỏ, không dự đoán hướng.

## §4. Test tổng hợp (bắt buộc — mỗi test FAIL trên L5b, PASS trên code sửa)

| # | Test | Phần | Loại |
|---|---|---|---|
| T1 | Lead hai pha — 3 ca DIAG-L5b, kỳ vọng từ chạy hàm (AMEND-C B1) | §1 | Unit (pass.test.ts) |
| T2 | Lead hai pha ≤ lead một tốc độ; t ≤ t0 thì bằng nhau; không vượt biên | §1 | Unit |
| T3 | attackRunGate margin: d=0,23/0,54 → lateral; 0,55 → goalward cap 0,55; 2 → cap 2; −1 → retreat cap 1 | §2a | Unit (offball-runs.test.ts) |
| T4 | `runBranchFromDir` pure helper (goalward/lateral/retreat) + grep khởi tạo `runBranch: null` (constructor ~418/423) và `let retreatHeld = false` (~1149–1151) + clear kèm `runKind = null` | §2b | Unit (helper) + check tĩnh |
| T5 | Receiver retreat trong flight: target kẹp tại vạch; backstop nổ khi đã ngoài vạch; receiver goalward KHÔNG bị kẹp; **ca m2-retreat cũng được kẹp** | §2b | Sim-level |
| T6 | CB build-up (tiền điều kiện P0: `teamRole === "BuildUp"` + P1: CB ∉ anticipation ở đầu cửa sổ + P2: carrier giữ bóng cả chu kỳ): **dấu leg đầu > 0** (lấy mẫu trong 30 tick đầu, runKind "m1") + độ dời ròng **(0, 10,5m]**; FAIL cả trên L5b và trên bản chỉ bỏ exclusion (cùng tiền điều kiện); ca recovery (dấu leg đầu < 0, độ dời [−10,5m, 0)) + ca suy biến (hướng leg đầu lateral) — cả hai ca cùng tiền điều kiện P0+P1+P2 | §3a | Sim-level |
| T7 | CB Progress run về phía vạch đối phương bị kẹp tại secondLast | §3a | Sim-level |
| T8 | GK sweep theo bóng (ty = clamp(ballY,30,38), tx = ax); danger > 73 thì line positioning thắng; **shot-tracking thắng sweep (gkShotHandled)** | §3b | Sim-level |
| T9 | Suite snapshot 121 test: 119 pass + 2 d3-gk đỏ đã biết (xem §6) + toàn bộ test §4 pass | Tất cả | Suite |

Quy tắc chung (bài học AMEND-C QC-1 B1): kỳ vọng số học trong test phải lấy từ chạy hàm đã sửa trên ca tái tạo, không đặt từ suy luận tuyến tính; test nào không phân biệt được code hỏng/khỏe (pass cả hai) thì test đó vô giá trị và phải viết lại.

## §5. Cổng vòng + kế hoạch A/B

### 5.1. §7 giữ nguyên (AMEND-B/C §5.2, không đổi một chữ)

- Stand ≤ 40,0%; recvStatic ≤ 49,4%; recvDisp median > 0; goals 2,4 ± 0,5; shots 25,6 ± 3; save 68,8% ± 5pp; pass drop ≤ 2pp (so với 77,2% 10-seed); offsides ≤ 4,5/trận (đo ở 10 seed); mean lead (successful, exact-tick) > 1m (AMEND-C sanity gate, CỨNG); NOT_REACHED ≤ 10; throw-in [4,12] + không seed nào = 0; through-ball completions > 0; toGK+recycle **tripwire** ≥ 2 (không dừng vòng — quyết định AMEND-B N9, đã ghi trong qc-amend-B-1).

### 5.2. Cổng riêng từng phần (tổng hợp từ §1.5/§2.6/§3.7)

| Cổng | Ngưỡng | Phần |
|---|---|---|
| Mean lead (successful, pooled 3 seed) | ≤ 6,15m | §1 |
| Sprint-run mean lead (successful, pooled 3 seed) | ≤ 10,1m | §1 |
| recvDisp median | Watch [4,0m, 4,5m] | §1 |
| JOINT_NEITHER / 3 seed | ≤ 3 | §2 |
| RETREAT_SLOW / 3 seed | ≤ 5 | §2 |
| DF có bóng stand | ≤ 55% | §3 |
| GK có bóng stand | ≤ 55% | §3 |

### 5.3. Kế hoạch A/B

- **Cấu hình:** MU–Arsenal 4-2-3-1, 5400s, 30 tick/s, seeds 42/1/2 — y hệt DIAG-L5b (so sánh được từng chữ số).
- **Ba nhánh so sánh:** PRE (pre-L4, số đã có) / L5b (số đã có) / L5c (mới). Bảng so sánh đầy đủ: goals, shots, offsides (kèm breakdown classifier v2), throw-in (kèm shouldClear TRUE + P(shaky|prev)), stand (kèm theo vị trí/role/runState), recvStatic, recvDisp (mean/median/phân phối), mean lead (theo runState), NOT_REACHED (kèm breakdown runSpeed lúc kick), pass%, save, through-ball, back-line attackX theo phase, counters mới (§2.4/§3.5).
- **Trượt 1 cổng cứng = dừng vòng** (§7 hoặc cổng riêng phần) — không chạy 10 seed, không export, không deploy.
- **Đạt A/B 3 seed:** chạy 10 seed đo §7 đầy đủ → đạt thì export seed 8 L5c + deploy theo lệnh deploy-early của ba (2026-11-06) → đo tiếp song song. Trượt ở 10 seed thì chẩn đoán, không deploy.
- **Suite:** Gate 1 = 121 test snapshot (119 pass + 2 d3-gk đỏ đã biết) + toàn bộ test §4 pass. Một test mới đỏ ngoài 2 d3-gk = dừng vòng.

### 5.4. Dự báo thẳng thắn (không phải cam kết)

Ba phần cùng lúc dự kiến: goals 4,33 → **không dự báo số (A/B đo)** — phần 1 chỉ sửa phép chiếu, damping thật trên mean lead ~5% (§1.6), không đủ cơ sở để dự báo goals; shots 34 → giảm theo chuỗi box-entry, **không đặt số (A/B đo)**; offsides 15/16/17 → ≤ 4,5/trận ở 10 seed (phần 2 đóng trực tiếp); throw-in 46 → giảm rõ (phần 1); stand 44,4% → ~38–40% (phần 3). **Cổng goals §7 có thể vẫn chưa đóng sau vòng này** — nếu vậy, A/B sẽ cho số để vòng sau quyết lever (scorer relProg đã xếp hàng, §1.2). Vòng này thành công khi: ba cơ chế gốc được sửa đúng + cổng riêng phần đạt + §7 đo được tiến bộ có hướng. Vòng này thất bại khi: bất kỳ cổng cứng nào trượt mà không có chẩn đoán — hoặc lead/offsides/stand không nhúc nhích (cơ chế sửa sai chỗ).

## §6. Danh sách KHÔNG ĐỔI + ngoại lệ đã biết

**KHÔNG ĐỔI trong vòng này:**
- **shouldClear** (`throwin.ts`): chỉ đo, không sửa rule. Throw-in là hệ quả của lead dài — sửa lead (§1), không sửa shouldClear. (P(shaky|prev) và TRUE count là chỉ số đo trong A/B.)
- **Phần 3 GK recycle** (GK làm mục tiêu chuyền): vẫn deferred. Run model cho GK ở §3 là *di chuyển* của GK, KHÔNG phải cơ chế chọn GK làm mục tiêu chuyền — hai việc khác nhau, không nhập nhằng.
- **D3** (cấm chọn GK từ final-third), **D2** (flight cap), **offside 25%** (catch rate — proxy lỗi thời gian của attacker, không phải detection), **through-ball gate 25%**, **card/foul**, **shot/save**, **nhịp decide 90 tick**, **drain**.
- **§7** giữ nguyên (§5.1). **Nhánh legacy** của `computeLeadPoint` giữ nguyên. **M3 shift** (Vong-08, 25%/cap 6m) giữ nguyên công thức — chỉ mở danh sách vị trí (§3.3 thay đổi 2).

**Ngoại lệ suite đã biết:** 2 test d3-gk vẫn đỏ (`toGK = 0` — Part 3 GK recycle deferred). Không sửa test, không nới cổng, không đụng code GK-target để "cho xanh". Nếu implementer vô tình làm xanh 2 test này thì phải báo rõ — đó là tín hiệu Phần 3 đã bị chạm nhầm.

## §7. §7 giữ nguyên (trích nguyên văn từ AMEND-B §7 / AMEND-C §5.2)

Stand ≤ 40,0% (−5pp so với baseline vòng-08); recvStatic ≤ 49,4% (−10pp); recvDisp median > 0; goals 2,4 ± 0,5; shots 25,6 ± 3; save 68,8% ± 5pp; pass drop ≤ 2pp (so với 77,2% 10-seed); offsides ≤ 4,5/trận (đo ở 10 seed). Suite: toàn bộ test snapshot + test mới của vòng đều pass, trừ 2 d3-gk đã biết (§6).

## Phụ lục A. Hằng số PROVISIONAL mới

| Hằng | Giá trị | Nguồn đo |
|---|---|---|
| `M_GATE_M` | 0,55m | Bước chân tối đa 0,39m (DIAG-L4B) + lineDrop median −0,15m (DIAG-L5b Q3) = 0,54m → làm tròn LÊN 0,55m (QC-1 N1) |
| Cổng mean lead | ≤ 6,15m (pooled 3 seed) | Chạy hàm hai pha trên dữ liệu đã ghi: [5,92, 6,00]m + 0,13m biên reselection; no-damping 6,27m (QC-1 B1) |
| Cổng sprint-run mean lead | ≤ 10,1m (pooled 3 seed) | Chạy hàm hai pha trên dữ liệu đã ghi: [9,70, 9,91]m + 0,19m biên reselection; no-damping 10,64m (QC-1 B1) |
| recvDisp median | Watch [4,0m, 4,5m] | Chạy hàm hai pha: median L2 có chặn [4,29, 4,42]m; band cũ [1,5, 3,5]m trượt trên code đúng (QC-1 B1) |
| Cổng JOINT_NEITHER / 3 seed | ≤ 3 | Từ 21; đo từ raw data: 20/21 (95%) có dIssue < 0,55m (QC-1 N7) |
| Cổng RETREAT_SLOW / 3 seed | ≤ 5 | Từ 18; kẹp + backstop xử trực tiếp lớp này |
| Cổng DF có bóng stand | ≤ 55% | Từ 76,8% (DIAG-L5b Q4); mốc bước đầu, không phải nửa đường (nửa đường thật ≈ 44%) (QC-1 N5) |
| Cổng GK có bóng stand | ≤ 55% | Từ 81,3% (DIAG-L5b Q4); mốc bước đầu, không phải nửa đường (nửa đường thật ≈ 47%) (QC-1 N5) |

Không thêm hằng vật lý/tốc độ nào: DAMP-LEAD dùng `exec` + `jog` đã có; GK sweep dùng clamp [30,38] đã có; M1 mở rộng dùng `RUN_CAP_M1_M` 10m đã có.

## Phụ lục B. Trạng thái + quyết định đã ghi

- **Drafter:** subagent L5c (2026-11-06 ~21:00). **Chưa implement. Chưa chạy sim production.** Đã sửa theo re-QC vòng 3 (B4, B5 trong T6), chờ re-QC vòng 4 (tập trung vào T6) → implement trên nền L5b (backup trước, theo luật backup) → suite → A/B 3 seed.
- **Quyết định tách phần (§0):** ba phần triển khai độc lập theo thứ tự §1 → §2 → §3, suite sau mỗi phần; độc lập là về triển khai/kiểm thử/quy trách nhiệm, không phải ship riêng lẻ.
- **Quyết định hướng sửa lead (§1.2):** chọn damping hai pha (exec tới t0, jog sau đó); KHÔNG chọn cap cứng (clamp output, trái triết lý thiết kế), KHÔNG chọn vận tốc trung bình (hằng tuning không có cơ sở đo — cần mô hình tăng tốc = GRF trio), KHÔNG sửa scorer trong vòng này (tránh nhiễu hai cơ chế).
- **Quyết định scope phần 3 (§3.2):** DC/DL/DR vào M1 + GK sweep drift; WBL/WBR HOÃN (role Attack trong organised_attack → sprint goalward là thay đổi cân bằng phòng ngự, cần thiết kế + cổng riêng). Mở rộng scope so với thiết kế gốc — ghi rõ để QC xét.
- **Quyết định không sửa (§2.1/§6):** line drop (5/48) và runner xuyên (0/48) không sửa; shouldClear chỉ đo; GK recycle vẫn deferred.
- **Quyết định sửa theo re-QC vòng 1 (changelog đầu file):** B1 chọn cách (a) — chạy hàm hai pha trên dữ liệu đã ghi (không scale tuyến tính); B2 chọn cách (a) — hướng BuildUp riêng cho DC/DL/DR qua `m1BuildUpDirectionBackLine`; N1 M_GATE 0,55m làm tròn lên; N2 retreatLive mở m1+m2 (ghi chú: QC-1 viết "2 cờ m2-retreat" chưa chính xác — 2 cờ là liveRun m2, không phải cờ retreat-m2 đã đo; cách sửa không đổi); N3 T4 qua helper pure + grep khởi tạo; N4 suite 121 test; N5 giữ ngưỡng 55%, sửa lý do thành mốc bước đầu; N6 phân tích sweep × save + cờ `gkShotHandled`; N7 JOINT_NEITHER ≤ 3 từ tỉ lệ đo 20/21 (95%).
- **Ghi chú QC:** (1) mọi kỳ vọng số trong test §4 phải lấy từ chạy hàm, không từ suy luận tuyến tính (bài học AMEND-C B1); (2) `runBranch` phải khớp hướng đã reflect — kiểm tra corner reflectAtEdge; (3) flight branch: thứ tự overwrite (flight ghi đè sau run branch — AMEND-B B2) phải được tôn trọng khi chèn code kẹp retreat; (4) số "có bóng" của GK/DF là team possession, không phải carrier — kiểm chứng lại nếu QC thấy mâu thuẫn với Q4.
