# Audit: timeline mẫu vs trận thật Man Utd vs Bournemouth

Ngày audit: 2026-10-31. Đối tượng audit: `mu-bou-sample-buildup-10s.json`.
Đối chiếu: 4 khung hình thật lấy từ file Drive đã tải (xem được tới khoảng 2000-2200s file, không phải full trận).

## Bằng chứng trận thật (nhìn trực tiếp từ khung hình)

| Khung file | Đồng hồ trận | Tỉ số | Góc quay thật | Nội dung nhìn thấy |
|---|---|---|---|---|
| f500.png | 03:44 | MUN 0-0 BOU | Cận cảnh khu vực cầu môn, không phải góc phát sóng rộng | Khung thành bên trái, nhiều cầu thủ đỏ + trắng chen nhau trong vòng cấm, bóng ở khu vực cầu môn |
| f1000.png | 12:04 | MUN 0-0 BOU | Phát sóng chính, cao, bên sân | Vòng tròn giữa sân bên trái, khu cấm địa + thủ môn áo vàng bên phải, cầu thủ đỏ rải giữa sân, trắng ở phải |
| f1500.png | 20:24 | MUN 0-0 BOU | Phát sóng chính, cao, bên sân | Vòng tròn giữa sân bên trái, cầu thủ đỏ cầm bóng ở mép trái dưới, nhiều cầu thủ đỏ + trắng ở giữa sân |
| f2000.png | 28:44 | MUN 0-0 BOU | Phát sóng chính, cao, bên sân | Vòng tròn giữa sân dưới phải, cầu thủ chạy ở giữa sân, khán đài đầy |

Lưu ý: trận thật đổi góc quay, không giữ một góc duy nhất. Khung 03:44 là bằng chứng rõ nhất.

## Đối chiếu từng điểm

1. **Thời gian: KHÔNG KHỚP, không thể khớp.** File mẫu dài 10 giây, `t` chạy 0.0-10.0, không có đồng hồ trận, không có phút nào của trận thật. Không thể nói frame mẫu nào tương ứng phút 03:44, 12:04, 20:24 hay 28:44.
2. **Pha bóng: KHÔNG KHỚP.** Mẫu là một pha build-up duy nhất: CB (-38,-8) → DM → CM → LW biên trái → chuyền vào ST (20,0). Trận thật ở 03:44 đã là pha trong vòng cấm, không phải build-up từ CB. Ở 12:04, 20:24, 28:44 cũng không thấy chuỗi chuyền đó.
3. **Cầu thủ: KHÔNG ĐỐI CHIẾU ĐƯỢC.** Mẫu chỉ có mã vai trò chung (MU_CB1, MU_LW, BOU_DM...), không có tên thật. Trận thật có đội hình đã xác định trước đó (Lammens, Maguire đội trưởng, Heaven, Tielemans, Andrey Santos, Mbeumo...). Không được gán mã vai trò mẫu cho cầu thủ thật nào.
4. **Đội hình / phase: KHÔNG KẾT LUẬN ĐƯỢC.** Mẫu ghi phase build_up → progression → final_third theo thời gian mẫu, không phải phase đo từ trận thật. Không dùng mẫu để kết luận MU đá shape nào ở phút nào.
5. **Tốc độ: LỖI NHÂN TẠO, phát hiện khi audit.** Ở t=0.0, gần như mọi cầu thủ mẫu đều có tốc độ đúng 1.49 m/s, vì tốc độ chỉ là đạo hàm của nội suy keyframe, không phải đo thật. Ở t=10.0, mọi tốc độ đột ngột về 0.0 vì hết keyframe, không phải cầu thủ dừng thật.
6. **Bóng: CÓ ĐOẠN PHI THỰC.** Đoạn 9-10 giây, bóng đi từ (12,-24) tới (20,0): quãng đường ~25.3m trong 1 giây, tức ~25 m/s cho một đường chuyền vào — quá nhanh so với logic chuyền trong mẫu, cần sửa nếu muốn dùng mẫu này làm demo mượt.
7. **Góc camera: CHỈ ĐÚNG MỘT PHẦN.** Mẫu + viewer dùng một góc phát sóng chính, cao, bên sân. Đúng với 3/4 khung thật (12:04, 20:24, 28:44), sai với khung 03:44 là cận cảnh cầu môn. Viewer 3D không được tự nhận là "y như video" ở mọi thời điểm, vì video thật cắt góc liên tục.
8. **Anim: ĐÚNG LỰA CHỌN, SAI NẾU HIỂU LẦM.** Mẫu dùng clip IN PLACE (RUN IN PLACE, WALK IN PLACE) là đúng cho sim, vì chuyển động tịnh tiến lấy từ timeline, không lấy từ root motion của clip. Nếu dùng bản FOWARD, cầu thủ sẽ tự chạy thêm một lần nữa, thành chạy gấp đôi.

## Kết luận audit

- **Verdict: FAIL với tư cách "đại diện trận đấu thật". PASS với tư cách "file thử hệ thống".**
- File mẫu vẫn dùng được để thử loader, thử đồng bộ 2D-3D, thử đổi anim theo frame.
- File mẫu KHÔNG được dùng để kết luận bất cứ điều gì về trận MU vs Bournemouth: không shape, không vai trò, không tốc độ, không pha bóng, không cầu thủ cụ thể.
- Muốn audit thật với trận đấu, cần: (a) full trận hoàn chỉnh, không phải file cắt ở 2000-2200s; (b) dữ liệu tracking tọa độ theo thời gian, hoặc ít nhất là ghi tay tọa độ từ từng khung hình thật; (c) map tên cầu thủ thật vào từng vị trí. Cả ba thứ hiện đều chưa có.
