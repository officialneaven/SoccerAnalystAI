# Kiểm định thống kê rác bằng số thật

Ngày: 2026-10-30. File 62 đặt luật (7 test phân biệt số ý
nghĩa với số liệt kê); file này TÍNH: lấy số thật trong DB
đo xem số liệt kê xếp hạng khác số ý nghĩa tới đâu. Phương
pháp: Spearman trên hạng trung bình (1 = cao nhất), so
top-10 của hai phía, và các ca lệch hạng lớn nhất.
Dữ liệu: FM 2025, pool cầu thủ ≥ 450 phút (497 người);
đội Ngoại hạng 2026/27 sau 8 vòng (20 đội).
Trạng thái: QC vòng 2 PASS (chỉ 4 điểm sửa sau vòng 1:
B1 + B2 + NB1 + NB2, tính lại độc lập từ CSV); chưa
green_bug_free (chưa LAP-10X).

## Kết quả tổng (số SẠCH — xem phần nhiễm ở dưới)

| Cặp so sánh | n | Spearman | Overlap top-10 |
|---|---|---|---|
| Cầu thủ: accuracy vs (prog+key)/90 | 493 | 0.238 | 0 |
| Cầu thủ: shots/90 vs xG/shot | 438 | 0.162 | 0 |
| Cầu thủ: distance/90 vs GC/90 | 489 | 0.338 | 1 (Wirtz) |
| Cầu thủ: pressures/90 vs pressing success% | 441 | −0.334 | 0 |
| Đội: shots vs goals | 20 | 0.276 | — |
| Đội: shots vs xG | 20 | 0.751 | — |
| Đội: xG vs goals | 20 | 0.554 | — |

Đọc: tương quan 0.16–0.34 là yếu; 0 là không liên quan.
Top-10 của số liệt kê và số ý nghĩa GẦN NHƯ KHÔNG TRÙNG
AI — tức tuyển người bằng số liệt kê là tuyển sai người.

## Cầu thủ — 4 phát hiện

1. ACCURACY KHÔNG ĐO GIÁ TRỊ TỊNH TIẾN (rho 0.238, overlap
   0). Top-10 accuracy toàn cầu thủ đá an toàn, ít tịnh
   tiến (Finn Ashworth 97.4% — AMC, Nico González 96.7% —
   MC/DM, Igor 95.9% — DC; trong top-10 còn có AMC/STC
   và DM/MC, không phải toàn trung vệ và hậu vệ);
   top-10 prog+key/90 toàn cánh và hậu vệ biên dâng cao
   (Trippier 12.15, Gvardiol 10.59, Kadıoğlu 10.56). Lệch
   lớn nhất: Ashworth accuracy hạng 1 nhưng prog+key hạng
   435/493. Accuracy xếp hạng VỊ TRÍ và độ an toàn, không
   phải chất lượng chuyền.
2. SÚT NHIỀU KHÔNG ĐO SÚT NGON (rho 0.162, overlap 0).
   Top shots/90: Rory Wilson 5.13, Haaland 4.99, Barcola
   4.62 (Wilson xG/shot chỉ 0.101 nên overlap vẫn 0,
   kết luận không đổi);
   top xG/shot: O'Nien 0.575, Bradley 0.37, Jimoh-Aloba
   0.34 (toàn cầu thủ ít sút nhưng sút từ vị trí ngon hoặc
   mẫu nhỏ — xem giới hạn). Lệch lớn nhất: Chilwell shots
   hạng 430 nhưng xG/shot hạng 24.
3. CHẠY NHIỀU KHÔNG ĐO ĐÓNG GÓP BÀN (rho 0.338, overlap 1).
   Top distance: Clarke 13.4, Sarr 13.37, Amad 13.23 km/90;
   top GC/90: Haaland 0.95, Havertz/Nmecha 0.83. Người duy
   nhất trùng top-10 hai phía là Wirtz. Lệch lớn nhất
   (số sạch): Justin Clarke chạy nhiều nhất giải nhưng
   GC/90 chỉ hạng ~434/489.
4. PRESSING NHIỀU ĐO NGƯỢC VỚI PRESSING GIỎI (rho −0.334,
   overlap 0). Đây là phát hiện mạnh nhất: số lần pressing
   càng cao thì tỉ lệ pressing thành công càng THẤP.
   Top pressures/90: Minteh 11.86, Ndoye 11.54, Mbeumo
   11.28; top success% (số sạch): Gyökeres 63.2%, Rory
   Wilson 53.3% (khác Harry Wilson trong top pressures),
   Castellanos 52.4%. Lệch lớn nhất: Krauhaus
   pressures hạng ~434 nhưng success hạng ~4.5.

## MU 2025 — accuracy xếp ngược với tịnh tiến

Pool MU ≥ 450 phút: 19 cầu thủ. Top-3 accuracy: Heaven
94.8% (prog+key 3.77), Maguire 94.8% (1.50), Yoro 94.6%
(2.07) — cả 3 đều là trung vệ. Top-3 prog+key/90: Shaw
9.65 (accuracy 92.5%), Dalot 9.12 (89.2%), Amad 8.19
(89.6%) — hậu vệ biên và cánh. KHÔNG tên nào trùng nhau
giữa hai top-3. Nếu tuyển "chuyền hay" bằng accuracy thì
MU sẽ chọn trung vệ đá an toàn thay vì người tịnh tiến
bóng thật.

## Đội — sút nhiều không ra bàn

- Shots vs goals: rho 0.276. Lệch lớn nhất: Forest sút
  hạng 3 nhưng ghi bàn hạng 19 (lệch 16); Ipswich sút hạng
  20 nhưng ghi bàn hạng 7 (lệch 13); MU sút hạng 1 nhưng
  ghi bàn hạng 10 (lệch 9).
- Shots vs xG: rho 0.751 — sút nhiều thì RA CƠ HỘI (đúng).
- xG vs goals: rho 0.554 — cơ hội ra bàn thì rơi một nửa.
- Khoảng rơi từ 0.751 xuống 0.276 CHÍNH LÀ execution +
  finishing + thủ môn đối thủ (chuỗi file 47): sút nhiều
  chỉ đảm bảo cơ hội, không đảm bảo bàn.

## Kiểm định tự bắt nhiễm (file 62 test 7 ngay trong nguồn)

- 8 dòng distance = 0.0 (Foden, Ødegaard, Ao Tanaka...)
  là THIẾU DỮ LIỆU viết thành 0, không phải chạy 0 km —
  cầu thủ ngôi sao không thể chạy 0 km. Loại 8 dòng này:
  rho distance đổi 0.312 → 0.338 (kết luận không đổi),
  nhưng các ca lệch Foden/Ødegaard biến mất (chúng là
  artefact của số 0 giả).
- Finn Ashworth pressing success = 200% (vượt 100%): mẫu
  số cực nhỏ (pressures 0.13/90 trên 713 phút) — dị thường
  nguồn, giữ nguyên nhưng loại khỏi top khi tính số sạch
  (rho −0.339 → −0.334, kết luận không đổi).
- 55 dòng pressures = 0.0 đồng thời thiếu pressSucc nên đã
  bị loại khỏi cặp (d) ngay từ đầu (497 − 55 = 442).
- Bài học: nguồn viết thiếu thành 0 là một dạng thống kê
  rác ngay từ khâu ghi — audit nào không kiểm 0 giả thì
  đo cả cái thiếu.

## Audit 7 test (file 62) cho các số đã đo

| Số | Trượt test | Kết luận |
|---|---|---|
| Pass accuracy tổng | 1 (không ngữ cảnh), 3 (không kỳ vọng theo class) | Liệt kê — không dùng để đánh giá chuyền |
| Shots/90 | 1, 3 (không khoảng cách/áp lực, không xG kỳ vọng) | Liệt kê — không dùng để đánh giá dứt điểm |
| Distance/90 | 1 (không effort/phase), 7 (0 giả trong nguồn — test 7 ở tầng dữ liệu, nguồn viết thiếu thành 0, không phải ở tầng định nghĩa số) | Liệt kê — không dùng để đánh giá đóng góp |
| Pressures/90 | 1, 3 (không ngữ cảnh, không kỳ vọng) — đo ngược với thành công nên đổi quyết định sai hướng | Liệt kê NGUY HIỂM — dùng nó sẽ chọn sai người pressing |
| Shots (đội) | 3 (không qua xG) | Liệt kê — chỉ dùng để biết lượng, không biết bàn |

## Giới hạn (ghi rõ, không giấu)

- xG FM là xG của game, không phải Opta — tương quan đo
  trong thế giới FM 2025, không phải bóng đá thật ngoài đời.
- Tương quan là mô tả, không phải nhân quả: pressing nhiều
  đi kèm success thấp có thể vì cầu thủ pressing nhiều
  thường là tiền đạo pressing trong vô vọng, không phải vì
  pressing làm giảm success — cần phân theo vị trí/phase
  mới kết luận nhân quả (chưa làm).
- Pool chỉ cầu thủ PL ≥ 450 phút mùa 2025 (497 người) và
  20 đội 8 vòng mùa 2026/27 — mẫu nhỏ, chưa kiểm ổn định
  theo mùa.
- Top xG/shot có cầu thủ mẫu sút nhỏ (O'Nien 0.575) — số
  này cần exposure riêng (file 45) trước khi dùng để khen
  ai sút ngon nhất.

## QC vòng 1 — FAIL (B1 + B2) và cách sửa

Toàn bộ số headline (7 rho, n, overlap, lệch hạng, MU,
nhiễm) QC tính lại đều khớp; FAIL chỉ ở câu chữ bằng
chứng, kết luận lớn không đổi.
- B1 (chặn): top shots/90 ghi Haaland 4.99 đầu bảng nhưng
  bỏ qua Rory Wilson 5.13 (số 1 thật) và Jiménez 4.57
  (số 4). ĐÃ SỬA: top shots/90 = Rory Wilson 5.13,
  Haaland 4.99, Barcola 4.62; Wilson xG/shot 0.101 nên
  overlap vẫn 0.
- B2 (chặn): "top-10 accuracy toàn trung vệ và hậu vệ"
  sai — theo cột positions trong CSV, Ashworth là AMC,
  Kareem Ahmed AMC/STC, Nico González MC/DM, Will Hughes
  DM/MC. ĐÃ SỬA: "cầu thủ đá an toàn, ít tịnh tiến" +
  ghi vị trí thật của 3 đầu bảng và các vị trí không phải
  hậu vệ trong top-10.
- NB1: pressures/90 viện dẫn test 4 chưa đúng định nghĩa
  file 62 (test 4 = không đổi được quyết định; pressures
  CÓ đổi quyết định, chỉ là đổi sai hướng). ĐÃ SỬA:
  viện dẫn test 1 + 3, "đo ngược" ghi là hệ quả.
  Distance/90 ghi rõ test 7 chỉ ở tầng dữ liệu (0 giả).
- NB2: "Wilson 53.3%" dễ nhầm Harry Wilson (top
  pressures). ĐÃ SỬA: "Rory Wilson 53.3%".

## QC vòng 2 — PASS (chỉ 4 điểm sửa sau vòng 1)

- B1: ĐẠT — tính lại top shots/90: Rory Wilson 5.13
  (số 1 thật), Haaland 4.99, Barcola 4.62, Jiménez 4.57,
  Saka 4.56; Wilson xG/shot 0.101, không vào top-10
  xG/shot (ngưỡng thấp nhất 0.221) nên overlap vẫn 0.
- B2: ĐẠT — top-10 accuracy đối chiếu cột positions:
  Ashworth AMC 97.4, Nico González MC;DM 96.7, Igor DC
  95.9, còn có Kareem Ahmed AMC;STC và Will Hughes
  DM;MC; các lần trúng "toàn trung vệ và hậu vệ" còn
  lại chỉ là phủ định hoặc trích lỗi cũ trong mục QC.
- NB1: ĐẠT — Pressures/90 viện dẫn test 1 + 3, không
  còn test 4, "đo ngược" là hệ quả; Distance/90 ghi rõ
  test 7 ở tầng dữ liệu; lần nhắc test 4 duy nhất còn
  lại là mô tả lỗi cũ trong mục QC.
- NB2: ĐẠT — Rory Wilson 53.3% khớp giá trị và thứ hạng;
  Harry Wilson là người khác (pressures 10.78, hạng 6
  top pressures) nên chú thích phân biệt là cần thiết.
- Phạm vi: vòng 2 chỉ kiểm 4 điểm sửa, không kiểm lại
  toàn bộ file; chưa green_bug_free (chưa LAP-10X).
