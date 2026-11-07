# Hệ phân rã video → vấn đề cốt lõi → học tăng cường

Ngày: 2026-10-30. Code: `player-database/video-decomp.ts` +
`video-decomp-demo.ts` (đã chạy trên video Pep ba gửi).
Trạng thái: đã qua QC độc lập vòng 1: PASS, không finding
chặn (demo khớp toàn bộ verdict + updates, 4 verdict không
chồng chéo với ranh giới SAI/GIAI_QUYET đúng bằng phase, luật
N = 3 ghi rõ là provisional, RL ghi rõ là RL-flavored không
phải agent neural, tầng 1 nhập tay và creator-có-thể-sai đều
ghi rõ, THIEU không bị trình bày như luật mới). 3 điểm không
chặn NB1–NB3 đã sửa (ghi rõ phát hiện SAI cũng thủ công và
routing qua phân xử; gắn nhãn single-source cho CITY_ALLOUT_3133
ở file 55; mở rộng định nghĩa evidence thêm quan sát toàn
video và suy ra từ shape), không cần QC lại. Chưa đủ LAP-10X
nên chưa ghi green_bug_free.

## Mục đích — trả lời đúng ba câu sau mỗi video

Mỗi video chiến thuật ba gửi vào hệ này phải trả ra một
bảng ba cột, không phải một bài tóm tắt chung chung:

- **CÓ gì:** video khẳng định lại những gì mô hình đã có.
- **THIẾU gì:** video đưa ra những gì mô hình chưa có.
- **SAI gì:** video mâu thuẫn với mô hình ở đâu — và mâu
  thuẫn đó thuộc về video hay mô hình.

Bảng này chính là "vấn đề cốt lõi" của video: không phải
video nói gì, mà video làm gì với mô hình hiện tại.

## Pipeline 4 tầng

**Tầng 1 — trích xuất (HIỆN CHƯA CÓ tự động).** Video →
frames mẫu, caption trên màn hình, transcript, metadata
(tiêu đề, kênh, thời điểm). Với ảnh chụp màn hình thì claims
nhập tay từ caption đọc được. File này ghi rõ ranh giới:
không được ghi là "đã xử lý video tự động" khi thực chất là
nhập tay. Tự động hóa tầng 1 (OCR caption, ASR transcript,
sample frame) là việc tiếp theo, không phải việc đã xong.

**Tầng 2 — claims.** Mỗi claim là một khẳng định có bằng
chứng và phase gắn kèm. Bằng chứng có ba dạng: caption có
thời điểm, quan sát toàn video (ví dụ "shape đổi khi cần bàn
thắng"), và suy ra từ shape (ví dụ "hàng 6 trên của 3-1-3-3
= MID 3 + ATT 3"). Claim không có phase là claim chưa đủ
điều kiện đối chiếu, vì cùng một khẳng định ở hai phase
khác nhau có thể đúng cả hai (xem ví dụ Rodri dưới). Claim
chuẩn hóa sang ngôn ngữ mô hình: phase, shape, line, decomp
class, liberation, cờ action, role (file 52–55).

**Tầng 3 — đối chiếu, 4 verdict:**

- **CO:** mô hình đã có đúng claim này → khẳng định lại.
- **THIẾU:** mô hình chưa có claim này → yêu cầu bổ sung.
- **SAI:** cùng phase nhưng mâu thuẫn mô hình → task phân
  xử, không tự kết luận video sai hay mô hình sai. Quy tắc
  routing (QC vòng 1): việc PHÁT HIỆN mâu thuẫn cũng thủ công
  như việc phân xử — hàm đối chiếu chỉ so khớp content đúng
  chuỗi (khớp → CÓ, còn lại → THIẾU), nên một claim mâu
  thuẫn cùng phase sẽ rơi vào THIẾU nếu con người không tự
  phát hiện và đưa qua phân xử. Không được đọc THIẾU tự động
  thành "không mâu thuẫn".
- **GIAI_QUYET:** mâu thuẫn bề ngoài nhưng hết mâu thuẫn khi
  gắn đúng phase → không tính là SAI, mà cộng xác nhận cho
  luật phase.

**Tầng 4 — vòng học tăng cường.** Mỗi video là một tín hiệu
reward cho mô hình, theo kiểu học tăng cường nhưng không
phải agent neural — file này ghi rõ như vậy để không nói
quá: CO cộng điểm xác nhận cho node mô hình; THIEU tạo yêu
cầu bổ sung (chưa tự thành luật); SAI tạo task phân xử.
Luật chống lật mô hình: một video đơn lẻ không bao giờ lật
mô hình — node cần N nguồn độc lập mới thành "established"
(N = 3 mặc định, provisional). Video cũng chỉ là một nguồn:
creator có thể sai, caption có thể diễn giải sai trận đấu.
Vì vậy THIEU từ một video là "yêu cầu bổ sung có nguồn",
không phải luật mới.

## Ví dụ chạy thật — video Pep ba gửi

Mô hình trước video = trạng thái file 55 trước khi thêm
all-out attack: đã có luật phase + class 3-3, chưa có phase
all-out 3-1-3-3. Kết quả đối chiếu:

- **CÓ:** luật formation biến đổi theo phase (video đổi
  shape khi cần bàn thắng); class phân rã 3-3 (hàng 6 trên
  của 3-1-3-3 = MID 3 + ATT 3).
- **THIẾU:** shape tấn công tổng lực 3-1-3-3; Rodri dâng cao
  chỉ còn Walker một mình ở tuyến giữa; Gundo đá dưới
  Haaland. Ba claim này chính là phần file 55 đã bổ sung
  thành hằng CITY_ALLOUT_3133 — tức vòng học đã chạy một
  lần thật: video vào, THIẾU ra, mô hình bổ sung có ghi
  nguồn.
- **SAI:** không có, sau khi gắn đúng phase. Trường hợp
  tưởng là SAI: file 53 nói Rodri giữ pivot, video nói Rodri
  dâng cao. Gắn phase vào thì hết mâu thuẫn: giữ pivot lúc
  build-up, dâng cao lúc all-out attack. Đây là ví dụ mẫu
  cho verdict GIAI_QUYET — và là lý do claim bắt buộc phải
  có phase.

## Cách dùng tiếp theo

Ba gửi video hoặc ảnh mới → hệ trích claims → đối chiếu →
bảng CÓ/THIẾU/SAI → mô hình cập nhật có ghi nguồn từng
claim. Video càng nhiều thì node càng nhiều xác nhận, và
những node chỉ có một nguồn vẫn mang nhãn single-source,
không được trích như luật đã established.

## Gap mở

1. Tầng 1 tự động: OCR caption, ASR transcript, sample
   frame theo timestamp — chưa build.
2. N xác nhận để established (hiện N = 3 provisional) —
   chưa có căn cứ thống kê, cần ba chốt hoặc dữ liệu nhiều
   video hơn.
3. Phân xử SAI tự động: hiện chỉ tạo task cho người phân
   xử, chưa có luật tự quyết video sai hay mô hình sai.
