# QC ĐỘC LẬP — D1 tốc độ thật, cycle-real-speed-2026-11-01 (verify-only, 2026-11-01)

- QC: subagent độc lập (không phải người build). Phạm vi: chỉ kiểm chứng, không sửa code/test/file khác.
- **VERDICT: PASS trong phạm vi kiểm chứng.** Cả 5 điểm đều đạt; các finding dưới đây đều ở mức diễn đạt/đầy đủ, không finding nào chặn D1.
- Ngoài phạm vi (không xác minh, đã ghi là mở trong vong-01/vong-02): tính đúng của hằng số tốc độ so với dữ liệu thực (PROVISIONAL, chờ validate GSR SoccerTrack); cơ chế toGK van áp lực (chờ trace A-vs-B).

## 1. Diff — ĐẠT
- `diff backup/sim-20261101-pre-speed.ts engine/src/sim.ts`: đúng 1 hunk, dòng 502–521, trong `movePlayer` duy nhất — comment v0.8, effortMult sprint 1.2→1.8 / walk 0.5→0.45, base (0.05 + pace/20×0.07)→(0.073 + pace/20×0.102), clamp từng trục → cap theo độ lớn vector. Không hunk nào khác.
- `grep -rn "TEMP ABLATION" engine/` = 0 (cả `src/` lẫn toàn `engine/`). Không còn code experiment.
- `diff engine/src/sim.ts cycles/.../sim-d1-current.ts` = IDENTICAL.

## 2. Test suite — ĐẠT
- Lệnh QC tự chạy từ `engine/`: `node --test test/*.test.ts` → **80 test, 80 pass, 0 fail** (~87s). Khớp báo cáo vòng 1.
- Lưu ý: `node --test test/` vẫn lỗi resolve như đã ghi — lệnh đúng là glob trên.

## 3. Trước/sau từ log gốc (không dùng vong-01.md làm nguồn) — ĐẠT
Baseline = `cycles/cycle-8h-improvement-2026-10-31/runs/measure-calib-10seed-20261101.log` (giờ 3, 10 seed 42,1–9); sau = `measure-calib-post-speed-20261101.log` cùng seed/fixture.

| Chỉ số | Trước | Sau (D1) | vong-01 ghi | QC |
|---|---|---|---|---|
| Bàn | 17 (1.70) | 28 (2.80) | 1.70→2.80 | ✓ |
| Sút | 245 (24.50) | 424 (42.40) | 24.50→42.40 | ✓ |
| Chuyền | 73.4% | 71.6% (7545/10532) | 73.4→71.6 | ✓ |
| notReached | 284 | 559 | 284→559 | ✓ |
| intercepted | 631 | 557 | — | ✓ |
| Tới GK | 5/138 = 96.5% (vol 143) | 14/402 = 96.6% (vol 416) | 96.5→96.6, vol 143→416 | ✓ |
| GK phát bóng hỏng | 44/159 = 78.3% | 106/255 = 70.6% | 78.3→70.6 | ✓ |
| Foul | 122 (12.20) | 166 (16.60) | 12.20→16.60 | ✓ |
| Thẻ (a)/(b)/(c) | 21/24/3 | 41/53/12 | (b) 2.40→5.30, đỏ 1.20 | ✓ |
| Việt vị events | 35 (3.50) | 33 (3.30) | 3.50→3.30 | ✓ |
| Presence việt vị | 6.5% (10 seed) | 5.2% (5590/108040) | 6.5→5.2 | ✓ |
| Corner | 25 (7 shots, 1 bàn) | 38 (12 shots, 3 bàn) | 25→38 | ✓ |
| xG | 14.60 (1.46) | 22.45 (2.24) | 1.46→2.24 | ✓ |

### 3a. Save rate khóa — ĐẠT, nhất quán
- Trước: review giờ 3 chốt split khóa — open on-target 77 (66 saved + 11 bàn) + pen 7 (5 bàn + 2 saved) + header 7 (1 bàn + 3 saved + 3 off) + open off 132 + blocked 22 = 245; on-target 88; save events 71 = 88−17 → **80.7%**. Log shot2tier-v2 xác nhận pen 7 (5 bàn, 2 saved). QC tự cộng lại khớp.
- Sau (`verify-saves-post-speed-20261101.log`, QC tự cộng): saveKind caught 84 + parried 23 + deflected 8 + penalty 1 + parriedBehind 6 + header 1 = **123 events**; pen 8 (6 bàn, 2 saved); header 12 (3 bàn, 5 saved, 4 off); open on-target 134 (19 bàn + 115 saved), off 245, blocked 25; tổng sút 424 ✓; on-target 150 ✓.
- Events: 123/(123+28) = **81.5%** ✓. Prevented: (115+5+2)/150 = 122/150 = **81.3%** ✓. Chênh đúng 1 = 1 save-on-goal (save event nhưng bóng vẫn vào) — giải thích trong vong-01 khớp số học.
- Không tráo định nghĩa: dòng `saveRate 80.4% (115/143)` trong log measure sau là định nghĩa trộn cũ (gkDist saves / mẫu số gồm cả bàn pen/header); vong-01 và báo cáo đều KHÔNG dùng nó làm save rate khóa — đúng theo cảnh báo trong review giờ 3 ("KHÔNG trích dòng đó nữa").

### 3b. Top speed FULL — ĐẠT
- `diag2-post-speed-20261101.log`: FULL-exclusion top = **8.54 m/s**, teleports(>12m) = 0, top-10 8.54/8.48/8.42. Trước (diag2-verify giờ 3): 5.56 m/s. Parity top 11.01 là restart placements, bỏ qua theo luật cũ — đúng.
- Kèm theo: presence diag2 5 seed 6.4%→5.3% ✓, median margin 0.1m→1.4m ✓, năng lượng FT 61.2 (5 seed, khớp playerMetrics) ✓.

## 4. Ablation 2×2 — SỐ HỌC ĐẠT, KẾT LUẬN GIỮ CHUẨN HOÁ ĐẠT, DIỄN ĐẠT CẦN SỬA (xem F1)
Số QC tự đọc từ 2 log ablation + 2 log chính (cùng 10 seed, cùng format script đo):

| Cấu hình | notReached | intercepted | toGK vol | Bàn | Sút | Chuyền |
|---|---|---|---|---|---|---|
| D cũ + per-axis | 284 | 631 | 143 | 17 | 245 | 73.4% |
| C cũ + normalized | 321 | 378 | 194 | 25 | 257 | 75.5% |
| B mới + per-axis | 373 | 829 | 115 | 30 | 420 | 72.1% |
| A mới + normalized (D1) | 559 | 557 | 416 | 28 | 424 | 71.6% |

- Hiệu ứng chéo: C−D = **+37**, A−B = **+186** ✓. Hiệu ứng tốc độ: B−D = **+89**, A−C = **+238** ✓. Tổng D→A = **+275** ✓.
- Phân rã đầy đủ: tốc độ (main) 89 (32%) + chéo (main) 37 (13%) + tương tác 149 (54%) = 275. Tương tác mới là thành phần lớn nhất.
- "Sút gần như chỉ do tốc độ": D 245 / C 257 vs B 420 / A 424 — tách sạch theo tốc độ ✓.
- "Phòng ngự dựa vào bonus chéo": intercepted C 378 vs D 631 ở cùng tốc độ cũ — hậu vệ mất 253 lần cắt bóng khi bỏ clamp chéo ✓ (mức % xem F3).
- Bonus chéo tuyệt đối sprint pace 20: cũ 6.11−4.32 = 1.79 m/s; mới 13.36−9.45 = 3.91 ≈ 3.92 m/s ✓.
- Kết luận "GIỮ chuẩn hoá" đứng vững vì clamp từng trục là phi vật lý (chéo nhanh hơn √2 lần) — quyết này không phụ thuộc vào tỉ trọng hiệu ứng. Ablation ủng hộ "chuẩn hoá có tác động lớn trong cấu hình mới", nhưng xem F1 về từ "trội".

## 5. Trung thực — ĐẠT (với các ghi chú F1–F7)
- vong-01 ghi rõ giả thuyết: notReached do mất bonus chéo ("giả thuyết… cần trace xác nhận, chưa kết luận") ✓; toGK là "giả thuyết" ✓; save-on-goal "chưa xác định case cụ thể" ✓.
- vong-02 ghi rõ: cơ chế intercepted "là giả thuyết"; toGK "CHƯA trace"; D3 "KHÔNG cấm đơn thuần" cho tới khi trace ✓. CYCLE.md đã cập nhật D3 theo hướng này ✓.
- Không số nào phóng đại trong các claim chính: "GẤP ĐÔI" notReached 284→559 = 1.97x ✓; toGK "2.9x" 416/143 = 2.91 ✓; "bàn vào target" 2.80 ∈ [2.5, 3.0] ✓; "đỏ 1.20/trận" = 12/10 ✓.
- Trạng thái trung thực: CYCLE.md và vong-01/vong-02 đều giữ ☐ Not done, không ghi green_bug_free ✓.

## Finding (tất cả minor, không đổi verdict)
- **F1 — "Chéo là nguyên nhân trội" diễn đạt quá mạnh (vong-02 + dòng tổng kết CYCLE.md).** 186/275 = 67.6% là hiệu ứng chéo *điều kiện* ở tốc độ mới, đã gộp cả tương tác 149 vào chéo. Phân rã sạch: tương tác 149 (54%) > tốc độ 89 (32%) > chéo 37 (13%). Từ A, revert tốc độ giảm 238 còn revert chuẩn hoá giảm 186 — tốc độ mới là lever đơn lớn nhất. Đề xuất sửa câu thành: "tăng notReached chủ yếu đến từ tương tác tốc độ × chuẩn hoá (149/275); chéo có hiệu ứng điều kiện lớn ở tốc độ mới (+186)". Quyết giữ chuẩn hoá không bị ảnh hưởng (lý do vật lý).
- **F2 — So sánh bàn B vs A mong manh (vong-02).** B = 30 bàn gồm 1 trận seed 7 tỉ số 4-5 (9 bàn); bỏ trận đó B chỉ còn 21. Thứ tự B > A không robust; không nên dùng nó để suy luận về bàn. Claim robust là sút, notReached, intercepted.
- **F3 — "Mất gần nửa lần cắt bóng" chưa chính xác (vong-02).** 631→378 là −253, tức −40.1%, không phải ~50%. Sửa thành "mất ~40%".
- **F4 — Ablation bỏ sót chiều việt vị (vong-02).** B có 61 offside events (6.10/trận) so với A 33 / C 35 / D 35 — per-axis + tốc độ mới gần như gấp đôi việt vị. Hiện tượng này chưa được phân tích; không ảnh hưởng D1 (A = 33, ổn định) nhưng cần ghi vào backlog vòng sau trước khi kết luận về clamp chéo.
- **F5 — Bẫy bucket "off" trong log measure (ghi chú cho người đọc sau).** `off=265` sau D1 là số dư (open off 245 + header 12 + pen 8), không phải số sút chệch đích thực (249 = 245 + 4 header off + 0 pen off). Tương tự trước D1: off=146 = open off 132 + header 7 + pen 7. vong-01 không trích sai số này, nhưng người đọc sau không được trích 265 làm off-target.
- **F6 — Cơ chế shot-trigger chưa gắn nhãn giả thuyết (vong-01).** "Vào range nhiều hơn → roll 15% nổ nhiều hơn" được viết như cơ chế, nhưng chưa có trace; ablation chỉ chứng minh quan hệ nhân quả tốc độ→sút (245/257 vs 420/424), chưa chứng minh micro-cơ chế range-entry. Gắn nhãn "giả thuyết" cho vế cơ chế.
- **F7 — Vệ sinh tài liệu (nhỏ).** (a) Cột TEST trong ma trận CYCLE.md vẫn ghi `node --test test/` — lệnh này lỗi resolve; lệnh đúng là `node --test test/*.test.ts`. (b) Dòng "chưa QC độc lập" trong CYCLE.md sẽ hết hạn ngay khi báo cáo này được giao — builder cập nhật sau khi nhận QC (QC không tự sửa file khác theo nhiệm vụ).

## Kết luận QC
D1 đạt trong phạm vi kiểm chứng: code đúng phạm vi, không dư experiment, test 80/80 do QC tự chạy lại, mọi số trước/sau và ablation đều cộng lại khớp từ log gốc, định nghĩa save rate không bị tráo, giả thuyết được ghi rõ là giả thuyết. Builder sửa F1–F7 ở mức văn bản (không cần chạy lại đo) trước khi chốt vòng 2, rồi tiếp tục vòng 3+ theo thứ tự D9.
