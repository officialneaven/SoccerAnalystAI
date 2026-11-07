# Tham khảo v6 — ghi chú (Danny gửi 2026-10-31, bản HTML đầy đủ trong chat)

Mục đích tham khảo: LAYOUT + STYLE + cách hiện sân ngay lập tức, KHÔNG lấy dữ liệu.

## Cảnh báo dữ liệu
- v6 dùng genMock() sinh dữ liệu giả: MCI 3–1 ARS, PPDA 8.4, xT +0.18, 1000 frame 25fps,
  BAS random, cầu thủ "Player #id" — TẤT CẢ ĐỀU LÀ MOCK.
- Viewer của chúng ta KHÔNG dùng bất kỳ số nào của v6. Số thật chỉ từ engine-window
  (MU–Arsenal, seed 42) hoặc SoccerTrack thật; thiếu = BLANK.

## Layout v6 (điểm đáng học)
- Shell: topbar + main grid 3 cột `1fr 260px 240px`, gap 10px.
- Trái: pitchBox (HUD phase + structure, sân, frameRow, metrics) → mapRow (Heat/Pass/Space/Ball)
  → squadRow 2 cột (Team 0 / Team 1, plist 2 cột, pcard có số áo + role + rating).
- Giữa: event log (filter All/Pass/Shot/Goal/Drive/Cross, ev có border-left màu theo loại)
  + Sequence Insight + Timestamped Notes (input + Save, note gắn frame).
- Phải: 50 Analyst Lenses (lensGrid 5 cột, 10 group, click → lensDetail với câu hỏi + signal).
- Popup cầu thủ: avatar tròn, grid stat, Council of 50 Analysts (zone/coverage/freq).
- Topbar: brand, chip đội, score, phút trận, tabs Overview/Focus/Phases/xG Flow,
  srcBadge MOCK/REAL, nút Import, 50 Lenses, play controls.
- Import: drop zone (drag/drop hoặc click chọn file SoccerTrack-v2 JSON
  {match_id, fps, pitch_width, pitch_height, frames[], events[]}).

## Style v6 (dark, khác theme sáng StatsHub của v3)
- --bg #0a0a0a, --card #141414, --card2 #1a1a1a, --line #2a2a2a, --line2 #3a3a3a
- --tx #e5e5e5, --tx2 #888, --tx3 #555
- --cy #00d9ff, --gn #00ff88, --am #ffb800, --rd #ff3366, --pu #a855f7
- --home #3b82f6, --away #ef4444
- Sân CSS 3D: .p3 rotateX(50deg), sọc xanh #0f3d1f/#0a2d16, cầu thủ .pl 16px tròn
  (home gradient xanh, away gradient đỏ), bóng .bl 9px glow trắng/cyan, free-space .fsp
  dashed xanh lá mờ.
- Lý do v6 "thấy ngay": sân là CSS thuần, không chờ WebGL/GLB — bài học áp dụng cho
  premium v2: skeleton tĩnh phải hiện trước, GLB tải sau, lỗi thì fallback, không bao giờ để sân trống.

## Áp dụng cho premium v2 (2026-10-31)
- Giữ bố cục v3 đã duyệt (sân + insight + event log tách riêng) — v6 chỉ là tham khảo,
  không thay bố cục v3 bằng bố cục v6.
- Học v6: skeleton sân tĩnh (sọc + chấm cầu thủ từ frame đầu) hiện ngay không cần JS,
  trạng thái tải rõ từng bước, fallback 2D khi WebGL/GLB lỗi.
