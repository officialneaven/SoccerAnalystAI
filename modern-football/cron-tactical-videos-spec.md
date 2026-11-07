# Spec cron: mỗi ngày 5 video chiến thuật, nọc full chiến thuật ra

Bản nháp, chưa tạo cron. Chờ ba chốt 3 điểm ở cuối trước khi tạo, để không tạo lịch sai rồi phải sửa.

## Mục tiêu
Mỗi ngày, lấy 5 video chiến thuật chưa làm, phân tích sâu tới mức áp vào hệ thống được, rồi báo một lần trong chat Chiến thuật.

## "Nọc full" nghĩa là gì — checklist bắt buộc cho mỗi video (sau khi ba nói bản đầu chưa đủ sâu)
Không được chỉ tóm tắt theo chủ đề. Mỗi dossier phải có đủ:
1. Shape theo phase (file 55): build-up, tấn công tổ chức, chuyển đổi phòng ngự, phòng ngự tổ chức, rest defence. Thiếu phase nào thì ghi BLANK, không suy ra từ sơ đồ xuất phát.
2. Vai trò theo file 52: position ≠ role, role đổi theo phase thì ghi rõ từng phase.
3. Pressing: shape pressing, trigger, cường độ, khoảng cách. Thiếu thì BLANK.
4. Liberation theo file 53: từng tình huống cụ thể, không cộng dồn, không cho điểm chung.
5. Chuyền theo file 61: mỗi chuyền đúng một class, kèm ngữ cảnh 10 giây trước đó; không chắc thì PROVISIONAL.
6. Cờ action theo file 54: cờ chỉ dùng khi có kỳ vọng kèm theo; không có kỳ vọng thì không gắn cờ.
7. Thông số theo file 62: phải có mẫu số đúng, nguồn, và kỳ vọng đối chiếu; thiếu thì BLANK, không dùng tỉ lệ không mẫu số để đặt tham số.
8. System eval theo file 57: verdict riêng cho từng hệ thống, không gộp theo kênh. INCONCLUSIVE cho tới khi có kết quả thật + xPts + sức mạnh đối thủ.
9. Áp vào hệ thống: chia rõ 2 cột — áp được ngay dạng giả thuyết test được, và không áp được ngay vì còn BLANK. Tham số nào lấy từ video cũng gắn PROVISIONAL, không khóa hệ thống.

## Nguồn video — đề xuất, chờ ba chốt
- Hàng đợi ưu tiên: 17 kênh đã giao (12 gốc + 5 bổ sung), theo thứ tự đã chốt: @ModernSoccerCoachTV, @Lukas_Galovic, rồi 5 @ZekkoFootball, 6 @forproclub, 7 @3R3Sports, 8 @maximgaydovskiy, 9 @atomicanalyst, 10 @A9_sportss, 11 @chrisgill_UK, 12 @TopCornerfooty, video 1jHDl1GSmtk, @eduardoanalisefutebol.
- Mỗi ngày lấy 5 video chưa làm trong hàng đợi, bỏ qua Shorts, tin chuyển nhượng, dự đoán mùa giải.
- Khi hết hàng đợi thì dừng và báo ba, không tự mở rộng sang kênh lạ khi chưa được duyệt.

## Chống khóa — luật bắt buộc, lấy từ luật ba đã dạy
- Một video tại một thời điểm, không mở dồn, không refresh liên tục.
- Giãn cách giữa các video trong cùng một ngày, không chạy 5 video cùng lúc.
- Gặp HTTP 429 hoặc tường đăng nhập thì DỪNG NGAY ngày hôm đó, ghi rõ video nào chưa làm, không retry dồn, không vòng tránh.
- Không dùng NoteGPT (đã bị từ chối an toàn ngày 30-10, không thử lại).

## Tải video hay chỉ transcript — chờ ba chọn (ảnh hưởng lớn nhất tới khóa và dung lượng)
- Phương án A (đề xuất): chỉ lấy transcript + metadata + dossier, không tải file MP4. Nhẹ, ít bị khóa, đủ cho phân tích chiến thuật dạng sơ đồ/vai trò/shape.
- Phương án B: tải cả MP4 360p (mỗi video ~30-45 MB, 5 video ~150-225 MB/ngày) về videos/ref/, rồi mới phân tích. Cần cho phân tích khung hình/chuyển động, nhưng nặng và dễ bị khóa hơn, và disk tăng nhanh.
- Nếu ba chọn B, cron phải có giới hạn disk và xóa file cũ khi ba nói, không tự xóa.

## Báo cáo mỗi ngày
- Một tin duy nhất trong chat Chiến thuật khi xong 5 video (hoặc khi dừng sớm vì 429): danh sách 5 video, link, verdict từng hệ thống, và cột "áp được ngay / chưa áp được" của từng video.
- Dossier chi tiết lưu thành file modern-football/NN-*.md, không nhét toàn bộ transcript vào file (bản quyền: tóm tắt bằng lời mình, không sao chép transcript).

## Chưa chốt — cần ba trả lời trước khi tạo cron
1. Tải MP4 hay chỉ transcript? (phương án A hay B)
2. Chạy lúc mấy giờ mỗi ngày, giờ Việt Nam? Đề xuất khoảng sáng, tránh trùng cron vàng 08:00 và niche 07:45.
3. Nguồn có đúng là 17 kênh đã giao không, hay ba muốn thêm kênh mới vào hàng đợi?
