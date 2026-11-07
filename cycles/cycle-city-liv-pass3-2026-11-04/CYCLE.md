# CYCLE — Mổ xẻ Man City vs Liverpool, pass 3: clip liên tục phân xử các mốc còn mở (2026-11-04)

- Lệnh ba: "Tiếp" 2026-11-04 ~01:26, sau khi CLOSING-pass2 đã giao. Pass 3 không quyết thay ba mục nào trong 16 quyết định ở CLOSING-pass2 §5 — chỉ sản xuất bằng chứng clip để ba quyết.
- Trạng thái: ☐ Not done (chưa LAP-10X, chưa audit theo vòng, chưa QC độc lập).
- Nguồn: video `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, KHÔNG scorebug, KHÔNG đồng hồ). Mọi mốc là thời gian video. Tỉ số chung cuộc UNKNOWN. Scorer bàn 3 HIGH-theo-ăn-mừng (#42 SEMENYO), CHƯA frame-proven.
- Phương pháp (kế thừa P2-5): clip liên tục 2fps cho toàn cửa sổ + 5fps quanh khoảnh khắc chốt + crop cầu môn khi cần. Frame cutaway loại ra; replay gắn nhãn REPLAY; stat board quảng cáo không phải dữ liệu. Luật trung thực: chỉ ghi điều thấy; chưa quan sát thì BLANK, không suy thành "không tồn tại". Luật tư duy cầu thủ (ba chốt 2026-11-03): mỗi hành động ghi thêm lý do/tư duy + bước tiếp theo nó chuẩn bị + lối chơi nó phục vụ; game-state UNKNOWN ghi rõ.

## Hạng mục (thứ tự C1 → C5)

| Mã | Mốc | Phân xử cái gì | Clip đã có sẵn? |
|---|---|---|---|
| C1 | Bàn 2 ~2805–2808 + bàn 3 ~3151–3154 | Đọc lại clip 5fps hg2/hg3 của P2-5 để phân xử L15 (presser/cover tại thời điểm sút) + class file 61 của đường đưa bóng cuối (CROSS chờ quyết của ba — chỉ ghi ứng viên class, không tự quyết) | CÓ — hg2 2802–2808, hg3 3149–3155 (P2-5); không tách lại, chỉ đọc lại + crop bổ sung nếu cần |
| C2 | W5 3000–3005 | Ứng viên chase f3004–f3005: carrier có xác định được không, chaser có thu hẹp khoảng cách không (đủ 3 điều kiện vòng 08 S1?) | CHƯA — tách mới 2fps + 5fps |
| C3 | W7 5100–5110 | Gesture t≈5110: actor là City hay Liverpool (màu áo trong clip liên tục); nhãn cửa sổ: (PROBING, COMPACT BLOCK) chỉ đúng 5100–5101 hay cả cửa sổ (hai lát cắt?) | CHƯA — tách mới 2fps + 5fps |
| C4 | W4 2395–2405 | Carrier "2x": số áo chữ số thứ hai có đọc chắc được từ clip liên tục không (22 vs 23); outcome cuối pha 1v1 (chuyền/sút/phạm lỗi/carry tiếp) | CHƯA — tách mới 2fps + 5fps, crop lưng áo nếu cần |
| C5 | Sau bàn 4, 3676–3720 | Mâu thuẫn 3720 (BUILD-UP vs PROGRESSION): switch xảy ra ở đâu, vị trí bóng chính xác, lý do chuyển phase (luật file 87 §7) | CHƯA — tách mới 2fps (cửa sổ dài 44s) + 5fps quanh switch nếu bắt được |

## Không làm trong pass 3

- Không quyết scorer bàn 3, L15 bàn 3 (chỉ phân xử bằng chứng, quyết thuộc về ba), CROSS classification, gesture dossier fix, RECYCLE/HOLD catalog, nhãn W7 (chỉ ghi bằng chứng cho ba chọn), carrier chốt số, 3720 (chỉ ghi switch + lý do quan sát được).
- Không mở hạng mục mới ngoài C1–C5. Không sửa file pass 2 hay cycle 8h.
- Mỗi hạng mục viết đúng 4 file vào `pass3-C<N>/`: pass3-C<N>.md, -players.md, -events.md, -params.md (mapping 6 tầng tư duy + § bổ sung nếu cần). Cập nhật INDEX.md sau mỗi hạng mục.

## Tiến trình

- [x] C1 đọc lại hg2/hg3 (L15 + CROSS ứng viên) — shot-frame BLANK cả 2 bàn, L15 BLANK; chấm f11 không phải bóng trong lưới
- [x] C2 clip W5 (chase đủ chuẩn?) — KHÔNG PHẢI CHASE, chạy song song rồi phân kỳ
- [x] C3 clip W7 (gesture actor + nhãn 2 lát cắt?) — actor áo xanh nhạt = City; nhãn chờ ba chọn
- [x] C4 clip W4 (carrier 2x + outcome) — số áo 22 (7 frame độc lập); outcome phân loại BLANK
- [x] C5 clip sau bàn 4 (switch 3720 + lý do) — 3720 giữa sân, ủng hộ BUILD-UP nhưng possession BLANK; switch + lý do BLANK
- [x] CLOSING-pass3.md + báo cáo (không tự ghi Done khi chưa QC)
- Còn chờ ba (không lẫn vào pass 3): 16 quyết định CLOSING-pass2 §5; chọn A/B sửa off-ball; giờ chạy cron video chiến thuật 5/ngày.
