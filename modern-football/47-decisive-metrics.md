# Thông số chí mạng — phân rã nhân quả thay vì mô tả

Ngày: 2026-10-30. Code: `player-database/decisive.ts`, dữ liệu:
`teams-2026-27.json` (đã bổ sung xGoT + npxG từ bảng OddAlerts).
Trạng thái: đã qua QC độc lập 2 vòng (vòng 1 FAIL vì B1/B2
+ NB1–NB4 → đã sửa → vòng 2 PASS cho 6 điểm sửa). Chưa đủ
LAP-10X nên chưa ghi green_bug_free.

## Vì sao bộ metrics tới file 46 chưa thuyết phục

Bộ cũ toàn là tỉ lệ một tầng: bàn/sút trộn cả tạo cơ hội +
thực thi sút + dứt điểm vào một số; bàn thủng trộn cả lượng sút
phải đối mặt + chất lượng sút đó + thủ môn vào một số. Một số
như vậy nói được "đội này tệ" nhưng không nói được tệ ở khâu
nào, nên không chỉ ra được phải sửa cái gì. Muốn thuyết phục thì
mỗi thông số phải tách ra một khâu nhân quả, và mỗi khâu phải
gắn với một cách sửa khác nhau. Đó là tiêu chuẩn "chí mạng" của
file này: một thông số chỉ có ý nghĩa khi nó đổi được quyết định.

## Chuỗi chí mạng — tấn công 3 khâu, phòng ngự 3 khâu

Tấn công: tạo cơ hội (xG) → thực thi sút (xGoT) → dứt điểm (G).
- Thực thi = xGoT − xG: sút có đưa bóng tới khung thành tốt hơn
  cơ hội gốc không? Âm nghĩa là sút hỏng: ra ngoài, nhẹ, vào
  thẳng thủ môn.
- Dứt điểm = G − xGoT: bàn có vượt kỳ vọng của chính những cú
  sút trúng đích không? Âm nghĩa là sút trúng đích rồi vẫn
  không thắng được thủ môn.
- Kiểm chứng cộng: (xGoT − xG) + (G − xGoT) = G − xG. Mọi chênh
  lệch bàn−xG đều phân rã hết vào đúng hai khâu này, không còn
  phần dư bí ẩn.

Phòng ngự: lượng (sút phải đối mặt/90) → chất lượng (xGA mỗi
sút phải đối mặt) → thủ môn (xGA − GA = bàn thủ môn cứu vượt
kỳ vọng). Ba khâu, ba cách sửa khác nhau: bị sút nhiều là lỗi
khối đội hình/pressing; bị sút toàn cơ hội ngon là lỗi cự ly
phòng ngự; thủ môn âm là lỗi thủ môn hoặc lỗi kèm người cuối.

May mắn: điểm − xPts tách kỹ năng khỏi vận may. xPts càng cao
mà điểm càng thấp thì đội đó càng đáng được kỳ vọng hồi lại,
không phải đội yếu.

## Bảng tấn công — xG → xGoT → G (8 vòng)

| Doi | xG | xGoT | G | Thuc thi xGoT-xG | Ti le xGoT/xG | Dut diem G-xGoT | G/xGoT | xGoT/SoT | Phu thuoc pen xG-npxG |
|---|---|---|---|---|---|---|---|---|---|
| Arsenal | 14.9 | 14.47 | 13 | -0.43 | 0.971 | -1.47 | 0.898 | 0.413 | 0.79 |
| Aston Villa | 9 | 8.33 | 9 | -0.67 | 0.926 | 0.67 | 1.080 | 0.347 | 0.00 |
| Bournemouth | 13.29 | 15.14 | 12 | 1.85 | 1.139 | -3.14 | 0.793 | 0.379 | 0.00 |
| Brentford | 14.52 | 11.62 | 14 | -2.90 | 0.800 | 2.38 | 1.205 | 0.332 | 0.79 |
| Brighton | 16.06 | 17.87 | 23 | 1.81 | 1.113 | 5.13 | 1.287 | 0.416 | 0.79 |
| Chelsea | 10.74 | 11.28 | 17 | 0.54 | 1.050 | 5.72 | 1.507 | 0.262 | 0.00 |
| Coventry | 7.58 | 9.26 | 6 | 1.68 | 1.222 | -3.26 | 0.648 | 0.370 | 0.79 |
| Crystal Palace | 10.04 | 8.6 | 9 | -1.44 | 0.857 | 0.40 | 1.047 | 0.287 | 0.00 |
| Everton | 9.41 | 9.47 | 8 | 0.06 | 1.006 | -1.47 | 0.845 | 0.249 | 0.00 |
| Fulham | 12.14 | 7.64 | 8 | -4.50 | 0.629 | 0.36 | 1.047 | 0.212 | 0.00 |
| Hull | 8.55 | 8.64 | 9 | 0.09 | 1.011 | 0.36 | 1.042 | 0.332 | 0.79 |
| Ipswich | 9.7 | 11.74 | 12 | 2.04 | 1.210 | 0.26 | 1.022 | 0.345 | 0.79 |
| Leeds | 10.36 | 10.77 | 9 | 0.41 | 1.040 | -1.77 | 0.836 | 0.337 | 0.00 |
| Liverpool | 13.52 | 12.13 | 11 | -1.39 | 0.897 | -1.13 | 0.907 | 0.311 | 0.79 |
| Man City | 16.05 | 17.03 | 20 | 0.98 | 1.061 | 2.97 | 1.174 | 0.387 | 0.00 |
| MU | 13.23 | 10.01 | 10 | -3.22 | 0.757 | -0.01 | 0.999 | 0.250 | 0.79 |
| Newcastle | 9.9 | 8.01 | 12 | -1.89 | 0.809 | 3.99 | 1.498 | 0.297 | 0.79 |
| Nottingham | 13.79 | 8.44 | 6 | -5.35 | 0.612 | -2.44 | 0.711 | 0.281 | 0.79 |
| Sunderland | 11.39 | 8.51 | 6 | -2.88 | 0.747 | -2.51 | 0.705 | 0.266 | 1.58 |
| Tottenham | 8.8 | 9.24 | 8 | 0.44 | 1.050 | -1.24 | 0.866 | 0.298 | 0.00 |

## Bảng phòng ngự — lượng → chất lượng → thủ môn

## Thu: luong -> chat luong -> thu mon
| Doi | Bi sut/90 | xGA/sut phai doi | Thu mon cuu xGA-GA | GA-xGA |
|---|---|---|---|---|
| Arsenal | 10.75 | 0.080 | 1.88 | -1.88 |
| Aston Villa | 15.75 | 0.106 | 1.41 | -1.41 |
| Bournemouth | 10.50 | 0.102 | -4.43 | 4.43 |
| Brentford | 15.00 | 0.104 | 3.45 | -3.45 |
| Brighton | 11.00 | 0.131 | 4.52 | -4.52 |
| Chelsea | 12.63 | 0.108 | -4.06 | 4.06 |
| Coventry | 16.75 | 0.094 | -2.39 | 2.39 |
| Crystal Palace | 16.88 | 0.129 | -1.63 | 1.63 |
| Everton | 14.50 | 0.105 | 3.14 | -3.14 |
| Fulham | 14.00 | 0.088 | -0.18 | 0.18 |
| Hull | 14.50 | 0.107 | 4.39 | -4.39 |
| Ipswich | 16.88 | 0.117 | -0.23 | 0.23 |
| Leeds | 14.25 | 0.096 | 4.99 | -4.99 |
| Liverpool | 12.50 | 0.109 | 2.88 | -2.88 |
| Man City | 11.00 | 0.100 | -0.16 | 0.16 |
| MU | 10.88 | 0.110 | -3.43 | 3.43 |
| Newcastle | 17.38 | 0.109 | 1.16 | -1.16 |
| Nottingham | 10.13 | 0.119 | -0.38 | 0.38 |
| Sunderland | 14.13 | 0.118 | -0.67 | 0.67 |
| Tottenham | 13.38 | 0.100 | 0.71 | -0.71 |

## Bảng may mắn — điểm − xPts (OddAlerts)

## May man: Diem - xPts (OddAlerts, duong = hon ky vong, am = thieu may man)
| Doi | Diem | xPts | Chenh |
|---|---|---|---|
| Man City | 21 | 15.36 | 5.64 |
| Arsenal | 21 | 16.26 | 4.74 |
| Newcastle | 11 | 8 | 3.00 |
| Liverpool | 15 | 12.37 | 2.63 |
| Chelsea | 13 | 10.67 | 2.33 |
| Aston Villa | 11 | 8.72 | 2.28 |
| Brighton | 16 | 13.79 | 2.21 |
| Hull | 10 | 8.29 | 1.71 |
| Ipswich | 10 | 8.77 | 1.23 |
| Everton | 10 | 9.54 | 0.46 |
| Leeds | 11 | 10.74 | 0.26 |
| Crystal Palace | 7 | 7.5 | -0.50 |
| Brentford | 11 | 11.81 | -0.81 |
| Tottenham | 9 | 10.67 | -1.67 |
| Coventry | 6 | 7.87 | -1.87 |
| Fulham | 8 | 11.97 | -3.97 |
| Bournemouth | 9 | 13.54 | -4.54 |
| MU | 7 | 12.28 | -5.28 |
| Sunderland | 5 | 10.42 | -5.42 |
| Nottingham | 6 | 13.36 | -7.36 |

## Đọc chí mạng — từng đội, khâu nào hỏng

**MU — hỏng ở thực thi, không phải dứt điểm.** Tạo cơ hội 13.23
xG (đứng thứ 8, không tệ), thực thi −3.22 (tệ thứ ba giải),
dứt điểm −0.01 (đúng kỳ vọng tới từng phần trăm). Tức toàn bộ
chênh lệch bàn−xG −3.23 của MU nằm ở khâu thực thi: sút ra
ngoài, sút nhẹ, sút vào thẳng thủ môn — xGoT mỗi sút trúng đích
chỉ 0.250, thấp thứ ba giải. Cách sửa không phải "tập dứt điểm"
chung chung mà là chọn vị trí sút + đặt lòng/chân sút (placement)
và kỷ luật không sút ẩu từ xa. Đây là kết luận mà bộ metrics cũ
không tách ra được: cũ chỉ nói MU "dứt điểm tệ", sai khâu.

**Forest — đội tốt bị kết quả dìm.** Tạo cơ hội 13.79 xG (thứ 5
giải), xPts 13.36 (thứ 5) nhưng chỉ có 6 điểm thật, chênh −7.36
lệch may mắn lớn nhất giải. Hỏng cả hai khâu sau: thực thi −5.35
(tệ nhất giải) và dứt điểm −2.44. Forest không phải đội yếu đá
tệ — mà là đội có quy trình tốt thứ 5 toàn giải (xG thứ 5, xPts thứ 5) nhưng đang đứng nhóm dưới bảng điểm thật, và thực thi
tệ nhất. Đây là đội có khả năng hồi lại mạnh nhất nếu sửa được
khâu sút, và là đội nguy hiểm nhất để đánh giá thấp.

**Brighton — tấn công elite, thủ môn nóng, phòng ngự thật ra hở.**
Thực thi +1.81, dứt điểm +5.13, ghi 23 bàn từ xG 16.06. Nhưng
phòng ngự: cho đối phương sút với chất lượng 0.131 xGA mỗi sút,
cao nhất giải — tức Brighton để đối phương sút toàn cơ hội ngon,
chỉ là thủ môn cứu vượt kỳ vọng +4.52 nên mới thủng có 7 bàn.
Brighton mạnh thật ở tấn công, nhưng hàng thủ của họ mong manh
hơn bảng xếp hạng thể hiện, và sẽ lộ ra khi thủ môn hết nóng.

**Chelsea — dứt điểm siêu thực, thủ môn lạnh.** Dứt điểm +5.72
cao nhất giải (ghi 17 bàn từ xGoT 11.28, gấp 1.5 lần kỳ vọng)
trong khi xGoT mỗi sút trúng đích chỉ 0.262 (thấp) — tức Chelsea
ghi bàn từ những cú sút trúng đích không ngon bằng tỉ lệ phi
thường. 8 trận thì chưa đủ để gọi đó là kỹ năng; khả năng cao
là phong độ sẽ co lại. Ngược lại thủ môn Chelsea âm −4.06
(thủng nhiều hơn kỳ vọng), nên Chelsea thắng nhờ công bù thủ.

**Bournemouth — tạo tốt, sút tốt, nhưng không thắng được thủ môn
đối phương và thủ nhà tệ nhất.** Thực thi +1.85 (thứ hai giải),
nhưng dứt điểm −3.14 (tệ thứ hai) và phòng ngự thủng 0.155 mỗi
sút (tệ nhất). Bournemouth là đội nổi bật nhất hỏng cả hai đầu cuối theo tổ hợp (dứt điểm tệ thứ hai + thủ tệ nhất theo tỉ lệ): không thắng được thủ môn đối phương, thủ môn nhà cũng
không thắng được đối phương.

**City và Arsenal — may mắn nhất giải, nhưng theo hai cách khác.**
City +5.64 điểm vượt xPts, Arsenal +4.74 — cả hai đều đang hơn
điểm kỳ vọng nhiều nhất. City nhờ dứt điểm +2.97 và thực thi
+0.98 (công thật sự tốt); Arsenal nhờ thủ tốt (xGA 6.88 thấp
nhất) cộng với điểm vượt kỳ vọng. Cả hai đều có khả năng mất
điểm khi may mắn co lại, nhưng Arsenal mất ít hơn vì nền thủ
của họ là thật.

## Tầng tiếp theo — VAEP và xT (đặc tả, chưa có số thật)

Nghiên cứu thêm (Decroos et al. 2019; Karun Singh 2018; KU Leuven
so sánh xT–VAEP) cho thấy tầng chí mạng tiếp theo là định giá
từng hành động, không chỉ từng cú sút:
- xT (Expected Threat, Singh 2018): phủ mặt giá trị lên sân
  (lưới 16×12), giá trị hành động = xT(vùng đến) − xT(vùng đi).
  Chỉ định giá hành động tịnh tiến bóng (chuyền, rê, tạt); không
  định giá hành động phòng ngự và không định giá sút.
- VAEP (Valuing Actions by Estimating Probabilities, Decroos
  2019): giá trị hành động = ΔP(ghi bàn trong 10 hành động tới)
  − ΔP(thủng lưới trong 10 hành động tới). Định giá MỌI hành
  động có bóng, kể cả tắc bóng, cắt bóng, thu hồi — nên VAEP là
  khung đúng cho cả công lẫn thủ, còn xT chỉ đúng cho tịnh tiến.
- Áp cho Sakura: engine sim đã có vị trí từng cầu thủ từng tick
  và hàm atomic evalShot/evalPass — tức Sakura có thể tự tính
  xT kiểu của mình từ zone value của sim, và VAEP kiểu của mình
  từ chính các hàm eval atomic làm mô hình P. Đây là hướng build
  tiếp theo, KHÔNG bịa số VAEP/xT từ dữ liệu tổng hợp hiện tại
  (cần dữ liệu event từng hành động — Opta/StatsBomb — mới có
  số thật; dữ liệu tổng hợp 8 vòng không đủ để tính).
- PPDA, game-state splits (dẫn/trận hòa/bị dẫn), và pressing
  effectiveness thật cũng cần dữ liệu event — cùng một giới hạn,
  ghi rõ để không ai tưởng file này đã có chúng.
