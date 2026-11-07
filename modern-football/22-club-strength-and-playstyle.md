# Sức mạnh CLB vs lối chơi: hai lớp khác nhau, không trộn

Ngày: 2026-10-29, theo lệnh ba:
- Sức mạnh CLB phải dựa vào: thông số mùa giải + đánh giá của game
  + thành tích các mùa giải trước.
- Lối chơi CLB, cầu thủ thì phải so sánh dữ liệu trong mùa giải
  hiện tại.

## Định nghĩa "mùa giải hiện tại" trong save này

Save FM84 có in-game date 2026-07-03. Mùa 2026/27 chưa đá
(league = 0 phút cho MU), nên không có dữ liệu lối chơi mùa
2026/27 để so. "Mùa hiện tại" dùng được ở đây là mùa hoàn chỉnh
gần nhất: mùa 2025 (2025/26), từ `player-season-history`,
kind = league, CLB thực tế. Khi có save mùa 2026/27 hoàn chỉnh,
toàn bộ phần lối chơi phải tính lại chỉ từ mùa đó, không cộng
dồn với 2025, không dùng calendar_year_overall.

## Lớp 1 — Sức mạnh CLB (dài hạn, không đổi theo từng trận)

Công thức provisional, trọng số do con đặt để tính được, KHÔNG
phải công thức của game:
  Strength = 20% reputation + 20% XI-CA + 20% bàn mùa 2025 +
             20% xG mùa 2025 + 20% vị trí gần nhất
Mỗi thành phần chuẩn hoá tương đối trong 20 CLB PL (0–100), nên
chỉ số này là thứ hạng tương đối trong PL, không phải điểm tuyệt
đối của game.

Thành phần:
- Đánh giá của game: club reputation (clubs-all.csv) và XI-CA
  (trung bình CA của 11 cầu thủ cao nhất mỗi CLB, từ PL players).
- Thông số mùa giải: bàn thắng và xG mùa 2025, giải quốc nội,
  CLB thực tế (file 20).
- Thành tích mùa trước: `last_league_position` trong clubs-all.
  Hạn chế phải ghi rõ: save chỉ cho MỘT vị trí gần nhất, không ghi
  rõ đó là mùa nào, và không có bảng thành tích nhiều mùa (vô địch,
  top 4 qua các năm) trong save này. Vì vậy thành phần "các mùa
  trước" ở đây mới chỉ là 1 mùa, trọng số 20% là trần, không được
  tăng cho tới khi có thêm save các mùa trước. Bảng league-tables
  của fmsave có dạng JSON lồng nhau, club_uid null ở nhiều dòng,
  nên con không dùng nó để tính điểm — dùng player history đã
  kiểm chứng được thay thế.

| Hạng | CLB | Strength | Rep | XI-CA | Bàn 2025 | xG 2025 | Vị trí gần nhất |
|---|---|---|---|---|---|---|---|
| 1 | Man City | 98.6 | 9095 | 169.6 | 73 | 65.5 | 2 |
| 2 | Arsenal | 92.0 | 8759 | 170.5 | 52 | 60.4 | 1 |
| 3 | Man Utd | 85.8 | 8733 | 159.7 | 59 | 60.0 | 3 |
| 4 | Liverpool | 85.5 | 8864 | 166.0 | 57 | 55.1 | 5 |
| 5 | Aston Villa | 80.3 | 8500 | 152.4 | 58 | 60.8 | 4 |
| 6 | Chelsea | 74.1 | 8281 | 160.8 | 52 | 52.0 | 10 |
| 7 | Newcastle | 65.9 | 7664 | 151.9 | 47 | 56.6 | 12 |
| 8 | Bournemouth | 65.2 | 6833 | 149.0 | 45 | 47.7 | 6 |
| 9 | Spurs | 64.1 | 7593 | 159.8 | 46 | 54.5 | 17 |
| 10 | Brighton | 62.8 | 7071 | 151.1 | 36 | 49.0 | 8 |
| 11 | Sunderland | 61.5 | 6603 | 147.5 | 43 | 44.8 | 7 |
| 12 | Fulham | 59.4 | 6993 | 146.7 | 44 | 48.7 | 11 |
| 13 | Brentford | 58.7 | 6805 | 147.1 | 41 | 43.6 | 9 |
| 14 | Everton | 58.6 | 6974 | 146.5 | 48 | 49.5 | 13 |
| 15 | Crystal Palace | 53.0 | 7200 | 148.1 | 39 | 41.5 | 15 |
| 16 | Leeds | 49.0 | 6629 | 144.4 | 31 | 43.2 | 14 |
| 16 | Forest | 49.0 | 6819 | 148.9 | 31 | 40.1 | 16 |
| 18 | West Ham | 41.5 | 6216 | 138.7 | 32 | 43.7 | 18 |
| 19 | Burnley | 39.6 | 5938 | 133.8 | 43 | 41.6 | 19 |
| 20 | Wolves | 33.1 | 6076 | 136.8 | 25 | 33.4 | 20 |

Đọc đúng: MU đứng thứ 3 về sức mạnh dài hạn, sát Liverpool
(85.8 vs 85.5), nhưng kém City và Arsenal rõ rệt. Burnley là ví
dụ cho thấy sức mạnh ≠ phong độ một mùa: Burnley ghi 43 bàn mùa
2025 (hơn nhiều đội) nhưng reputation, XI-CA và vị trí gần nhất
đều thấp, nên strength chỉ 39.6.

## Lớp 2 — Lối chơi (chỉ mùa 2025, giải quốc nội, CLB thực tế)

Chuẩn hoá theo 1,000 phút cầu thủ. Không trộn mùa, không dùng
calendar_year, không gán theo CLB hiện tại.

| CLB | Sút | xG | Key pass | Prog pass | Chuyền % | Press thành công | Tackle thành công | Mất bóng | Phạm lỗi | Chuyển hoá |
|---|---|---|---|---|---|---|---|---|---|---|
| Man City | 15.68 | 1.75 | 11.03 | 41.70 | 91.1 | 13.60 | 9.48 | 119.03 | 8.12 | 1.12 |
| Arsenal | 13.91 | 1.63 | 9.12 | 36.85 | 90.5 | 12.72 | 8.93 | 138.00 | 8.28 | 0.86 |
| Man Utd | 13.24 | 1.60 | 12.31 | 45.79 | 91.1 | 15.25 | 10.97 | 120.63 | 9.05 | 0.98 |
| Liverpool | 13.05 | 1.47 | 12.49 | 41.57 | 90.6 | 14.73 | 8.86 | 133.67 | 7.82 | 1.03 |
| Aston Villa | 13.01 | 1.62 | 12.50 | 48.92 | 90.5 | 15.64 | 11.52 | 119.67 | 8.22 | 0.95 |

Đọc lối chơi MU mùa 2025:
- Tạo cơ hội nhiều: sút 13.24, xG 1.60 (thứ 3 sau City, Arsenal),
  key pass 12.31 (gần cao nhất).
- Triển khai bằng progressive pass: 45.79, cao hơn City (41.70)
  và Arsenal (36.85), chỉ thua Villa, Brentford, Brighton.
- Giữ bóng tốt: mất bóng 120.63, thấp thứ 3 sau City và Villa;
  chuyền chính xác 91.1% (cao nhất nhóm).
- Điểm trừ: phạm lỗi 9.05/1,000 phút, CAO NHẤT PL — lối chơi
  MU mùa 2025 là tiến bộ + tạo cơ hội + pressing vừa, nhưng phạm
  lỗi nhiều nhất giải.
- So với Arsenal: Arsenal ít key pass và ít progressive pass hơn
  MU nhưng xG vẫn cao — Arsenal trực diện / hiệu quả hơn trong
  khâu cuối, không phải triển khai nhiều hơn.
- So với City: City sút và xG cao nhất, mất bóng ít nhất, nhưng
  progressive pass và pressing thành công đều thấp hơn MU — City
  kiểm soát bằng vị trí và dứt điểm, không phải bằng pressing
  và progressive pass nhiều như MU.

## Lối chơi cầu thủ — cũng chỉ trong mùa đó, CLB đó

Ví dụ MU mùa 2025, giải quốc nội, CLB thực tế là MU:
- Bruno Fernandes: 12 bàn, 11 kiến tạo, key pass 98, prog pass
  120 — vừa ghi bàn vừa làm bóng.
- Mainoo: prog pass 201, bàn 3, kiến tạo 0 — người triển khai,
  không phải người kết thúc.
- Dalot: prog pass 260 (cao nhất MU), key pass 35 — triển khai
  chính đi qua hậu vệ phải.
- Shaw: prog pass 200 — triển khai qua hậu vệ trái.
- Šeško: 18 bàn, prog pass chỉ 27, key pass 33 — tiền đạo kết
  thúc thuần, không triển khai.
- Casemiro: prog pass 100, kiến tạo 5 mùa 2025 cho MU — nhưng
  Casemiro không còn trong đội hình MU hiện tại (2026/27) ở
  all-players, nên số liệu này KHÔNG được mang sang để đánh giá
  lối chơi MU mùa tới. Đây là ví dụ trực tiếp cho luật "theo mùa,
  theo CLB thực tế".

## Engine áp dụng thế nào

- Sức mạnh CLB là lớp dài hạn, nhân vào mọi sự kiện của đội đó
  (theo nguyên tắc file 21: mọi thông số ảnh hưởng tới mọi sự
  kiện), không phải chỉ nhân vào một loại sự kiện.
- Lối chơi là lớp mùa hiện tại, cài bằng tactic + vai trò +
  instruction, và phải tính lại khi sang mùa mới.
- Trong engine v0.3: TeamInput có thêm `strength` (0–100, theo
  bảng trên; không có thì factor = 1.0 để test cũ không vỡ).
  Factor = 0.85 + strength/100 × 0.30, tỉ lệ giữa hai đội được
  kẹp 0.85–1.15 rồi nhân vào xác suất sút/chuyền/tranh bóng.
  Đây vẫn là trọng số provisional, chưa phải impact đã đo.
