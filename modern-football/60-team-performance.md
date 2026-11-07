# 2 thuật toán team performance ước lượng hạng thật

Ngày: 2026-10-30, sau vòng 8 (20 đội). Ba hỏi: có cần 2 thuật
toán team performance để sát nhất hạng thật không — ĐÚNG,
và con đã xây cả hai. Nhưng kết quả đo nói một điều cần
nghe thẳng: không thuật toán nào trong hai thuật toán mới
sát bảng bằng teamIndex cũ, vì sát bảng chủ yếu là nhờ
trọng số kết quả — và đó chính là ranh giới giữa "ước lượng
hạng" với "đo hiệu năng".
Code: `player-database/team-performance.ts` + demo + test
5/5. Chạy: `node team-performance-demo.ts`.
Trạng thái: QC vòng 1 PASS, 2 NB đã sửa (xem cuối file);
chưa green_bug_free (chưa LAP-10X).

## Vai trò tách biệt (không mâu thuẫn file 51)

- teamIndex (file 51): chẩn đoán quá trình vs kết quả — CỐ
  TÌNH lệch bảng, lệch là tín hiệu.
- A1, A2 (file này): ước lượng hạng thật — lệch là sai số,
  càng nhỏ càng tốt.

## A1 — Bảng kỳ vọng (process-only, không rò rỉ kết quả)

Xếp theo xPts, hoà thì xGDiff. Không dùng điểm thật, bàn
thật, hiệu số thật. Trả lời: "đá hay tới đâu thì đáng đứng
đâu". Test khóa: xáo trộn điểm thật thì hạng A1 không đổi.

## A2 — Hiệu năng hỗn hợp (fit có chặn)

Điểm = wPts×pct(điểm) + wGD×pct(hiệu số) + wXPts×pct(xPts)
+ wXGD×pct(xGDiff), percentile theo file 49 (strict <).
Trọng số fit bằng grid search bước 0.25, tổng = 1, VỚI CHẶN
wPts + wGD ≤ 0.5. Không chặn thì fit đẩy trọng số kết quả
lên 1.0 (tốt nhất wPts 0.75 / wGD 0.25, MAE 0.10 — chỉ một
cặp hoán vị kề nhau Ipswich/Bournemouth; riêng wPts = 1 cho
MAE 0.50) — tức gần như copy bảng, vẫn vô nghĩa như một
thuật toán hiệu năng — chặn là để nó vẫn là thuật toán
hiệu năng.
Kết quả fit MW8: pts 0.5 / GD 0 / xPts 0.5 / xGD 0 — fit chạm
trần chặn (muốn thêm kết quả nữa) và loại GD, xGD (xPts đã
chứa thông tin xGDiff, cộng thêm chỉ nhiễu).

## Kết quả đo (bảng thật = điểm → hiệu số → bàn thắng)

| Thuật toán | MAE (hạng) | Spearman | Lệch lớn nhất |
|---|---|---|---|
| A1 bảng kỳ vọng | 4.80 | 0.460 | 13 (Forest −13) |
| A2 hỗn hợp (chặn 0.5) | 2.90 | 0.767 | 7.5 (Newcastle +7.5, Forest −7.5) |
| Baseline teamIndex (file 51) | 2.25 | 0.859 | 6.5 |

Đọc thẳng: A2 tốt hơn A1 rõ rệt (MAE giảm 4.80 → 2.90),
nhưng teamIndex cũ vẫn sát nhất (2.25) vì kết quả chiếm
2/3 trong nó (điểm + hiệu số) — vượt trần 0.5 của A2. Muốn
sát bảng hơn nữa thì phải nới trần về phía kết quả, và lúc
đó nó không còn là thuật toán hiệu năng nữa. Đây là đánh
đổi có thật, không có cách vừa thuần hiệu năng vừa sát
bảng ở mẫu 8 vòng này.

## Bảng đầy đủ: hạng thật | A1 | A2

| Đội | Thật | A1 | Lệch A1 | A2 | Lệch A2 |
|---|---|---|---|---|---|
| Man City | 1 | 2 | +1 | 2 | +1 |
| Arsenal | 2 | 1 | −1 | 1 | −1 |
| Brighton | 3 | 3 | 0 | 3 | 0 |
| Liverpool | 4 | 6 | +2 | 4 | 0 |
| Chelsea | 5 | 11 | +6 | 5 | 0 |
| Brentford | 6 | 9 | +3 | 6.5 | +0.5 |
| Leeds | 7 | 10 | +3 | 8 | +1 |
| Newcastle | 8 | 18 | +10 | 15.5 | +7.5 |
| Aston Villa | 9 | 16 | +7 | 12 | +3 |
| Hull | 10 | 17 | +7 | 17 | +7 |
| Everton | 11 | 14 | +3 | 13.5 | +2.5 |
| Ipswich | 12 | 15 | +3 | 15.5 | +3.5 |
| Bournemouth | 13 | 4 | −9 | 6.5 | −6.5 |
| Tottenham | 14 | 12 | −2 | 13.5 | −0.5 |
| Fulham | 15 | 8 | −7 | 9 | −6 |
| MU | 16 | 7 | −9 | 10.5 | −5.5 |
| Crystal Palace | 17 | 20 | +3 | 19 | +2 |
| Nottingham | 18 | 5 | −13 | 10.5 | −7.5 |
| Coventry | 19 | 19 | 0 | 20 | +1 |
| Sunderland | 20 | 13 | −7 | 18 | −2 |

Hạng .5 ở A2 là hoà điểm hỗn hợp, chia hạng trung bình
(theo luật average rank — vd Newcastle và Ipswich cùng
điểm 32.5 nên cùng 15.5).

## Lệch lớn nhất giải thích được bằng file 47, không phải lỗi ranker

- Forest: A1 xếp 5, thật 18. xPts 13.36 tốt thứ 5 nhưng
  execution −5.35 (tệ nhất) + finishing −2.44 + luck −7.36
  ăn hết. A2 kéo về 10.5 nhưng vẫn không tới 18 vì xPts
  quá cao — phần còn lại nằm ngoài mọi số kỳ vọng.
- MU: A1 xếp 7, thật 16; A2 xếp 10.5. Phần lệch còn lại là
  execution −3.22 + GK −3.43 (file 47) — tức sút và thủ môn,
  không phải chất lượng cơ hội (xPts đã tính cơ hội rồi).
- Newcastle ngược chiều: A1 xếp 18, thật 8 — điểm 11 nhưng
  xPts chỉ 8.0. A2 vẫn xếp 15.5: quá trình quá tệ nên dù
  cộng 50% điểm thật cũng không kéo lên được 8.
- Bournemouth, Fulham, Sunderland: cùng mẫu — quá trình
  tốt hơn điểm (Bournemouth xPts 13.54 hạng 4 nhưng thật 13).

## QC vòng 1 — PASS, 2 NB đã sửa

- NB1: câu "không chặn thì MAE = 0" là sai số — đo thật tốt
  nhất là 0.10 (wPts 0.75 / wGD 0.25), riêng wPts = 1 là 0.50.
  Đã sửa ở file này và comment code. Lý do giữ trần 0.5
  vẫn đứng (0.10 vẫn là gần như copy bảng).
- NB2: Brentford và Bournemouth đều đúng bằng 55 nhưng
  IEEE double tách đôi thành hạng 6/7 thay vì cùng 6.5,
  làm MAE báo 2.85 thay vì 2.90 theo số học chính xác.
  Đã sửa bằng cách làm tròn điểm tới 6 chữ số trong
  `rankOf` trước khi xếp hạng (khoảng cách điểm thật nhỏ
  nhất ≥ 1.25 nên không gộp nhầm); test khóa MAE cập nhật
  2.85 → 2.90, Spearman 0.772 → 0.767. Kết luận không đổi.

## Giới hạn (ghi rõ, không giấu)

- Chỉ 20 đội, 8 vòng: trọng số A2 là mô tả in-sample cho
  MW8, CHƯA validated ngoài mẫu. Qua vòng 9 phải fit lại
  và xem trọng số có ổn định không; nếu nhảy loạn thì fit
  này chỉ là khớp nhiễu.
- xPts dùng một nguồn (OddAlerts/Understat). Đổi nguồn xG
  thì hạng A1 đổi theo — chưa đo độ nhạy nguồn.
- A2 chưa dùng xGoT, pressing, sút xa (file 49/54) vì các số
  đó chưa có ở cấp đội mùa này; thêm vào có thể cải thiện
  hoặc nhiễu thêm — chưa thử, không đoán.
- Quyết định còn lại cho ba: giữ trần kết quả 0.5 (A2 thuần
  hiệu năng, MAE 2.90) hay nới trần về phía teamIndex
  (sát bảng hơn, MAE 2.25, nhưng gần như copy bảng).
