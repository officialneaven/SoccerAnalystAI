# CALIB-TURN-CAP — Hiệu chuẩn turn-cap + vAllow bằng BRANCH-AND-COMPARE — ☐ Not done

- Ngày: 2026-11-08. Hiệu chuẩn viên: subagent (session 82d28101).
- Luật: Danny 2026-11-08 22:06 — "Cái nào con ko chắc thì cứ tạo branch mới mà so sánh. Tối ưu nhất, chân thực nhất so với video thì lấy".
- Phạm vi: **CHỈ HIỆU CHUẨN** — không merge branch nào vào baseline khi chưa qua cổng, không deploy, không push.
- Baseline: v10, commit `94697f0` (sim.ts md5 `d91d11b6b410e4e96d8c7f3628b3dd67`). Nối tiếp: `cycles/cycle-ramp-branches-2026-11-08/DIAG-RAMP-BRANCHES.md` (QC PASS) §5.3 khuyến nghị: (1) hiệu chuẩn turn-cap thay vì tắt; (2) nới vAllow một phần; (3) giữ snap-reset + TAU_DEC; (4) điều tra test amend-D T5; (5) không mở branch kết hợp trước khi hiệu chuẩn xong từng cái.
- Baseline A/B + suite KHÔNG đo lại: tái dùng số của vòng chẩn đoán (`headline-baseline.json`, `lead-baseline.json`, `suite-baseline.log` 164/168) — đã được QC vòng trước xác minh digit-for-digit vs P0. Harness được xác thực lại bằng 1 lần chạy suite baseline trong vòng này: 164/168, đúng 4 fail đã biết (2× d3-gk, foul fields, goal-kick floor).
- Trạng thái: ☐ Not done. Không ghi Done / green_bug_free.

## 0. Phương pháp

- Mỗi hiệu chuẩn = 1 branch riêng fork từ commit baseline `94697f0`, chỉ đổi ĐÚNG 1 hằng số trong `engine/src/sim.ts` (diff kiểm chứng bằng `git show` trước khi commit branch). Script áp hiệu chuẩn: `apply-calibration.py` (mỗi pattern assert đúng 1 match).
- Mỗi branch chạy suite (`node --test --test-concurrency=1 test/*.test.ts` từ `engine/`) + A/B 3 seed cố định (42/1/2, 5400 s/trận) bằng cùng script đo vòng chẩn đoán (`measure-headline.ts` + `measure-lead-seeds.ts`, import Sim từ working tree). Lead script có reproduction check digit-for-digit vs headline JSON cùng branch — tất cả 8 branch đều 3/3 True.
- 8 cổng cứng (như vòng chẩn đoán): pass% ≥ 75,6%; offsides ≤ 4,5; throw-in ∈ [4, 12]; save ∈ [63,8%, 73,8%]; mean lead ≤ 6,15 m; NOT_REACHED ≤ 12; suite foul-fields PASS; suite goal-kick floor PASS.
- Xác nhận 5 seed (cảnh báo QC vòng trước: 2 cổng PASS trên 3 seed rất mong manh — (b) qua pass% chỉ với biên 0,2 pp; (a) qua mean lead chỉ với biên 0,03 m): 2 branch đầu bảng (turnk3, turn600) chạy thêm A/B 5 seed (42/1/2/7/13) bằng `measure-lead-seeds.ts` (seeds qua argv). Xác nhận 2 branch thay vì 1 vì trên 3 seed chúng cách nhau trong nhiễu (stand 27,1% vs 27,9%) — 5 seed là tie-breaker.
- So sánh kép: (i) với baseline v10; (ii) với video thật (stand 7,5%, recvDisp median 2,3 m, receiver static 17,1%).

## 1. Branches

| Branch | Commit | Hằng số đổi (1 biến duy nhất) | Diff |
|---|---|---|---|
| `diag/calib-turn450` | `cf80e50` | TURN_MAX 300 → 450 deg/s (+50%) | `sim.ts:158` (1 dòng) |
| `diag/calib-turn600` | `15543e3` | TURN_MAX 300 → 600 deg/s (×2) | `sim.ts:158` (1 dòng) |
| `diag/calib-turnk3` | `3f126b4` | TURN_K 2,0 → 3,0 m/s (cap nới ít hơn khi chạy nhanh) | `sim.ts:159` (1 dòng) |
| `diag/calib-turnk4` | `8c71939` | TURN_K 2,0 → 4,0 m/s (cap nới ít hơn nhiều) | `sim.ts:159` (1 dòng) |
| `diag/calib-pivot4` | `5a3850d` | D_PIVOT 3,0 → 4,0 m (pivot snap heading sớm hơn) | `sim.ts:162` (1 dòng) |
| `diag/calib-pivot5` | `3b19f45` | D_PIVOT 3,0 → 5,0 m (pivot snap sớm hơn nhiều) | `sim.ts:162` (1 dòng) |
| `diag/calib-abrake6` | `e4638bc` | ABRAKE 4,0 → 6,0 m/s² (vAllow = √(12d) thay vì √(8d), +22%) | `sim.ts:157` (1 dòng) |
| `diag/calib-abrake8` | `a18d332` | ABRAKE 4,0 → 8,0 m/s² (vAllow = √(16d), +41%) | `sim.ts:157` (1 dòng) |

Turn-rate thực tế theo công thức TURN_RATE(v) = TURN_MAX/(1+v/TURN_K): TURN_K 3,0 cho 180 deg/s @2 m/s và 90 @7 m/s (v10: 150 @2, 67 @7); TURN_K 4,0 cho 200 @2 và 109 @7. TURN_MAX 450 cho 225 @2 và 100 @7; TURN_MAX 600 cho 300 @2 và 133 @7.

## 2. Bảng số — baseline v10 vs 8 branch vs video thật (3 seed 42/1/2, trung bình/trận)

| Metric | Video thật / cổng | L5c | v10 baseline | turn450 | turn600 | turnk3 | turnk4 | pivot4 | pivot5 | abrake6 | abrake8 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| stand | **7,5%** | 28,8% | 46,2% | **27,4%** | **27,9%** | **27,1%** | **27,3%** | 32,0% | **27,7%** | **27,5%** | 36,1% |
| khôi phục về L5c | — | — | 0% | 108% | 105% | **110%** | 109% | 82% | 106% | 107% | 58% |
| shots | ~25,6 | 24,0 | 14,0 | 22,67 | 20,33 | 22,33 | 23,00 | 19,33 | 26,33 | 21,67 | 17,00 |
| goals | ~2,4–2,8 | 3,67 | 2,0 | 4,00 | 2,00 | 3,00 | 3,67 | 1,67 | 3,00 | 1,67 | 3,33 |
| pass% | ≥ 75,6% | 77,6% | 78,3% | 78,1 | 76,9 | 76,6 | 76,8 | 77,8 | 77,9 | 76,1 | 78,7 |
| offsides | ≤ 4,5 | 14,33 | 19,67 | 19,00 | 17,00 | **16,67** | 17,67 | 21,00 | **16,67** | 20,67 | 19,33 |
| throw-in | [4, 12] | 59,0 | 26,67 | **35,67** | 37,67 | 38,00 | 43,00 | 39,33 | 41,67 | 36,00 | **35,67** |
| save (locked) | [63,8%, 73,8%] | 63,3% | 50,0% | 60,0 | 76,9 | 57,1 | 54,2 | **70,6** | 74,3 | 76,2 | 41,2 |
| mean lead | ≤ 6,15 m | 6,31 m | 6,61 m | 5,85 | 6,07 | **5,80** | 5,90 | 6,20 | 5,90 | 6,14 | 5,91 |
| NOT_REACHED | ≤ 12 | 10,0 | 6,67 | 10,00 | **8,33** | 10,67 | 11,33 | 14,00 | 13,33 | 13,67 | 9,33 |
| through-ball | — | 102,7 | 83,0 | 101,0 | 101,0 | 106,7 | 109,3 | 105,0 | 112,0 | 104,7 | 89,0 |
| recvDisp median | — | — | 4,1 m | 3,9 m | 4,0 m | 3,8 m | 3,8 m | 3,9 m | 3,9 m | 3,9 m | 4,0 m |
| exactDisp median | **2,3 m** | ~5,2 m | ~5,38 m | ~4,69 m | ~4,97 m | **~4,52 m** | ~4,70 m | ~4,91 m | ~4,72 m | ~4,92 m | ~4,92 m |
| recvStatic | **17,1%** | 20,7% | 17,4% | 18,1% | 17,4% | 19,3% | 18,0% | 19,1% | 17,5% | 17,7% | 18,5% |
| energyEndMean | — | 42,1 | 55,7 | 35,1 | 36,5 | 35,0 | 35,7 | 40,4 | 35,8 | 35,9 | 44,0 |
| sprintTickShare | — | 0,096 | 0,086 | 0,107 | 0,109 | 0,108 | 0,108 | 0,097 | 0,103 | 0,101 | 0,095 |
| wallBackstop | — | 2.734 | 7.977 | 9.012 | 7.737 | 9.271 | 8.119 | 8.575 | 9.702 | 8.963 | 9.390 |
| fouls | > 12 (suite floor) | — | 4,0 | 5,00 | 7,33 | 5,67 | 6,33 | 8,33 | 5,67 | 5,00 | 5,67 |
| Suite | — | — | **164/168** | 163/168 | 163/168 | 163/168 | 164/168 | 164/168 | 163/168 | 162/168 | 164/168 |
| **Cổng cứng qua** | — | — | **2/8** | **5/8** | **5/8** | **5/8** | **5/8** | 4/8 | 4/8 | 4/8 | **5/8** |

Số trong ngoặc = % khôi phục về phía L5c (như DIAG v10): (v10 − branch)/(v10 − L5c) × 100%. exactDisp median = trung bình 3 median per-seed. Per-seed goals (42/1/2): v10 3/0/3; turn450 7/1/4; turn600 0/3/3; turnk3 3/4/2; turnk4 4/2/5; pivot4 0/3/2; pivot5 4/1/4; abrake6 3/0/2; abrake8 6/4/0 — nhiễu seed lớn (±2 bàn/trận), xem §5.

## 3. Suite theo branch

| Branch | Suite | Fail mới so với baseline (164/168) | Ghi chú |
|---|---|---|---|
| v10 baseline | **164/168** | — (4 fail đã biết: 2× d3-gk, foul fields 12 vs >12, goal-kick 12 vs >12) | Đo lại trong vòng này, khớp vòng chẩn đoán |
| turn450 | **163/168** | 3 mới: "no bare flags" (0 intercepted pass-failed trong 900 s seed 42 — THẬT, xem §3.1); T-L8-03a + T-L8-03d(iii) (assert chính turn-cap — fail theo thiết kế). 2 hết fail: foul fields + goal-kick floor | Ròng −1; 1 fail thật + 2 fail thiết kế |
| turn600 | **163/168** | 3 mới: amend-D T5 (artifact, xem §4); T-L8-03a + T-L8-03d(iii) (thiết kế). 2 hết fail: foul + goal-kick | Ròng −1; 0 fail thật ngoài T5-artifact |
| turnk3 | **163/168** | 3 mới: amend-D T5 (artifact, §4); T-L8-03a + T-L8-03d(iii) (thiết kế). 2 hết fail: foul + goal-kick | Ròng −1; 0 fail thật ngoài T5-artifact |
| turnk4 | **164/168** | 2 mới: T-L8-03a + T-L8-03d(iii) (thiết kế). 2 hết fail: foul + goal-kick | Ròng 0; T5 PASS |
| pivot4 | **164/168** | 2 mới: "video-study parity: carrier never dribbles backward" (Tzolis lùi 108,93 → 105,15, −3,78 m trong 1 bước snapshot — THẬT, §3.2); T-L8-03d(iii) (thiết kế: D_PIVOT đổi biên snap 3,0 → 4,0). 2 hết fail: foul + goal-kick | Ròng 0; 1 fail thật |
| pivot5 | **163/168** | 3 mới: amend-D T5 (artifact, §4); T-L8-07a (Zubimendi peakSpeedInstant 9,6 > 9,45 — THẬT nhưng sát biên, §3.3); T-L8-03d(iii) (thiết kế). 2 hết fail: foul + goal-kick | Ròng −1; 1 fail thật (nhẹ) |
| abrake6 | **162/168** | 4 mới: amend-D T5 (artifact, §4); "tackle wins AND losses" (0 won tackle trong 900 s seed 42 — THẬT, §3.4); T-L8-02b (arrival speed 4,74 ngoài [2,0, 4,2] — thiết kế: assert hồ sơ arrival với ABRAKE 4,0); T-L8-07a (de Ligt peakSpeedInstant **146,75** > 9,45 — THẬT, nặng, §3.3). 2 hết fail: foul + goal-kick | Ròng −2; suite tệ nhất vòng này |
| abrake8 | **164/168** | 2 mới: T-L8-02b (arrival speed 5,40 ngoài [2,0, 4,2] — thiết kế); T-L8-07a (de Ligt peakSpeedInstant **66,92** > 9,45 — THẬT, nặng, §3.3). 2 hết fail: foul + goal-kick | Ròng 0; 1 fail thật (nặng) |

Tất cả 8 branch đều PASS cả 2 cổng suite (foul fields + goal-kick floor) — fouls/trận tăng (4,0 → 5,0–8,33) và goal-kick > 12 nên 2 cổng này qua ở mọi branch.

### 3.1 turn450: "no bare flags" — 0 lần chặn chuyền trong 900 s

Test `event-contract.test.ts:47` chạy trận 900 s seed 42, yêu cầu có ít nhất 1 pass-failed bị "intercepted by". Trên turn450: 0. Cầu thủ cua nhanh hơn → receiver thoát kèm tốt hơn / hậu vệ chặn ít hơn. Đây là thay đổi hành vi thật (không phải assert thiết kế), và nó đi cùng goals 4,00/trận cao nhất vòng — hàng thủ kém hiệu quả hơn khi ai cũng cua nhanh. Cần theo dõi ở vòng sau (không kết luận từ 1 cửa sổ 900 s).

### 3.2 pivot4: carrier lùi bóng (video-study parity)

Test `sim.test.ts:204` khóa tính chất "carrier không bao giờ rê lùi" (lỗi video-1). Trên pivot4, Tzolis lùi 3,78 m trong 1 bước snapshot (attackX 108,93 → 105,15). D_PIVOT 4,0 m cho pivot snap heading sớm hơn — carrier cắt hướng về sau khi bị chặn thay vì giữ hướng tấn công. Đây là tác dụng phụ thật của việc nới D_PIVOT, không phải assert thiết kế.

### 3.3 peakSpeedInstant cực đoan trên ABRAKE (và pivot5 nhẹ)

T-L8-07a giới hạn peakSpeedInstant ≤ 9,45 m/s sau 1 trận có backstop snap. Trên abrake6: de Ligt **146,75 m/s** (≈ 4,89 m trong 1 tick); abrake8: de Ligt **66,92 m/s** (≈ 2,23 m/tick); pivot5: Zubimendi 9,6 (sát biên). Tốc độ tức thời này là không thể về vật lý — gần như chắc chắn là displacement của 1 cú snap/teleport (backstop snap receiver xa vạch) rò vào metric tốc độ. ABRAKE càng nới, receiver tới vạch càng nhanh, snap càng lớn. Đây là tín hiệu defect thật, cần chẩn đoán riêng (cơ chế rò rỉ chưa xác định — BLANK); không lấy ABRAKE 6/8 trước khi rõ.

### 3.4 abrake6: 0 tackle thắng trong 900 s

Test `event-contract.test.ts:72` yêu cầu ≥ 1 tackle thắng VÀ ≥ 1 tackle thua trong 900 s seed 42. Trên abrake6: 0 tackle thắng. Có thể là tác dụng phụ thật (tới nơi nhanh hơn → ít pha tranh chấp thắng?) hoặc nhiễu cửa sổ 900 s — chưa phân biệt được, ghi là mở (cần cửa sổ dài hơn để xác nhận).

## 4. Điều tra test amend-D T5 — KẾT LUẬN: TEST ARTIFACT, KHÔNG PHẢI HỒI QUY ENGINE

T5 fail ở 4 branch hiệu chuẩn (turn600, turnk3, pivot5, abrake6) và đã fail ở 2 branch chẩn đoán (novalow, noturncap), cùng 1 assertion duy nhất (ii): "receiver X m beyond at kick was never snapped (offsets: )". Điều tra bằng 2 probe (`probe-t5.ts` đo overshoot ở tick resolve + backstopDelta; `probe-t5-exact.ts` sao chép y hệt code test, chỉ in thay vì assert):

**Bằng chứng trực tiếp (resolve-tick):**
- novalow — Rashford 7,89 m beyond: flight chỉ kéo dài **1 tick**, backstop ĐÃ chạy (backstopDelta = 1), overshoot lúc resolve **0,09 m** (≤ 0,35 m) — receiver được giữ đúng, test không có tick nào để quan sát.
- noturncap — Saka 0,55 m: flight 1 tick, backstopDelta = 1, resolveOver **0,10 m** — giữ đúng, test không quan sát được.
- noturncap — Šeško 4,94 m: flight được kick ở **tick 162000 (tick cuối cùng của trận)** — không còn tick nào để backstop chạy hay test quan sát. Lỗi biên cuối scan, không phải lỗi engine.

**Bằng chứng toàn cục (exact replica, 4 branch hiệu chuẩn):** mọi flight fail đều có `maxPostKick = no-obs` (0 tick quan sát) và **(i)-violations = 0 trên mọi seed** — không một retreat flight nào vượt 0,35 m trong lúc được quan sát (turn600: 447 flights; turnk3: 488; pivot5: 500; abrake6: 452). Cơ chế giữ (clamp target ở vạch + backstop snap) còn nguyên; chỉ assertion (ii) của test đòi 1 tick quan sát mà flight 1-tick / kick cuối trận không có.

**Kết luận:** T5 (ii) fail là artifact của test, không phải hồi quy engine. Tới nơi càng nhanh → càng nhiều flight 1-tick → càng nhiều fail (ii) (abrake6: 3 flight, turn600/pivot5: 2, turnk3: 1). Test cần hiệu chuẩn lại — loại flight không có tick quan sát (duration ≤ 1 hoặc kick ở tick cuối) hoặc đo overshoot ở tick resolve như probe. Engine không cần sửa cho T5. (T5 PASS ở turn450, turnk4, pivot4, abrake8, baseline.)

## 5. Xác nhận 5 seed — turnk3 vs turn600 (seeds 42/1/2/7/13)

| Metric | turnk3 3-seed | turnk3 5-seed | turn600 3-seed | turn600 5-seed |
|---|---|---|---|---|
| stand | 27,1% | **27,0%** | 27,9% | 28,2% |
| shots | 22,33 | 22,20 | 20,33 | 21,80 |
| goals | 3,00 | **3,00** | 2,00 | 3,20 |
| pass% | 76,6 | 76,8 | 76,9 | 77,4 |
| offsides | 16,67 | 19,40 | 17,00 | **17,60** |
| throw-in | 38,00 | 39,60 | 37,67 | 41,60 |
| save | 57,1% | 58,3% | 76,9% | 63,6% |
| mean lead | 5,80 | **5,88** | 6,07 | 6,09 |
| NOT_REACHED | 10,67 | 10,80 | **8,33** | **8,40** |
| exactDisp median | 4,52 m | 4,62 m | 4,97 m | 5,00 m |
| Cổng cứng | 5/8 | **5/8** | 5/8 | **5/8** |
| reproduction | 3/3 True | 5/5 True | 3/3 True | 5/5 True |

Cảnh báo QC vòng trước ĐƯỢC XÁC NHẬN: biên 3-seed mong manh thật — save của turn600 lật từ 76,9% (trên band) xuống 63,6% (dưới band 0,2 pp) khi thêm seed 7/13 (seed 13: 6 bàn); offsides của turnk3 xấu đi 16,67 → 19,40 (seed 7/13: 24/23 việt vị). 5-seed là cần thiết, không phải thừa. turnk3 ổn định hơn hẳn turn600 qua 2 bộ seed: goals 3,00 → 3,00 (turn600: 2,00 → 3,20), save 57,1% → 58,3% (turn600: 76,9% → 63,6%).

## 6. Kết luận

### 6.1 Branch tốt nhất: turnk3 (TURN_K 2,0 → 3,0 m/s)

- **Stand tốt nhất: 27,1% (3 seed) / 27,0% (5 seed)** — khôi phục 110% về L5c, vượt cả L5c (28,8%), ổn định qua 2 bộ seed. Lead tốt nhất (5,80 / 5,88, PASS cả 2 bộ). Offsides đồng tốt nhất với pivot5 trên 3 seed (16,67). Goals ổn định tuyệt đối (3,00 → 3,00). Giữ 5/8 cổng trên cả 3 và 5 seed. Suite 163/168, fail mới chỉ có T5-artifact (§4) + 2 assert thiết kế (03a/03d(iii)) — không có fail hành vi thật.
- Á quân turn600: goals dưới khoảng thật trên 3 seed (2,00) nhưng bất ổn định (→ 3,20 trên 5 seed); save lật band; NR tốt nhất (8,40). Stand 28,2% (5 seed) kém turnk3 1,2 pp.
- Các branch còn lại: turn450 có fail thật (0 interception, §3.1) + goals 4,00 cao nhất; turnk4 có save thấp nhất nhóm turn-cap (54,2%) + throw-in tệ nhất (43,0); pivot4 save VÀO band (70,6%, duy nhất) nhưng stand tệ nhất nhóm turn-cap (32,0%), lead trượt (6,20), NR trượt (14,0), carrier lùi bóng (§3.2); pivot5 shots gần thật nhất (26,33) nhưng NR trượt (13,33) + save sát biên trên (74,3%); abrake6 suite tệ nhất (162) + 0 tackle thắng + peakSpeed 146,75; abrake8 save tệ nhất (41,2%) + peakSpeed 66,92.

### 6.2 KHÔNG merge turnk3 (chưa qua đủ cổng)

turnk3 vẫn trượt 3/8 cổng trên 5 seed, với biên LỚN — không phải sát biên: offsides 19,40 (cổng ≤ 4,5), throw-in 39,60 (cổng [4, 12]), save 58,3% (cổng [63,8%, 73,8%]). Offsides và throw-in hỏng ở MỌI branch (offsides 16,67–21,00; throw-in 35,67–43,00 trên mọi branch); save chỉ pivot4 qua (70,6%) — ba cổng này không thuộc về arrival tuning. Hiệu chuẩn turn-cap đã chạm sàn của nó (xem §6.3).

### 6.3 Sàn ~27%: hiệu chuẩn arrival đã hết đất

Mọi giá trị turn-cap (TURN_MAX 450/600, TURN_K 3/4) đều kéo stand về 27,1–27,9% — một plateau, không còn phân biệt được giữa các giá trị (chênh nhau ≤ 0,8 pp, trong nhiễu seed). ABRAKE 6,0 cũng về 27,5%. Sàn này vẫn gấp ~3,6 lần thật (7,5%). Khoảng cách còn lại (L5c 28,8% → thật 7,5%) thuộc về thiết kế nhận bóng / di chuyển không bóng (L9), như vòng chẩn đoán đã kết luận — không phải ramp, không phải turn-cap.

### 6.4 ABRAKE không đơn điệu — cơ chế BLANK

ABRAKE 4,0 → stand 46,2%; 6,0 → **27,5%**; 8,0 → **36,1%**; ∞ (novalow, bỏ hẳn) → 36,1%. Nới từ 6,0 lên 8,0 làm stand TỆ HƠN 8,6 pp và bằng đúng giá trị bỏ hẳn — không đơn điệu, chưa giải thích được (giả thuyết: tới nơi quá nhanh → snap/backstop lớn hơn → đứng chờ trong dead-ball nhiều hơn — CHƯA chứng minh, ghi BLANK). Kèm theo peakSpeedInstant cực đoan (§3.3). Không lấy ABRAKE 6/8 trước khi rõ cơ chế này.

### 6.5 Chi phí năng lượng

Mọi branch hiệu chuẩn đều đốt năng lượng hơn hẳn: energyEndMean 55,7 (v10) → 35,0–36,5 (turn-cap + abrake6), sprintTickShare 0,086 → 0,101–0,109 (nhóm TURN_MAX/TURN_K + pivot5 + abrake6; pivot4 0,097 và abrake8 0,095 cũng cao hơn v10 nhưng ngoài khoảng đó). Cầu thủ chạy nhanh/cua gấp hơn → mệt nhanh hơn cuối trận. Tương tác với fatigue (EP53 / L9) chưa đo — ghi là mở.

## 7. Khuyến nghị (không merge branch nào)

1. **Không merge turnk3 lúc này.** Nó là hiệu chuẩn tốt nhất của arrival, nhưng 3 cổng cấu trúc (offsides / throw-in / save) trượt xa và không thuộc về arrival. Merge nó bây giờ là khóa 1 cải tiến cục bộ trong khi 3 cổng lớn vẫn đỏ.
2. **Vòng tiếp theo: L6 passer-side filter (offsides 19,40 → ≤ 4,5) — khoảng cách lớn nhất; P6 restart (throw-in 39,60 → [4, 12]); hiệu chuẩn shot/save chung (save 58,3% → band).** Ba cổng này cần cơ chế mới, không phải tuning hằng số arrival.
3. **Hiệu chuẩn lại test T5 (ii)** — loại flight không có tick quan sát (duration ≤ 1 hoặc kick ở tick cuối trận) hoặc đo overshoot ở tick resolve. Test như hiện tại không thể pass với flight 1-tick dù engine giữ đúng.
4. **Chẩn đoán riêng peakSpeedInstant cực đoan trên ABRAKE** (146,75 / 66,92 m/s) — xác định displacement nào rò vào metric (nghi backstop snap) trước khi đụng ABRAKE lần nữa.
5. **Branch kết hợp (turnk3 + abrake6) nay đã được phép mở** (vòng chẩn đoán cấm mở trước khi hiệu chuẩn xong từng cái — nay đã xong), NHƯNG kỳ vọng thấp: cả hai đều chạm sàn ~27% riêng lẻ, cộng lại khó vượt sàn. Ưu tiên thấp hơn mục 2.
6. **M1 anchor fix (P1) và L6 vẫn theo hàng đợi** — vòng này chỉ hiệu chuẩn arrival, không thay đổi thứ tự đó.

## 8. Evidence

- Cycle dir: `cycles/cycle-ramp-calibration-2026-11-08/` — `apply-calibration.py`, `run-calibration.sh`, `driver.log`, `branches.log`, `measure-headline.ts`, `measure-lead.ts`, `measure-lead-seeds.ts`, `probe-t5.ts`, `probe-t5-exact.ts`, `probe-t5-*.log`, `headline-*.json/.log`, `lead-*.json/.log`, `suite-*.log` (baseline + 8 branch), `headline-turnk3-5seed.json`, `headline-turn600-5seed.json`, `lead-turnk3-5seed.json`, `lead-turn600-5seed.json`.
- Baseline commit: `94697f0`. Branches: `diag/calib-turn450` (`cf80e50`), `diag/calib-turn600` (`15543e3`), `diag/calib-turnk3` (`3f126b4`), `diag/calib-turnk4` (`8c71939`), `diag/calib-pivot4` (`5a3850d`), `diag/calib-pivot5` (`3b19f45`), `diag/calib-abrake6` (`e4638bc`), `diag/calib-abrake8` (`a18d332`). Tất cả local only, không push. Working tree trả về main `94697f0` sau khi chạy xong (sim.ts md5 `d91d11b6b410e4e96d8c7f3628b3dd67` — khớp baseline).
- Suite logs: baseline 164/168; turn450 163; turn600 163; turnk3 163; turnk4 164; pivot4 164; pivot5 163; abrake6 162; abrake8 164.
- Đối chiếu: `cycles/cycle-ramp-branches-2026-11-08/DIAG-RAMP-BRANCHES.md` + `scratch-qc-ramp-branches.md` (QC PASS).
