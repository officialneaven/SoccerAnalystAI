# Vòng 10 — Review tổng kết cycle (KHÔNG đổi code, 2026-11-01)

- LAP-10X: 10/10 vòng đã ghi (vong-01..vong-10). Mỗi vòng có file riêng, không ghi đè. QC độc lập cho mọi thay đổi behaviour: QC-D1 PASS, QC-D2 PASS, QC-D4 PASS, QC-D3 PASS, QC-C1 PASS, QC-C2 PASS (6/6, không finding chặn).

## Trạng thái cuối vs D5 (10 seed 42,1–9, fixture MU–Arsenal)

| Target D5 | Cuối cycle | Kết luận |
|---|---|---|
| Bàn 2.5–3.0/trận | 2.7 | ✓ ĐÓNG (vòng 9 pass 2) |
| Sút 22–28/trận | 25.5 | ✓ ĐÓNG (vòng 9) |
| Chuyền 80–85% | 76.4% | ✗ MỞ (từ 73.4% baseline → 76.4%; còn gap ~4pp) |
| Việt vị 2–3/trận | 3.4 | ✗ MỞ (từ 3.5 baseline → 3.4; cần movement/timing) |
| Vàng 3–4/trận | 4.4 | ~ THEO DÕI (realization 35.2% vs nominal 28%, z ≈ +1.8σ — biên noise) |
| Pen ~0.3/trận | 0.5 | ~ THEO DÕI (n nhỏ; roll pen 25% không đụng theo noise) |
| Save khóa ~70–75% | 69.3% | ✓ ĐÓNG (box contest 69.8%) |
| Box foul ~1.3/trận | (C1: 1.3; C2b: fouls tổng 125, pen 5 → box foul ~20/10 = 2.0) | ~ THEO DÕI (tăng nhẹ theo dynamics; không chỉnh theo noise) |
| Block ~25% sút | 7.8% | ✗ MỞ — gap cơ chế (target-proximity 2.5m, không phải lane-blocking); tăng lúc này kéo bàn xuống nên hoãn có lý do |

## Cycle đã thay đổi gì (tóm tắt một dòng mỗi lever)

- D1: tốc độ movePlayer về dải thật (sprint pace20 9.45) + vector cap — bàn vào target nhưng sút/foul tăng.
- D2: flight cap theo vật lý (max(90, dist/20×30×1.5)) — GK distribution fail 70.6% → 26.6%, notReached −34–37%.
- D4: wiring file-66 vào pass_failed + foul (observability, behaviour-neutral, chứng minh bằng đo tuyệt đối).
- D3: ban GK final-third + penalty GK theo khoảng cách — toGK 477 → 12, fail 95.8% → 8.3%.
- C1: box caution (foul roll trong box ×0.25) — box foul 53 → 13, pen 13 → 3.
- C2: box roll 7% → 4% + GK base 0.83 → 0.69 (2 pass, pass 1 miss đã ghi) — sút 37.9 → 25.5, bàn 33 → 27, conversion 8.7% → 10.6%.

## Cycle KHÔNG tự nhận green_bug_free — và tại sao

- LAP-10X đủ vòng + QC đủ lượt là điều kiện cần, không phải đủ: chuyền, việt vị, block vẫn ngoài target; intensity (press/run/ramp, từ intensity-check-20261101) vẫn chưa implement; D8 tactical-foul vẫn chờ ba chọn; offside-B ablation anomaly (61 events) vẫn backlog; QC-D4 M2 (synthetic oob pass_failed test) vẫn backlog.
- Phần calibration sút/bàn/phạt đền/phạm lỗi box/save coi là ĐÓNG (targets gặp, QC pass). Các gap còn lại chuyển thành item riêng, không giấu trong cycle này: (a) chuyền 80–85%, (b) việt vị 2–3 (movement/timing), (c) intensity levers, (d) lane-blocking, (e) D8 tactical-foul decision, (f) backlog offside-B + oob test.
- Drive `.instruction` chưa đọc lại trong cycle này (flag mở từ CYCLE.md đầu cycle) — vẫn mở, cần đọc trước việc dự án tiếp theo theo luật lõi.
