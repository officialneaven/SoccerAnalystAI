# Review checkpoint giờ 6 (soát độc lập, 2026-11-01 ~05:30 giờ Việt Nam)

- Đối tượng soát: `runs/engine-hour6-2026-11-01.md` + `runs/measure-cards-seeds10-19-20261101.log` + `runs/measure-cards-seeds10-19.ts` (đã xác nhận tồn tại).
- Kết luận chung: đo thẻ seed mới ĐÁNG TIN, kết luận "gap không tái lập, không đổi pCard" là ĐÚNG. Buildup-stop 0/195 là tái lập mạnh (khác hẳn gap thẻ). Có 2 ghi chú diễn giải về số gộp (không phải lỗi worker). Không có kẹt cổng cần quyết trong đêm — mọi quyết vẫn chờ báo cáo chốt 07:15, KHÔNG ping ba.

## ĐÃ XÁC NHẬN (cộng lại từ log)
- Per-seed: foul 13+15+17+14+14+15+15+16+12+10 = 141 ✓ (14.10/trận); Y 34, 2Y 3, R 3, cards(b) 37 ✓ (3.70/trận); realization từng seed 30.8/26.7/29.4/7.1/21.4/40.0/40.0/18.8/33.3/10.0% đều đúng ✓; kỳ vọng từng seed @0.28 (3.6/4.2/4.8/3.9/3.9/4.2/4.2/4.5/3.4/2.8) đều đúng ✓; noIntent = 0 mọi seed ✓.
- Intent seed mới: dangerous 62 (44.0%), counter 33 (23.4%), other 46 (32.6%), buildup 0 ✓, tổng 141 ✓. Intent cards: dangerous 15/62 = 24.2%, other 12/46 = 26.1%, counter 10/33 = 30.3% ✓ — không có hiệu ứng intent (đúng thiết kế một roll chung) ✓.
- Prior-state: fouls 121/19/1, cards 34/3/0 → 28.1% / 15.8% / 0% ✓. Prior-0 trùng nominal 28% gần như đúng số; prior-1 z ≈ −1.2 (kỳ vọng 5.3, sd ~1.96) — chưa có ý nghĩa ✓ như worker ghi.
- Bằng chứng phẳng 0.28 từ event (không chỉ từ code): mọi yellow_card đều mang p=0.28 (34/34, 0 cái thiếu p) ✓. Second_yellow không mang p trong detail — worker ghi BLANK đúng, không suy p cho 2Y từ event ✓.
- Realization mới: 37/141 = 26.2%, kỳ vọng 39.5, z = −0.47 ✓. Gộp: 61/263 = 23.2%, kỳ vọng 73.6, z = −1.74 ✓.
- Buildup-stop: 0/141 seed mới + 0/54 dump cũ = **0/195** ✓.
- Số phụ: bàn seed mới 27/10 = 2.70/trận — worker ghi rõ "chỉ ghi nhận, không phân tích bàn, không dùng làm baseline bàn mới" ✓ (đúng kỷ luật phạm vi: giờ này chỉ đo thẻ).
- 3 kiểm tra trước khớp code đã đọc giờ 4: một đường emit foul + một đường roll (thành công = yellow_card + second_yellow = định nghĩa (b)) ✓; thứ tự intent counter → dangerous (không chain) → buildup (chain ≥ 3) ✓; sentOff chỉ ghi nhận, vẫn roll sau đuổi ✓.
- Cổng: sim.ts mtime vẫn 06:15 UTC, gk.ts 04:08 UTC — đều trước đợt 8h ✓. `MEMORY.md` mtime vẫn 16:23 UTC ✓. 1 pass tuần tự, không song song ✓. Không ping ✓.

## GHI CHÚ DIỄN GIẢI (không phải lỗi, để báo cáo chốt khỏi nói quá)
1. **Pooled z = −1.74 không phải bằng chứng gap còn lại.** Số gộp trộn mẫu gốc cực đoan (chính mẫu đã gợi ra câu hỏi — selection effect) với mẫu tái lập; kiểm định sạch là mẫu mới độc lập: z = −0.47, không có gap. Thêm nữa, −1.74 hai phía p ≈ 0.08 (không đạt 0.05). Kết luận "không đổi pCard" đứng; đừng trình pooled −1.74 như "vẫn hơi lệch" để mở đường chỉnh pCard sau này.
2. **Prior-1 (15.8%, 3/19) và prior-2plus (0/1) đều quá nhỏ để kết luận** về roll sau thẻ đầu / sau đuổi — worker đã ghi đúng; giữ mở, không thành phát hiện.
3. **Buildup-stop 0/195 là tái lập MẠNH, ngược với gap thẻ.** 15 trận, 0 lần — nhánh gần như không kích hoạt. Cơ chế vẫn BLANK (foul detail không mang third/chain/khoảng cách) — hướng đo sau của worker đúng (trace nội bộ hoặc emit thêm field, cả hai đều cần duyệt riêng vì chạm emit/code), không phải sửa code ngay.
4. **Spread realization từng seed (7.1%–40.0%) là nhiễu nhị thức bình thường** ở ~14 foul/seed (sd ~12 điểm phần trăm) — không có seed nào là outlier cần giải thích riêng.

## Hướng cho run 06:22 (run đo cuối trước chốt)
- Làm NHẸ đúng kế hoạch worker + review giờ 5: KHÔNG mở đo nặng mới. Chốt danh sách quyết cho báo cáo 07:15: 4 quyết giờ 3 (trần flight, cấm chuyền dài về GK, wiring pass_failed, mục tiêu đơn vị mỗi đội) + toàn bộ baseline khóa (giờ 3 + v2 giờ 5) + gap thẻ đã về variance + buildup-stop 0/195 còn mở + các tầng chưa đụng (fatigue, recycle, tốc độ, atlas).
- Sau 07:15: không làm thêm việc cải thiện mới; chỉ báo cáo chốt trong chat này (job final riêng).
