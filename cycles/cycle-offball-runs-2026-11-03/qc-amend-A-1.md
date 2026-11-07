# QC vòng 1 — Bản nháp sửa thiết kế off-ball phương án A (2026-11-04)

- Verdict: **FAIL** — Phần 1 chưa đủ để triển khai như đang viết; sửa rồi re-QC lại.
- QC: subagent độc lập (verify-only), không sửa file, không triển khai code. Bản ghi này do con chép lại từ báo cáo QC giao 2026-11-04 ~20:38.
- File QC: `design-offball-runs-AMEND-A-DRAFT.md` (23.884 byte). Thiết kế gốc không đụng.

## Finding CHẶN

### B1 — Công thức gate §1.2 chưa đủ (Phần 1)
(a) Dead zone 10m: endpoint = vị trí + hướng × cap 10m, vượt line thì đổi sang chạy ngang → runner onside cách line < 10m không bao giờ chạy goalward nữa; tiền đạo sống quanh line nên gần như không chạy goalward; cũng không bao giờ "giữ line" TẠI line. Trái với hành vi "canh line" bản nháp tuyên bố và làm hỏng through-ball cho trường hợp phổ biến nhất. Sửa: goalward phải được capped khoảng cách tại line (endpoint = min(current+10, secondLast)); chỉ chạy ngang khi đã TẠI line.
(b) Lùi về được hứa nhưng không có cơ chế: luật viết "chạy ngang HOẶC lùi về" nhưng cơ chế duy nhất là lateral [0, flank] — không vector lùi, không điều kiện chọn lùi vs ngang. Receiver bị lead đưa qua line trong flight (hợp lệ lúc chuyền) sau flight sẽ kẹt ngoài line chạy ngang mãi. Sửa: ghi rõ luật lùi hoặc ghi rõ "chỉ ngang" kèm lý do.
(c) Tần suất check mô tả sai code: nháp viết check "mỗi lần issue run (mỗi tick)" nhưng code thật (sim.ts.post-implement-v1b currentRun) tiếp tục run sống tới cap mà không re-gate — run goalward cấp hợp lệ vẫn chạy tiếp nếu line tụt giữa chừng, và nháp không ghi hành vi continuation. Sửa: ghi rõ continuation có re-gate không và giữa run xử lý ra sao.

### B2 — Lever GK recycle §3.2 không có tác dụng cơ học (chặn riêng Phần 3)
GK ĐÃ là ứng viên hợp lệ ngoài final-third (ban D3 chỉ skip GK khi carrierAttack >= 2/3 pitch). Lever "GK trở thành ứng viên với đúng điểm D3, không cộng bonus" không đổi điểm nào, không đổi tập ứng viên. Tính thử: DC bị press, GK ≈ 0,52 < MC ≈ 0,75 (roleBonus + progress thắng GK). Điều kiện (3) không ngăn được vì roleBonus + progress vẫn thắng. Test "GK được chọn" sẽ fail khi còn một tiền vệ có progress dương. Sửa: lever phải thực sự đổi cái gì đó (score term có điều kiện hoặc giới hạn tập ứng viên) rồi đề xuất lại; test phải khống chế fixture. Wording kèm: điều kiện (3) lẫn "forward target" với "mọi target cùng đội" — ghi rõ tập nào; điều kiện (2) ghi rõ "gần carrier".

## Finding KHÔNG CHẶN (sửa kèm trước khi triển khai)

- **N1:** §1.3 lẫn cờ với situation: "situation ~94/trận" là SAI — 94 là trung bình số CỜ (103/95/85); situation thật ≈ 412/380/340 (catch 25%). Chuỗi "situation ~94 → một chữ số" đánh giá thấp rủi ro cổng (situation 40 → flag 10, trên cap). §1.6 đúng (cổng 4,5 quyết ở 10 seed) nhưng §1.3 phải sửa số.
- **N2:** Test lead §2.3 thiếu baseline throw-in (bảng A/B không có số throw-in pre-implement) nên guard "không sụp về ~0" không thực thi được. Sửa: đo baseline throw-in trên seeds 42,1,2 rồi ghi guard bằng số. Thêm test thành công §2.2(b) (receiver dọc biên nhận được tại biên).
- **N3:** Wording §1.5 "luật duy nhất cho cả M1 và M2" nói quá — M2 chặt hơn (endpoint ≤ secondLast luôn), M1 dùng max(); hai luật chỉ trùng khi runner onside. Sửa dòng 1 §1.5 cho khớp phụ lục dòng 7.
- **N4:** "Gấp ~18×": 94,3/4,5 ≈ 21×; 18× là so với baseline 3 seed 5,3 — ghi rõ mẫu số. Ví dụ lead dùng pace-20 (sprint 9,45/jog ~5,25; pace-15 là 8,1/4,5 → overshoot 16,2m/9m) — ghi pace. Line ref through-ball thực tế sim.ts:1822.
- **N5:** Taper vận tốc trong mô hình dự đoán về hiệu ứng vẫn là clamp vị trí về biên; điểm đúng là nó được ghi rõ lý do vật lý thay vì clamp output câm. Yêu cầu triển khai: taper BÊN TRONG computeLeadPoint (không clamp output sau đó); unit test thuần không phân biệt được hai cách — cần soát code lúc triển khai.

## Đã xác minh ĐÚNG (không finding)

Phụ lục 5 § bị thay đều có thật trong gốc; §7 giữ nguyên khớp từng ngưỡng; §6/M2/M3/M4 và subsystem khác không đổi; cơ chế A còn lại đúng (endpoint ≤ secondLast mọi third, max() cho sau line, tại line chạy ngang jog không sprint không đứng yên, line dâng cấp lại goalward, through-ball không bị đụng); số học lead đúng; flight target và event lead một điểm; D4 tick 691 có gốc; 4 điều kiện GK đều có gốc, không đụng D3/final-third/D2 cap, cổng A/B 1–2/trận hợp lý, bucket 89,5% ở 20–30m có gốc; intent run ngang đổi đúng; §7 + baseline 5,3 trình bày trung thực; phạm vi đúng (draft riêng, không sửa gốc/code; phần 2/3 ghi rõ chờ re-QC).

## Hướng sửa (quyết của con sau QC, 2026-11-04)

1. Sửa §1.2 theo B1; sửa §1.3 theo N1; sửa wording N3/N4; ghi chú triển khai N5.
2. Đo baseline throw-in seeds 42,1,2 rồi ghi guard bằng số (N2) + thêm test thành công §2.2(b).
3. **Phần 3 (GK recycle) RỜI khỏi đợt triển khai này** — giữ lại dạng ĐỀ XUẤT HOÃN (deferred) trong nháp kèm lý do B2, không đề xuất lại cơ chế mới trong vòng này. Lý do: recycle pre-implement chỉ 1–2/trận, mất nó không phá calibration; sửa scoring GK là cơ chế mới rủi ro, để vòng lặp sau nếu hành vi này thực sự cần.
4. Re-QC lại sau sửa (trọng tâm vào các § đã sửa).
