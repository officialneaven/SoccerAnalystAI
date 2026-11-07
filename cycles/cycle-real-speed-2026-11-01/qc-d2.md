# QC-D2 — PASS (2026-11-01, QC độc lập verify-only)

- Phạm vi: chỉ D2 (passFlightCap). Diff pre→post sạch: đúng 1 method mới + comment + 1 dòng call-site (age > 90 → age > passFlightCap(f)) trong nhánh kind === "pass"; corner giữ 90, shot giữ 150, clearance không có passDist → cap 90. Không TEMP. sim-pre-d2.ts md5-identical sim-d1-current.ts; sim.ts hiện tại md5-identical sim-post-d2.ts.
- Test tự chạy bởi QC: `node --test test/*.test.ts` từ engine/ → 80/80 PASS, không sửa test.
- Re-sum từ log gốc: mọi số trong brief đều khớp (bàn gốc 46, sút 397, chuyền 74.5%, toGK 20/457, GK-dist 26.6% notReached 0, fouls 186, cards (b) 59, đỏ 13, việt vị 38, corner 30; seed mới bàn 36 vs 37, notReached 474→315, GK-dist 72.2%→31.3%, chuyền 71.1%→73.4%, toGK 386→453; save rates gốc D2 102/148 = 68.9% / 103/149 = 69.1%, mới D1 123/159 = 77.4% / D2 117/154 = 76.0%).
- 6 kết luận trung thực đều đứng: bucket trap (off thật: gốc D2 220, gốc D1 249, mới D1 204, mới D2 224); gap events vs prevented ±1 là noise (tối đa ~0.7pp); surge bàn gốc không replicate; pen cao từ D1 speeds; toGK phaseFail flip replicate (progression về đúng 0 ở cả 2 mẫu D2); foul đổi chiều = noise.

## Finding đã sửa bởi parent (không chặn D2, D2 vẫn KEEP)

- F1 — pooled D1 save rate trong vong-04.md là 75.2% — SAI. Đúng: events 123+123 = 246, bàn 28+36 = 64 → 246/310 = 79.4%. Nguồn lỗi: 194 = 123 (mới D1) + 71 (save baseline tiền-D1 giờ 3) — trộn save engine cũ với bàn D1. Hệ quả: D1 pooled chỉ thấp hơn baseline 80.7% có 1.3pp (không "rõ ràng dưới baseline"); rơi D1→D2 pooled thực ra −6.9pp (79.4%→72.5%), không phải −2.7pp. Parent đã tự kiểm chứng lại từ verify logs gốc (D1 gốc open prevented 115/134, D2 gốc 94/122) và sửa vong-04.md + MEMORY.md.
- M1 — toGK attempts tăng "vì GK tham gia nhiều hơn" gắn nhãn GIẢ THUYẾT (log chỉ cho tương quan).
- M2 — cụm pen garbled sửa thành: D1 mới 15 pen (10 bàn, 3 cứu, 2 lệch); D2 mới 14 pen (13 bàn, 1 cứu, 0 lệch).
- M3 — "D2 cộng ~0 bàn" sửa thành "không có bằng chứng hiệu ứng hệ thống cỡ seed gốc (diff +1/10 trận)".
- M4 — "open-play pooled ~82%" sửa thành prevented D1 85.6% → D2 80.4%, gộp 83.0%.

Cycle vẫn ☐ Not done tổng thể (LAP-10X vòng 5–10 chưa xong); QC này chỉ kết luận cho riêng D2.
