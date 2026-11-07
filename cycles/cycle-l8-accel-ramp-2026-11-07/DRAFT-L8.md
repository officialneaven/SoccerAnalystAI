# DRAFT L8 — Ramp tăng tốc tách khỏi tốc độ tối đa (giai đoạn 1: draft, CHƯA implement)

- Ngày: 2026-11-07. Vòng: `cycle-l8-accel-ramp-2026-11-07`. Trạng thái: ☐ Not done — draft v4 chờ QC độc lập vòng 4 (hẹp C-3-01 + M3-01 + M3-02 + R3-01→05), rồi mới implement.
- Quyết định gốc: "P15 + L8 trước, L6 sau, L7 sau L6" (ba chốt "Con quyết đi" 2026-11-07 16:00). P15 đã deploy live version 52095551 (patch hiển thị, không đổi engine).
- Nguồn lineage: FC27 #4 (§2.4, §3 #4 trong `FC27-VS-SAKURA-MECHANISMS.md`) + chân lý **S-12** ("Tăng tốc ≠ tốc độ tối đa") trong `MECHANISM-LINEAGE-FIFA17-FC27-PES2021-EFOOTBALL.md` §2 + Bài học 2 của file đó.
- Baseline đo: `BASELINE-L8.md` cùng thư mục (số chính: `measure-l8-baseline-v2.json` + `-v2b.json`; thật: `measure-l8-real-gsr.json`).

## CHANGELOG v3 → v4 (sửa theo QC-DRAFT-L8-3.md, verdict FAIL — 1 Chặn / 2 Cần sửa / 5 Khuyến nghị; CHƯA implement)

QC3 xác minh 10/11 điểm vòng 2 đã áp đúng; chỉ M-new-02 (phần test) và M-new-05 (kỳ vọng + spec hook) áp chưa đủ. V4 sửa hẹp đúng 3 mục chặn/cần-sửa + 5 khuyến nghị, không sửa nội dung khác.

| Finding QC3 | Sửa ở v4 | Mục draft |
|---|---|---|
| C-3-01 (Chặn — kỳ vọng G-L8-4b ~2,9–3,1 m/s sai theo đúng cơ chế draft; band [2,0, 3,5] chưa chứng minh là pass) | Viết lại kỳ vọng thành dải theo khoảng cách tiếp cận/effort + nới biên trên band tới **[2,0, 4,2]** (PROVISIONAL) + xoá dòng tương đương ABRAKE ∈ [2,0, 6,1] + bắt buộc A/B báo phân phối giá trị ghi theo effort + khoảng cách tiếp cận kèm median trước khi kết luận pass/fail | §5 (ABRAKE), §9.1 G-L8-4b, §9.3, §11 (metric mới) |
| M3-01 (Cần sửa — spec `prevDist` mơ hồ: "cập nhật `prevDist = dist` cuối tick" có 2 cách đọc; đọc B cho hook không bao giờ kích hoạt) | Ghi rõ `prevDist` = **dist đầu tick** (biến `dist` §4.2 bước 2), không tính lại sau displacement; thêm `prevDist` vào danh sách state §4.1; hook chỉ xét khi run không đổi trong tick, run mới thì reset `prevDist` và không ghi ở tick đổi run | §4.1, §4.2 bước 2, §9.1 G-L8-4b, §11 (metric mới) |
| M3-02 (Cần sửa — T-L8-06b thiếu điều kiện cùng-tick, test có thể pass tầm thường) | Thêm vào T-L8-06b: setup snap ở tick N, gọi `decide()` **ngay trong tick N, trước `movePlayer` tiếp theo** | §8 REQ-L8-06, §11 T-L8-06b |
| R3-01 (coupling bỏ qua `vAllow`: guard decel về `vCap`, `movePlayer` decel về `vWantEff`) | Ghi chú xấp xỉ có chủ ý trong §6: lệch tối đa ~1,3 m/s (≈ 1,3 m lead) khi receiver cách target ~1 m; theo dõi qua NOT_REACHED ở A/B; không sửa công thức trong v4 | §6 |
| R3-02 (comment code cũ tại backstop sẽ mâu thuẫn với khôi phục `preVx`) | Ghi chú cho implementer trong §4.5: cập nhật comment `sim.ts:1570–1571` khi sửa code (đã kiểm: khôi phục `preVx` không làm sai `vCurr` tick sau snap) | §4.5 |
| R3-03 (§5 còn câu dùng số spread của bias cũ: "1,10 nằm giữa 1,13 và 1,2" sai; spread τ 0,15–0,28 chưa tính lại) | Sửa câu đó: 1,10 thấp hơn 1,13 là 0,03 s; spread τ đúng **0,03–0,09 s**, tương đương ~0,07 s t_to_jog | §5 (TAU_ACC) |
| R3-04 (§11 T-L8-06a ca biên 1 chỉ ghi "không NaN", thiếu "= vTop" như §8) | Đồng bộ §11 với §8: thêm "= vTop" | §11 T-L8-06a |
| R3-05 (assert TURN_RATE ≤ 70 °/s chưa chốt tốc độ đo) | Chốt assert ở **7–8 m/s** (như test 180°) | §8 REQ-L8-03, §11 T-L8-03a |
| Ghi chú nhỏ QC3 (không lập finding riêng) | `decide()` thật ở `sim.ts:1882` — sửa draft ghi `:1880` (§3) / `:1881` (§4.5) thành `:1882` | §3, §4.5 |

- Bằng chứng tính lại cho v4 (mô phỏng độc lập, xem FIX-QC-L8-3.md §2 + `sim-g-l8-4b-v4.py`): cơ chế §4.2 mô phỏng trung thực (vAllow = √(2·4·dist), TAU_DEC = 0,25, dt = 1/30, ghi sau ramp/trước displacement) cho giá trị ghi G-L8-4b từ đứng yên — 2 m → 2,87; 3 m → 3,23; 5 m → 3,56; 10 m jog 3,61/sprint 3,86; 20 m jog 3,57/sprint 4,00; walk 2,00 — và từ đang chạy — jog 5–20 m → 3,59–3,64; sprint 5–20 m → 3,88–4,10 (khớp bảng QC3 từng chữ số ở các ca QC3 đã nêu); lag trên `vAllow` ~0,9–1,2 m/s ở tiếp cận dài; đọc B của `prevDist` cho `None` 25/25 ca; guard decel 5,11 vs thật 4,74 (dist 2 m) / 3,85 (dist 1 m); spread τ 0,03–0,09 s; TURN_RATE v2 70,6 °/s ở 6,5 m/s, 66,7 ở 7, 59,6 ở 8,07.

## CHANGELOG v2 → v3 (sửa theo QC-DRAFT-L8-2.md, verdict PASS — 0 Chặn / 7 Cần sửa / 4 Khuyến nghị; CHƯA implement)

| Finding QC2 | Sửa ở v3 | Mục draft |
|---|---|---|
| M-new-01 (`rampedAvgSpeedClipped` thiếu guard 3 biên: T=0 → NaN; vCap≥vTop + v0=vTop → NaN; v0>vCap sai lặng 2,11 thay vì 5,11; `tFlight` không có ở call site) | Thêm guard vào cả hai hàm (T ≤ 0 → v0; vCap ≥ vTop → không clip; v0 ≥ vCap → decel với TAU_DEC) + ghi rõ `tFlight` tự tính ở call site (`hypot(mLead.x−c.x, mLead.y−c.y)/PASS_SPEED_M_S`); thêm 3 ca test vào T-L8-06a | §6 (code block + bước 3–4), §11 T-L8-06a |
| M-new-02 (hướng lead vẫn đọc `m.vx/m.vy` nhiễm snap — M-01 sửa chưa đủ) | Chọn cách (a) theo QC2 khuyên: §4.5 nhánh snap khôi phục `p.vx/p.vy` về giá trị trước backstop (lưu trước dòng `p.x = clampedX`); cách (b) truyền hướng từ `headingCurr`/`vCurr` ĐÃ BÁC — vì (a) sửa một chỗ, sạch cho mọi reader của `vx` (kể cả reader tương lai), trong khi (b) chỉ vá riêng call site decide và để `vx` nhiễm snap tồn tại cho mọi reader khác; thêm test hướng lead sau snap vào T-L8-06b | §4.5, §6 (bước 1 + ghi chú hướng), §11 T-L8-06b |
| M-new-03 (lập luận effort-split sai: chênh 0,24 s KHÔNG phải "đúng bằng bias làm mịn") | Viết lại đoạn bằng chứng §4.2: bias hệ thống chỉ ~+0,07 s, ±0,24 s là độ rải nhiễu lượng tử hoá; bias trừ như nhau cho cả hai nhóm nên chênh vẫn 0,24 s; chênh hợp lý nhất là selection + nhiễu. Kết luận thiết kế (asymptote vTop) vẫn đứng — chỉ sửa lập luận, không đổi số/cổng. (FIX-QC-L8-1.md §2.2 KHÔNG sửa theo lệnh task — câu "chênh 0,24 s = đúng bias" ở đó được đính chính tại đây và ghi rõ trong FIX-QC-L8-2.md §2) | §4.2 |
| M-new-04 (ngưỡng T-L8-03a quá lỏng: 180° ở sprint ≥ ~1,1 s pass được cả với tham số v1 — 1,23 s) | Siết về ≥ ~2,7 s (dự báo v2: 2,70 s ở 7 m/s; 3,02 s ở 8,07 m/s) + assert trực tiếp `TURN_RATE ≤ ~70 °/s` ở sprint | §8 REQ-L8-03, §11 T-L8-03a |
| M-new-05 (hook đo G-L8-4b chưa định nghĩa đủ: thiếu state `prevDist` + điểm ghi + kỳ vọng 2,83 lệch) | Định nghĩa đủ hook: state debug-only `prevDist` per-player, ghi `vCurr` (sau bước ramp, trước displacement) khi `prevDist ≥ 1,0` và `dist < 1,0`, cập nhật `prevDist = dist` cuối tick, reset cùng run mới; sửa dự báo thành ~2,9–3,1 m/s (2,83 chỉ là giá trị tại đúng dist = 1,0); band giữ nguyên | §9.1 G-L8-4b, §9.3, §11 (metric mới) |
| M-new-06 (G-L8-8 không có REQ nào map tới) | REQ-L8-02 gate → "G-L8-1..4b + G-L8-8 (§9.1)" | §8 REQ-L8-02 |
| M-new-07 (T-L8-02b: "G-L8-4 không đổi" khi tắt vAllow là nói quá) | Sửa wording: "G-L8-4 p50 ở lại trong band [0,25, 0,65]" (không khẳng định "không đổi") | §8 REQ-L8-02/04, §11 T-L8-02b |
| R-new-01 (nhãn bias làm mịn +0,24 s sai bản chất) | Đổi nhãn: phần hệ thống chỉ ~+0,07 s; ±0,24 s là độ rải nhiễu lượng tử hoá. Phân rã band thành "±0,24 (rải nhiễu đo) ± 0,16 (pro/amateur)". Không đổi số cổng nào | §5 (TAU_ACC), §9.1 (ghi chú G-L8-1/2) |
| R-new-02 (trigger reset §4.5 cause-blind: nổ cả trên tick Q-OPEN-1 nếu mover lạ nằm trong caller này) | Ghi chú rõ trong §4.5: điều kiện `trueDisp > 0,35` không phân biệt snap backstop với displacement lớn khác trong cùng caller, kể cả mover Q-OPEN-1; tác động không đáng kể (receiver vừa nhận bóng bị reset `vCurr = 0` ~28 lần/trận rồi tăng tốc lại) — ghi để vòng sau khỏi hiểu nhầm là đã loại trừ được Q-OPEN-1 | §4.5 |
| R-new-03 (số M-08 xấp xỉ tuyến tính; dự báo switch-p50 "~0,5" bỏ sót step sprint→walk) | Sửa số step thành exact (exponential): accel 0,197; jog→walk 0,312; sprint→walk 0,761; dự báo switch p50 thành "≤ ~0,8 (worst case sprint→walk)". Kết luận không đổi (gate ≤ 1,0 vẫn pass) | §9.1 G-L8-8, §9.3 |
| R-new-04 (watch decel-tới-dừng chưa có ngưỡng flag) | Thêm flag: p50 > 4,4 s (tệ hơn baseline) → flag để chẩn đoán decision-layer | §9.2 (watch decel-tới-dừng) |
| Ghi chú nhỏ QC2 (không lập finding riêng) | §10: RNG việt vị `sim.ts:2124` → **`:2243`** (verify bằng grep); §9.3 G-L8-3: t(4,5) nhỏ nhất trong fixture là 0,87 s (pace 17/acc 17), không phải 0,76 s (pace 20 ngoài fixture) — kết luận ~0% không đổi; deadband: điều kiện "vWantEff = vTop" viết dạng so sánh float là mong manh → kiểm tra `effort === 'sprint' && vAllow >= vWant`; deadband rút ngắn t_to_sprint ở đuôi pace thấp (pace 12: 5,00 → ~4,44 s), p50 không đổi | §4.2 (deadband + dự báo), §9.3, §10, §12 R8 |

- Bằng chứng tính lại cho v3 (tính tay + Python, xem FIX-QC-L8-2.md §2): guard T=0/vCap≥vTop/v0>vCap (naive 2,11 vs đúng 5,11 m/s); 180° sprint v2 2,70/3,02 s vs v1 1,23 s; vAllow tại dist 1,27 m = 3,19 m/s, sau 1 tick decel ~3,14 m/s; step exact 0,197/0,312/0,761 m/s; deadband pace 12: t(7,0) 4,98 → ~4,43 s.

## CHANGELOG v1 → v2 (sửa theo QC-DRAFT-L8-1.md, verdict FAIL — 4 Chặn / 8 Cần sửa / 4 Khuyến nghị)

| Finding QC | Sửa ở v2 | Mục draft |
|---|---|---|
| C-01 (G-L8-1 không đạt được, episode jog-cap: t_to_jog ≈ 6,09 s) | Đổi asymptote ramp từ `vWant` (effort cap) sang `vTop` (sprint cap, không phụ thuộc effort) + clip tại `vWantEff`; deadband tuyệt đối 0,05 → tương đối 5% của `vTop`; công thức τ KHÔNG ĐỔI; dự báo p50 mới: t_to_jog 1,10 s, t_to_sprint 2,73 s | §4.2, §5, §9.1, §9.3, §11 T-L8-02a |
| C-02 (G-L8-4/4b không đo giảm tốc; DECEL_MULT=1,9 sai mô hình; vAllow không sửa đuôi 4,4 s) | Bỏ G-L8-4/4b dạng cũ; G-L8-4 mới = t 4,5→2,5 mid-flight [0,25, 0,65] (thật 0,40 s, tính lại từ GSR); G-L8-4b mới = tốc độ lúc cách đích 1 m [2,0, 3,5] m/s (dự báo 2,83); decel-tới-dừng xuống watch (là decision-layer, không phải ramp); DECEL_MULT=1,9 BỎ, thay bằng TAU_DEC=0,25 s hằng số hiệu chuẩn trực tiếp; T-L8-02b ablation thiết kế lại để phân biệt được | §4.2, §5, §9.1, §9.2, §11, §13 Q-OPEN-7 |
| C-03 (snap-reset + sửa peak đặt trong `movePlayer` nơi không bao giờ kích hoạt; chẩn đoán nhiễm peak sai vị trí) | Reset chuyển ra caller sau backstop (`sim.ts:1580`–1582, chỉ khi clamp thật sự đổi x); REQ-L8-07 viết lại: KHÔNG sửa field `peakSpeedInstant` (đã sạch — ghi ở `:729` từ dx,dy pre-clamp, max 9,45); số 40–43 m/s là của script v1 đo từ `p.vx` sau `step()`, không phải của field; sửa bằng test cleanliness + script đo | §3, §4.2 bước 5, §4.5, §7, §8 |
| C-04 (`movePlayer` không phải điểm đổi vị trí duy nhất; backstop không reset) | Liệt kê đủ 5 điểm ghi vị trí; reset state tường minh sau backstop; §4.2 bước 5 sửa thành displacement THẬT (post-clamp); Q-OPEN-1 tách khỏi phạm vi §4.5 | §1, §3, §4.1, §4.2, §4.5 |
| M-01 (coupling đọc `v0` từ `m.vx/m.vy` nhiễm snap) | `v0 = m.vCurr`; export `accelTau(acc)` + `TAU_DEC` hằng số; thêm `rampedAvgSpeedClipped` | §6 |
| M-02 (coupling thiếu phase 2) | Phase 2 ramped đầy đủ: `v1` = tốc độ cuối phase 1, `vAvg2` với τ_acc/τ_dec theo chiều; sai số lượng hóa 0,11 m (đứng yên) / 0,41 m (sprint đang chạy) | §6, §12 R1 |
| M-03 (cap xoay không neo tốc độ thấp; G-L8-6 rỗng) | TURN_MAX=300, TURN_K=2,0 (cap ở 2 m/s = 150 °/s ≈ p99 thật 144); G-L8-6 mới = turn-per-tick p99 ≤ 200 °/s | §4.3, §5, §9.1 |
| M-04 (ma trận gãy: G-L8-9/10/11 không định nghĩa; TEST thiếu) | Định nghĩa G-L8-9/10/11 trong §9.2; đánh lại TEST: T-L8-09 = A/B 3 seed, T-L8-10 = 10 seed, T-L8-11 = QC; thêm T-L8-01b (penalty/wall reset) | §8, §9.2, §11 |
| M-05 (không forward prediction; R3 sai số; neo τ mơ hồ) | Thêm §9.3 bảng dự báo thuận từng cổng; sửa số R3 (0,5 s → 0,67 m sprint/jog, 0,64 m walk; 1 s → 2,38 m / 1,64 m); ghi rõ τ nhắm vào số GSR chưa trừ bias; thêm lưu ý selection bias (báo n kèm p50) | §9.3, §12 R3, §5 |
| M-06 (reselection của coupling chưa phân tích) | Phân rã theo thành phần: jog-run (58,7%) gần như không đổi, sprint-run/moving ~không đổi, đuôi đứng yên rút ngắn; dự báo mean lead 6,1–6,3 m, cổng borderline | §6, §9.3 |
| M-07 (thiếu TEST; T-L8-02b không phân biệt; T-L8-08a review bằng mắt) | Thêm T-L8-00 (fail-check trên control), T-L8-03b (pivot headingCurr=null), diagnostic GK + carrier trong T-L8-09, T-L8-08a/b/c cơ học (golden vWant / nhịp decide / drain) | §8, §11 |
| M-08 (G-L8-8 vế 2 chưa lượng hóa) | Lượng hóa: switch p50 dự báo ≤ ~0,5 (arrival-coincident ~6% < 50%); p99 vế 1: tick |Δv\|>0,5 chỉ ~0,2% (hard-decel tick đầu) | §9.1 G-L8-8, §9.3 |
| R-01 (drain–ramp watch) | Thêm hàng watch `energyEndMean` vào §9.2 (L5c mean 42,1) | §9.2 |
| R-02 (turn-cap ↔ backstop + thứ tự cập nhật state) | Ghi rõ thứ tự: ramp → xoay (dùng vCurr MỚI) → displacement; headingCurr=null gán hWant trước cap; watch `wallBackstopCount` | §4.3, §9.2 |
| R-03 (band cổng từ GSR amateur chưa lý giải định lượng) | Phân rã band: bias làm mịn 0,24 s + pro nhanh hơn ~20% + H2 chậm | §9.1 (ghi chú band) |
| R-04 (wording §0 "0 occurrence") | Viết rõ "0 occurrence liên quan tới profile tăng tốc" + chú thích "tier" có xuất hiện ở ngữ cảnh khác | §0 |

- Bằng chứng tính lại cho v2: `gsr-midflight-decel.py` (decel 4,5→2,5 thật p50 0,40 s, n=1111, cùng episode set với decel-to-walk đã verify; 4,5→3,0 p50 0,04 s bị LOẠI vì nhiễu — xem FIX-QC-L8-1.md) + `gsr-effort-split.py` (t(4,5) jog-only p50 1,24 s vs sprint p50 1,00 s — đường cong tăng tốc không phụ thuộc effort đích, ủng hộ asymptote vTop) + bảng tính tay trong FIX-QC-L8-1.md §2.

## §0. Đính chính lineage (đọc code + đo, không đọc lại trí nhớ)

File lineage §2, hàng S-12, và "Bài học 2" (dòng ~749–751) ghi: *"Sakura đã có 4-tier profile từ 2024 + ramp tăng tốc (top 5 mượn từ FC 27)"* và *"Sakura đã có ramp tăng tốc tách khỏi tốc độ tối đa"*.

**SAI — bằng chứng:**

1. Code: `engine/src/sim.ts` `movePlayer` (~696–740) set tốc độ = công thức cap theo effort **ngay trong 1 tick**, không có state vận tốc, không có ramp, không có tier nào. Grep toàn `engine/src/`: 0 occurrence liên quan tới profile tăng tốc (chỉ có `acceleration` là attribute FM đầu vào, chưa từng dùng để tính tốc độ). — Chú thích (R-04): từ "tier" vẫn xuất hiện trong code ở ngữ cảnh khác (`delta_tier2` ở `stats-pipeline.ts`, two-tier shooting, comment `team-roles.ts`); câu trên chỉ khẳng định không có tier/profile **tăng tốc**, không khẳng định từ "tier" không xuất hiện ở đâu.
2. File so sánh FC27 §2.4 ghi ĐÚNG: *"Effort chỉ có 3 nấc rời rạc (walk/jog/sprint), KHÔNG có ramp tăng tốc — tốc độ đạt ngay trong 1 tick."*
3. Baseline giai đoạn 1 đo được: t_to_jog p50 = t_to_sprint p50 = **0,067 s (2 tick)**; 65,7% episode đạt jog trong ≤ 0,1 s — đó là bật/tắt, không phải ramp.
4. Cái "4-tier profile từ 2024" không có dấu vết nào trong code hiện tại (không file, không test, không hằng số). Có thể là kế hoạch cũ chưa từng implement, hoặc đã mất trong một lần đổi tầng — theo luật lineage (Bài học 5 / eFootball 2022) thì ghi rõ là **đã mất / chưa từng có trong code hiện tại**, không ghi là "đã có".

→ **Hành động:** parent chuyển đính chính này sang chat UI Game (chủ file lineage) để sửa hàng S-12 + Bài học 2. Draft L8 này xây ramp **từ số 0**, không "giữ profile hiện tại" (vì không có gì để giữ).

## §1. Chuỗi định nghĩa (entities → thought → definitions → conditions → actions → validation → status)

- **Entities:** cầu thủ (22, có FM attributes pace/acceleration/strength), `movePlayer` (điểm duy nhất đổi vị trí **do di chuyển** — 4 điểm placement/snap còn lại xem bảng §3), `assignEffort` (quyết effort mục tiêu mỗi tick), `decide()` (quyết chuyền/sút mỗi 90 tick), `computeLeadPoint` (dự đoán điểm đến), backstop snaps (AMEND-D), restart placements (kickoff/penalty/wall).
- **Thought:** tốc độ tối đa đã đúng tầm (peakClean 8,34 vs thật 9,15 m/s) nhưng đường cong sai: lên tức thì, xuống lê thê, xoay đảo hướng 1 tick. Cái thiếu là **trạng thái vận tốc có nhớ** (GRF velocity states) + **đường cong tăng tốc tách khỏi cap**.
- **Definitions:** `vWant` = tốc độ cap theo công thức pace×energy×effort hiện tại (KHÔNG ĐỔI). `vTop` = tốc độ cap sprint của cầu thủ (pace×energy×1,8) — asymptote của đường cong tăng tốc, **không phụ thuộc effort hiện tại**. `vCurr` = tốc độ vô hướng hiện tại của cầu thủ (state mới, ≥ 0). `headingCurr` = hướng chạy hiện tại (state mới). Ramp = `vCurr` tiến về `vTop` theo exponential approach với hằng số thời gian τ (từ FM acceleration), rồi clip tại `vWantEff`. Xoay = `headingCurr` xoay về hướng đích tối đa `turnRate(vCurr)` °/s.
- **Conditions:** ramp chỉ đổi CÁCH ĐẠT tốc độ, không đổi cap; lead projection phải dùng tốc độ trung bình có ramp (không thì NOT_REACHED vỡ); snap tick reset state (snap không phải chuyển động thật).
- **Actions:** §4 (thiết kế) + §8 (ma trận).
- **Validation:** cổng §9 — A/B 3 seed (rồi 10 seed nếu pass) + suite + đo lại bằng chính script baseline v2/v2b.
- **Status:** ☐ Not done (draft v4, chờ QC vòng 4 hẹp C-3-01 + M3-01 + M3-02 + R3-01→05, chưa implement).

## §2. Nguồn (chỉ lấy nguyên tắc, không lấy số EA — EA không công bố số m/s)

| Nguồn | Lấy gì | Không lấy gì |
|---|---|---|
| FC27 §2.4 AcceleRATE (FIFA 23 → FC 24 2.0 → FC 26 về 3 loại) | Nguyên tắc: profile tăng tốc TÁCH KHỎI tốc độ tối đa; 2 cầu thủ cùng pace chạy khác nhau | Nhãn Explosive/Controlled/Lengthy làm tier; ngưỡng Lengthy (Str≥65, Acc≥55, Str−Agi≥14, H≥174 cm — thang EA 0–99, không map sang FM 1–20); ngưỡng Explosive (nguồn thứ cấp, chưa đối chiếu Pitch Notes gốc) |
| FC27 bài học "profile lấn pace là lỗi" (Live Tuning #2 10/2022 + Title Update #4) | Bất biến: τ KHÔNG BAO GIỜ đổi `vWant` (cap pace) — chỉ đổi cách tiếp cận | — |
| Lineage S-12 + Bài học 2 | Chân lý "tăng tốc ≠ tốc độ tối đa"; đo bằng **thời gian đạt peak speed** | Câu "Sakura đã có ramp" (sai — xem §0) |
| GRF / League-Soccer `velocitystate.hpp` + `humanspeed.hpp` (trên disk) | Velocity states có ngưỡng chuyển có trễ (1,8 / 4,4 / 6,2 m/s); HumanSpeed SlowDribble 3,0 / Run 4,8 / Sprint 7,0 m/s; sprint giữ tới khi có lệnh dừng (sticky) | Ngưỡng số GRF nguyên si (đó là hằng số game khác; L8 hiệu chuẩn bằng GSR của mình) |
| FC27 §2.4 "Authentic 2.0 nặng hơn, deceleration nhanh hơn" (FC 26) | Decel nhanh hơn accel (tỉ lệ lấy từ GSR — xem §5, TAU_DEC hiệu chuẩn trực tiếp, không qua tỉ lệ) | Số °/s hay m/s² của EA (BLANK) |
| SoccerTrack GSR thật (BASELINE-L8 §4 + tính lại v2 trong FIX-QC-L8-1.md) | Mọi hằng số PROVISIONAL §5 + mọi cổng §9 | — |

## §3. Hiện trạng code (đã đọc, có số dòng — implementer đối chiếu lại trước khi sửa)

Vị trí cầu thủ bị ghi ở **5 chỗ** trong `engine/src/sim.ts` (grep toàn `engine/src/` — không file nào khác ghi `p.x/p.y`):

| # | Điểm ghi | Dòng | Bản chất |
|---|---|---|---|
| 1 | `movePlayer` — displacement | `:717–718` | Điểm duy nhất đổi vị trí **do di chuyển**; displacement bị cap bởi speed (tối đa pace 20 → 0,315 m/tick); `p.vx = dx × 30` từ dx **pre-clamp biên sân** (`:721`) |
| 2 | Kickoff placement | `:1074–1077` | Đặt lại đội hình + `vx = vy = 0` |
| 3 | **Backstop clamp** | `:1578–1580` | Clamp `p.x` về vạch việt vị + `vx` tính lại từ `preX` — điểm duy nhất đổi vị trí **trong lúc chơi** ngoài `movePlayer` (wallBackstop 2.966 + retreatBackstop 170 / trận, seed 42) |
| 4 | Penalty setup | `:2992–3004` | Đẩy cầu thủ khỏi vòng cấm + `vx = vy = 0` |
| 5 | Wall setup | `:3191–3194` | Đặt vị trí hàng rào + `vx = vy = 0` |

- `movePlayer` (~696–740): `speed = (0.073 + pace/20 × 0.102) × energyFactor × effortMult` (sprint 1,8 / jog 1 / walk 0,45); không state, không ramp. Cả loop non-carrier (`:1557`) và carrier dribble (`:1704`) đều qua đây → implement ramp TẠI ĐÂY, một chỗ — **nhưng reset state phải làm ở cả 5 điểm (§4.1 + §4.5), không chỉ ở đây**.
- `assignEffort` (`sim.ts` ~820): gán effort mỗi tick theo carrier/press/loose-ball/corner/flight/run/anchor. **KHÔNG ĐỔI** — ramp chỉ làm mịn execution, không đổi luật chọn effort. Switch ~1.268 lần/cầu thủ/trận; |Δv| tại switch p50 2,29 m/s (baseline).
- `decide()` mỗi 90 tick (3 s, `sim.ts:1882`): **KHÔNG ĐỔI** nhịp. Ramp state tồn tại xuyên decide cycle.
- `engine/src/pass.ts` `jogSpeedMS/sprintSpeedMS` (:49–58): cùng công thức movePlayer, đơn vị m/s. `computeLeadPoint` (:224–...) + `unreachableLeadDiscount` dùng tốc độ tức thì làm tốc độ "sẽ thực thi" → **phải coupling với ramp** (§6), nếu không lead tính xa hơn thực tế.
- `peakSpeedInstant` (Stage K, `sim.ts` ~723–730 + `playerMetrics`): ghi ở `:729` từ `dx,dy` **pre-clamp trong `movePlayer`**, max 9,45 m/s — **field này ĐÃ SẠCH, không nhiễm snap** (xem §7). Số "median 40–43 m/s" mà draft v1 trích là số của **script v1 đo từ `p.vx/p.vy` sau `step()`** (BASELINE §2.1: `vx` bị tính lại sau backstop clamp, tới 593 m/s), không phải của field — v1 không sửa field.
- Backstop snaps (AMEND-D, `sim.ts` ~1574–1582): snap (a) 52/trận (seed 42), tới 19,8 m/tick. Restart placements: snap (b) 75/trận (seed 42), tới 58 m. Cả hai đều **KHÔNG PHẢI chuyển động** → ramp state phải reset ở đó (§4.1 + §4.5).
- Carrier được `movePlayer` 1 lần/tick (`:1704`; loop `:1184` bỏ qua carrier), non-carrier 1 lần/tick (`:1557`) → mỗi cầu thủ đúng 1 ramp-step/tick. (Ngoại lệ duy nhất đã biết: xem Q-OPEN-1 — mover chưa biết, **không** nằm trong phạm vi reset §4.5.)
- FM attributes trong fixture (`engine/fixtures-mu-vs-arsenal.json`): **có** `acceleration` (12–17, mean 14,1), `strength`, `pace` (10–17). **KHÔNG CÓ** `agility`, `balance` → mọi công thức cần agility/balance là **BLANK, không proxy bằng chỉ số khác** (luật ba: thiếu = BLANK). Turn rate trong L8 là hàm thuần của tốc độ, không dùng attribute.

## §4. Thiết kế (implementer làm theo được)

### 4.1 State mới (per-player, trong `SimPlayer`)

```ts
vCurr: number;            // tốc độ vô hướng hiện tại (m/s), init 0
headingCurr: number | null; // hướng chạy hiện tại (rad), init null
prevDist: number;         // (M3-01, debug-only, chỉ phục vụ hook đo G-L8-4b — KHÔNG ảnh hưởng logic chơi) dist đầu tick của tick trước; init = dist ở tick đầu của run; reset cùng run mới
```

- Init ở chỗ tạo player (`sim.ts` ~424/429, cả home + away).
- Reset `vCurr = 0, headingCurr = null` cùng chỗ reset `vx = 0`: kickoff (`:1074`), penalty setup (`:2992`), wall setup (`:3193`). (Placement = bắt đầu từ đứng yên — đúng vật lý.)
- Reset sau backstop clamp: xem §4.5 (không phải §4.1 — backstop nằm trong lúc chơi, không phải placement).
- Snapshot/timeline exporter KHÔNG cần thêm field (tốc độ hiển thị suy từ vị trí — ramp tự hiện ra).

### 4.2 Ramp tốc độ — exponential approach về `vTop`, clip tại `vWantEff` (KHÔNG phải gia tốc hằng số, KHÔNG phải exponential về effort cap)

**Thay đổi cốt lõi so với v1 (C-01):** v1 cho `vCurr` tiệm cận `vWant` (effort cap) — với episode jog-cap, `vWant` = 4,5 = đúng ngưỡng đo t_to_jog, nên exponential không bao giờ chạm đích và deadband tuyệt đối 0,05 cho t_to_jog ≈ 4,5τ ≈ 6,09 s. **v2 cho `vCurr` tiệm cận `vTop` (sprint cap của chính cầu thủ đó, không phụ thuộc effort), rồi clip tại `vWantEff`.** Cầu thủ jog-cap vượt ngưỡng 4,5 trong thời gian hữu hạn vì đường cong của họ vẫn đang đi lên về phía 8,1 — đúng như thật: cầu thủ thật vượt 4,5 trong lúc đang tăng tốc về phía peak 5,21 (median), không phải tiệm cận 4,5.

Bằng chứng đường cong không phụ thuộc effort đích (tính lại từ GSR thô, `gsr-effort-split.py`, cùng định nghĩa episode với script đã verify): t(4,5) ở episode jog-only (peak 4,5–7,0) p50 = **1,24 s** (n=669), ở episode sprint (peak ≥ 7,0) p50 = **1,00 s** (n=154) — chênh 0,24 s. **Chênh này KHÔNG phải "đúng bằng bias làm mịn"** (v2 viết sai — xem M-new-03): (1) bias làm mịn áp dụng như nhau cho cả hai nhóm — trừ cùng một lượng khỏi cả hai thì chênh vẫn là 0,24 s (1,00 vs 0,76), hai nhóm không "trùng nhau sau khi trừ bias"; (2) con số +0,24 s bản thân nó cũng không phải bias hệ thống: mô phỏng kiểm chứng của QC vòng 2 (đường cong exponential thật vTop = 8,07, τ = 1,35 → lượng tử hoá lưới 1,05 m → sai phân trung tâm ±6 frame, đo đúng định nghĩa episode) cho **bias hệ thống chỉ ~+0,07 s** (không lượng tử hoá: đo được 1,080 s vs thật 1,015 s); với lượng tử hoá, trung bình qua 11 pha lưới là **1,015 s (bias ~0,00)**, độ rải **0,76–1,24 s** — tức ±0,24 s là **độ rải nhiễu lượng tử hoá**, không phải bias hệ thống. Chênh 0,24 s giữa hai nhóm hợp lý nhất là **selection** (episode sprint chọn cầu thủ tăng tốc nhanh hơn / pace cao hơn) **+ nhiễu**. Kết luận thiết kế vẫn đứng — trên toán (v1 chứng minh không đạt được, v2 chứng minh đạt được cổng) + trên số (hai nhóm gần nhau: 1,24 vs 1,00, p90 2,94/2,44 chồng lấp lớn): một đường cong tăng tốc duy nhất cho mọi effort, effort chỉ đặt cap — chính là thiết kế v2. (Đính chính tương ứng cho câu "chênh 0,24 s = đúng bias" trong FIX-QC-L8-1.md §2.2 — file đó không sửa theo lệnh task, đính chính ghi trong FIX-QC-L8-2.md §2.)

Trong `movePlayer`, TRƯỚC khi tính displacement:

1. `vWant` = công thức hiện tại (pace × energyFactor × effortMult) — **không đổi công thức, không đổi cap**. `vTop` = công thức sprint cap cùng pace/energy (`effortMult` = 1,8) — **không phải hằng số mới, chỉ là `vWant` khi effort = sprint**.
2. **Arrival braking (phanh đón đầu):** `dist` = khoảng cách tới target; `vAllow = sqrt(2 × ABRAKE × dist)` (`dist = 0` → 0); `vWantEff = min(vWant, vAllow)`.
   - **`prevDist` (M3-01):** `prevDist` lưu **`dist` đầu tick** — tức biến `dist` đã tính ở bước này — **không** tính lại sau displacement. Cập nhật `prevDist = dist` (đầu tick) ở cuối `movePlayer`, sau khi hook G-L8-4b (§9.1) đã xét xong tick đó. Khi run mới bắt đầu, `prevDist` reset về `dist` ở tick đầu của run và hook không ghi ở tick đổi run (target của run mới khác target run cũ nên so sánh xuyên run là vô nghĩa — hook chỉ xét khi run không đổi giữa hai tick liên tiếp).
   - Lý do (đã sửa theo C-02): vAllow KHÔNG sửa được đuôi decel-tới-dừng 4,4 s (đuôi đó là thời gian đi bộ tới đích — vAllow chỉ rút quãng 2,5 m cuối từ 1,25 s xuống 1,12 s; xem §9.2 watch + §13 Q-OPEN-7). Vai trò thật của vAllow là **giới hạn tốc độ lúc tới đích** — đo bằng cổng mới G-L8-4b (tốc độ lúc cách đích 1 m), không phải bằng decel-tới-dừng.
3. **Tăng tốc** (`vWantEff > vCurr`): `vCurr += (vTop − vCurr) × (1 − e^{−dt/τ_acc})`, `τ_acc = TAU_ACC(p) = 2,2 − 0,06 × acceleration` (KHÔNG ĐỔI so với v1 — xem §5 vì sao công thức này sống sót); `dt = 1/30`. Sau đó clip: `vCurr = min(vCurr, vWantEff)`.
   - **Giảm tốc** (`vWantEff < vCurr`): `vCurr += (vWantEff − vCurr) × (1 − e^{−dt/TAU_DEC})`, `TAU_DEC = 0,25 s` (hằng số mới — xem §5; DECEL_MULT=1,9 của v1 đã BỎ).
   - **Deadband tương đối:** chỉ trong nhánh tăng tốc và khi effort = sprint: nếu `|vCurr − vTop| < 0,05 × vTop` thì `vCurr = vTop`. Điều kiện "effort = sprint" kiểm tra bằng `effort === 'sprint' && vAllow >= vWant` — KHÔNG viết dạng so sánh bằng float `vWantEff = vTop` (mong manh theo bit float). (Không áp deadband ở nhánh giảm tốc — `vCurr` đang giảm từ dưới `vTop` xuống có thể lọt vào vùng deadband và bị snap NGƯỢC lên `vTop`. Với jog/walk, clip ở trên đã cho "đã tới" hữu hạn nên deadband không can thiệp.)
   - Hệ quả deadband ở đuôi phân phối (không ảnh hưởng p50): deadband không ảnh hưởng t_to_jog (ngưỡng snap 0,95×vTop ≥ 6,37 > 4,5 với mọi pace trong fixture) và không ảnh hưởng p50 t_to_sprint (snap ở 7,67 > 7,0 với vTop 8,07); nhưng với cầu thủ vTop thấp, deadband rút ngắn t_to_sprint đo được ở đuôi: pace 12 (vTop 7,25, snap ở 6,89 < 7,0) → t(7,0) đo được ≈ **4,44 s** thay vì 5,00 s như công thức thuần — xem §9.3/§12 R8.
4. Sau khi tính displacement (logic cap hiện tại giữ nguyên), đặt `vCurr` = **displacement THẬT đã đạt được / dt** — tức `hypot(p.x − x0, p.y − y0) × 30` với `(x0, y0)` là vị trí trước `movePlayer` (sau pitch clamp `:720–721`), KHÔNG phải `hypot(dx, dy)` pre-clamp. (C-04: trên tick có clamp biên sân, `dx,dy` pre-clamp overstated tốc độ thật; trên tick backstop, giá trị này còn bị caller ghi đè theo §4.5.)
   - Hệ quả: `vx,vy = displacement × 30` (dòng hiện tại) tự động thành thật — trên tick backstop, `vx` bị tính lại ở `:1578–1580` nhưng nhánh snap của §4.5 khôi phục lại giá trị pre-backstop (M-new-02), nên `vx` không còn nhiễm snap ở bất kỳ nhánh nào; dù vậy coupling magnitude vẫn KHÔNG đọc `vx` (v0 = `m.vCurr`, xem §6 bước 1) — chỉ hướng lead đọc `(m.vx, m.vy)`, nay đã sạch nhờ khôi phục ở §4.5.

**Dự báo (tính lại — xem FIX-QC-L8-1.md §2, pace 15 / acc 14,1 / vTop 8,07):** t(4,5) = −τ·ln(1−4,5/8,07) = 0,81τ ≈ **1,10 s** ∈ G-L8-1 [0,8, 1,6]; t(7,0) = −τ·ln(1−7/8,07) = 2,02τ ≈ **2,73 s** ∈ G-L8-2 [2,0, 4,0]. Dải theo pace/acc fixture: t(4,5) 0,87–1,44 s (pace 17/acc 17 → pace 12/acc 12); t(7,0) 1,97–5,00 s ở hai cực theo công thức thuần — nhưng cực pace 12 đo được ≈ **4,44 s** do deadband snap ở 6,89 < 7,0 (xem ngay trên) — cổng chỉ đặt trên **p50** (dân số episode tập trung ở pace/acc giữa), hai cực là đuôi phân phối, không phải fail (xem §9.3 + §12 R8).

**Vì sao exponential, không phải tuyến tính:** baseline chứng minh tuyến tính cho tỉ lệ t_sprint/t_jog = 1,56×, thật là 2,5×; exponential về đích sprint 8,1 m/s cho 2,46× ≈ thật (BASELINE §6.1) — luận chứng này giữ nguyên trong v2 vì asymptote v2 CHÍNH LÀ sprint cap (v1 sai ở chỗ dùng effort cap làm asymptote, không sai ở dạng exponential).

**Vì sao không chia tier:** τ liên tục theo FM acceleration (12–17 → τ 1,48–1,18 s). Không có tier Explosive/Controlled/Lengthy, không ngưỡng cắt. "Profile" = chính phân phối τ.

### 4.3 Xoay — cap tốc độ xoay theo tốc độ chạy

Thứ tự cập nhật trong một tick (R-02 — ghi rõ để implementer khỏi tự chọn): **(1)** ramp tốc độ (§4.2) → `vCurr` mới; **(2)** xoay dùng `vCurr` MỚI; **(3)** displacement đi theo `headingCurr`.

1. Hướng đích `hWant = atan2(ty − p.y, tx − p.x)` (nếu `dist > 1e−9`).
2. Nếu `headingCurr = null` (tick đầu tiên sau reset): `headingCurr = hWant` (chưa có hướng chạy — gán thẳng, chưa áp cap).
3. Nếu `vCurr < 0,5` m/s: `headingCurr = hWant` (xoay tại chỗ khi đứng/chậm — pivot tự do).
4. Ngược lại: xoay `headingCurr` về `hWant` tối đa `TURN_RATE(vCurr) × dt`, với `TURN_RATE(v) = TURN_MAX / (1 + v / TURN_K)` (§5: TURN_MAX = 300 °/s, TURN_K = 2,0 m/s → ở 2 m/s: 150; 4,5: 92; 7: 67; 8,5: 57 °/s).
5. Displacement đi theo `headingCurr` (không phải thẳng tới target): `dx = vCurr × dt × cos(headingCurr)`, rồi cap bởi `dist` như hiện tại (không overshoot đích).
   - Lưu ý: khi heading chưa kịp xoay, cầu thủ chạy chệch hướng đích rồi cong dần vào — đúng hành vi "chạy cong" (FC27 curve-in) ở mức cơ học; không cần code cong riêng.
   - Tương tác backstop (R-02): chạy cong có thể làm run cắt vạch việt vị khác trước — `wallBackstopCount` baseline trung bình 2.734/trận (2.966/2.428/2.809) được watch ở §9.2, không đặt cổng; offsides/RS đã có cổng hồi quy cap.

### 4.4 Mệt mỏi, chấn thương, GK, carrier — không trường hợp đặc biệt

- `energyFactor` đã nằm trong `vWant` và `vTop` (giữ nguyên). **τ KHÔNG nhân thêm hệ số mệt mỏi trong L8 v1** — GSR đo chỉ có H1 10 phút, không có số H1-vs-H2 để hiệu chuẩn → BLANK, để vòng sau đo full-match GSR rồi mới thêm (ghi rõ trong code comment là BLANK, không bịa hệ số).
- Injured: `assignEffort` đã bắt jog; ramp áp dụng bình thường.
- GK, carrier, mọi role: cùng một `movePlayer`, cùng ramp. Rủi ro GK tới chậm → save% — cổng hồi quy §9.2 watches + diagnostic GK trong T-L8-09 (M-07b).
- **Không middle gear riêng:** ramp tự tạo ra middle gear (cầu thủ đi qua mọi tốc độ trung gian). Không thêm nấc effort thứ 4.

### 4.5 Snap tick — reset state tại đúng nơi snap sinh ra (C-03 + C-04)

Quy tắc v1 ("trong `movePlayer`, nếu `displacement > 0,35` thì reset") là **dead code**: displacement trong `movePlayer` bị cap ≤ 0,315 m/tick nên điều kiện không bao giờ thỏa; snap backstop được tạo SAU khi `movePlayer` trả về (`sim.ts:1578–1580`). v2 đặt reset ở đúng nơi:

- **Trong caller non-carrier, ngay sau backstop clamp (`sim.ts:1578–1580`, chỉ khi `clampedX !== p.x` — tức clamp thật sự đổi vị trí):**
  - Trước dòng `p.x = clampedX`, lưu lại vận tốc locomotion mà `movePlayer` vừa gán: `preVx = p.vx; preVy = p.vy;` (giá trị `dx×30` từ displacement, chưa nhiễm snap).
  - Tính displacement thật của tick: `trueDisp = hypot(p.x − preX, p.y − preY)` (vị trí sau clamp trừ vị trí đầu tick — `preX/preY` đã có sẵn trong caller).
  - Nếu `trueDisp > SNAP_M` (0,35 m): đây là snap → `vCurr = 0; headingCurr = null` (snap không phải chuyển động; tick sau tăng tốc lại từ 0). **Đồng thời khôi phục `p.vx = preVx; p.vy = preVy`** (M-new-02, cách (a) — QC2 khuyên dùng): `vx/vy` sau backstop vốn bị tính lại thành `(p.x − preX) × 30`, tới 593 m/s theo hướng ≈ ±x thuần — `decide()` chạy sau movement loop trong cùng tick (`sim.ts:1882`) và `computeLeadPoint` (`pass.ts:249–257`) lấy **hướng** lead từ `(rvx, rvy)` (chỉ fallback `runDir` khi `speedNow ≤ 1e-9`), nên decide ở đúng tick snap sẽ đọc hướng lead nhiễm snap (~0,6 lần/trận, 1 candidate/lần — nhỏ nhưng là đúng kênh nhiễm mà M-01 sinh ra để diệt). Khôi phục ở đây sửa một chỗ, sạch cho **mọi** reader của `vx` (kể cả reader tương lai), thay vì cách (b) — truyền hướng từ `(cos(m.headingCurr)·m.vCurr, sin(m.headingCurr)·m.vCurr)` riêng ở call site decide — chỉ vá một call site và để `vx` nhiễm snap tồn tại cho mọi reader khác. Cách (b) ĐÃ BÁC.
  - Nếu `trueDisp ≤ SNAP_M` (clamp nhỏ — phần lớn trong ~2.734 wallBackstop/trận): KHÔNG reset — mà ghi đè state theo chuyển động thật: `vCurr = trueDisp × 30`; `headingCurr = atan2(p.y − preY, p.x − preX)` nếu `trueDisp > 1e−9`. (C-04: `vCurr` ở §4.2 bước 4 chỉ là pre-backstop; caller phải hiệu chỉnh lại bằng displacement thật.) `vx/vy` ở nhánh này giữ giá trị caller đã tính lại từ displacement thật (`:1579–1580`) — đúng hướng chạy, không cần khôi phục.
- **Lưu ý cho implementer (R3-02):** comment code cũ ngay trên khối backstop (`sim.ts:1570–1571`: *"vx,vy are recomputed from the CLAMPED displacement, so the next tick's lead projection sees the position the player actually reached"*) sẽ **sai** sau khi áp cách (a) — `vx/vy` sau snap sẽ là giá trị pre-backstop (locomotion), không phải clamped displacement; vị trí thì vẫn là clamped. Khi sửa code phải cập nhật comment đó cho khớp (ghi rõ `vx/vy` khôi phục về locomotion, vị trí giữ clamped). Đã kiểm (QC3 §2 R3-02): khôi phục `preVx` không làm sai `vCurr` ở tick sau snap — nhánh snap gán `vCurr = 0` sau bước 4 §4.2 trong cùng tick, tick sau `movePlayer` ramp lại từ 0 và ghi đè `vx/vy` bằng displacement mới; `vx` khôi phục chỉ sống đúng 1 tick tới `decide()` cùng tick, đúng mục đích.
- **Lưu ý cause-blind (R-new-02):** điều kiện duy nhất của quy tắc này là `trueDisp > 0,35` trong caller non-carrier — nó **không phân biệt** snap backstop với bất kỳ displacement lớn nào khác trong cùng caller, kể cả mover chưa biết của Q-OPEN-1 (0,5 m/tick, 28 lần/trận). Tuyên bố "Q-OPEN-1 KHÔNG nằm trong phạm vi §4.5" đúng về ý đồ nhưng cơ chế như viết không thực thi được sự phân biệt đó. Tác động không đáng kể (receiver vừa nhận bóng bị reset `vCurr = 0` ~28 lần/trận rồi tăng tốc lại) — ghi rõ ở đây để vòng sau khỏi hiểu nhầm là đã loại trừ được Q-OPEN-1.
- Restart placements đã reset ở §4.1 (belt and braces — cùng chỗ `vx = 0`).
- **Q-OPEN-1 KHÔNG nằm trong phạm vi quy tắc này.** Mover của 28 tick receiver/trận còn chưa biết là gì thì không thể tuyên bố bao phủ — §4.5 v1 tuyên bố bao cả "(other) Q-OPEN-1" là sai, v2 rút lại. Q-OPEN-1 ở lại §13 chờ instrumented run; baseline đã loại các tick đó (disp > 0,35) nên cổng không bị ảnh hưởng.
- Hệ quả cố ý (conservative): sau backstop snap, receiver tăng tốc lại từ 0 → có thể tới lead muộn hơn → NOT_REACHED là cổng watch (§9.2, dung sai +2). Nếu A/B cho thấy NOT_REACHED vỡ vì quy tắc này, phương án thay thế đã ghi sẵn: giữ `vCurr` trước snap (không reset) — nhưng phương án đó phải qua vòng riêng, không tự đổi trong lúc implement.

### 4.6 Không đụng tới (trong `movePlayer` và xung quanh)

- Công thức `vWant`, `effortMult`, `energyFactor`, thứ tự `assignEffort` → target, `decide()` 90 tick, `currentRun`/run generation, wall/retreat clamp + backstop, restart placements (chỉ thêm reset state §4.1/§4.5), `drain` (theo effort — effort không đổi nên drain không đổi; lưu ý: drain theo effort label, không theo `vCurr` — cầu thủ đang ramp lên sprint vẫn tốn drain sprint; đó là hành vi hiện tại, không đổi trong vòng này; watch `energyEndMean` ở §9.2 theo R-01).

## §5. Hằng số PROVISIONAL (nguồn ghi sau mỗi hằng số — hiệu chuẩn trong lúc implement, không coi là chân lý)

| Hằng số | Giá trị PROVISIONAL | Nguồn / cách suy ra |
|---|---|---|
| `TAU_ACC(acc) = 2,2 − 0,06 × acc` (s; acc = FM acceleration 1–20) | acc 12 → 1,48; 14,1 (mean fixture) → 1,35; 17 → 1,18 | **Giữ nguyên công thức v1 — vì hiệu chuẩn §6.1 baseline thực ra là hiệu chuẩn cho asymptote = SPRINT cap, không phải effort cap:** t_to_jog 1,2 s = 0,81τ → τ ≈ 1,48; t_to_sprint 3,0 s = 2,0τ → τ ≈ 1,5. **Nhãn bias đã sửa theo R-new-01 (v2 ghi sai "bias làm mịn +0,24 s"):** phần hệ thống của làm mịn chỉ ~+0,07 s; ±0,24 s là **độ rải nhiễu lượng tử hoá**, không phải bias hệ thống (mô phỏng QC vòng 2 — xem §4.2 M-new-03). Công thức nhắm vào **số GSR thô chưa hiệu chỉnh** (1,2 / 3,0 s) — dự báo v2 t_to_jog 1,10 s thấp hơn số đã-trừ-bias-hệ-thống (1,13 s) 0,03 s (v3 ghi "nằm giữa 1,13 và 1,2" là sai — 1,10 < 1,13; R3-03); t_to_sprint 2,73 s ≈ số đã-trừ-bias-hệ-thống (2,93 s) trong sai số nhiễu đo. Chênh 0,03–0,09 s τ tương đương chênh ~0,07 s t_to_jog — nhỏ so với band cổng (v3 ghi 0,15–0,28 s τ / 0,12–0,23 s t_to_jog là số tính bằng bias cũ 0,24 s; R3-03). Hệ số 0,06/s trên thang FM là chọn để τ trải 1,18–1,48 trên dải acc fixture 12–17 — **chưa hiệu chuẩn theo từng mức acc** (GSR không gắn được episode với từng cầu thủ FM — BLANK); implement phải fit τ theo pace/acc band rồi báo. |
| `TAU_DEC = 0,25 s` (hằng số, không phụ thuộc acc trong v1) | t 4,5→2,5 = 1,609 × 0,25 = **0,40 s** | **MỚI, thay DECEL_MULT=1,9 (BỎ — xem dưới).** Hiệu chuẩn TRỰC TIẾP trên metric mid-flight mới: thật 4,5→2,5 p50 = 0,40 s (tính lại từ GSR thô, `gsr-midflight-decel.py`, n=1111, cùng episode set với decel-to-walk đã verify) → τ_dec = 0,40/1,609 = 0,249 ≈ 0,25. Phụ thuộc acc của decel là BLANK trong v1 (cùng lý do như τ_acc). |
| `DECEL_MULT = 1,9` | **BỎ** | v1 suy tỉ lệ 0,64/1,2 = 1,875 từ hai quá trình khác nhau (decel-to-walk thật vs accel-to-jog thật, lại so với số engine đã nhiễm arrival) rồi áp vào τ_dec — không hợp lệ (C-02). Thay bằng TAU_DEC hiệu chuẩn trực tiếp ở trên. Không dùng tỉ lệ τ_acc/τ_dec làm hằng số nữa. |
| `ABRAKE = 4,0 m/s²` | vAllow = √(2·4·dist) | PROVISIONAL thuần — chưa có số đo trực tiếp (khoảng phanh thật chưa đo); kiểm chứng bằng cổng MỚI G-L8-4b (tốc độ lúc cách đích 1 m — kỳ vọng đo được **~2,9 (tiếp cận ≤ 3 m) tới ~3,6 (jog dài) / ~3,9–4,1 (sprint dài); walk ~2,0**, KHÔNG phải ~2,9–3,1 của v3: v3 giả định `vCurr` bước vào tick ghi bằng `vAllow` tại đầu tick — sai, `vCurr` lag trên `vAllow` ~0,9–1,2 m/s ở tiếp cận dài vì `vAllow` rơi liên tục còn tracker bậc nhất TAU_DEC = 0,25 s không đuổi kịp; xem §9.1 C-3-01 + mô phỏng `sim-g-l8-4b-v4.py`), không phải bằng decel-tới-dừng. Từ 4,5 m/s: quãng phanh 2,5 m. **Dòng tương đương ABRAKE ∈ [2,0, 6,1] của v3 BỊ XOÁ** (đồng nhất giá trị ghi với `vAllow` tại dist = 1,0, bỏ qua lag — sau khi trừ lag, band [2,0, 4,2] chỉ còn tương đương ABRAKE trong dải rộng ~[0,2, 5,5] tuỳ lag giả định, tức median G-L8-4b một mình không hiệu chuẩn được ABRAKE). |
| `TURN_MAX = 300 °/s`, `TURN_K = 2,0 m/s` | TURN_RATE(v) = 300/(1+v/2) | **Đổi từ v1 (540/3,0).** Neo: cap ở 2 m/s = 150 °/s ≈ turn 0,5 s p99 thật 144 °/s (neo duy nhất có số thật); cap giảm dần theo tốc độ: 92 ở 4,5; 67 ở 7; 57 ở 8,5. Band 2–4,5 m/s chiếm 4,76M/5,51M tick turn — v1 cho phép 216–324 °/s ở band này (gấp 1,5–2,25× p99 thật) là không neo được; v2 neo đúng band đông nhất. Hiệu chuẩn bằng cổng turn05s §9.1. |
| `SNAP_M = 0,35 m/tick` | reset state khi trueDisp sau backstop > 0,35 | Cap vật lý sprint 9,45 m/s (pace 20) → 0,315 m/tick + biên (đã dùng ở baseline v2). |
| `DEADBAND_REL = 5% của vTop` | snap vCurr về vTop khi \|vCurr − vTop\| < 0,05 × vTop | **Đổi từ v1 (tuyệt đối 0,05 m/s).** Chỉ có ý nghĩa khi effort = sprint (khi đó vWantEff = vTop theo định nghĩa, không phải so sánh float — xem §4.2); jog/walk đã "tới" hữu hạn nhờ clip. Hằng số kỹ thuật (tránh asymptote exponential), không phải số bóng đá. |

**BLANK (không có số — không bịa):** τ theo từng mức acceleration (GSR không link được episode ↔ cầu thủ FM); τ_dec theo từng mức acceleration; τ khi mệt (H2 chưa đo); ABRAKE trực tiếp (quãng phanh chưa đo); TURN_MAX/TURN_K trực tiếp (chỉ có phân phối turn 0,5 s, không có turn-rate tức thời thật — per-frame GSR là nhiễu, BASELINE §4). Tất cả hiệu chuẩn trong lúc implement bằng cách fit phân phối, không fit 1 số median.

## §6. Coupling với lead projection (`pass.ts` + `sim.ts` decide) — BẮT BUỘC trong cùng vòng

**Vấn đề:** `computeLeadPoint` dùng `exec` (tốc độ tức thì) làm tốc độ "sẽ thực thi" trong phase 1 (tới t0), rồi jog ở phase 2. Khi receiver còn đang ramp (v0 < exec), tốc độ trung bình trong flight thấp hơn exec → lead tính xa hơn thực tế → receiver tới muộn → NOT_REACHED tăng. L5c đang đúng biên NOT_REACHED 10,0 — ship ramp mà giữ lead cũ là **biết trước sẽ vỡ cổng**.

**Thiết kế (pure function mới trong `pass.ts`, unit-test được):**

```ts
// Tốc độ trung bình trên đoạn [0, T] của exponential approach từ v0 về asymptote vA:
//   v(t) = vA − (vA − v0)·e^(−t/τ)
//   vAvg = vA − (vA − v0)·(τ/T)·(1 − e^(−T/τ))
// (T → 0: vAvg → v0; v0 = vA: vAvg = vA; đúng cả hai chiều tăng/giảm tốc.)
// GUARD (M-new-01): T ≤ 0 → trả v0 ngay (không để (τ/0)·(1−1) = ∞×0 = NaN).
export function rampedAvgSpeed(v0: number, vAsymptote: number, tau: number, T: number): number {
  if (T <= 0) return v0;
  // ...công thức trên
}
// Trung bình có clip tại vCap (đường cong đi lên về vTop rồi bị chặn ở exec):
//   t_x = τ·ln((vTop − v0)/(vTop − vCap)) (thời điểm chạm cap; ∞ nếu vCap ≥ vTop)
//   T ≤ t_x → rampedAvgSpeed(v0, vTop, τ, T)
//   T > t_x → (rampedAvgSpeed(v0, vTop, τ, t_x)·t_x + vCap·(T − t_x)) / T
// GUARD (M-new-01 — cả 3 biên, theo đúng thứ tự này; tiền điều kiện v0 ≤ vCap của công
// thức thuần KHÔNG được giả định, phải xử lý tường minh):
//   1. T ≤ 0 → v0 (giới hạn vAvg → v0; bắt buộc vì §6 bước 3 gọi với T2 = 0 ở lần lặp đầu).
//   2. vCap ≥ vTop → rampedAvgSpeed(v0, vTop, tau, T) (cap == asymptote, clip không bao giờ
//      bind → trung bình không clip; KHÔNG tính t_x — với v0 = vTop thì t_x = τ·ln(0/0) = NaN.
//      Ca này THƯỜNG GẶP, không phải biên hiếm: receiver sprint ở cap có v0 = vTop chính xác
//      do deadband snap §4.2 bước 3, và exec = sprint thì vCap = vTop theo định nghĩa.)
//   3. v0 ≥ vCap → rampedAvgSpeed(v0, vCap, TAU_DEC, T) (đang giảm tốc về cap — dùng τ_dec,
//      không dùng τ_acc và không tính t_x: t_x âm vô nghĩa vật lý; công thức thuần cho 2,11 m/s
//      trong khi trung bình decel đúng là 5,11 m/s ở ca v0=7, vTop=8,1, vCap=4,5, τ=1,35, T=1 —
//      sai 3,0 m/s ≈ 3 m lead ở t0 = 1 s, lặng không NaN nên test thường không bắt được.
//      Ca này xảy ra khi receiver đang chạy nhanh nhưng exec là jog.)
export function rampedAvgSpeedClipped(v0: number, vTop: number, vCap: number, tau: number, T: number): number {
  if (T <= 0) return v0;
  if (vCap >= vTop) return rampedAvgSpeed(v0, vTop, tau, T);
  if (v0 >= vCap) return rampedAvgSpeed(v0, vCap, TAU_DEC, T);
  // ...công thức t_x ở trên (chỉ tới đây khi 0 ≤ v0 < vCap < vTop, T > 0: t_x hữu hạn, ≥ 0)
}
export function accelTau(acceleration: number): number // = 2.2 − 0.06×acc (§5)
export const TAU_DEC = 0.25; // s (§5)
```

**Thay đổi tại `sim.ts` decide (~2116–2132):**

1. `v0 = m.vCurr` — **KHÔNG đọc `m.vx/m.vy` cho magnitude** (M-01: `vx` được tính lại sau backstop clamp từ `(p.x − preX) × 30`, tới **593 m/s** (BASELINE §2.2); nếu decide rơi đúng tick sau snap, `vAvg1` nổ hàng chục m/s → lead nổ. `vx` ở `:721` còn overstated khi chạm biên sân vì tính từ `dx` pre-clamp. Nguồn đúng là `vCurr` — state mới của chính vòng này). `vTop_m` = sprint cap của receiver (cùng pace/energy, effortMult 1,8); `τ_m = accelTau(m acceleration)`.
   - **Hướng lead (M-new-02):** `computeLeadPoint` vẫn nhận `(m.vx, m.vy)` làm `rvx/rvy` và lấy hướng từ chúng (`pass.ts:249–257` — chỉ fallback `runDir` khi `speedNow ≤ 1e-9`); magnitude đã sạch nhờ `execSpeedMS: vAvg1`, hướng sạch nhờ **§4.5 khôi phục `p.vx/p.vy` về giá trị pre-backstop ở nhánh snap** — không đổi call site decide, không đổi chữ ký `computeLeadPoint`. (Cách (b) — truyền hướng từ `headingCurr`/`vCurr` ở call site — đã bác, xem §4.5.)
2. Phase 1: `vAvg1 = rampedAvgSpeedClipped(v0, vTop_m, exec, τ_m, t0)` với `t0 = dist(carrier, receiver) / PASS_SPEED_M_S`. Truyền `execSpeedMS: vAvg1` vào `computeLeadPoint` như v1.
3. Phase 2 (M-02 — mới trong v2): tốc độ vào phase 2 KHÔNG phải `exec` mà là tốc độ thật lúc hết phase 1: `v1 = min(vTop_m − (vTop_m − v0)·e^(−t0/τ_m), exec)` (giá trị đường cong có clip tại t0). `τ_2 = (jog ≥ v1) ? τ_m : TAU_DEC`; `vAvg2 = rampedAvgSpeed(v1, jog, τ_2, T2)` với `T2 = t − t0` (t = travel time từ fixed-point iteration; lần lặp đầu t = t0 nên T2 = 0 — **guard T ≤ 0 trong `rampedAvgSpeed` bắt buộc ở đây: không có nó thì `vAvg2 = NaN` → lead NaN ngay lần tính đầu tiên của mọi pass**, xem M-new-01; các lần sau T2 cập nhật theo t). Truyền `vAvg2` qua field `jogSpeedMS` có sẵn của `LeadPointOptions` — **đổi ngữ nghĩa field này thành "tốc độ trung bình phase 2"** (thay vì jog cap thô); `pointAtTwoPhase` không đổi chữ ký, chỉ nhận (vAvg1, vAvg2) thay cho (exec, jog). Kiểm tra hội tụ: hệ số co nay là vAvg2/20 ≤ 8,1/20 = 0,405, 0,405^8 ≈ 7×10⁻⁴ — vẫn hội tụ trong 8 lần lặp với tiêu chí `dLead < 0,1`.
   - Lượng hóa (t0 = 1 s, τ = 1,35, v0 = 0): `v1` = 4,24 m/s (cả jog lẫn sprint receiver — cùng đường cong về vTop); `vAvg2` (T2 = 0,5 s) = 4,28 m/s, sai số nếu giữ jog thô = 0,11 m. Receiver sprint đang chạy (v0 = 4,5, exec sprint): `v1` = 6,38 m/s, `vAvg2` = 5,31 m/s, sai số nếu giữ jog thô = 0,41 m. Sai số hệ thống 0,1–0,4 m ngay trên cổng NOT_REACHED đúng biên — không thể để làm fallback như v1 (R1).
4. `unreachableLeadDiscount` (~2172): thay `sprintSpeedMS(...)` bằng `rampedAvgSpeedClipped(v0, vTop_m, sprint, τ_m, tFlight)` — khả năng tới đích cũng phải tính bằng tốc độ trung bình có ramp. **Lưu ý call site (M-new-01): `tFlight` KHÔNG có sẵn ở caller** — nó chỉ được tính **bên trong** `unreachableLeadDiscount` (`pass.ts:84–86`), caller (`sim.ts:2165–2173`) không có nó. Implementer phải tự tính ở call site: `tFlight = hypot(mLead.x − c.x, mLead.y − c.y) / PASS_SPEED_M_S` (cùng công thức trong hàm, với `mLead` là lead point vừa tính và `c` là carrier), rồi mới truyền vào `rampedAvgSpeedClipped`.
5. `jogSpeedMS/sprintSpeedMS` giữ nguyên làm hàm CAP (không đổi chữ ký, không đổi test cũ).

**Lưu ý coupling bỏ qua `vAllow` (R3-01 — xấp xỉ có chủ ý, không sửa công thức trong v4):** guard decel `v0 ≥ vCap` (`rampedAvgSpeedClipped`, §6) decel về `vCap` (= exec), trong khi `movePlayer` decel về `vWantEff = min(vWant, vAllow)` — khi receiver đã gần target (`vAllow < vCap`, dist ≲ 2,5 m ở jog), guard cho trung bình cao hơn thật: ca v0=7, vCap=4,5, T=1 cho 5,11 m/s trong khi thật với `vAllow` tại dist 2 m (= 4,0) là 4,74 (lệch ~0,38) và tại dist 1 m (= 2,83) là 3,85 (lệch **1,26 m/s ≈ 1,3 m lead** ở t0 = 1 s). Ca thường gặp (receiver xa target, `vAllow ≥ exec`) thì không lệch. Theo dõi qua NOT_REACHED ở A/B; không cần sửa công thức trong v4.

**Tác động reselection (M-06 — phân rã theo thành phần, đúng chỗ L5c chẩn đoán A đã ngã):** coupling đổi hai đầu vào của scoring cùng lúc (vị trí lead + `unreachableLeadDiscount`) → passer có thể chọn target khác. L5c chẩn đoán A đã đo: reselection ăn +0,31–0,39 m so với dự báo, và thành phần làm vỡ cổng mean lead là **jog-run lead tăng +0,79 m (4,32 → 5,11 m)**. Phân rã tác động của coupling v2:
- Jog-run receiver (58,7% số pass thành công ở L5c): receiver đã chạy ở v0 ≈ exec → `vAvg1` ≈ exec, `vAvg2` ≈ jog → coupling **gần như không chạm tới** thành phần này — lỗi +0,79 m của L5c KHÔNG được sửa bởi L8; cổng mean lead ≤ 6,31 chỉ là "không tệ hơn L5c", không phải "sửa L5c".
- Sprint-run receiver đang chạy (một phần của 32,8%): v0 ≈ exec → gần như không đổi.
- Receiver đứng yên (đuôi thiểu số): phase-1 avg từ exec (4,5 jog / 8,1 sprint) về 2,38 m/s → lead rút ngắn mạnh (jog −2,1 m, sprint −5,7 m trong phase 1 ở t0 = 1 s) → kéo mean lead XUỐNG; đồng thời `unreachableLeadDiscount` bằng tốc độ ramped làm nhiều lead dài bị discount 0,50 hơn → passer tránh target xa → cũng kéo mean lead xuống. (Lưu ý: so với coupling v1 (chưa từng implement), jog-đứng-yên cho 1,32 m/s — v2 cho 2,38 m/s, tức lead DÀI hơn v1 1,06 m ở ca này vì asymptote vTop cao hơn; so sánh đúng là với engine hiện tại (không ramp), không phải với v1.)
- **Dự báo:** mean lead hậu-L8 ≈ **6,1–6,3 m** — giảm nhẹ nhờ đuôi đứng yên, nhưng thành phần jog-run (+0,79 m) còn nguyên nên cổng ≤ 6,31 là **borderline, reselection là ẩn số lớn nhất**. Coupling là damage-control (ngăn ramp làm lead tệ thêm), không phải bản sửa mean lead — nếu A/B cho mean lead > 6,31 thì chẩn đoán phải tách reselection (đo lead theo run-kind như L5c chẩn đoán A) trước khi kết luận ramp có lỗi.

**Phương án thay thế ĐÃ BÁC:** giữ lead cũ, chấp nhận NOT_REACHED tăng rồi sửa sau — bác vì NOT_REACHED đang đúng biên cổng và AMEND-B xây lead đúng trên "tốc độ sẽ thực thi"; đổi execution mà không đổi projection là phá hợp đồng của chính mình.

## §7. Sửa cách đo `peakSpeedInstant` (Stage K) — đo lường, không phải cơ chế (VIẾT LẠI theo C-03)

- **Chẩn đoán đúng (v2):** field `peakSpeedInstant` **không nhiễm snap và không cần sửa code**. Nó chỉ được ghi ở `sim.ts:729`, từ `dx,dy` **pre-clamp trong `movePlayer`**, max 9,45 m/s (pace 20) — snap backstop xảy ra sau `movePlayer` nên không bao giờ lọt vào field. Số "median 40–43 m/s" mà draft v1 trích là số của **script v1 đo từ `p.vx/p.vy` sau `step()`** (BASELINE §2.1) — `vx` bị tính lại sau backstop clamp (`sim.ts:1578–1580`), tới 593 m/s — không phải của field. REQ-L8-07 v1 (gate `disp ≤ 0,35` trong `movePlayer`) là no-op vì disp ở đó luôn ≤ 0,315.
- **Việc làm trong v2 (không đụng field):**
  1. Không sửa `sim.ts:729` hay bất kỳ dòng nào ghi `peakSpeedInstant`.
  2. Script đo dùng `peakClean` đo từ displacement, loại snap (v2/v2b đã làm) — cổng G-L8-7 đo từ `peakClean`, không từ field.
  3. Thêm unit test T-L8-07a: chạy 1 trận (hoặc scenario có backstop snap) rồi assert `peakSpeedInstant ≤ 9,45 + ε` cho mọi cầu thủ — test cleanliness của field (fail nếu field nhiễm snap trong tương lai).
  4. Đổi tên hiển thị trong report thành "peak (snap-excluded)" ở script đo; giữ tên field (không vỡ test/metrics cũ).
- Sau sửa, `peakSpeedInstant` ≈ `peakClean` của baseline (median ~8,3 m/s) và cổng G-L8-7 đo được từ `playerMetrics` như các metric khác.

## §8. Ma trận REQ-ID → TASK-ID → implementation → TEST-ID → evidence → gate

| REQ-ID | Nội dung | TASK-ID | Implementation (file:điểm sửa) | TEST-ID | Evidence | Gate |
|---|---|---|---|---|---|---|
| REQ-L8-01 | Velocity state per-player | T-L8-01 | `sim.ts` SimPlayer += `vCurr, headingCurr`; init ~424/429; reset ở kickoff `:1074` + penalty `:2992` + wall `:3193` (§4.1) | T-L8-01a (unit: init 0/null; reset sau kickoff); T-L8-01b (unit: reset sau penalty + wall setup) | test log | §9.3 suite pass |
| REQ-L8-02 | Exponential ramp về vTop, clip tại vWantEff | T-L8-02 | `sim.ts` `movePlayer`: `vTop` (sprint cap) → `vAllow` (ABRAKE) → `vWantEff` → τ_acc/TAU_DEC → update `vCurr` → deadband tương đối 5% vTop (điều kiện `effort === 'sprint' && vAllow >= vWant`, không so sánh float `vWantEff = vTop`) → displacement theo `vCurr`, `vCurr` = displacement THẬT/dt | T-L8-02a (unit: ramp curve qua các tick — jog-cap t(4,5) ∈ [0,8, 1,6] s, sprint t(7) ∈ [2,0, 4,0] s; τ đơn điệu theo acc; deadband tương đối); T-L8-02b (ablation: tắt vAllow → G-L8-4b phải trượt trong khi G-L8-4 p50 ở lại trong band [0,25, 0,65] — M-new-07: không khẳng định "không đổi") | test log + measure v2/v2b rerun | G-L8-1..4b + G-L8-8 (§9.1) |
| REQ-L8-03 | Cap xoay theo tốc độ | T-L8-03 | `sim.ts` `movePlayer`: thứ tự ramp → xoay (vCurr mới) → displacement; `headingCurr` xoay tối đa TURN_RATE(vCurr)×dt; < 0,5 m/s pivot tự do; displacement theo `headingCurr` | T-L8-03a (unit: xoay 180° ở sprint (7–8 m/s) phải mất ≥ ~2,7 s — dự báo v2: 2,70 s ở 7 m/s, 3,02 s ở 8,07 m/s — M-new-04: ngưỡng cũ ≥ ~1,1 s pass được cả với tham số v1 (1,23 s); hoặc assert trực tiếp `TURN_RATE ≤ ~70 °/s` ở sprint, **đo ở 7–8 m/s** — R3-05: TURN_RATE v2 giảm theo tốc độ, 70,6 °/s ở 6,5 m/s nên đo ở 6,5 m/s thì v2 đúng vẫn trượt assert; ở tốc độ thấp nhanh hơn); T-L8-03b (unit: headingCurr=null → gán hWant tick đầu, pivot tự do khi vCurr < 0,5) | test log + measure v2 rerun | G-L8-5, G-L8-6 |
| REQ-L8-04 | Arrival braking | T-L8-04 | Cùng T-L8-02 (vAllow) — tách thành task riêng để ablation được | T-L8-02b (ablation) | ablation log | G-L8-4b (tốc độ @1 m) |
| REQ-L8-05 | Snap reset state tại backstop | T-L8-05 | Caller non-carrier sau backstop (`sim.ts:1578–1582`, chỉ khi `clampedX !== p.x`): lưu `preVx/preVy` trước dòng `p.x = clampedX`; trueDisp > 0,35 → `vCurr = 0, headingCurr = null` + **khôi phục `p.vx = preVx, p.vy = preVy` (M-new-02)**; trueDisp ≤ 0,35 → `vCurr`/`headingCurr` theo displacement thật | T-L8-05a (unit: giả lập backstop clamp lớn → state reset; clamp nhỏ → state theo trueDisp; tick sau tăng tốc từ 0) | test log | G-L8-9 (snap count không tăng) |
| REQ-L8-06 | Lead coupling với ramp (2 phase) | T-L8-06 | `pass.ts` += `rampedAvgSpeed, rampedAvgSpeedClipped, accelTau, TAU_DEC` (pure, có guard 3 biên M-new-01); `sim.ts` decide ~2116–2132 dùng vAvg1 (v0 = m.vCurr) + vAvg2 (truyền qua field `jogSpeedMS`, đổi ngữ nghĩa thành tốc độ trung bình phase 2); `unreachableLeadDiscount` dùng sprintAvg với `tFlight` tự tính ở call site; hướng lead đọc `(m.vx, m.vy)` đã khôi phục sau snap (§4.5, M-new-02) | T-L8-06a (unit: rampedAvgSpeed — T→0, v0=vWant, v0=0, giảm tốc; `rampedAvgSpeedClipped` — clip đúng tại t_x; `accelTau` đơn điệu; **+ 3 ca biên M-new-01: (v0=vTop, vCap=vTop) → không NaN, bằng `rampedAvgSpeed(vTop, vTop, τ, T)` = vTop; (v0=7, vCap=4,5, vTop=8,1, τ=1,35, T=1) → ≈ 5,11 m/s (không phải 2,11); T=0 → v0**); T-L8-06b (lead với receiver đứng yên phải NGẮN hơn lead cũ — vì vAvg < exec; **+ ca M-new-02: lead sau snap-backstop phải cùng hướng với hướng chạy thật — không phải hướng ±x của snap; M3-02: setup backstop snap ở tick N, gọi `decide()` ngay trong tick N, trước `movePlayer` tiếp theo — không có điều kiện này, test có thể setup snap rồi gọi decide ở tick sau (sau khi `movePlayer` tiếp theo đã ghi đè `vx`) và pass tầm thường ngay cả khi không có fix**); T-L8-06c (phase 2: receiver sprint đang chạy có vAvg2 > jog — v1 = 6,38, vAvg2 = 5,31 ở t0 = 1 s, T2 = 0,5 s) | test log + measure lead rerun | G-L8-10 (mean lead), G-L8-11 (NOT_REACHED) |
| REQ-L8-07 | Đo peak sạch (KHÔNG sửa field) | T-L8-07 | **Không sửa code `sim.ts:729`.** Script đo dùng peakClean (v2 đã làm); đổi label report | T-L8-07a (unit: `peakSpeedInstant ≤ 9,45 + ε` sau trận có backstop snap — field cleanliness) | test log | G-L8-7 |
| REQ-L8-08 | Không đổi cap pace / effort / decide / drain | T-L8-08 | Không code — kiểm chứng cơ học (không review bằng mắt) | T-L8-08a (golden: công thức `vWant` trên fixture cố định cho đúng giá trị pre-L8); T-L8-08b (decide vẫn mỗi 90 tick — đếm số lần decide/trận không đổi); T-L8-08c (drain sau N tick ở effort cố định bằng pre-L8) | test log + diff | §9.2, §10 |
| REQ-L8-09 | A/B 3 seed + 10 seed (nếu pass) | T-L8-09 | Script đo: tái dùng `measure-l8-baseline-v2.ts/v2b.ts` (KHÔNG viết script mới đo lại từ đầu — script đã verify trên baseline; chỉ thêm metric mới G-L8-4/4b + diagnostic GK/carrier — xem §11) + headline L5c (tái dùng `measure-l5c-ab.ts` + `measure-l5c-lead.ts` đã verify) | T-L8-09 (A/B 3 seed + diagnostic D-GK, D-CAR); T-L8-10 (10 seed, chỉ khi 3-seed pass) | JSON + log | §9 toàn bộ |
| REQ-L8-10 | QC độc lập + regression S-01–S-14 | T-L8-11 | QC agent riêng (không phải implementer); đối chiếu 14 chân lý lineage §2 trước/sau | QC report | QC file | Không vi phạm chân lý nào; S-12 (ramp tách khỏi top speed) lần đầu ĐƯỢC thỏa |

Owner/reviewer (ghi theo luật CYCLE — parent điền tên khi spawn): implementer ≠ QC reviewer; Security/Platform theo cổng, không quota vòng.

## §9. Cổng cứng (đo bằng script baseline v2/v2b + script L5c đã verify; A/B 3 seed, MU–Arsenal 4-2-3-1, 5400 s, seeds 42/1/2)

### 9.1 Cổng chính — profile phải về gần thật (L8 FAIL nếu bất kỳ cổng nào trượt mà không có chẩn đoán)

| Cổng | Baseline engine | Thật | Cổng L8 (pass) | Ghi chú |
|---|---|---|---|---|
| G-L8-1 t_to_jog p50 | 0,067 s | 1,2 s | **[0,8, 1,6] s** | Dự báo v2: 1,10 s (pace 15/acc 14,1). Band = 1,2 −0,24 (rải nhiễu đo) −0,16 (pro nhanh hơn ~20% trên phần còn lại, làm tròn) → 0,8; 1,2 +0,24 +0,16 (H2/amateur chậm) → 1,6 (R-03, nhãn đã sửa theo R-new-01: ±0,24 s là **độ rải nhiễu lượng tử hoá**, phần hệ thống của làm mịn chỉ ~+0,07 s — không phải "bias làm mịn 0,24 s". Số band không đổi) |
| G-L8-2 t_to_sprint p50 | 0,067 s | 3,0 s | **[2,0, 4,0] s** | Dự báo v2: 2,73 s. Band = 3,0×0,8 −0,24 → 2,0 (làm tròn); 3,0 +0,24 +0,76 → 4,0. n nhỏ ở thật (154) — band rộng. (Thành phần 0,24 ở đây cũng là rải nhiễu đo, xem G-L8-1 — R-new-01) |
| G-L8-3 frac t_to_jog ≤ 0,1 s | 65,7% | 0,0% | **≤ 10%** | Chữ ký "bật ngay" phải biến mất gần hết; dự báo ~0% (t(4,5) nhỏ nhất trong fixture 0,87 s ở pace 17/acc 17; con số 0,76 s ở pace 20 trong v2 là ngoài fixture — kết luận ~0% không đổi) |
| G-L8-4 t 4,5→2,5 mid-flight p50 | — (metric mới) | 0,40 s | **[0,25, 0,65] s** | **MỚI (C-02):** thời gian từ tick cuối ≥ 4,5 tới tick đầu < 2,5 trong cùng episode set với decel-to-walk (n=1111 thật). Dự báo: 1,609×0,25 = 0,40 s. Band ±~40% cho nhiễu GSR + amateur/pro + bias |
| G-L8-4b tốc độ lúc cách đích 1 m | — (metric mới) | — (chưa đo) | **[2,0, 4,2] m/s** (PROVISIONAL, v4 — nới biên trên từ [2,0, 3,5] theo C-3-01) | **MỚI (C-02), hook định nghĩa đủ theo M-new-05 + sửa lại theo C-3-01/M3-01 (v4):** đo arrival braking TRỰC TIẾP — tốc độ `vCurr` ở tick đầu tiên `dist` tới target < 1,0 m, với state debug-only `prevDist` per-player (§4.1): trong `movePlayer`, trước khi tính displacement, nếu `prevDist ≥ 1,0` và `dist < 1,0` thì ghi `vCurr` (**sau bước ramp, trước displacement**) vào mảng debug per-player; **`prevDist` lưu `dist` đầu tick (biến `dist` đã tính ở §4.2 bước 2), không tính lại sau displacement** — đọc thành dist-sau-displacement thì hook không bao giờ kích hoạt (mô phỏng: `None` 25/25 ca, xem FIX-QC-L8-3.md §2); cập nhật `prevDist = dist` (đầu tick) cuối `movePlayer`; `prevDist` reset cùng run mới (khởi tạo = `dist` ở tick đầu của run để không ghi nhầm tick đầu); hook chỉ xét khi run không đổi giữa hai tick liên tiếp — run mới thì reset `prevDist` và không ghi ở tick đổi run. Dự báo với ABRAKE=4,0 (mô phỏng trung thực cơ chế §4.2, `sim-g-l8-4b-v4.py` — v3 ghi ~2,9–3,1 là SAI, xem dưới): **~2,9 (tiếp cận ≤ 3 m) tới ~3,6 (jog dài) / ~3,9–4,1 (sprint dài); walk ~2,0** — cụ thể từ đứng yên (vTop = 8,07): 2 m → 2,87; 3 m → 3,23; 5 m → 3,56; 10 m jog 3,61 / sprint 3,86; 20 m jog 3,57 / sprint 4,00; walk 2,00 mọi khoảng cách. Từ đang chạy (v0 = vWant): jog 5–20 m → 3,59–3,64; sprint 5–20 m → 3,88–4,10. **Sai ở v3:** phép tính v3 giả định `vCurr` bước vào tick ghi bằng `vAllow` tại đầu tick (3,19) rồi decel 1 tick → ~3,14 — tiền đề sai vì `vAllow` rơi liên tục trong lúc tiếp cận còn `vCurr` là tracker bậc nhất (TAU_DEC = 0,25 s) nên lag trên `vAllow` ~0,9–1,2 m/s ở tiếp cận dài (đo trong mô phỏng: 2 m → lag 0,15; 5 m → 0,86; 20 m sprint → 1,18); `vCurr` không bao giờ "đứng sẵn" ở `vAllow`. **Band v4: [2,0, 4,2] m/s (PROVISIONAL — nới biên trên từ 3,5 theo C-3-01, bao được ca sprint dài 4,10 trong mô phỏng; biên dưới 2,0 giữ nguyên).** Không vAllow: ~4,5 (jog) / 8,1 (sprint) → ablation T-L8-02b phân biệt được. **Dòng tương đương ABRAKE ∈ [2,0, 6,1] của v3 BỊ XOÁ:** nó đồng nhất giá trị ghi với `vAllow` tại dist = 1,0, bỏ qua lag — sau khi trừ lag ~0,9–1,3 m/s, band [2,0, 4,2] chỉ còn tương đương ABRAKE trong dải rộng ~[0,2, 5,5] tuỳ lag giả định, tức median G-L8-4b một mình không đủ để hiệu chuẩn ABRAKE; ABRAKE chỉ suy được từ phân phối giá trị ghi theo khoảng cách tiếp cận sau khi trừ lag. **Mix tiếp cận là ẩn số:** median thực tế phụ thuộc mix tiếp cận/effort/tốc độ đầu chưa từng đo — A/B phải báo **phân phối giá trị ghi theo effort + khoảng cách tiếp cận kèm median** (và tách riêng ca sprint đang chạy tiếp cận ngắn 2–3 m, ghi tới ~4,6–5,4 vì chưa kịp phanh — đuôi phân phối, không dùng một ca đuôi để kết luận fail median) trước khi kết luận pass/fail G-L8-4b. |
| G-L8-5 turn 0,5 s p90 / p99 | 265 / 360 °/s | 75 / 144 °/s | **p90 ∈ [50, 120], p99 ≤ 200 °/s** | Cap mới neo ở 2 m/s = 150 °/s ≈ p99 thật; p99 windowed bị chặn trên ~180 °/s nếu xoay hết cap cả cửa sổ |
| G-L8-6 turn per-tick p99 (speed > 2) | 3.110 °/s | — (nhiễu) | **≤ 200 °/s** | **MỚI (M-03):** thay frac > 360 °/s (rỗng — cap mới làm tỉ lệ đó bằng 0% theo cấu trúc). Cap lớn nhất ở v > 2 là 150 °/s (v=2) nên cổng này kiểm tra hàm cap có đúng tham số không (tham số v1 cho 324 °/s → trượt) |
| G-L8-7 peakClean median / cầu thủ | 8,34 m/s | 9,15 m/s | **[7,5, 10,5] m/s** (KHÔNG được giảm) + sustained-1s p99 ∈ [6,0, 8,5] (baseline 7,08) | Ramp không được hạ đỉnh; field `peakSpeedInstant` không sửa (§7) |
| G-L8-8 \|Δv\|/tick p99 | 1,67 m/s | — | **≤ 0,5 m/s** (snap đã loại) + \|Δv\| tại effort switch p50 ≤ 1,0 (baseline 2,29) | Lượng hóa (M-08, số exact theo R-new-03 — v2 dùng xấp xỉ tuyến tính): step accel tối đa **0,197** m/s (v2: 0,20); step decel jog→walk **0,312** (v2: 0,33); step decel sprint→walk **0,761** (v2: 0,81) nhưng chỉ ở 1–2 tick đầu của hard decel, ~0,2% tổng tick → p99 an toàn; tại switch: arrival-coincident ~6% (< 50%) → p50 dự báo **≤ ~0,8 (worst case sprint→walk)** — v2 ghi "≤ ~0,5" bỏ sót step đầu của switch sprint→walk (0,76 m/s, ~4 tick/switch vượt 0,5). Gate là ≤ 1,0 nên vẫn pass ngay cả khi median là 0,76 — chỉ sửa dự báo điểm để A/B khỏi tưởng lệch khi đo 0,7. Thêm diagnostic: frac tick \|Δv\| > 0,5 báo cáo kèm (kỳ vọng < 1%) |

### 9.2 Cổng hồi quy — không được tệ hơn L5c (L8 FAIL nếu tệ hơn mà không có chẩn đoán)

| Metric | L5c (baseline giữ) | Cổng L8 | Mã cổng | Ghi chú |
|---|---|---|---|---|
| stand | 28,8% | ≤ 28,8% (target: hướng về thật 7,5%) | — (watch) | Ramp làm receiver chậm lại → rủi ro đứng nhiều hơn; watch sát |
| recvStatic | 20,7% | ≤ 20,7% | — (watch) | |
| mean lead | 6,31 m | ≤ 6,31 m (target ≤ 6,15) | **G-L8-10** | Coupling §6 phải giữ lead không dài thêm; dự báo 6,1–6,3 m, borderline (§6 M-06) |
| sprint-run mean lead | 9,75 m | ≤ 10,1 m | — | |
| offsides / trận | 14,33 | ≤ 14,33 (target ≤ 4,5 — việc của L6) | — | Ramp không được làm việt vị tệ hơn |
| throw-in / trận | 59,0 | ≤ 59,0 | — | |
| goals / trận | 3,67 | ∈ [2,5, 4,5] | — | |
| shots / trận | 24,0 | ∈ [20, 30] | — | |
| pass% | 77,6% | ≥ 75,6% | — | |
| save (locked) | 63,3% | ≥ 63,3% (target về band [63,8, 73,8]) | — | GK ramp tới chậm — watch sát + diagnostic D-GK |
| through-ball / trận | 102,7 | ≥ 90 | — | |
| NOT_REACHED / trận | 10,0 | ≤ 12 (target ≤ 10) | **G-L8-11** | +2 dung sai cho arrival-lag sau snap-reset |
| JN / 3 seed | 2 | ≤ 3 | — | |
| RS / 3 seed | 19 | ≤ 19 (việc của L6) | — | |
| suite | 139/141 (2 d3-gk đỏ đã biết) | 139/141 (không thêm fail mới) | — | |
| snap tick (a+b+other) / trận | ~184 (155/184/214) | không tăng quá 10% (≤ 203/trận trung bình) | **G-L8-9** | Ramp không được sinh thêm snap |
| carryProg / trận | (đo ở A/B) | báo cáo, không dừng vòng | — (diagnostic D-CAR) | Carrier ramp ảnh hưởng rê bóng |
| energyEndMean (watch, R-01) | 42,1 (42,5/42,2/41,7) | báo cáo, không dừng vòng (flag nếu < 40) | — (watch) | Drain theo effort label trong khi `vCurr` còn đang ramp → quãng đường/đơn vị energy giảm; watch kéo theo tốc độ cuối trận |
| wallBackstopCount / trận (watch, R-02) | 2.734 (2.966/2.428/2.809) | báo cáo, không dừng vòng | — (watch) | Chạy cong (§4.3) có thể đổi số lần cắt vạch việt vị |
| decel-tới-dừng từ jog p50 (watch, C-02) | 4,4 s (engine) / 1,2 s (thật) | báo cáo, không dừng vòng — **flag nếu p50 > 4,4 s** (tệ hơn baseline) để chẩn đoán decision-layer (R-new-04; trước đây watch này không có ngưỡng flag, một ca tệ đi sẽ chỉ nằm trong báo cáo mà không trigger điều tra) | — (watch) | Đã rút khỏi cổng: chi phối bởi khoảng cách tới đích (decision-layer), không phải phanh — xem §13 Q-OPEN-7 |
| decel sprint 7,0→2,5 p50 (watch) | — (metric mới) | báo cáo, không dừng vòng | — (watch) | Thật 1,54 s; dự báo v2 0,58 s — gap đã biết (post-sprint jogging lẫn vào episode); không gate trong v1 — xem §13 Q-OPEN-8 |

### 9.3 Dự báo thuận (forward prediction — M-05: draft v1 không có; mọi số dưới đây tính từ mô hình v2, pace 15 / acc 14,1 trừ khi ghi khác)

| Cổng | Dự báo hậu-L8 | Cách tính | Kết luận |
|---|---|---|---|
| G-L8-1 t_to_jog p50 | **1,10 s** (dải pace/acc 0,87–1,44) | −τ·ln(1−4,5/8,07), τ=1,35 | PASS [0,8, 1,6] |
| G-L8-2 t_to_sprint p50 | **2,73 s** (dải p50 tập trung ở pace/acc giữa; hai cực 1,97–5,00 theo công thức thuần, cực pace 12 đo được ~4,44 s do deadband — xem §4.2) | −τ·ln(1−7/8,07), τ=1,35 | PASS [2,0, 4,0] (p50) |
| G-L8-3 frac ≤ 0,1 s | **~0%** | t(4,5) nhỏ nhất trong fixture 0,87 s (pace 17/acc 17; v2 ghi 0,76 s ở pace 20 ngoài fixture) | PASS ≤ 10% |
| G-L8-4 t 4,5→2,5 | **0,40 s** | 1,609 × TAU_DEC 0,25 | PASS [0,25, 0,65] |
| G-L8-4b speed @1 m | **~2,9 (tiếp cận ≤ 3 m) tới ~3,6 (jog dài) / ~3,9–4,1 (sprint dài); walk ~2,0** (v3 ghi ~2,9–3,1 là sai — tiền đề `vCurr = vAllow` tại đầu tick ghi; xem §9.1 C-3-01) | Mô phỏng trung thực §4.2 (`sim-g-l8-4b-v4.py`): từ đứng yên 2 m → 2,87; 3 m → 3,23; 5 m → 3,56; 10 m jog 3,61/sprint 3,86; 20 m jog 3,57/sprint 4,00; đang chạy sprint 5–20 m → 3,88–4,10; lag trên `vAllow` ~0,9–1,2 m/s ở tiếp cận dài | PASS [2,0, 4,2] (PROVISIONAL — nới từ [2,0, 3,5]; A/B báo phân phối theo effort + khoảng cách tiếp cận kèm median) |
| G-L8-5 turn05s p99 | **≤ ~180 °/s** (chặn trên cấu trúc) | cap(2 m/s)=150, xoay hết cap cả cửa sổ 0,5 s | PASS ≤ 200 (p90: không dự báo giải tích — phụ thuộc hành vi, đo ở A/B) |
| G-L8-6 turn/tick p99 | **≤ 150 °/s** | cap lớn nhất ở v > 2 | PASS ≤ 200 |
| G-L8-7 peakClean | **8,34 m/s** (không đổi) | cap không đổi | PASS |
| G-L8-8 p99 / switch p50 | **≤ 0,5 / ≤ ~0,8 m/s** (v2 ghi "≤ ~0,5" cho switch p50 — bỏ sót step sprint→walk 0,76; xem §9.1 R-new-03) | step tối đa exact + tần suất §9.1 | PASS |
| G-L8-9 snap | **~184/trận** (không đổi) | cơ chế snap không đổi | PASS ≤ 203 |
| G-L8-10 mean lead | **6,1–6,3 m** | phân rã §6 M-06 | BORDERLINE ≤ 6,31 |
| G-L8-11 NOT_REACHED | **~10 ± 2/trận** | coupling 2 phase, sai số dư 0,1–0,4 m | PASS ≤ 12 (target ≤ 10 borderline) |
| stand / recvStatic | **≈ 28,8% / 20,7%** (±1pp) | receiver từ đứng yên đi 2,38 m trong 1 s đầu (vượt ngưỡng đứng 0,5 m) — ramp không tạo thêm đứng yên, chỉ chậm 1 s đầu của run đã có | PASS (watch) |
| save | **63,3% ± 2pp** | GK tới điểm sút chậm hơn ~0,5–1 s trên đường chạy dài — rủi ro chính, diagnostic D-GK | WATCH SÁT |
| goals / shots / pass% | **trong band** | cap không đổi → không có thay đổi bậc 1 | PASS |

**Lưu ý selection bias (M-05):** t_to_sprint chỉ tính trên episode đạt 7 m/s — arrival braking (vAllow) làm một số run ngắn không đạt 7 nữa → n giảm, p50 còn lại lệch về phía run dài thoáng (nhanh hơn). A/B phải báo **n kèm p50**; nếu n giảm > 30% so với baseline (2.522/3 trận) thì ghi rõ selection bias trong báo cáo trước khi kết luận pass/fail G-L8-2.

### 9.4 Quy tắc dừng (luật vòng — như L5c)

- Bất kỳ cổng cứng §9.1/§9.2 nào trượt mà không có chẩn đoán → **DỪNG sau A/B 3 seed, không chạy 10 seed, không export/deploy** (như L5c 12 PASS / 5 FAIL → dừng).
- 3-seed pass hết → chạy 10 seed (T-L8-10) rồi mới quyết export/deploy (parent/ba quyết).
- Trượt cổng mà CÓ chẩn đoán đo được (nguyên nhân + bằng chứng + hướng sửa) → parent/ba quyết vòng tiếp theo, không tự patch tiếp trong vòng này.

## §10. § KHÔNG-ĐỔI (vi phạm là fail QC ngay — không cần đo A/B)

1. **Không sửa §3 back-line** (CB dâng +4,46 m, throw-in trade-off — việc vòng sau, chờ quyết).
2. **Không làm L6** (việt vị deterministic, bỏ RNG 25% `sim.ts:2243`) **và không làm L7** (pressing gate) trong vòng này — một cơ chế một vòng.
3. **Không sửa shouldClear** (ngưỡng/cơ chế phá bóng), **GK recycle Part 3** (toGK = 0, design d3-gk deferred), **D2/D3** (GK distribution rules), **offside 25% RNG**, **card/foul** (tỉ lệ, intent), **shot/save** (two-tier), **nhịp decide 90 tick**, **drain** (theo effort), **M3 shift** (vong-08 shift trong `currentRun`).
4. **Không đổi công thức `vWant`** (pace × energy × effort), **không đổi luật `assignEffort`**, không thêm nấc effort thứ 4, không thêm tier Explosive/Controlled/Lengthy.
5. **Không proxy agility/balance** (BLANK trong fixture FM84) bằng dribbling/technique/chỉ số khác.
6. **Không thêm hệ số mệt mỏi cho τ** (BLANK — chưa đo H1-vs-H2).
7. **Không sửa run generation** (`currentRun`, M1/M2), **không sửa wall/retreat clamp + backstop** (chỉ thêm reset state §4.5), **không sửa restart placements** (chỉ thêm reset state §4.1), **không sửa viewer/exporter**.
8. **Không tuyên bố Done/green_bug_free** khi chưa đủ cổng §9 + QC độc lập.

## §11. Kế hoạch test (implementer + QC)

- **Unit (mới, `engine/test/`):** T-L8-00 (fail-check — xem dưới); T-L8-01a (state init/reset); T-L8-01b (reset penalty/wall); T-L8-02a (ramp curve: từ 0, τ=1,35, vTop=8,07 → t(4,5)≈1,10 s, t(7)≈2,73 s ±10%; **jog-cap t(4,5) ∈ [0,8, 1,6] s — test hồi quy cho C-01, test này trên thiết kế v1 cho 6,07 s và phải FAIL**; τ đơn điệu theo acc; deadband tương đối); T-L8-02b (ablation vAllow on/off: G-L8-4b phải trượt khi tắt, G-L8-4 p50 ở lại trong band [0,25, 0,65] — M-new-07, không khẳng định "không đổi"); T-L8-03a (turn cap theo tốc độ: xoay 180° ở sprint (7–8 m/s) ≥ ~2,7 s, hoặc `TURN_RATE ≤ ~70 °/s` ở sprint, **đo ở 7–8 m/s** — M-new-04, R3-05); T-L8-03b (pivot headingCurr=null); T-L8-05a (snap reset tại backstop — clamp lớn reset, clamp nhỏ theo trueDisp; **+ nhánh snap khôi phục `p.vx/p.vy` về pre-backstop — M-new-02**); T-L8-06a (`rampedAvgSpeed` — biên T→0, v0=vWant, v0=0, giảm tốc; `rampedAvgSpeedClipped` — clip đúng tại t_x; `accelTau` đơn điệu; **+ 3 ca biên M-new-01: (v0=vTop, vCap=vTop) → không NaN, bằng `rampedAvgSpeed(vTop, vTop, τ, T)` = vTop (R3-04 — §11 trước đây chỉ ghi "không NaN"); (v0=7, vCap=4,5) → ≈ 5,11 m/s; T=0 → v0**); T-L8-06b (lead receiver đứng yên ngắn hơn lead cũ; **+ lead sau snap-backstop cùng hướng với hướng chạy thật — M-new-02; M3-02: setup snap ở tick N, gọi `decide()` ngay trong tick N, trước `movePlayer` tiếp theo**); T-L8-06c (phase 2: v1/vAvg2 theo §6 mục 3); T-L8-07a (peak field cleanliness ≤ 9,45 + ε); T-L8-08a/b/c (cơ học — golden vWant, nhịp decide, drain).
- **Fail-check bắt buộc (T-L8-00, M-07d):** chạy TOÀN BỘ unit test mới trên control L5b+§1+§2+§3 (build chưa có ramp) — chúng phải FAIL (chứng minh test phát hiện được cơ chế vắng mặt; test nào pass trên control là test rỗng, phải viết lại). Chỉ sau khi fail-check xong mới implement.
- **Metric mới cho script đo (mở rộng v2/v2b, không viết script mới):** G-L8-4 (t 4,5→2,5 — cùng episode set với decel-to-walk v2b, thêm 1 interior crossing); G-L8-4b (tốc độ @1 m — hook trong `movePlayer` theo định nghĩa đủ ở §9.1 M-new-05 + sửa v4 C-3-01/M3-01: state debug-only `prevDist` per-player (§4.1); nếu `prevDist ≥ 1,0` và `dist < 1,0` thì ghi `vCurr` sau bước ramp, trước displacement, vào 1 mảng debug per-player; **`prevDist` = `dist` đầu tick, không tính lại sau displacement**; cập nhật `prevDist = dist` (đầu tick) cuối tick; reset cùng run mới; hook chỉ xét khi run không đổi giữa hai tick, run mới thì reset và không ghi ở tick đổi run; script tổng hợp median + phân phối theo effort/khoảng cách tiếp cận; kỳ vọng ~2,9 (tiếp cận ≤ 3 m) tới ~3,6 (jog dài) / ~3,9–4,1 (sprint dài), walk ~2,0; band **[2,0, 4,2]** PROVISIONAL); diagnostic D-GK (save% tách theo quãng đường GK di chuyển tới điểm sút — đo GK ramp có phải nguyên nhân nếu save rơi); diagnostic D-CAR (carryProg + displacement carrier 1 s đầu từ đứng yên).
- **Suite:** `node --test test/*.test.ts` từ `engine/` (serial nếu load cao) — phải giữ 139/141, không thêm fail mới. Lưu ý: `node --test` exit code = 1 khi còn fail — đọc dòng `ℹ pass/fail`, không đọc exit code (IMPLEMENT-L5c).
- **A/B:** T-L8-09: 3 seed (42/1/2) — script đo baseline v2/v2b (đã verify) + `measure-l5c-ab.ts` / `measure-l5c-lead.ts` (đã verify trên L5b/L5c, tái tạo đúng từng chữ số — verify lại trên control L5b trước khi chạy, theo mẫu IMPLEMENT-L5c BƯỚC 5). T-L8-10: 10 seed chỉ khi 3-seed pass hết.
- **QC độc lập:** reviewer riêng (không phải implementer) — review diff (§10), chạy lại suite + A/B độc lập, đối chiếu 14 chân lý S-01–S-14 (đặc biệt S-12 lần đầu được thỏa, S-04 thể lực, S-11 cầu thủ khác nhau chơi khác nhau — τ theo acc là một phần của S-11).
- **Regression check bắt buộc trước implement:** chạy script baseline v2/v2b trên control L5b (build hiện tại) phải tái tạo đúng số BASELINE-L8 §3 (t_to_jog p50 0,067; decel-to-walk p50 1,87; turn05s p90 265) — như IMPLEMENT-L5c đã làm với measure script. Script chưa verify thì không dùng để kết luận.

## §12. Rủi ro đã thấy trước (ghi để A/B khỏi bất ngờ)

| # | Rủi ro | Dấu hiệu | Hướng xử lý (vòng sau, không patch trong L8) |
|---|---|---|---|
| R1 | Receiver tới lead muộn → NOT_REACHED tăng, recvStatic tăng | NOT_REACHED > 12, recvStatic > 20,7% | Lead coupling §6 đã giảm rủi ro (phase 2 ramped, sai số dư 0,1–0,4 m); nếu vẫn vỡ: xem lại vAvg1/vAvg2 (có thể τ_2 sai chiều) hoặc nới τ |
| R2 | GK tới điểm sút muộn → save% rơi | save < 63,3% | Diagnostic D-GK tách nguyên nhân GK (quãng đường GK tới điểm sút) trước khi xem xét GK τ riêng — không đoán trước |
| R3 | Stand tăng (receiver ramp chậm, 1 s đầu displacement < 0,5 m) | stand > 28,8% | **Số đã sửa (M-05):** từ đứng yên, 0,5 s đầu đi được **0,67 m** (sprint/jog — cùng đường cong về vTop) và **0,64 m** (walk); 1 s đầu **2,38 m** (sprint/jog) và **1,64 m** (walk) — đều vượt ngưỡng đứng yên 0,5 m với biên lớn, kể cả walk-effort (v1 bỏ sót ca walk). Rủi ro thấp, nhưng watch |
| R4 | Carrier rê bóng chậm lại → carryProg giảm, shots giảm | carryProg/shots ngoài band §9.2 | Diagnostic D-CAR đo trước; carrier τ riêng? — không làm trước; đo đã rồi quyết |
| R5 | Arrival braking làm cầu thủ "dừng sớm" trước lead → NOT_REACHED | NOT_REACHED tăng kèm recvDisp giảm | vAllow chỉ cap theo dist tới TARGET (lead point) — receiver dừng AT lead, không trước; nếu đo thấy dừng sớm thì ABRAKE hiệu chuẩn lại (cổng G-L8-4b cho biết ABRAKE đúng/sai trực tiếp) |
| R6 | Snap-reset làm mất đà sau backstop → receiver lỡ nhịp | NOT_REACHED tăng tập trung ở episode có snap | Reset nay đặt đúng chỗ (§4.5 — caller sau backstop, không còn là dead code); phương án thay thế (giữ `vCurr` trước snap) — vòng riêng |
| R7 | Decel từ sprint chậm hơn mô hình (thật 7,0→2,5 p50 1,54 s vs dự báo 0,58 s) | watch sprint-decel lệch lớn ở A/B | Đã biết trước, chỉ watch trong v1 (post-sprint jogging lẫn vào episode thật; xem §13 Q-OPEN-8); không gate, không patch trong L8 |
| R8 | Dải pace/acc làm t_to_sprint hai cực vượt band (pace 12/acc 12: ~4,44 s đo được do deadband — 5,00 s theo công thức thuần; pace 17/acc 17: 1,97 s) | p50 pass nhưng p90 lệch | Cổng chỉ đặt trên p50 (dân số tập trung ở giữa); báo n + phân phối kèm p50 (selection bias §9.3); hiệu chuẩn τ theo pace/acc band trong lúc implement nếu fit cho thấy cần |

## §13. Câu hỏi mở / BLANK (không bịa số — ghi rõ để parent/ba quyết hoặc vòng sau đo)

- **Q-OPEN-1 (cơ chế, chưa giải thích được):** receiver của pass vừa phát di chuyển ~0,5 m trong đúng tick đó (disp 13–16 m/s, |vx| ~7,5–8,1), gấp đôi 1 bước sprint — 28 lần/trận (seed 42). Đọc code tĩnh không tìm ra mover thứ hai (`movePlayer` 1 lần cho non-carrier; `launchFlight` không đổi vị trí). Cần instrumented run truy vết 1 ca (tick, player, mọi lần `p.x` bị gán trong tick đó). Không chặn L8 (tick này đã bị loại khỏi baseline sạch). **Reset §4.5 KHÔNG bao phủ ca này** (mover chưa biết — đã rút tuyên bố bao phủ của v1).
- **Q-OPEN-2:** peakClean max 10,47 m/s vượt cap sprint 8,62 m/s của fixture — giả thuyết: clamp backstop dưới ngưỡng snap (0,35 m) cộng vào displacement **trong script đo** (không phải field `peakSpeedInstant` — field đã sạch, xem §7). Cần xác minh trong lúc implement (nếu đúng thì ngưỡng snap cho peak nên hạ xuống ~0,32 m/tick, hoặc peak đo từ `vCurr` thay vì displacement).
- **Q-OPEN-3:** τ theo từng mức acceleration chưa hiệu chuẩn được (GSR không link episode ↔ cầu thủ FM). Implement phải fit τ theo pace/acc band và báo phân phối — nếu fit cho thấy τ gần như hằng số (không phụ thuộc acc), thì công thức τ(acc) là thừa và nên rút về τ hằng số (đơn giản hơn, đúng luật "một việc một module"). Tương tự, τ_dec theo acc là BLANK trong v1.
- **Q-OPEN-4:** GK ramp ảnh hưởng save% bao nhiêu — chưa có đo lường tách riêng; chỉ A/B + diagnostic D-GK mới trả lời.
- **Q-OPEN-5 (dữ liệu thật):** GSR chỉ là amateur, H1, 10 phút (phút 1–11). τ pro, τ H2 (mệt), turn-rate tức thời thật, quãng phanh thật — tất cả BLANK. Muốn số pro phải có full-match GSR pro (chưa có — cần ba quyết nguồn).
- **Q-OPEN-6 (lineage):** file lineage S-12 + Bài học 2 ghi sai "Sakura đã có ramp" (xem §0) — parent chuyển sang chat UI Game để sửa.
- **Q-OPEN-7:** decel-tới-dừng thật từ sprint (p50 3,24 s) dài hơn từ jog (1,2 s) — ngược trực giác "sprint phanh lâu hơn"? Không — decel-tới-dừng từ sprint đo cả đoạn sprint→jog→walk→dừng (đi qua nhiều mức), còn từ jog thì ngắn. Không phải mâu thuẫn; draft **không đặt cổng decel-tới-dừng** nữa (chỉ watch) vì metric này chi phối bởi khoảng cách tới đích (decision-layer: cầu thủ engine đi bộ tới anchor xa, cầu thủ thật dừng tại chỗ) chứ không phải bởi phanh — vAllow chỉ rút quãng 2,5 m cuối từ 1,25 s xuống 1,12 s, không thể rút 4,4 s về [0,8, 2,5] s (tính lại trong FIX-QC-L8-1.md). Vòng sau đo decision-layer riêng.
- **Q-OPEN-8 (mới, từ tính lại C-02):** decel từ sprint thật (7,0→2,5 p50 1,54 s, n=198) chậm hơn hẳn mô hình exponential một-τ (dự báo 0,58 s), trong khi decel từ jog khớp (0,40 vs 0,40 s). Giả thuyết: episode sprint-decel thật lẫn thời gian jogging sau sprint (cầu thủ sprint xong thường chạy jog tiếp một đoạn rồi mới giảm về đi bộ) — không phải phanh thuần. TAU_DEC=0,25 hiệu chuẩn trên anchor jog (n=1111, sạch hơn); sprint-decel chỉ watch trong v1.

## §14. Checklist implementer (làm theo thứ tự — không nhảy bước)

1. [ ] Đọc lại DRAFT này + BASELINE-L8 + FC27 §2.4 + S-12 (không làm theo trí nhớ).
2. [ ] Verify script đo trên control L5b: v2/v2b tái tạo đúng số BASELINE §3.
3. [ ] T-L8-00 fail-check: unit test mới phải FAIL trên control rồi mới implement (M-07d).
4. [ ] T-L8-01 → T-L8-08 theo ma trận §8 (một REQ một commit, backup trước khi sửa — `cp` trước, xác nhận xong mới edit).
5. [ ] Suite: giữ 139/141, không thêm fail.
6. [ ] A/B 3 seed (T-L8-09) → đối chiếu cổng §9 → báo cáo (pass/fail từng cổng, không tuyên bố Done).
7. [ ] Giao QC độc lập sau implement (T-L8-11) — implementer không tự approve.
8. [ ] 10 seed (T-L8-10) chỉ khi 3-seed pass hết + parent/ba gật.

---
*Draft v4: giai đoạn 1, 2026-11-07 (sửa theo QC vòng 3 — 1 Chặn C-3-01 + 2 Cần sửa M3-01/M3-02 + 5 Khuyến nghị R3-01→05). Chưa implement, chờ QC vòng 4 hẹp 3 mục + 5 khuyến nghị. Không tuyên bố Done/green_bug_free.*
