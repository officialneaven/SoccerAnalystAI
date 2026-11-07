# Vòng 01 — Phương pháp + baseline: thật vs engine (2026-11-02 đêm)

## Phương pháp (đã khóa cho cả cycle)

- Thật: SoccerTrack GSR + BAS, window 117093 hiệp 1 frame 1589–1975 = 155 frame 10fps (file `viewer-3d/timelines/soccertrack-117093-real-cross-header-shot.json`). Tốc độ thật lấy từ `speed_m_s` từng frame. Người nhận = actor của BAS tiếp theo (giả định provisional, giống T1).
- Engine: 10 seeds (42,1–9), engine post-C2b, snapshot 1s + events. Kick tick suy từ event tick − dist/20×30 (lượng tử hóa 1s, ghi rõ). Người nhận parse từ detail `to <tên>`.
- Ngưỡng đứng yên: <0.5 m/s (chuẩn demo timeline). Band: stand <0.5 / low 0.5–2 / mid 2–5 / high >5 m/s.
- File số: `vong01-engine.json`, `vong01-real.json`. Script: `vong01-engine-passrecv.ts`, `vong01-real-passrecv.mjs`.

## Kết quả đo

### Di chuyển liên tục — GAP LỚN NHẤT, ba nói đúng

| Band | Thật (3410 player-frame) | Engine (1.188.000 player-giây) |
|---|---|---|
| stand <0.5 | **8.9%** | **45.9%** |
| low 0.5–2 | 38.0% | 22.8% |
| mid 2–5 | 47.9% | 28.7% |
| high >5 | 5.2% | 2.5% |

- Cầu thủ engine đứng yên 45.9% thời gian — gấp ~5 lần thật (8.9%). "Hầu như không bao giờ đứng yên" của ba là đúng về mặt số, không phải cảm tính.
- Caveat trung thực: mẫu thật là 1 đoạn tấn công 15.4s (đoạn tấn công di chuyển nhiều hơn trung bình cả trận), mẫu engine là full trận. Dù trừ đi lệch mẫu, gap 5× vẫn quá lớn để giải thích bằng mẫu — và chỉ số nhận bóng dưới đây là bằng chứng cơ chế, không phụ thuộc mẫu.

### Vị trí nhận bóng

| Chỉ số | Thật (n=2, nhỏ!) | Engine (n=8248) |
|---|---|---|
| Khoảng cách chuyền lúc chuyền (kickDist) | 17.7m / 24.8m | mean 25.6m, median 23.6m |
| Người nhận di chuyển trong lúc bóng bay (recvDisp) | **4.7m** / 1.3m | mean 1.19m, **median 0m** |
| Tốc độ người nhận lúc nhận | 4.3 m/s / 0.68 m/s | mean 0.96 m/s, median 0 |
| Tỉ lệ người nhận gần như đứng yên (disp <1m) | 1/2 | **60.1%** |
| Khoảng cách tới đối thủ gần nhất lúc nhận | 6.3m / 13.1m | mean 11.0m, median 12.2m; chỉ 10% <3m |

- Chuyền 1 thật: người nhận chạy 4.7m đón bóng ở 4.3 m/s — chạy đón bóng, không đứng chờ.
- Engine: 60.1% người nhận đứng yên hoàn toàn trong lúc bóng bay (median recvDisp = 0). Cơ chế: người nhận đứng yên → lead point ≈ vị trí hiện tại → không cần chạy → vẫn đứng yên. Vòng tự củng cố.
- Nhận bóng engine quá thoáng: chỉ 10% lúc nhận có đối thủ <3m (pressing lỏng — khớp phát hiện intensity-check).

### Phase (engine snapshot, 54017 mẫu)

- organised_attack 29877 (55.3%), attacking_transition 15567 (28.8%), progression 7809 (14.5%), build_up 767 (1.4%).
- Ghi nhận, chưa kết luận: build_up thấp bất thường — để vòng sau đối chiếu với phase cặp file 55 (phase snapshot hiện chỉ là phase phía giữ bóng, chưa phải cặp bất đối xứng).

## Chẩn đoán gốc (chưa sửa ở vòng này)

- Gốc nằm ở di chuyển không bóng: `assignEffort` cho non-carrier đứng/jog quanh anchor, không có hành vi "chạy đón bóng / chạy chỗ" cho người nhận và đồng đội tấn công. Sửa 1 tham số (ví dụ tăng tốc độ) không sửa được vòng tự củng cố này — cần thiết kế hành vi mới, có test.
- **Quyết định vòng 01: KHÔNG sửa code.** Lý do: fix đúng cần thiết kế (vòng 02) + rà repos (vòng 03), không phải single tweak. Vòng 01 khóa phương pháp + baseline để các vòng sau đo cùng thước.

## Việc vòng 02

- Thiết kế hành vi di chuyển không bóng cho người nhận chuyền (chạy đón bóng theo lead point + tiếp tục di chuyển sau khi nhận) và đồng đội tấn công (dịch chuyển theo bóng, không đứng anchor).
- Bắt đầu stream window GSR mới để có thêm đường chuyền thật (mục tiêu tổng ≥10 lần sau 10 vòng).
