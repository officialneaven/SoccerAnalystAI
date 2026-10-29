# SoccerAnalystAI — phân tích dữ liệu (2026-10-29)

Repo này chứa plan + spec gốc ở root (`PLAN_XAY_DUNG.md`,
`11v11_Football_Spec_v1.0_Review.md`). Thư mục `modern-football/`
là phần phân tích đã làm ngày 2026-10-29, trước khi viết code engine.

## modern-football/

- `01-audit-kien-thuc.md` — audit kiến thức bóng đá hiện đại:
  spec hiện tại chưa đủ triển khai full (thiếu bảng formation /
  instruction đầy đủ, thiếu định nghĩa start/progressing/stop).
- `02-formation-instruction-matrix.md`, `03-phase-state-machine.md`,
  `04-timing-metrics.md`, `05-team-shape-overlay.md`,
  `06-channels-tracking.md` — khung matrix, state machine, metrics.
- `07-statshub-comparison.md`, `09-statshub-deep-comparison.md`,
  `statshub-comparison-data.csv` — đối chiếu StatsHub (39 stat đếm
  được, không phải 60+ như trang quảng cáo).
- `08-impact-matrix.md` — ma trận impact 0.00–1.00, bước 0.01.
- `10-fmf-tam.md`, `fmf/fmf-inventory.csv` — 10 file .fmf là mod
  editor, không có stat trận đấu và không có roster đầy đủ.
- `11-xg-calculation.md`, `xg-estimator.py` — estimator tạm v0.1,
  gọi là `shot_quality_est`, chưa phải Opta xG.
- `12-mediafire-filters-views.md`, `15-mediafire-downloads.md`,
  `16-mediafire-rar-listing.md`, `16-outside-save-options.md` —
  file view .fmf, tool FMST / Scout Reporter / fmsave, các cách
  lấy chỉ số ngoài file save.
- `13-player-info-schema.md` — schema thông tin cầu thủ.
- `14-all-data-sent-audit.md` — audit tất cả dữ liệu đã gửi.
- `17-fm84-season-update.md` — save FM84 đọc được bằng fmsave.
- `18-premier-league-mu-analysis.md` — so sánh MU vs PL theo CA.
- `19-pl-season-stats-comparison.md` — so sánh season stats PL.

## fm84-exports/ (chỉ file nhỏ mới được push)

- `manchester-united-680-players.csv` — 82 cầu thủ MU, uid 680.
- `premier-league-clubs.csv` — 20 CLB PL theo uid.
- `premier-league-players.csv` — 1,462 cầu thủ PL.
- `premier-league-season-stats.csv` — season stats PL, lọc từ
  player-season-stats --all, kind calendar_year_overall.
- `manchester-united-680-season-stats.csv` — season stats MU.

## File KHÔNG có trong repo (chỉ ở máy local, do quá lớn)

- `fm84-exports/all-players.csv` (129 MB, 118,076 cầu thủ)
- `fm84-exports/all-season-stats.csv` (159 MB, 352,117 dòng)
- `fm84-exports/clubs-all.csv` (6.9 MB)
- `fmf/*.zip`, `fmf/*.fm`, `fmf/extracted/*.fmf`, `mediafire/*.rar`
  — đã bị `.gitignore` chặn (`*.zip`, `*.rar`, `*.glb`).

Nguồn dữ liệu: save `FM84 July 26 27 Season Update.fm`,
FM26 build 26.3.2, database 26.2.0, in-game date 2026-07-03.
Dữ liệu này làm dữ liệu tạm, ghi rõ nguồn, không phải dữ liệu
chính thức của game.

## Trạng thái

Spec + plan vẫn chưa phê duyệt ở thời điểm push này. Engine
đang bắt đầu từ skeleton sim core, chưa phải bản sim đầy đủ.
