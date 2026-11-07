# CYCLE L5b — Sửa lỗi đơn vị quy tắc (b), đo lại AMEND-B như thiết kế (2026-11-06)

## Lệnh
- Ba: "Tiếp tục triển khai liên tục trong 24 giờ" (2026-11-06 ~17:01 +07). Cửa sổ: tới ~17:01 ngày 2026-11-07 +07.
- Chương trình 24h chạy vòng lặp đo–sửa–đo liên tục, từng vòng có cổng, trượt thì chẩn đoán/revert như luật. Không nới cổng, không bỏ QC độc lập. Vòng nào cần quyết của ba (nới cổng, đổi scope, deploy bản trượt) thì dừng vòng đó và hỏi ba.

## Vì sao có vòng này (từ DIAG-L5)
- A/B L5 đo bản triển khai BỊ HỎNG, không phải thiết kế: `jogSpeedMS`/`sprintSpeedMS` trả m/tick nhưng `computeLeadPoint` dùng như m/s → lead ngắn 30 lần (0,18m vs thiết kế 4–13m). Mọi kết luận A/B về quy tắc (b)/(c) đều vô nghĩa (NOT_REACHED = 0 là hiển nhiên, quy tắc (c) chưa từng kích hoạt).
- Vòng này chỉ sửa ĐÚNG lỗi đơn vị, giữ nguyên mọi cơ chế AMEND-B khác, rồi đo lại — để biết thiết kế AMEND-B thật sự làm được gì.

## Phạm vi
- SỬA: helpers tốc độ trả đúng m/s (đổi tên hoặc ×30 ở biên — người soạn thiết kế quyết, QC soát) + cập nhật mọi điểm gọi (computeLeadPoint, unreachableLeadDiscount, decide) + test kiểm tra thứ nguyên + cổng sanity lead.
- KHÔNG SỬA: tường line (vấn đề giữ người là vòng sau), GRF trio (velocity states/sticky/accel ramp — vòng sau), shouldClear, Phần 3 GK recycle (vẫn deferred), D3/D2/offside 25%/through-ball gate, card/foul, shot/save, nhịp decide 90 tick, drain.
- Cổng: suite (chấp nhận ngoại lệ 2 d3-gk cũ đã ghi, như L5) → A/B 3 seed §7 + cổng diagnostic mới (lead sanity, breakdown runSpeed) → nếu qua: export seed 8 + deploy live → đo 10 seed. Trượt 1 cổng cứng trên 3 seed = dừng vòng.

## Ma trận REQ → TASK (mở)
| REQ | TASK | Implementation | TEST | Evidence | Gate |
|---|---|---|---|---|---|
| R1 helpers trả đúng m/s | soạn AMEND-C | (sau QC) | unit test thứ nguyên | draft + qc | re-QC PASS |
| R2 lead đúng thiết kế 4–13m | đo lại A/B | (sau QC) | lead sanity gate | measure-l5b-ab.json | §7 + diagnostic |
| R3 deploy nếu qua | export seed 8 + deploy | — | kiểm chứng file + curl live | deploy log | ba đã lệnh deploy khi qua cổng |

## Trạng thái
- [ ] Soạn AMEND-C (đang chạy)
- [ ] Re-QC
- [ ] Triển khai
- [ ] A/B 3 seed
- [ ] Deploy seed 8 nếu qua / chẩn đoán + revert nếu trượt
