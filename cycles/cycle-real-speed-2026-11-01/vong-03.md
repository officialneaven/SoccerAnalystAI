# LAP-10X vòng 3 — Trace cơ chế toGK A-vs-B (2026-11-01)

- Ref: vong-02 phát hiện 3 (toGK volume chỉ bùng ở A: 416 vs B 115/C 194/D 143) + giả thuyết van áp lực.
- Làm: script `trace-togk.ts` (event stats, cùng 10 seed; variant B tạm rồi restore, diff rỗng, TEMP = 0) + đọc code chọn target + công thức điểm.
- Phát hiện 1 — cơ chế valve, từ CODE (không còn là giả thuyết tương quan):
  - Chọn target = argmax trên TẤT CẢ đồng đội (kể cả GK — mates không loại GK) với điểm = relProg01×0.55 + open×0.35 + roleBonus − lateral×0.15 (`pass.ts` scorePassTarget).
  - GK điển hình: relProg âm (~−0.5 → 0.1375) + open ~1 (0.35) ≈ 0.47; forward bị kèm: relProg +0.5 (0.4125) + open ~0.1 (0.035) ≈ 0.42 → GK THẮNG khi forwards bị kèm. Openness 0.35 đủ lấn progress trong ~25m. Valve nổ đúng khi đội bị kẹp và GK là người duy nhất thoáng — đúng thiết kế của trọng số, không phải bug chọn target.
- Phát hiện 2 — A và B CÙNG signature, chỉ khác tần suất (3.6x):
  - Successes: A 14 / B 5, tất cả 15–35m, own third, 100% underPressure (baseline all-pass 82.5%/84.1%), 0% progressive.
  - Failures attacker-led, KHÔNG có hậu vệ: A (402): AMR 175, AML 149, STC 48, AMC 27, MC 3; B (110): AMR 37, AML 43, STC 13, AMC 13, MC 3, DM 1. Valve nổ trên outlets tấn công (AML/AMR/STC), không phải CB build-up.
  - Fail profile A: notReached 274 (68%), kickFailed 106 (26%), intercepted 22 (5%); phase progression 271 (67%), build_up 129 (32%).
  - Kết luận: tần suất do pressing trục nhanh (A) + hỗ trợ chéo chậm (A) → forwards bị kèm nhiều hơn → GK-open thắng nhiều hơn. Cơ chế giống nhau, không có cơ chế riêng ở A.
- Hệ quả D3 (THIẾT KẾ, chưa implement — D3 sau D2 theo D9):
  - Không cấm đơn thuần (đã cảnh báo vong-02); valve trên outlets progression/transition, không phải CB.
  - Options: (i) GK-target penalty theo khoảng cách trong điểm (0 ở <20m → −0.4 ở 60m+; recycle ngắn own-third lúc bị pressing là bóng đá thật, giữ lại); (ii) cấm GK làm target khi carrier ở final-third (attack-coord > 2/3 sân — chuyền 70m+ về GK từ cuối sân đối phương là phi bóng đá); (iii) cả hai. Sau D3 phải đo substitution: GK-pass giảm chuyển thành recycle ngắn hay thành intercepted/kickFailed.
- Sửa trong vòng: KHÔNG sửa code production. Chỉ trace script + variant B tạm (đã restore về D1).
- Còn: D2 (vòng 4), D3 từ options trên, D4 wiring, calibration sút/phạm lỗi.
