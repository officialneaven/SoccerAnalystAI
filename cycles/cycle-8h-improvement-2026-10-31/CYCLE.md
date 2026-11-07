# CYCLE cycle-8h-improvement-2026-10-31 — Cải thiện + học tăng cường liên tục 8 tiếng, 3 chat

- Lệnh ba 2026-10-31 23:15: "Liên lạc 3 chat chạy cải thiện và học tăng cường liên tục 8 tiếng. Tự chọn tự quyết tự làm những gì cần và thấy đúng nhất"
- Thời gian: 2026-10-31 23:15 → 2026-11-01 07:15 (giờ Asia/Ho_Chi_Minh). Sau 07:15 không làm thêm việc cải thiện mới; chỉ chốt và báo cáo.
- Trạng thái: ☐ Not done (đang chạy, chưa LAP-10X đầy đủ, chưa green_bug_free cho bất kỳ deliverable mới nào trong 8h này)
- Lệnh trước đó 23:11 "Gửi phần công việc qua để ghép UI xem nào" bị lệnh 23:15 thay thế / gộp vào: phần UI được chia sẻ qua thư mục cycle + workspace chung (các chat cùng dùng một home/workspace), không gửi copy rời rạc qua chat.

## Phân công trụ (không đổi, không xâm phạm)
- Chat Hệ thống (SmartAnalysis_Engine, 7126f923-a846-4641-9232-53c3bdb5f10d): ENGINE + SỐ LIỆU duy nhất. UI và Chiến thuật không sửa engine, không chạy lại engine để sửa số.
- Chat Chiến thuật (7705ec46-f638-49da-aee0-74a379ea87ab): KIẾN THỨC BÓNG ĐÁ + phân rã video → học tăng cường (file 56: verdict CÓ/THIẾU/SAI/GIẢI_QUYẾT, node cần N=3 nguồn độc lập mới established).
- Chat UI Game (chat này, 1feb763c-9328-4077-af58-ecb59946ed05): TOÀN BỘ UI GAME. UI chỉ đọc output engine/số liệu qua timeline JSON + event format file 66, không tự tính số liệu thay hệ thống, không sửa engine.

## Ưu tiên tự chọn (theo lệnh tự quyết, không hỏi lại ba trong 8h trừ khi kẹt cổng)
### Engine (Hệ thống tự quyết trong trụ, gợi ý theo diagnostic đã có)
1. Verify độc lập diag2 trước khi calibration (con chưa tự chạy lại diag2 để verify).
2. Calibration theo thứ tự đã đề xuất, cần ba duyệt thứ tự trước khi áp dụng thay đổi lớn — trong 8h này chỉ làm phần đo + chuẩn bị calibration, KHÔNG áp dụng thay đổi làm đổi số engine mà chưa có duyệt riêng, trừ khi thay đổi đó là sửa bug rõ ràng có test.
3. Các tầng còn mở: GK, chuyền (khâu tới), việt vị, defending, tầng đội, sút 2 tầng, fatigue, recycle, tốc độ, atlas — chọn theo diagnostic, không làm song song nhiều sim.

### Chiến thuật / học tăng cường
1. Dùng video/dossier đã có (City–Liverpool full match, MU–Bournemouth, Geografifa, mocap) để chạy phân rã → đối chiếu mô hình, không chờ kênh mới.
2. Luật phase mới: hai đội không bao giờ cùng một phase state; ném biên vào sân và thủ môn phát bóng đều là BUILD-UP trước rồi mới switch; catalog phase/state học từ trận thật kể cả state chưa có tên.
3. Không dùng một video để lật mô hình; node provisional cho tới khi đủ N=3.

### UI (chat này)
1. Camera cận cầu thủ (đã đề xuất, ba chưa chọn — nay tự quyết làm): preset mới theo cầu thủ được chọn / cầu thủ cầm bóng, khoảng cách ~15m, cầu thủ ~25% khung, không phá scale thật, không đổi mặc định TV medium.
2. Tăng chiều cao sân trên mobile (420px → thử 560px, kiểm không vỡ layout) vì ba xem trên điện thoại.
3. Finding nhãn chồng nhau: điều tra giải pháp (chỉ hiện nhãn cầu thủ gần bóng / được chọn + tên ngắn, hoặc dịch nhãn tránh chồng), không tự nhận đã sạch nếu chưa đo.
4. QC độc lập cho bản TV medium + shape fill alpha 0.2; LAP-10X tiếp cho cycle-viewer-tv-camera (vòng 2-10, không ghi đè vòng cũ).
5. Không đo lại StatsHub DOM/CSS bằng cách cũ đã thất bại; không claim token StatsHub đo thật.

## Cổng và luật bắt buộc (áp dụng cả 8h)
- Không thanh toán, không đăng công khai, không gửi tin ra ngoài, không xóa vĩnh viễn, không deploy production — trừ khi ba bấm riêng.
- Không bịa dữ liệu: mẫu ghi rõ mẫu, thật ghi nguồn + giấy phép, thiếu = BLANK không phải 0/proxy, không gắn tên FM84 lên số áo ẩn danh.
- Deliverable: LAP-10X + audit theo vòng + QC độc lập; chưa đủ vòng/bằng chứng thì giữ ☐ Not done, không ghi green_bug_free.
- Luật overlay: không màu plain cho vùng phủ, fill alpha 0.2.
- Mỗi giờ ghi checkpoint vào `runs/` của cycle này (giờ, trụ, làm gì, bằng chứng, còn gì), không ghi đè checkpoint cũ.
- Dừng ngay khi ba nói dừng, hoặc khi gặp cổng cần ba bấm, hoặc khi hết 07:15.

## Báo cáo
- Trong 8h: checkpoint ghi file, KHÔNG ping ba mỗi giờ qua đêm trừ khi kẹt cổng cần ba quyết.
- 07:15 ngày 2026-11-01: báo cáo chốt ở chat UI Game này (tóm tắt 3 trụ, file đã đổi, bằng chứng, việc còn mở). Công việc ở chat Engine và Chiến thuật báo cáo ở chính chat đó, theo luật side chat.
- Dừng khẩn: ba nói "dừng" ở bất kỳ chat nào, hoặc tắt cron `soccer-8h-improvement-hourly`.

## CHỐT 07:15 ngày 2026-11-01 — ĐÃ TẮT LỊCH UI, ĐÃ KIỂM CHỨNG
- Job soccer-8h-improvement-hourly: enabled=false, next_run=null, lần chạy cuối 06:27 thành công. Không còn lần chạy UI nào sau 07:15.
- Bản Premium hiện hành: 11.141.821 byte, md5 ef4c60fb401fbb1bc714ebb7bcc29c70 (đã kiểm lại lúc chốt).
- Cảnh báo còn mở lúc chốt: job soccer-8h-tactical-hourly vẫn enabled, lần chạy kế tiếp 07:24:34 — lần chốt UI không tự tắt job của trụ khác; job chốt của trụ Chiến thuật cần tự tắt lịch của mình trước 07:24, nếu không ba cần quyết có tắt không.
- Trạng thái chung: ☐ Not done, chưa đủ LAP-10X/audit, không green_bug_free.
