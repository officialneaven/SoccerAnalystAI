# Export hết + Ngoại Hạng Anh + MU: vấn đề và chiến thuật mới

Ngày: 2026-10-29. Nguồn: save FM84 July 26 27 Season Update
(FM26 build 26.3.2, database 26.2.0, in-game date 2026-07-03).
Lệ: "lõi" = cầu thủ có CA từ 140 trở lên. Ngưỡng này là do con đặt
để tách đội một khỏi học viện, không phải định nghĩa của FM.

## File đã export

- `fm84-exports/all-players.csv` — 118,076 cầu thủ, 218 cột, 129 MB.
  Khớp đúng số validate của fmsave.
- `fm84-exports/premier-league-players.csv` — 1,462 cầu thủ của 20 CLB
  Ngoại Hạng Anh, lọc từ file all theo club_uid.
- `fm84-exports/premier-league-clubs.csv` — 20 CLB PL, uid:
  Bournemouth 600, Arsenal 602, Aston Villa 603, Brentford 617,
  Brighton 618, Burnley 622, Chelsea 630, Crystal Palace 642,
  Everton 649, Fulham 654, Leeds 671, Liverpool 676, Man City 679,
  Man Utd 680, Newcastle 688, Forest 692, Sunderland 722,
  Spurs 728, West Ham 735, Wolves 740.
- `fm84-exports/clubs-all.csv` — 28,486 CLB.
- `fm84-exports/competitions-all.csv` — 2,345 giải, nhưng cột tên
  trống hoàn toàn: save không lưu tên giải, nên không lọc PL bằng
  competition id được. Phải lọc bằng club_uid như trên.
- `fm84-exports/manchester-united-680-season-stats.csv` — 235 dòng,
  5 loại kind. Lưu ý: kind league và overall đều 0 phút, vì trong
  game mới 2026-07-03, mùa 2026/27 chưa đá. Số liệu dùng được là
  kind calendar_year_overall (tới 2026-07-03), không phải cả mùa
  2025/26 đầy đủ.

## MU so với PL — lõi CA >= 140

| CLB | Đội hình | Lõi | TB CA lõi | CA cao nhất |
|---|---|---|---|---|
| Liverpool | 81 | 23 | 157.8 | Wirtz 183 |
| Arsenal | 69 | 22 | 160.7 | Saka 187 |
| Man Utd | 82 | 21 | 154.1 | Bruno Fernandes 178 |
| Man City | 78 | 21 | 159.4 | Haaland 194 |
| Spurs | 86 | 20 | 154.2 | Tonali 167 |
| Chelsea | 88 | 19 | 153.9 | Reece James 173 |
| Brighton | 76 | 18 | 147.7 | Minteh 157 |
| Bournemouth | 65 | 18 | 146.5 | Alex Scott 155 |
| Aston Villa | 79 | 17 | 148.9 | Maatsen 160 |
| Brentford | 69 | 17 | 144.8 | Thiago 155 |
| Newcastle | 71 | 17 | 148.4 | Nico González 166 |
| Crystal Palace | 65 | 17 | 146.1 | Wharton 159 |
| Forest | 66 | 14 | 147.3 | Diomande 155 |
| Fulham | 70 | 13 | 145.8 | Josh King 156 |
| Everton | 68 | 12 | 146.0 | James Garner 160 |
| Leeds | 67 | 12 | 144.0 | Harry Wilson 152 |
| Sunderland | 67 | 10 | 148.4 | Xhaka 156 |
| Wolves | 70 | 4 | 143.8 | Krejčí 150 |
| West Ham | 73 | 4 | 145.0 | Bowen 153 |
| Burnley | 72 | 0 | — | Max Alleyne 139 |

MU đứng thứ 3 về số lõi (21), nhưng TB CA lõi 154.1 thấp hơn
Arsenal 160.7, Man City 159.4 và Liverpool 157.8 khoảng 4–7 điểm.
Nghĩa là MU không thiếu người đá chính, mà thiếu đẳng cấp ở đỉnh:
ngoài Bruno 178, không ai trên 164, trong khi Arsenal có Saka 187,
City có Haaland 194, Liverpool có Wirtz 183.

## Vấn đề theo vị trí (lõi, MU so với TB mỗi CLB PL)

| Vị trí | MU | TB PL | Ghi chú |
|---|---|---|---|
| GK | 1 | 1.1 | Chỉ Lammens 148 |
| DC | 4 | 2.6 | Dư: de Ligt 164, Yoro 155, Martínez 152, Maguire 147 |
| DL | 1 | 1.1 | Chỉ Shaw 151 |
| DR | 2 | 0.9 | Mazraoui 149, Dalot 147 |
| WBL | 1 | 0.2 | Dorgu 150 |
| WBR | 0 | 0.2 | 16/20 CLB cũng 0 — vị trí WBR lõi hiếm ở PL, đừng đọc là MU thiếu duy nhất |
| DM | 1 | 1.3 | Chỉ Baleba 145 |
| MC | 3 | 2.3 | Mainoo 164, Tielemans 159, Ugarte 148 |
| AMC | 3 | 0.9 | Dư lớn: Bruno 178, Cunha 155, Mount 152 |
| AML | 1 | 1.7 | Chỉ Rashford 155 |
| AMR | 2 | 1.1 | Amad 157, Mbeumo 155 |
| STC | 2 | 1.4 | Šeško 163, Zirkzee 142 |

3 vấn đề chính, theo thứ tự:
1. Mỏ neo đơn độc: chỉ Baleba là DM lõi. Chấn thương hoặc treo
   giò của Baleba là MU mất luôn người quét trước hàng thủ.
2. Cánh trái lõi mỏng: chỉ Rashford. Cánh phải thì ngược lại, Amad
   và Mbeumo đều lõi.
3. Dư AMC, dư DC, thiếu chiều sâu ở GK/DL/DM: đội hình lệch về
   giữa và trung tâm, không cân bằng hai biên và khung thành.

## Dấu hiệu từ calendar_year_overall (tới 2026-07-03)

- Šeško: 15 trận, 1,248 phút, 11 bàn, xG 6.85 — ghi bàn vượt xG
  gần gấp đôi, phong độ dứt điểm đang nóng, không nên coi 11 bàn
  này là mức bền vững mặc định.
- Tielemans: 23 trận, 1,596 phút, 4 bàn, 9 kiến tạo — người kiến
  tạo chính, không phải Bruno.
- Bruno: 17 trận, 1,440 phút, 4 bàn, 4 kiến tạo.
- Amad: 14 trận, 716 phút, 4 bàn. Mbeumo: 16 trận, 1,148 phút,
  4 bàn, xG 4.48.
- Mainoo: 18 trận, 1,377 phút, 3 bàn, xG chỉ 0.66 — ghi bàn từ
  những cơ hội nhỏ, vai trò chính không phải dứt điểm.

## Chiến thuật mới phù hợp với lõi hiện có

Đội hình gợi ý: 3-4-2-1, vì nó dùng đúng chỗ dư và né đúng chỗ thiếu.
- Hàng thủ 3 DC: de Ligt – Yoro – Martínez (Maguire dự bị).
- Wing-back: Dorgu trái, Mazraoui/Dalot phải.
- Double pivot: Mainoo + Baleba, Tielemans/Ugarte xoay tua — không
  để Baleba đá một mình.
- Hai số 10 sau tiền đạo: Bruno + Cunha, Mount xoay tua — dùng
  hết surplus AMC thay vì ép một người ra cánh.
- Tiền đạo: Šeško chính, Zirkzee dự bị.
- Tránh 4-2-3-1 với DM đơn và AML đơn: nó phơi đúng 2 vị trí
  mỏng nhất của MU (DM chỉ Baleba, AML chỉ Rashford).

## Chưa làm

- Chưa export player_season_stats --all cho 20 CLB PL để so sánh
  phong độ cả giải. Chỉ mới có MU.
- Chưa có dữ liệu trận đấu thực tế mùa 2026/27 trong save này
  (league = 0 phút), nên mọi kết luận trên là từ CA/PA và
  calendar_year_overall, không phải từ kết quả trận PL 2026/27.
