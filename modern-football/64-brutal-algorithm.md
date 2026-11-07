# Thuật toán Ác Quỷ — lý do thật của hạng hiện tại, cả 20 đội

Ngày: 2026-10-30, sau vòng 8. Ba yêu cầu: một thuật toán ác
quỷ tàn bạo phản ánh đúng lý do MU đứng hạng hiện tại, từ
đó thấu hiểu điểm mạnh/yếu và cần bổ sung gì — và KHÔNG chỉ
MU mà tất cả các đội, sai số ít nhất có thể.
Code: `player-database/brutal.ts` + demo + test 5/5.
Trạng thái: QC vòng 2 PASS (chỉ các điểm sửa sau vòng 1:
B1 + B2 + NB1 + NB2, kiểm chứng bằng chạy thật và đối
chiếu trực tiếp dữ liệu); chưa green_bug_free
(chưa LAP-10X).

## Luật ác quỷ (3 điều không nhân nhượng)

1. KHÔNG VIỆN CỚ MAY MẮN. Chênh điểm (Pts − xPts) được báo
   nguyên, nhưng không được dùng để giải thích thay cho các
   nguyên nhân đo được. Đội nào execution hay last-line nằm
   nhóm tệ nhất giải thì hạng thấp là ĐÚNG, không phải đen.
2. KHÔNG DOUBLE-COUNT. Mọi nguyên nhân cộng lại phải đúng
   bằng đẳng thức. Big chances chỉ làm context (đối chiếu),
   không cộng vào đẳng thức vì nó đã nằm trong xG.
3. CÙNG LUẬT CHO 20 ĐỘI. Verdict và needs sinh bằng ngưỡng
   hạng damage, không viết tay từng đội — không đội nào được
   thiên vị hay dìm hàng.

## Sai số ít nhất — đo được, không nói miệng

- Phần bàn thắng: đẳng thức EXACT, sai số = 0 theo cấu
  trúc (demo kiểm 20 đội: sai số lớn nhất 0.0000000000):
  G − xG = execution (xGoT − xG) + finishing (G − xGoT);
  GA − xGA = last-line (thủ môn + hàng thủ cuối GỘP — chưa
  có tracking để tách, ghi rõ, không bịa tỉ lệ tách);
  GD gap = attackGap − defenceGap.
- Phần điểm: residual floor = chênh điểm Pts − xPts, trung
  bình |chênh| toàn giải = 2.90 điểm. Phần này KHÔNG chia
  lén thành execution/GK được (điểm là hàm phi tuyến của bàn
  thắng + phân bổ theo trận). Muốn residual này nhỏ thêm thì
  chỉ có một cách: kéo per-match series — không có cách nào
  khác mà vẫn trung thực.
- Kiểm chứng mức giải thích: Spearman(GD gap, chênh điểm)
  = 0.732 — phân rã bàn thắng giải thích tốt phần điểm,
  nhưng không hết (0.732 ≠ 1.0): phần còn lại là phân bổ
  theo trận + game state, đúng là thứ per-match series sẽ
  xử lý.

## Bảng ác quỷ (20 đội, 8 vòng)

| Đội | Thật | xPts | Chênh điểm | Exec | Finish | Last-line | GD gap |
|---|---|---|---|---|---|---|---|
| Man City | 1 | 2 | +5.64 | +0.98 | +2.97 | +0.16 | +3.79 |
| Arsenal | 2 | 1 | +4.74 | −0.43 | −1.47 | −1.88 | −0.02 |
| Brighton | 3 | 3 | +2.21 | +1.81 | +5.13 | −4.52 | +11.46 |
| Liverpool | 4 | 6 | +2.63 | −1.39 | −1.13 | −2.88 | +0.36 |
| Chelsea | 5 | 11.5 | +2.33 | +0.54 | +5.72 | +4.06 | +2.20 |
| Brentford | 6 | 9 | −0.81 | −2.90 | +2.38 | −3.45 | +2.93 |
| Leeds | 7 | 10 | +0.26 | +0.41 | −1.77 | −4.99 | +3.63 |
| Newcastle | 8 | 18 | +3.00 | −1.89 | +3.99 | −1.16 | +3.26 |
| Aston Villa | 9 | 16 | +2.28 | −0.67 | +0.67 | −1.41 | +1.41 |
| Hull | 10 | 17 | +1.71 | +0.09 | +0.36 | −4.39 | +4.84 |
| Everton | 11 | 14 | +0.46 | +0.06 | −1.47 | −3.14 | +1.73 |
| Ipswich | 12 | 15 | +1.23 | +2.04 | +0.26 | +0.23 | +2.07 |
| Bournemouth | 13 | 4 | −4.54 | +1.85 | −3.14 | +4.43 | −5.72 |
| Tottenham | 14 | 11.5 | −1.67 | +0.44 | −1.24 | −0.71 | −0.09 |
| Fulham | 15 | 8 | −3.97 | −4.50 | +0.36 | +0.18 | −4.32 |
| MU | 16 | 7 | −5.28 | −3.22 | −0.01 | +3.43 | −6.66 |
| Crystal Palace | 17 | 20 | −0.50 | −1.44 | +0.40 | +1.63 | −2.67 |
| Nottingham | 18 | 5 | −7.36 | −5.35 | −2.44 | +0.38 | −8.17 |
| Coventry | 19 | 19 | −1.87 | +1.68 | −3.26 | +2.39 | −3.97 |
| Sunderland | 20 | 13 | −5.42 | −2.88 | −2.51 | +0.67 | −6.06 |

Đọc tàn bạo nhất: Forest GD gap −8.17 tệ nhất giải (exec
−5.35 tệ nhất + finishing −2.44) nhưng vẫn chỉ hạng 18 vì
xPts hạng 5 — tức Forest đá ra cơ hội top 5 mà sút hỏng
hết. Brighton ngược lại: GD gap +11.46 tốt nhất giải
(finishing +5.13, last-line −4.52 tức thủ môn cứu +4.52)
nhưng chỉ hạng 3 vì điểm thật 16 < xPts? Không — Brighton
chênh điểm +2.21, tức điểm đã hơn kỳ vọng rồi; hạng 3 là
do City/Arsenal quá mạnh, không phải Brighton có vấn đề.

## MU — verdict và cần bổ sung gì

Verdict (sinh bằng luật, không viết tay): hạng thật 16,
xPts hạng 7 (chênh điểm −5.28). Tạo cơ hội tốt thứ 8/20
(xG 13.23). Tấn công: sút tệ thứ 3/20 (execution −3.22).
Phòng ngự: hàng thủ cuối tệ thứ 3/20 (GA−xGA +3.43).

Điểm mạnh thật (không thổi phồng):
- Tạo cơ hội: xG 13.23 hạng 8, sút 155 lần nhiều nhất giải
  (19.38/90), xG/sút 0.085 thấp — tức tạo NHIỀU nhưng sút
  từ vị trí/khoảng cách chưa ngon (đây là cầu nối sang
  execution tệ, không phải điểm mạnh độc lập).
- Hạn chế lượng sút phải đối mặt: chỉ 87 lần (10.88/90,
  thấp thứ 4) — cấu trúc hạn chế sút là tốt.

Điểm yếu thật (xếp theo damage):
1. Execution −3.22 (tệ thứ 3): xGoT/SoT 0.250 thấp thứ 3,
   SoT% chỉ 25.8% thấp thứ 2 — sút không trúng đích, trúng
   thì nhẹ/vào tay thủ môn. Đây là nguyên nhân số 1.
2. Last-line +3.43 (tệ thứ 3): GA/SoT 0.371 vs giải 0.325,
   SoT% phải đối mặt 40.2% cao thứ 2 — sút đối thủ toàn
   trúng đích (cover thiếu trong vòng cấm) VÀ thủ môn không
   cứu được phần còn lại.
3. Finishing −0.01: đúng kỳ vọng — KHÔNG phải vấn đề, ai
   bảo "MU dứt điểm kém" chung chung là sai: kém ở khâu
   sút tạo ra xGoT (execution), không phải khâu biến xGoT
   thành bàn.

CẦN BỔ SUNG (sinh bằng luật):
- Chọn vị trí + đặt lòng sút (execution) — KHÔNG phải tập
  finishing chung (vô ích khi finishing đã đúng kỳ vọng).
- Thủ môn / tổ chức hàng thủ cuối (last-line).
- Cover trong vòng cấm (SoT% phải đối mặt nhóm 5 cao nhất).
KHÔNG CẦN (mua thêm là phí):
- Finishing, người tạo cơ hội (xG đã hạng 8, sút đã nhiều
  nhất giải — mua thêm người tạo không sửa hạng 16).

Ghi chú riêng MU (file 38, KHÔNG có league-wide nên không
nằm trong thuật toán): dẫn trước thì sút đội nhà sụp
19.7 → 3.0/90; dẫn trước trong cả 4 trận hòa, chỉ thắng 1
— đây là game management, không phải thiếu người tạo cơ
hội, và cần per-match series của cả giải để biết đội khác
có cùng bệnh không. CẢNH BÁO MẪU NHỎ (file 38): mẫu 7 trận
còn nhỏ, số liệu khi đang dẫn có thể biến động mạnh —
con số này là tín hiệu, chưa phải kết luận cứng.

## QC vòng 1 — FAIL (B1 + B2) và cách sửa

- B1 (chặn): bigDiff KHÔNG chỉ có 2 đội — Man City cũng
  có bigDiff +9 (bigC 30, bigA 21), chính demo cũng in ra
  nên file và demo mâu thuẫn nhau. ĐÃ SỬA: 3/20 đội
  (Man City +9, MU −7, Sunderland −3); 3 đội chỉ có một
  phía (Arsenal bigA 12, Bournemouth bigC 29, Nottingham
  bigC 25); 14 đội không có gì; 18 → 17 đội cần bổ sung.
  Kết luận không đổi (vẫn chỉ là context, không phải cột
  league-wide).
- B2 (chặn): ghi chú game-management viện dẫn file 48
  nhưng số 19.7 → 3.0/90 và "dẫn trước cả 4 trận hòa" thực
  ra ở file 38 (số thì đúng, chỉ sai nguồn). ĐÃ SỬA: file
  48 → file 38 ở cả file 64 và demo.
- NB1: Chelsea/Tottenham hoà xPts 10.67 nhưng hạng xPts
  ghi 11/12 theo thứ tự file. ĐÃ SỬA: hạng xPts chia trung
  bình (cùng 11.5) trong code + bảng.
- NB2: ghi chú game-management thiếu cảnh báo mẫu nhỏ của
  file 38. ĐÃ SỬA: thêm cảnh báo mẫu 7 trận vào cả file
  và demo.

## QC vòng 2 — PASS (chỉ các điểm sửa sau vòng 1)

- B1: ĐẠT — đối chiếu teams JSON: 3 đội đủ hai phía
  (City +9, MU −7, Sunderland −3), 3 đội một phía
  (Arsenal bigA 12, Bournemouth bigC 29, Nottingham
  bigC 25), 14 đội không có gì; 17 đội cần bổ sung.
  Lần trúng "2 đội" duy nhất còn lại là dòng mô tả lỗi
  cũ trong mục QC, không phải claim tồn đọng.
- B2: ĐẠT — file 64 và demo đều viện dẫn file 38 cho
  game-management; số 19.7 → 3.0/90 và "dẫn trước cả
  4 trận hòa" có thật trong file 38 dòng 39–46.
- NB1: ĐẠT — bảng và output demo đều ghi Chelsea và
  Tottenham cùng hạng xPts 11.5 (xPts 10.67).
- NB2: ĐẠT — cảnh báo mẫu nhỏ 7 trận có trong cả file
  và output demo, gốc từ file 38.
- Test: brutal.test.ts 5/5 pass; demo tái hiện đúng số
  MU (xPts hạng 7, chênh −5.28, execution −3.22,
  GA−xGA +3.43, GD gap −6.66, bigDiff −7).
- Phạm vi: vòng 2 chỉ kiểm các điểm sửa, không kiểm lại
  toàn bộ file; chưa green_bug_free (chưa LAP-10X).

## Giới hạn (ghi rõ, không giấu)

- Ngưỡng luật là Sakura v1, chưa phải luật tự nhiên: "tệ"
  = damage hạng ≤ 5, "tốt" = hạng chỉ số ≤ 8, "cần người
  tạo" = xG hạng > 15. Đổi ngưỡng thì needs đổi theo — QC
  phải check ngưỡng được áp dụng nhất quán, không check
  ngưỡng có "đúng" tuyệt đối không.
- xPts dùng một nguồn (OddAlerts/Understat). Đổi nguồn xG
  thì xPts hạng và chênh điểm đổi theo — độ nhạy nguồn
  chưa đo.
- Last-line gộp thủ môn + hậu vệ cuối: chưa tách được ai
  chịu bao nhiêu trong +3.43 của MU nếu không có tracking
  (ai đứng gần cú sút, vị trí thủ môn). Đừng đọc +3.43
  thành "lỗi thủ môn" thuần.
- bigDiff tính được cho 3/20 đội (Man City +9, MU −7,
  Sunderland −3); 3 đội nữa chỉ có dữ liệu một phía
  (Arsenal chỉ bigA 12, Bournemouth chỉ bigC 29, Nottingham
  chỉ bigC 25); 14 đội còn lại không có gì — vì vậy big
  chances vẫn chỉ là context, không phải cột league-wide.
  Cần bổ sung dữ liệu big chances cho 17 đội còn lại trước
  khi dùng nó để so sánh giải.
- Per-match series chưa kéo cho cả giải: residual điểm
  (mean 2.90) là floor hiện tại, không phải sai số của
  thuật toán mà là giới hạn của dữ liệu tổng 8 vòng.
