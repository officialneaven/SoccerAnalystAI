# FM84 July 26 27 Season Update — đã lấy được chỉ số cầu thủ

Ngày: 2026-10-29. File ba gửi: Drive file id 1EAomkP7dGcM4NyMr7ImuonjXbDiMfeFP,
`FM84 July 26 27 Season Update.zip`, 180,256,522 bytes, SHA-256
8b8c136d83c99340e120b1e348bccb2da0be0f119e1220f9a8fbca8acd6e84bf,
sửa lần cuối trên Drive 2026-10-29 20:55 +07.

## Nội dung zip (339 file, 180,949,958 bytes chưa nén)

- `FM84 July 26 27 Season Update.fm` — 145,159,265 bytes, ngày 2026-09-26.
  Đây là FILE SAVE FM, không phải file .fmf editor mod.
- Folder `Nextgen Facepack 26-27/` — 338 ảnh PNG + config.xml (ảnh mặt
  cầu thủ, không phải dữ liệu chỉ số). Chưa giải nén folder này, vì
  không cần cho việc lấy chỉ số.

## fmsave đọc được file save này

- Tool: fmsave 0.7.0, cài vào venv `~/tools/venv-fmsave/` (Python 3.12).
  Chỉ đọc, không sửa save.
- `fmsave info`: Game FM26, Build 26.3.2+2329565, Database 26.2.0+0,
  In-game date 2026-07-03, 82 sections.
- `fmsave validate`: players ok 118,076 records; clubs ok 28,486;
  contracts ok 103,739; player_season_stats ok 352,117;
  player_season_history ok 175,293; managed_clubs ok 0 records (save
  này không có CLB do người chơi quản lý — đây là save cập nhật mùa
  giải, không phải career của ba).
- 2 reader failed ở mức kiểm tra (không phải lỗi đọc hoàn toàn):
  competition_rules (0.6308, kỳ vọng 0.65..) và injuries
  (0.8483, kỳ vọng 0.9..) — ghi lại để không ai nói validate 100% pass.

## Export thử: Manchester United

- Có 2 CLB trùng tên "Manchester United": uid 680 và uid 2000104574
  (cùng nation id 139).
- uid 680: 82 cầu thủ, file
  `fm84-exports/manchester-united-680-players.csv` (114 KB, 218 cột).
- uid 2000104574: 0 cầu thủ (chỉ header) — không phải đội hình chính.
- Các cột gồm: uid, tên, tuổi, chiều cao, ability_current (CA),
  ability_potential (PA), reputation, CLB, vị trí tự nhiên / thành thạo,
  personality, và toàn bộ attributes (crossing, dribbling, finishing,
  heading, long shots, marking, off the ball, passing, tackling, vision,
  anticipation, decisions, positioning, first touch, technique, teamwork,
  work rate, acceleration, strength, v.v. — cả thuộc tính thủ môn).
- Ví dụ (từ file export thật, không phải dữ liệu bịa): Bruno Fernandes
  31 tuổi, CA 178, PA 180, vị trí AMC;DM;MC. Matthijs de Ligt 26 tuổi,
  CA 164, PA 173, DC. Lisandro Martínez 28 tuổi, CA 152, PA 160, DC.
  Tuổi trong đội hình uid 680 từ 14 tới 40, CA từ 1 tới 178 (bao gồm cả
  cầu thủ trẻ / học viện trong danh sách).

## Kết luận — trả lời câu hỏi "có cách nào lấy chỉ số ngoài file save không"

- Có, và chính file này là một cách: đây là file save cập nhật mùa
  giải 2026/27, không phải save career của ba, nhưng fmsave đọc được
  và export được 118,076 cầu thủ.
- Vì vậy Sakura không cần chờ ba gửi save career nữa để có dữ liệu cầu
  thủ mẫu: dùng save FM84 này làm dữ liệu tạm cho đội hình MU và các
  đội khác, ghi rõ nguồn (FM84 July 26 27 Season Update, FM26 build
  26.3.2, database 26.2.0, in-game date 2026-07-03).
- Bước tiếp theo nếu ba muốn: export toàn bộ players --all (118,076
  dòng, file lớn) hoặc export theo từng CLB / giải mà ba chọn, rồi nhập
  vào schema ở file 13. Con chưa export --all, vì chưa biết ba cần phạm
  vi nào.
