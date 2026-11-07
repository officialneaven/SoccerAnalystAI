# Chat mới KiloCode — SoccerAnalystAI (Sakura Brick 11v11)

Đây là chat mới, mở ngày 2026-10-29 theo lệnh của Danny, dùng chung VSCode
trên máy con với mọi dự án khác. Kilo trong chat này tuân rule global
`~/.kilocode/rules/danny-instructions.md` (LỆNH THÉP hai nguồn, LAP-10X,
audit theo vòng, chỉ Done khi có bằng chứng).

## Repo
- https://github.com/officialneaven/SoccerAnalystAI (private, main)
- Tạo 2026-10-29, 3 commit trong ngày: (1) Initial plan: Football Manager
  11v11 clone (Sakura Brick v3.0), (2) thêm .gitignore loại .zip/.glb/.rar,
  (3) gỡ binary lớn khỏi git tracking (dùng Git LFS hoặc storage ngoài).
- README.md chưa có trên main ở thời điểm kiểm tra — không được bịa nội
  dung repo, chỉ dùng commit history đã kiểm chứng ở trên.

## Drive — folder Football
- https://drive.google.com/drive/folders/1LgV8cprdw3Z12cEdTx3Tyc0WOD589MW_
- Nội dung đã kiểm kê: folder Source (Stadium, Repos, 1 ảnh screenshot),
  folder Alcyone (apps, docs, services, data, .git, index preview, README,
  .env.example, LICENSE, .gitignore), file PLAN_XAY_DUNG.md,
  file 11v11_Football_Spec_v1.0_Review.md, file zip FM26 ngày 2026-10-29.
- Bản local của 3 file .md đã tải về `drive-context/` trong workspace này
  để Kilo đọc trực tiếp, không cần truy cập Drive trong chat.

## Dự án là gì (theo plan + spec, CHƯA phê duyệt, CHƯA viết code)
- Tên làm việc: Sakura Brick — nền tảng mô phỏng trận bóng đá 11v11 trên
  trình duyệt, AI điều khiển cả 22 cầu thủ, người dùng là HLV/nhà phân
  tích: chỉnh đội hình, vai trò, pressing, khối phòng ngự, xem replay,
  phân tích và backtest biến thể chiến thuật. Không phải game điều khiển
  cầu thủ bằng tay trong MVP.
- Stack mục tiêu theo plan: Vite + TypeScript + React + Three.js,
  simulation core pure TS fixed timestep 30 Hz, seeded RNG, event log,
  replay không rerun AI khi tua, UI client-first, analytics có công thức
  và fixture, backtest paired seeds.
- Đội mặc định: Manchester United (roster chốt sau kiểm kê CSDL).
- Trận mặc định: quick match 3 phút, tốc độ phát lại thay đổi được.

## Lệnh cho chat mới này
1. Đọc `drive-context/PLAN_XAY_DUNG.md`,
   `drive-context/11v11_Football_Spec_v1.0_Review.md` và
   `drive-context/Alcyone_README.md`.
2. Xác nhận lại bằng lời của chính bạn: dự án là gì, chưa phê duyệt ở
   điểm nào, chưa viết code ở điểm nào.
3. Liệt kê công việc Gate 0 (audit + chốt thiết kế) theo plan, và tối đa
   3 câu hỏi cần Danny quyết trước khi code.
4. KHÔNG sửa file, KHÔNG viết code, KHÔNG commit, KHÔNG deploy trong
   chat khởi tạo này. Plan chưa phê duyệt thì chưa được bắt đầu code.
