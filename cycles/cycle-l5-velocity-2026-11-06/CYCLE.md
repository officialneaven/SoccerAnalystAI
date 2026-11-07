# CYCLE — L5: sửa gốc chung "lập kế hoạch cho sprinter, thi hành như jogger"

- Lệnh: ba bấm "Soạn thiết kế sửa luôn" (2026-11-06 ~14:42) sau báo cáo DIAG-L4B.
- Đây là L5 trong charter vòng lặp (tầng vận tốc — hướng GRF): sửa gốc chung đã đo được, không phải một tweak đơn lẻ.
- Bước hiện tại: SOẠN BẢN NHÁP thiết kế sửa (AMEND-B) → re-QC độc lập → (sau QC PASS) triển khai → A/B → đo 10 seed.
- Engine live: pre-L4 sạch, suite 101/101 — KHÔNG đụng trong bước soạn nháp.

## Gốc chung cần sửa (đã đo, DIAG-L4B)

Engine dùng vận tốc sprint lúc kick/decide để chiếu tương lai (lead point, run cap) nhưng thi hành chỉ ở jog, không có bảo vệ ở mức từng bước:
- M1: gate Attack cấp cap = dIssue (trung vị 0,08m) nhưng 1 bước đã 0,14–0,39m → vượt line trong 0–2 tick (49/69 cờ, 71%).
- M3: lead chiếu vận tốc sprint (7–8,6 m/s) hết travelTime, receiver trong flight chỉ jog (~4,3–4,8 m/s) → NOT_REACHED 259/272 ca cần hơn jog.
- M2 (hạ nguồn): runner kéo target xa → passProb shaky → clearance 21 → 182.

## Đầu ra bước này

- `design-offball-runs-AMEND-B-DRAFT.md`: bản nháp thiết kế sửa (ĐỀ XUẤT, chờ re-QC — chưa có phần nào đã chốt).
- Không sửa thiết kế gốc, không triển khai code, không chạy sim trong bước này.
