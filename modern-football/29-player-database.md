# CSDL cầu thủ — full stats + chỉ số nâng cao

Ngày: 2026-10-30. Theo yêu cầu ba: CSDL cầu thủ phải có full
stats + các chỉ số nâng cao. Đây là CSDL cầu thủ PL, xây từ
save FM84, không phải dữ liệu Opta ngoài đời thật.

## File

- `player-database/pl-players-full.json` (10.8 MB, 1,462 cầu thủ):
  mỗi cầu thủ một record đầy đủ, xem schema dưới.
- `player-database/pl-advanced-2025.csv` (214 KB, 1,443 dòng):
  bảng chỉ số nâng cao mùa 2025 giải quốc nội, mở được bằng
  spreadsheet, để so sánh nhanh.
- Nguồn gốc cả hai: FM84 July 26 27 Season Update, FM26 build
  26.3.2, database 26.2.0, in-game 2026-07-03, đọc bằng fmsave
  (read-only). File gốc vẫn ở `fm84-exports/` để tái tạo.

## Schema mỗi cầu thủ (pl-players-full.json)

1. Nhận dạng: uid, name, common_name, full_name, birth_date,
   age, height_cm, nation_id.
2. CLB hiện tại: club_uid/name, reputation, last_league_position,
   team_slot; hợp đồng: wage, start, end, squad_status; giá
   chuyển nhượng transfer_value; đang cho mượn + CLB chủ quản.
3. Vị trí: natural_positions, accomplished_positions, và
   position_proficiency cho từng vị trí (gk, dl, dc, dr, dm,
   ml, mc, mr, aml, amc, amr, stc, wbl, wbr) — tức biết cầu thủ
   đá được vị trí nào ở mức nào, không chỉ vị trí chính.
4. Đánh giá game: CA, PA, reputation (home/current/world,
   bucket).
5. Thuộc tính: đủ 52 trường (crossing … concentration), cộng
   personality 8 trường (adaptability, ambition, loyalty,
   pressure, professionalism, sportsmanship, temperament,
   controversy), chân thuận left/right, traits (vd "tries killer
   balls"), condition, match_sharpness, suspensions.
6. Stats theo mùa: `season_history` — mỗi dòng một mùa, một
   kind (league/continental/cup…), một CLB THỰC TẾ cầu thủ đã
   đá mùa đó (luật 2026-10-29, không gán theo CLB hiện tại).
   Mỗi dòng đủ số đếm gốc: starts, subs, minutes, avg_rating,
   goals, assists, xG, npxG, xA, shots, shots_on_target,
   passes_attempted/completed, progressive_passes, key_passes,
   ccc, crosses, dribbles, offsides, distance_km,
   high_intensity_sprints, aerial, tackles, interceptions,
   possession_won/lost, pressures, blocks, clearances, fouls,
   cards, mistakes_leading_to_goal, và riêng thủ môn:
   clean_sheets, goals_allowed, saves (held/parried/tipped),
   shots_on_target_faced, xG_prevented.
7. Mùa 2025 giải quốc nội: `stats_2025_league` (từng CLB thực tế
   nếu chuyển CLB giữa mùa) + `advanced_2025_league` (xem dưới).

## Chỉ số nâng cao (Sakura tự tính từ số đếm FM, không phải Opta)

Công thức, mẫu số là minutes/90, cầu thủ <450 phút được gắn
nhãn "small sample" và không nên dùng để kết luận:

- goals_per_90, assists_per_90, goal_contribution_per_90 =
  (goals + assists)/90 phút.
- xg_per_90, npxg_per_90, xa_per_90.
- goals_minus_xg, assists_minus_xa (dứt điểm / kiến tạo vượt
  hay dưới kỳ vọng của game).
- xg_per_shot, shot_accuracy_pct, conversion_pct.
- passes_per_90, pass_accuracy_pct, progressive_passes_per_90,
  key_passes_per_90, ccc_per_90.
- progressive_actions_per_90 = progressive_passes + dribbles
  (theo 90 phút) — chỉ số "đẩy bóng lên" tổng hợp.
- cross_accuracy_pct, dribbles_per_90.
- tackles_per_90, interceptions_per_90,
  defensive_actions_per_90 = tackles + interceptions + blocks
  + clearances (theo 90 phút).
- pressures_per_90, pressing_success_pct =
  pressures_completed / pressures_attempted.
- possession_net_per_90 = possession_won − possession_lost.
- distance_km_per_90, sprints_per_90 (cao độ vận động).
- aerial_win_pct, fouls_per_90.
- Thủ môn: gk_save_pct, gk_xg_prevented_per_90,
  gk_clean_sheet_rate.

## Kiểm chứng (mùa 2025, giải quốc nội, ≥900 phút trừ khi ghi khác)

- Bruno Fernandes (MU): 3,051 phút, 0.35 bàn/90, 0.32 kiến
  tạo/90, đóng góp 0.68/90, xG 0.23/90, bàn − xG +4.07.
- Šeško (MU): 2,805 phút, 0.58 bàn/90, 0.13 kiến tạo/90, đóng
  góp 0.71/90, xG 0.47/90, bàn − xG +3.45.
- Haaland (Man City): 2,092 phút, 0.73 bàn/90, 0.22 kiến
  tạo/90, đóng góp 0.95/90 — cao nhất PL trong nhóm đủ phút.
- Đẩy bóng lên cao nhất: Matheus Nunes (Man City) 10.45
  progressive actions/90, Jayden Bogle (Leeds) 10.44, Timber
  (Arsenal) 10.35.
- Pressing nhiều nhất: Minteh (Brighton) 11.86 pressures/90,
  Mbeumo (MU) 11.28/90.
- Chạy nhiều nhất: Sarr (Crystal Palace) 13.37 km/90, Amad (MU)
  13.23 km/90.

## Những gì CSDL này KHÔNG có (phải nói rõ)

- Không có xG Opta ngoài đời thật, không có tracking data
  (vị trí từng giây, tốc độ chạy từng pha), không có chỉ số
  như "carries into final third" hay "progressive receptions"
  vì FM không xuất các trường đó.
- 19/1,462 cầu thủ không có season history (chưa ra sân phút
  nào trong save) — advanced của họ là null, không phải 0.
- xG, xA, pressures, interceptions trong FM là xG của game,
  dùng để so sánh trong hệ FM84, không được ghi là số liệu
  Opta/StatsBomb ngoài đời.
- Tái tạo: chạy lại script từ `fm84-exports/all-players.csv`
  + `all-season-history.csv`, lọc theo PL club_uid, tính
  advanced theo công thức trên. Không cần fmsave lại trừ khi
  có save mới.
