# Chiến thuật pass 3 — C5: Players / Roles visible (3676–3720)

- ☐ Not done — chỉ hạng mục chiến thuật C5, chưa qua LAP-10X, chưa qua audit theo vòng, chưa qua QC độc lập, không ghi green_bug_free.
- Nguồn frame như `tactics-pass3-C5.md` (frame hệ thống trong `../pass3-C5/`, không tách frame mới). Mọi mốc là thời gian video, KHÔNG quy phút trận. Tỉ số chung cuộc UNKNOWN, phút trận UNKNOWN.
- Quy tắc ghi: role + vị trí + hành động nhìn thấy. Số áo chỉ ghi khi đọc chắc — trong cửa sổ này ở 360p đa số không đọc chắc → ghi role + "số áo không đọc được". KHÔNG đoán tên cầu thủ. Không ghi cầu thủ nào chỉ xuất hiện trong khán đài (CĐV không phải cầu thủ). Không tạo card carrier giả cho mốc 3720 (carrier = BLANK).
- Kế thừa, không tự quyết lại: scorer bàn 3 giữ HIGH-theo-ăn-mừng (#42 SEMENYO), CHƯA frame-proven — scorer bàn 3 nằm ngoài cửa sổ C5, không có card scorer nào trong file này. Ba điểm đã phân xử (gesture City t≈5110, W5 chạy song song rồi phân kỳ, carrier W4 #22) nằm ngoài cửa sổ này, không có card nào chạm tới chúng, không phát hiện mâu thuẫn mới với chúng.

## 1. Liverpool (áo đỏ)

| Card | Role visible | Vị trí + hành động nhìn thấy | Bằng chứng | Ghi chú chiến thuật |
|---|---|---|---|---|
| LIV-ATT-01 | Tiền đạo / cầu thủ tấn công dàn cao quanh vòng cấm phải (L1–L3) | Trong/vanh vòng cấm phải, hướng vào cầu môn phải, ép hàng thủ xanh nhạt lùi goal-side | `frames/f_0032.jpg` (3691,5), `frames/f_0036.jpg` (3693,5), `frames5/cutout_010.jpg` (3694,8) | Số áo không đọc được. Bước tiếp theo chuẩn bị là đường bóng cuối vào vòng cấm (loại cuối BLANK). Không chốt là người sút hay người chuyền cuối — bóng không phân giải chắc |
| LIV-ATT-02 | Cầu thủ đỏ ở khu vực arc / rìa vòng cấm (L2) | Gần chấm bóng lỏng ở khoảng trống tại 3687,5, không ở chân chắc chắn | `frames/f_0024.jpg` (3687,5) + crop centre của hệ thống | Số áo không đọc được. Không chốt là carrier — bóng lỏng, không ở chân ai trong frame |
| LIV-MID-01 | Cầu thủ đỏ dàn đều giữa sân (L4) | Rải khắp giữa sân từ 3712,0 tới ít nhất 3722,0, giữ cự ly, không pressing sprint quan sát được | `frames5/cutin_011.jpg` (3712,0), `frames/f_0088.jpg` (3719,5), `frames5/end_006.jpg` (3720,0) | Số áo không đọc được. Không gán possession cho card này hay bất kỳ card đỏ nào ở L4 |
| LIV-MID-02 | Áo đỏ tiền cảnh ở 3720,0 (quay lưng về camera) | Đứng tiền cảnh giữa sân, cách một áo xanh nhạt vài mét, không duel sát người, không sprint áp sát trong frame | `frames5/end_006.jpg` (3720,0) + crop `crop_end006_mid.jpg` của hệ thống | Lưng có chữ số đơn nhìn như 8 nhưng **không đọc chắc ở 360p → không chốt số áo**. Đây là cầu thủ gần nhất với "người cầm bóng ứng viên" theo dossier, nhưng bóng không phân giải chắc ở chân cầu thủ này → carrier tại 3720 = BLANK, không gán card này là carrier |

## 2. City (áo xanh nhạt)

| Card | Role visible | Vị trí + hành động nhìn thấy | Bằng chứng | Ghi chú chiến thuật |
|---|---|---|---|---|
| CITY-DEF-01 | Hậu vệ goal-side trong/vanh vòng cấm phải (L1–L3) | Đứng giữa bóng và cầu môn phải, giữ shape, không lao ra khỏi cụm để áp sát có tổ chức | `frames/f_0016.jpg` (3683,5), `frames/f_0032.jpg` (3691,5), `frames/f_0036.jpg` (3693,5) | Số áo không đọc được. Tư duy đọc từ shape: giữ cầu môn được che chắn, chờ bóng lỏng để phá/phản công (outcome BLANK). Không gán tên block (low/compact/containment = BLANK) |
| CITY-DEF-02 | Cầu thủ xanh nhạt tư thế thấp gần bóng ở arc (L2) | Tư thế thấp/sắp ngã gần chấm bóng lỏng ở arc tại 3687,5 | `frames/f_0024.jpg` (3687,5) + crop centre của hệ thống | Số áo không đọc được. Không chốt là tắc bóng thành công, trượt ngã, hay xoạc — chỉ ghi tư thế. Không gán card này là presser của một episode pressing (không có episode nào đủ chuẩn trong cửa sổ) |
| CITY-MID-01 | Cầu thủ xanh nhạt dàn đều giữa sân (L4) | Tiền cảnh phải ở 3720,0, cách áo đỏ tiền cảnh vài mét, không duel sát người, không sprint lao ra trong frame | `frames5/cutin_011.jpg` (3712,0), `frames5/end_006.jpg` (3720,0) | Số áo không đọc được. Goal-side tại 3720 = BLANK (cầu môn ngoài frame). Nhãn đúng nhất: midfield shape, không pressing quan sát được |
| CITY-GK-01 | GK ở cầu môn phía phải frame (áo xanh lá) | Đứng ở vạch cầu môn phải suốt L3, không dive, không thấy bóng trong lưới | `frames/f_0036.jpg` (3693,5), `frames5/cutout_010.jpg` (3694,8) | Số áo không đọc được. Đội của GK: theo shape là đội phòng thủ cầu môn phải (tương thích City) — mức "suy từ shape", không chốt bằng đọc áo/logo. Dive / cứu thua: BLANK (không có sút nào phân giải được) |

## 3. Trọng tài

| Card | Role visible | Bằng chứng | Ghi chú |
|---|---|---|---|
| REF-01 | Trọng tài áo đen ở giữa sân (L4) và khu vực giữa sân – final-third (L1–L2) | `frames/f_0024.jpg` (3687,5): áo đen giữa sân; `frames5/end_006.jpg` (3720,0): áo đen giữa frame | Số áo không áp dụng. Chỉ dùng làm mốc vị trí, không suy quyết định trọng tài (không có tình huống thổi còi nào quan sát được) |

## 4. Không có card cho

- Bất kỳ cầu thủ cụ thể nào trong khoảng cắt 3695,0–3711,8 (chỉ có khán đài, không có cầu thủ).
- Người cầm bóng tại 3720,0 (BLANK — không tạo card carrier giả, không gán LIV-MID-02 là carrier).
- Presser nào tại 3720,0 (không có presser lao ra trong frame — không tạo card presser giả).
- Scorer bàn 4 hay bất kỳ bàn nào (ngoài phạm vi C5, không quyết thay ba).
- Bất kỳ cầu thủ nào chỉ xuất hiện trong cutaway khán đài, và bất kỳ tên cầu thủ nào (tên = BLANK toàn bộ trong cửa sổ này, trừ scorer bàn 3 kế thừa ở mức HIGH-theo-ăn-mừng nằm ngoài cửa sổ).
