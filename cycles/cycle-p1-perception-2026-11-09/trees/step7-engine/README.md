# Sakura engine v0.6.0 — groups 1+2+3, chưa phải sim đầy đủ

## v0.6 mới thêm (file 27)

- 29 thuộc tính (từ FM84), thủ môn thật thay proxy CA, thể lực
  sửa bão hoà, chuyền/sút theo vai trò, sút xa, tạt bóng.
- Instruction đội: lineHeight, pressIntensity, tempo, width.
- Sự kiện mới: foul, free_kick, corner, penalty, offside,
  yellow_card. Chưa có thay người/chấn thương (cần ghế dự bị).
- Lưu ý: calibration bàn thắng tệ đi (2.30/đội vs mục tiêu
  1.2–1.6) và kết luận tactic v0.5 đảo ngược — chưa dùng v0.6
  để quyết định chiến thuật thật.

## v0.5 mới thêm (file 25)

- PlayerInput có thêm `anchor` theo từng cầu thủ (sửa lỗi 2 DC
  trùng vị trí). Fixture mới `fixtures-mu-3421-vs-arsenal.json`.
- So sánh paired-seed: `node tactics-compare.ts 20` — MU 3-4-2-1
  hơn 4-2-3-1 +0.70 bàn, +0.40 xG, bàn thua −0.05.

## v0.4 mới thêm (file 24)

- Calibrate theo dữ liệu FM84 mùa 2025, đo trên 20 trận 90 phút:
  bàn 0.97/đội, sút 8.3/10.0, xG 1.41/1.62, chuyền 520/621,
  chính xác 81%/85%, tackle 10.6/8.6. Chạy `node calibrate.ts 20`.
- TeamInput có thêm `strength` 0–100 (MU 85.8, Arsenal 92.0 trong
  fixture). Factor = 0.85 + strength/100 × 0.30, tỉ lệ hai đội kẹp
  0.85–1.15, nhân vào xác suất sút/chuyền/tranh bóng. Không có
  strength thì factor = 1.0, test cũ không vỡ.

## Chạy

```bash
cd engine
node --test test/
node demo.ts
```

Yêu cầu Node >= 24 (chạy trực tiếp file TypeScript, không cần build,
không cần cài dependency).

## Đã có

- `src/rng.ts` — RNG seed tập trung duy nhất. Cấm `Math.random()` rải
  rác trong logic sim (kiểm tra bằng grep trong test thủ công).
- `src/sim.ts` — fixed timestep 30 Hz, sân 110×68 m, 11v11, neo đội
  hình theo vị trí, cầu thủ giữ bóng rê về khung thành đối phương,
  quyết định mỗi 15 tick: sút (nếu dưới 28 m) hoặc chuyền cho đồng
  đội dâng cao nhất, chuyền hỏng hoặc sút hỏng thì đổi quyền kiểm
  soát. Snapshot mỗi 30 tick.
- `src/replay.ts` — playback từ snapshot + event đã ghi, không chạy
  lại AI khi tua.
- `src/analytics.ts` — thống kê đọc từ event log, không viết lại
  logic sim thành bản thứ hai.
- `src/fixtures.ts` + `fixtures-mu-vs-arsenal.json` — đội hình 11
  người MU vs Arsenal, lấy cầu thủ có CA cao nhất theo từng vị trí
  tự nhiên từ save FM84 (FM26 build 26.3.2, database 26.2.0,
  in-game 2026-07-03). Đây là fixture kiểm thử, không phải đội hình
  chiến thuật đã chốt.
- `test/sim.test.ts` — 6 test: 5,400 tick cho trận 180 s, cùng seed
  cho trace giống hệt, bóng/cầu thủ trong sân, replay seek khớp
  snapshot đã ghi, analytics khớp event log, shot quality trong
  [0, 1].

## Chưa có (nói rõ, không nhận vơ)

- AI state machine + utility scoring + team coordination đầy đủ
  theo spec (pressing/cover, phase, role/instruction).
- Renderer Three.js, camera, nội suy 60 FPS.
- Backtest runner paired seeds, held-out validation.
- Chiến thuật 3-4-2-1 từ file 18 chưa được cài vào engine: fixture
  hiện tại là 4-2-3-1 dạng placeholder (GK, DR, DC, DC, DL, DM, MC,
  AMC, AML, AMR, STC). Cài tactic 3-4-2-1 là bước tiếp theo, sau khi
  ba chốt.
- Shot quality dùng estimator tạm v0.1 (`shot_quality_est`), chưa
  phải Opta xG.

## Quy tắc tái lập

Cùng `seed` + `engineVersion` + `datasetVersion` +
`tacticVersion` + `config` phải cho cùng chuỗi logical events.
Manifest lưu đủ các trường này trong mỗi kết quả chạy.
