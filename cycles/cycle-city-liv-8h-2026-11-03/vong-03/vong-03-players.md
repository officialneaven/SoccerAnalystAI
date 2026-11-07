# Vòng 03 — Card cầu thủ / role (đoạn 2790–2830, bàn 2)

Quy tắc: số áo không đọc được → ghi role + "số áo không đọc được", KHÔNG đoán tên. Chỉ ghi điều thấy trong frame. Ăn mừng / cận cảnh / HLV không dùng làm live state, chỉ dùng xác nhận scorer và hành vi.

## P1 — Cầu thủ City cầm bóng triển khai (áo xanh nhạt, số áo không đọc được)

- Hành động: giữ bóng và tiến lên từ khu giữa sân về phía cầu môn Liverpool trong 2790–2799 (f0001–f0010), rồi ở biên gần camera ngoài vòng cấm trong 2800–2802 (f0011–f0013); bóng được đưa vào khu vực vòng cấm sau đó.
- Di chuyển: hướng tiến lên rõ (progression, không phải probing ngang) — từ giữa sân dọc biên gần camera vào final-third. Tốc độ chạy, quãng đường, số lần chạm bóng: BLANK (1fps + 360p không đo chắc).
- Không card riêng cho "người kiến tạo" hay "người sút": ở 360p, không phân biệt chắc được cầu thủ cầm bóng ở biên (f0011–f0013) có phải cùng người với cầu thủ trong vòng cấm ở f0014–f0017 hay không, và frame sút không bắt được — không gộp thành một cầu thủ, không đoán tên.

## P2 — Cầu thủ City trong vòng cấm trước bàn (áo xanh nhạt, số áo không đọc được)

- Hành động: có mặt ở trung lộ và phía xa cầu môn trong 2803–2805 (f0014–f0016); ở frame rộng cuối f0017 (≈2806) vẫn thấy cầu thủ City quanh vòng cấm nhưng không xác định được ai là người sút.
- Không ghi thành card "người sút": frame sút không bắt được, số áo trong frame rộng không đọc được. Scorer Haaland chỉ được xác nhận qua ăn mừng (P5), không phải qua card này — giữ tách bạch như vòng 01 và vòng 02.
- Mapping: shot của bàn này — vị trí sút, loại sút, cover count, presser: tất cả BLANK (xem vong-03-params.md).

## P3 — Thủ môn (Liverpool, áo vàng, số áo không đọc được)

- Hành động: đứng/set trong khu vực cầu môn ở các frame rộng 2803–2806 (f0014–f0017); không đổi sang tư thế nằm trong bất kỳ frame rộng nào của đoạn này.
- Khác vòng 01 và vòng 02: vòng 01 dive KHÔNG QUAN SÁT ĐƯỢC (GK đứng set → bóng trong lưới giữa 2 frame), vòng 02 dive quan sát được ở mức 1 frame (đứng → nằm), vòng 03 GK vẫn đứng ở frame rộng cuối rồi cắt sang ăn mừng — nên tư thế dive cho bàn 2 là CHƯA QUAN SÁT ĐƯỢC. Không ghi GK đứng sai vị trí, phản ứng chậm hay không dive — khoảng cắt cảnh giữa f0017 và f0018 có thể chứa dive mà 1fps không bắt được.
- Cận cảnh GK ở cuối đoạn (f0040≈2829): chỉ là closeup sau bàn, không dùng suy trạng thái GK trước pha bóng hay phong độ GK.

## P4 — Hậu vệ Liverpool quanh vòng cấm (áo đỏ, số áo không đọc được)

- Hành động: dàn goal-side trong suốt đợt triển khai 2790–2802 (f0001–f0013), dịch theo bóng về phía biên gần camera; quanh vòng cấm ở 2803–2806 (f0014–f0017); không quan sát được pha chặn sút (block) hay tắc bóng nào rõ ở 1fps.
- Không card riêng từng người: ở 360p, số áo trong frame rộng không đọc được, không đoán tên.
- Vai trò quan sát được: giữ vị trí goal-side theo cụm, dịch chuyển theo bóng, không lao ra áp sát có tổ chức trong các frame rộng. Cầu thủ Liverpool ngoài frame = UNKNOWN. Tên block chi tiết = BLANK (xem vong-03.md).

## P5 — Haaland trong ăn mừng (City, mặt nhận diện được ở cận cảnh, không dùng số áo frame sút)

- Hành động: chạy ăn mừng ở cận cảnh (f0018≈2807 profile, f0019 chạy về phía khán đài), chạy về phía cột cờ góc (f0022≈2811), trung tâm nhóm ôm nhau (f0025≈2814, f0028≈2817, f0037≈2826, f0041≈2830).
- Vai trò của card này: CHỈ xác nhận scorer ở mức HIGH (celebration focus Haaland ở nhiều frame liên tiếp), không dùng để chứng minh người sút trong frame rộng là Haaland — đó là hai loại frame khác nhau, và vòng này thậm chí không có frame sút.
- Cận cảnh mặt Haaland ở f0018–f0019: dùng xác nhận scorer, không dùng suy live state hay phong độ.

## P6 — Các nhân vật chỉ xuất hiện ở cutaway (không card live)

- HLV áo đen (f0031≈2820, f0034≈2823): cutaway, loại ra; không ghi tên HLV, không suy chiến thuật từ biểu cảm.
- GK Liverpool cận cảnh (f0040≈2829): cutaway, xem P3.
- Cầu thủ City trong nhóm ăn mừng ngoài Haaland (f0020, f0025, f0028, f0037, f0041): số áo trong các frame ăn mừng này không đọc chắc được để dùng làm identity → không ghi số, không đoán tên; chỉ ghi là cầu thủ ăn mừng cùng Haaland.
