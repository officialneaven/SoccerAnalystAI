# ĐÍNH CHÍNH: season stats tính theo từng mùa, theo CLB thực tế

Ngày đính chính: 2026-10-29, theo lệnh của ba:
"Tính theo từng mùa. Mùa trước ko thể tính tielemans là người của MU đc."

## Lỗi ở file 19 (và phần season stats trong file 18)

Con đã dùng `player-season-stats` với kind `calendar_year_overall`
và scope `--club 680` cho MU, rồi lọc `--all` theo `club_uid` cho PL.
Sai ở chỗ: fmsave ghi rõ trong help là scope club "keeps its
current players, including their rows for other teams this season"
— tức cầu thủ hiện tại của MU được giữ lại kèm cả dòng của đội
khác. Kết quả: số liệu nửa năm 2026 của cầu thủ mới chuyển tới MU
bị gán cho MU, dù mùa trước họ đá cho CLB khác.

Bằng chứng trực tiếp:
- Tielemans, player_uid 18077262, trong `player-season-stats`
  calendar_year_overall: club_uid 680 Manchester United, 23 trận,
  1,596 phút, 4 bàn, 9 kiến tạo.
- Tielemans, trong `player-season-history` mùa 2025, kind league:
  club_uid 603 Aston Villa, team_id 432, 31 trận, 2,133 phút,
  1 bàn, 14 kiến tạo, xG 3.65.
- Vậy 9 kiến tạo "của MU" trong file 19 thực ra là số liệu nửa năm
  của Tielemans khi còn ở Villa, không được tính cho MU mùa trước.
- Tương tự, 11 cầu thủ hiện tại của MU có history mùa 2025 ở CLB
  khác, gồm Baleba (Brighton), Andrey Santos (Chelsea),
  Rashford (Barcelona, kèm MU), Darlow (Leeds), v.v.

## Cách tính đúng (theo ba)

Dùng `player-season-history --all` (175,293 dòng), lọc:
- `season_year = 2025` (mùa 2025/26),
- `kind = league` (chỉ giải quốc nội, so sánh ngang nhau giữa
  các CLB PL),
- `club_uid` thuộc 20 CLB PL — đây là CLB THỰC TẾ cầu thủ thi
  đấu trong mùa đó, không phải CLB hiện tại.
- Loại kind `international` (đội tuyển) và các kind khác ra khỏi
  tổng giải quốc nội.
File lọc: `fm84-exports/premier-league-season-history-2025-league.csv`
(2,154 dòng).

## Kết quả đúng mùa 2025, giải quốc nội

| CLB | Bàn | Kiến tạo | xG | Bàn − xG | Chuyển hoá |
|---|---|---|---|---|---|
| Man City | 73 | 56 | 65.5 | +7.5 | 1.12 |
| **Man Utd** | **59** | **42** | **60.0** | **−1.0** | **0.98** |
| Aston Villa | 58 | 48 | 60.8 | −2.8 | 0.95 |
| Liverpool | 57 | 41 | 55.1 | +1.9 | 1.03 |
| Chelsea | 52 | 35 | 52.0 | 0.0 | 1.00 |
| Arsenal | 52 | 34 | 60.4 | −8.4 | 0.86 |
| Everton | 48 | 33 | 49.5 | −1.5 | 0.97 |
| Newcastle | 47 | 37 | 56.6 | −9.6 | 0.83 |
| Spurs | 46 | 33 | 54.5 | −8.5 | 0.84 |
| Bournemouth | 45 | 30 | 47.7 | −2.7 | 0.94 |
| Fulham | 44 | 32 | 48.7 | −4.7 | 0.90 |
| Burnley | 43 | 35 | 41.6 | +1.4 | 1.03 |
| Sunderland | 43 | 31 | 44.8 | −1.8 | 0.96 |
| Brentford | 41 | 31 | 43.6 | −2.6 | 0.94 |
| Crystal Palace | 39 | 32 | 41.5 | −2.5 | 0.94 |
| Brighton | 36 | 32 | 49.0 | −13.0 | 0.73 |
| West Ham | 32 | 26 | 43.7 | −11.7 | 0.73 |
| Leeds | 31 | 19 | 43.2 | −12.2 | 0.72 |
| Forest | 31 | 27 | 40.1 | −9.1 | 0.77 |
| Wolves | 25 | 25 | 33.4 | −8.4 | 0.75 |

Kết luận đúng, ngược với file 19:
- MU mùa 2025 đứng thứ 2 toàn giải về bàn thắng (59, sau City 73),
  xG 60.0 gần khớp bàn thắng (−1.0, chuyển hoá 0.98, bình thường).
  MU KHÔNG phải đội tạo nhiều cơ hội nhất mà dứt điểm kém nhất
  nhóm đầu — đó là kết luận sai do gán nhầm CLB.
- Vua phá lưới giải 2025: Šeško (MU) 18 bàn, xG 14.55, 2,805 phút,
  33 trận; sau đó Haaland (City) 17, Watkins (Villa) 16.
- Kiến tạo: Tielemans (Aston Villa) 14, KHÔNG phải MU; tiếp theo
  Bruno Fernandes (MU) 11 bàn + 11 kiến tạo, 3,051 phút, 35 trận;
  Foden (City) và Wirtz (Liverpool) 10.
- MU mùa 2025, các cầu thủ chính (giải quốc nội, CLB thực tế là MU):
  Šeško 18 bàn 4 kiến tạo; Bruno 12 bàn 11 kiến tạo, key pass 98,
  progressive pass 120; Amad 9 bàn 3 kiến tạo; Mbeumo 5 bàn;
  Cunha 4 bàn; Zirkzee 4 bàn; Mainoo 3 bàn, progressive pass 201;
  Dalot progressive pass 260 (cao nhất MU trong danh sách này),
  Shaw 200.

## File 19 xử lý thế nào

File 19 KHÔNG được dùng làm kết luận nữa. Giữ lại để đối chiếu
lỗi, nhưng mọi bảng và kết luận trong đó về calendar_year_overall
theo CLB hiện tại đều sai phương pháp. File này (20) thay thế
nó cho mọi so sánh mùa giải.
