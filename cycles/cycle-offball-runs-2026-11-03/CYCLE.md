# CYCLE — Thiết kế chạy chỗ (off-ball runs)

- **Lệnh ba:** 2026-11-03 09:25 +07 "Thiết kế chạy chỗ trước đã" (sau cycle video-compare: gap đứng yên + nhận bóng tĩnh chưa đóng; ba chọn thiết kế trước, chưa cho triển khai code).
- **Phạm vi cycle này:** THIẾT KẾ + QC thiết kế. Triển khai code là việc riêng, cần ba duyệt thiết kế trước.
- **C15:** instruction mirror local sync 2026-10-07. Drive `.instruction` chưa đọc lại trong cycle này — cờ mở.
- **Trạng thái:** ☐ Not done (chờ QC thiết kế + ba duyệt).

## Ma trận REQ → TASK → deliverable

| REQ | TASK | Deliverable | Trạng thái |
|---|---|---|---|
| R1: Sửa gốc đứng yên (engine 45.0% vs thật 7.5%) | Phân tích cơ chế hiện tại từ code | §2 design doc | xong |
| R2: Sửa gốc nhận bóng tĩnh (59.4% vs thật 17.1%, median recvDisp 0) | Thiết kế anticipation + run liên tục | §4 (M1, M2) | xong |
| R3: Không phá restarts (vòng 09: mở rộng shift sang tiền đạo → 3 test restarts fail) | Mode-gating trong thiết kế | §5 guards | xong |
| R4: Không phá headline đã calibrate (goals 2.4, shots 25.6, save 68.8%, pass 77.2%) | Kế hoạch đo + cổng hồi quy | §7 | xong |
| R5: Thiết kế phải kiểm chứng được | QC độc lập soát thiết kế | QC subagent | vòng 1 FAIL → đã sửa, QC lại đang chạy |

## Tiến trình

- [x] Đối chiếu code (assignEffort, adjustedAnchor, movement loop, pass scoring, lead point)
- [x] Viết design doc `design-offball-runs.md`
- [x] QC độc lập vòng 1: FAIL (F1 major: M3 chẩn đoán sai vòng 09 + đi ngược bài học "không mở rộng shift"; F2: trích dẫn range recvDisp sai; F3: thiếu single-owner + timing anticipation; F4: guard việt vị không nhất quán; F5: §7 thiếu ngưỡng số + band offsides; + minors). F1 đã tự kiểm chứng trên disk (vong-09.md:51–57) trước khi sửa.
- [x] Sửa doc theo toàn bộ finding: bỏ forward shift (M3 giữ midfield-only), sửa trích dẫn §6 theo phân phối thật, chốt mô hình run thống nhất + precedence + timing lag 1 chu kỳ, chốt 1 luật việt vị (M2 giữ line mọi khu vực, M1 Attack được vượt), thêm ngưỡng delta §7 + band offsides ≤4.5, sửa minors, thêm §10 đối chiếu bóng đá thật (theo câu hỏi của ba 09:32).
- [x] QC độc lập vòng 2: FAIL hẹp (finding vòng 1 đã xác minh sửa đúng hết; còn F1' §6 còn hàng Forward shift stale mâu thuẫn M3, F2' M3 dưới mô hình vector chưa định nghĩa cách vận hành, minors: mean n=29 là 4.04 không phải 3.97, Q1 wording stale, ngôn từ "chắc chắn" cho suy luận chưa đo).
- [x] Sửa vòng 2: xóa hàng Forward shift (thay bằng hàng Midfield shift giữ nguyên vòng 08), sửa mean 4.04m, chốt mapping M3 (chỉ tác động hướng BuildUp + fallback drift, không đổi hướng Attack/Progress), thêm câu guard không giết through-ball vào M2, hạ ngôn từ chắc chắn ở Q1/§7/§10.
- [x] QC độc lập vòng 3: PASS — không còn finding chặn. 1 minor không chặn (ví dụ Attack cũ trong đoạn mô hình run thống nhất) đã sửa (đổi sang ví dụ BuildUp) + ghi chú (n=31) cho mean 3.97m ở §10 để khỏi lẫn với 4.04m (n=29) ở §6. Cả hai sửa đều là wording, không đổi nội dung normative, đã tự đọc lại dòng sửa trên disk.
- [ ] Ba duyệt thiết kế → mới triển khai code (cycle riêng; chờ ba, không tự triển khai)
- [ ] Đo trực tiếp từ video (lệnh ba 09:34): MU–Bournemouth, theo phase — di chuyển như nào, sẵn sàng chạy bao nhiêu, thực tế bao nhiêu, hiệu quả nhận bóng ra sao; ưu tiên nhận bóng (thời điểm, hướng thân, đỡ bước một) trước, pose làm sau (ba chốt 09:33). Kết quả đo sẽ thay các số PROVISIONAL trong §6/§10 bằng số thật đo được.
- [ ] Ba duyệt thiết kế → mới triển khai code (cycle riêng)
