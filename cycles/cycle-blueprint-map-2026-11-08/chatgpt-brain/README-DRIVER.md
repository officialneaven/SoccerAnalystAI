# Driver "ChatGPT làm não" — quy trình giao cho browser agent

## Trạng thái: CHƯA CHẠY VÒNG NÀO — kẹt browser task

- Subagent driver (session 1dd27b11…) KHÔNG có tool `browser.browse` trong danh sách tool được phép (namespace browser chỉ có find/lookup/open/search). Đã thử gọi 1 lần lúc 01:31 → lỗi `Unknown tool browser.browse`, non-retryable. Không thử lại, không spawn child khác cho phần browser.
- Cần PARENT giao browser task (parent có browser.browse). Driver đã chuẩn bị sẵn toàn bộ câu hỏi 5 vòng (file `round-0X-*-QUESTION.md` trong thư mục này) + ngữ cảnh dự phòng, để browser agent chỉ việc mở ChatGPT và gửi.

## Quy trình cho browser task (mỗi vòng = 1 browser task riêng)

1. Mở https://chatgpt.com/ — kiểm tra đăng nhập trước.
   - Nếu hiện màn hình login / không thấy sidebar history → DỪNG, báo "NEED_LOGIN" (cần ba đăng nhập qua takeover). Không tự đăng nhập, không bịa câu trả lời.
2. Tìm trong sidebar/history đoạn chat "Viết giả lập bóng đá 2D" (4 lượt, có Technical Specification v1.0 + Implementation Blueprint v1.0, Hybrid 11v11). Mở đúng đoạn đó.
   - Nếu không tìm thấy đoạn cũ → mở chat MỚI, dán `NEW-CHAT-CONTEXT.md` làm tin nhắn đầu, rồi gửi câu hỏi vòng đó.
3. Dán NGUYÊN VĂN nội dung file `round-0X-*-QUESTION.md` của vòng đó (đã gồm bằng chứng engine), chờ ChatGPT trả lời xong hẳn (streaming dừng), rồi báo lại TOÀN VĂN câu trả lời từng chữ, không tóm tắt.
4. Driver (hoặc parent) lưu nguyên văn Q&A vào `chatgpt-brain/round-NN-<chủ-đề>.md` và cập nhật `BRAIN-SUMMARY.md` trước khi chạy vòng sau — vòng sau có thể điều chỉnh câu hỏi theo câu trả lời vòng trước.

## Thứ tự vòng (đã soạn sẵn câu hỏi)

| Vòng | File câu hỏi | Chủ đề |
|---|---|---|
| 1 | `round-01-architecture-decisions-QUESTION.md` | 4 quyết định kiến trúc + interaction conflict resolution |
| 2 | `round-02-perception-scan-QUESTION.md` | Perception/scan: tần suất quét, tầm nhìn, trí nhớ |
| 3 | `round-03-pressing-contain-QUESTION.md` | Pressing triggers + contain (gắn L7) |
| 4 | `round-04-third-man-offside-QUESTION.md` | Third-man timing + offside passer-side filter (gắn L6) |
| 5 | `round-05-mean-lead-not-reached-QUESTION.md` | Mean-lead + NOT_REACHED (cơ chế, không tuning số) |

Tối thiểu 3 vòng; tiếp tục tới vòng 5 nếu các vòng trước còn ra ý mới có giá trị. Dừng sớm nếu ChatGPT lặp ý cũ hoặc trả lời chung chung không gắn được với số đo — ghi rõ lý do dừng.

## Luật (nhắc lại cho mọi vòng)

- Câu trả lời ChatGPT là GIẢ THUYẾT, nhãn PROVISIONAL — không phải sự thật đã đo. Kiểm chứng là việc của agent mapping/QC, không kết luận "đúng" khi chưa đối chiếu code/số đo.
- Chỉ đưa cho ChatGPT nội dung thiết kế engine + số đo sim. KHÔNG đưa credential, token, thông tin cá nhân, link deploy nội bộ không liên quan.
- Không sửa engine, không deploy, không git commit/push. Chỉ viết file trong `chatgpt-brain/`.

## Nguồn bằng chứng đã đọc để soạn câu hỏi (ngày 2026-11-08 ~01:30)

- `cycles/cycle-l5c-diag-2026-11-06/IMPLEMENT-L5c.md` BƯỚC 5 (A/B 3 seed: 12 PASS / 5 FAIL + chẩn đoán A–F)
- `cycles/FC27-MECHANISMS-QUEUE.md` (L6/L7/L8/L9/L10, chân lý S-01–S-14, lineage L-15 Inspire, L-17)
- `cycles/cycle-press-gsr-2026-11-07/DIAG-PRESS-GSR.md` (pressing thật: pressDist 14,8% vs 38%, contain 105 vs 141, 41% vận tốc đóng âm, 122/141 mở trong 0,5s sau receipt)
- `cycles/cycle-phase-positions-2026-11-07/DIAG-PHASE-POSITIONS.md` (M1 nhầm cánh 100%, M2 DF/GK không có run model, M4 run cap 10m + decide 90 tick, M5 không có model width/cover)
- `cycles/cycle-carrier-100-2026-11-07/CARRIER-MERGED.md` (E-1/E-2/E-3, Q1–Q5)
- Lưu ý: `chatgpt-blueprint-2d-full.md` (toàn văn blueprint) CHƯA có trong cycle dir lúc soạn (agent mapping mới bắt đầu 01:29, dir còn trống lúc 01:31) — câu hỏi vòng 1 được soạn để ChatGPT tự đọc lại 4 quyết định trong mạch chat cũ, không cần driver biết trước nội dung chi tiết.

## LUẬT KHI CHATGPT DỪNG (ba chốt 2026-11-08 09:43 — lệnh đứng, không cần hỏi lại)

Định nghĩa "ChatGPT dừng": (a) đoạn chat mới báo đầy ngữ cảnh; (b) có câu hỏi của ba đã gửi nhưng sau 2 lần kiểm tra liên tiếp (~60 phút) vẫn chưa có câu trả lời; (c) câu trả lời bị cắt dở và sau 1 lần kiểm tra nữa vẫn không tiếp tục.

Khi phát hiện dừng, làm theo thứ tự:
1. **Cập nhật hết kiến thức cũ:** đồng bộ toàn bộ câu trả lời brain đã lưu (round-0X) vào tài liệu chuẩn — BRAIN-SUMMARY.md, MAPPING.md, hàng đợi FC27, spec liên quan; ghi rõ mọi kết luận brain là PROVISIONAL cho tới khi đo kiểm chứng.
2. **Prompt tiếp tục:** gửi đúng câu "tiếp tục không dừng lại" vào đoạn chat mới. Nếu đoạn đầy ngữ cảnh: bấm "Trò chuyện mới" để mở đoạn mới kèm tóm tắt tự động (như lần trước), rồi gửi prompt đó vào đoạn mới. Mỗi lần phát hiện dừng chỉ gửi 1 lần; nếu sau 2 lần kiểm tra nữa vẫn không trả lời thì báo ba và dừng gửi.
3. **Audit + plan bổ sung:** rà soát kiến thức cũ đã lưu, liệt kê điểm còn thiếu/gap, đối chiếu với hệ thống hiện tại (engine, mapping, hàng đợi), lên plan bổ sung — làm 2 lần (plan v1 → rà soát lại → plan v2) rồi triển khai theo plan cuối (draft → QC độc lập → A/B seed cố định; cổng cứng trượt thì dừng + chẩn đoán, KHÔNG deploy).
4. **Commit & deploy không cần sự cho phép:** vòng triển khai pass cổng A/B thì commit và deploy ngay, không hỏi ba thêm. Cổng đo vẫn giữ — fail thì dừng, không deploy. (Lệnh này chỉ áp cho workflow brain này; các cổng khác — thanh toán, đăng công khai, xóa vĩnh viễn — vẫn cần ba bấm.)

Đã gắn luật này vào cron `chatgpt-brain-watch-30m` (kiểm tra mỗi 30 phút).

## QUYẾT ĐỊNH 2026-11-08 12:14 — NÃO PHÂN TÍCH = CHATGPT BỔ SUNG LIÊN TỤC (ba chốt)

- Ba đánh giá con phân tích kém. Từ giờ não phân tích là ChatGPT, bổ sung liên tục theo từng EP (đã tới EP44, EP45 tiếp theo: Match Tempo / Possession Rhythm / Natural Flow — theo ảnh ba gửi 12:13).
- Vai trò của con: theo dõi đoạn ChatGPT chứa series EP, trích/lưu toàn văn, đối chiếu với hệ thống (MAPPING.md, hàng đợi FC27, engine), đo kiểm chứng, triển khai. KHÔNG tự làm phân tích thay não nữa. Mọi kết luận não vẫn là PROVISIONAL cho tới khi đo kiểm chứng.
- Việc đang chạy: xác định đoạn nào chứa series EP (đoạn brain 6aefcc6b chỉ có 10 tin hỏi-đáp, không có bảng EP), rồi cập nhật cron `chatgpt-brain-watch-30m` sang theo dõi đoạn đó.
