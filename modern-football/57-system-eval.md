# Đánh giá hệ thống chiến thuật từ kênh YouTube so với kết quả thật

Ngày: 2026-10-30. Code: `player-database/system-eval.ts` +
`system-eval-demo.ts` (đã chạy). Nối vào video-decomp (file
56), decisive (file 47), strength (file 22), team pipeline
(file 46). Trạng thái: đã qua QC độc lập vòng 1: PASS, không finding
chặn (demo khớp, 5 verdict mutually exclusive, ngưỡng áp
dụng đúng, phân biệt GOOD_SYSTEM_WEAK_SQUAD với MISFIT đúng
ở trường hợp chuẩn, không bịa kênh, MU không bị trình bày
như đánh giá kênh, ngưỡng ghi rõ provisional). 4 điểm không
chặn NB1–NB4 đã sửa (execution MU sửa thành −3.22, tổng
G−xG −3.23 tách riêng finishing; reasoning nhánh MISFIT sửa
cho trường hợp creation tốt nhưng rơi rớt ngoài execution/GK;
comment INCONCLUSIVE sửa cho khớp code là luck chỉ gắn cờ;
demo thêm 3 case ADDS_VALUE, AT_EXPECTATION, INCONCLUSIVE),
không cần QC lại. Chưa đủ LAP-10X nên chưa ghi green_bug_free.

## Nhiệm vụ ba giao (đang chờ kênh)

Ba sẽ gửi các kênh YouTube phân tích chiến thuật. Với mỗi hệ
thống một kênh phân tích, con so sánh với kết quả thật để xem
hệ thống đó hiệu quả ra sao SO VỚI tiềm lực và sức mạnh của
đội bóng. Chưa có kênh nào được gửi tới lúc viết file này —
file này là khung chấm sẵn, không phải kết quả chấm kênh nào.

## Luật cốt lõi — tách chiến thuật ra khỏi sức mạnh

Kết quả thô không chấm được chiến thuật, vì chiến thuật tốt
mà đội chưa đủ mạnh để phát huy vẫn ra kết quả kém. Vì vậy
verdict không so kết quả với số 0, mà so với KÌ VỌNG TỪ SỨC
MẠNH, và tách riêng hai thứ:

- **PROCESS (quy trình):** hệ thống có tạo ra được thứ nó hứa
  hẹn không — đo bằng tạo cơ hội (xG), shape có xuất hiện
  trong trận không (file 55), liberation có xảy ra không
  (file 53), cờ action có success không (file 54).
- **OUTCOME (kết quả):** quy trình đó có thành điểm không —
  đo bằng bàn thắng, điểm số, thứ hạng thật.

Chữ ký của trường hợp ba nêu — "chiến thuật tốt nhưng đội
chưa đủ mạnh" — là: process tốt hơn outcome rõ rệt, và phần
rơi rớt nằm ở execution (dứt điểm) hoặc GK (giữ lưới), tức
những chỗ cần chất lượng cá nhân mà đội không có. Ngược lại,
nếu process cũng kém như outcome thì hệ thống không tạo ra
được quy trình nó hứa — hoặc hệ thống dở, hoặc không hợp
đội — và đó là verdict khác, không được gộp chung với trường
hợp trên.

## Sức mạnh và tiềm lực đo bằng gì

- **Sức mạnh hiện tại (CA):** kì vọng sức mạnh từ file 22
  (reputation + XI-CA + bàn + xG + vị trí mùa trước) và xPts
  từ file 46. Đây là baseline để so kết quả thật.
- **Tiềm lực (PA + tuổi):** đội trẻ PA cao nhưng CA thấp là
  đội chưa tới tiềm lực — kì vọng hiện tại vẫn tính bằng CA,
  còn PA chỉ giải thích hướng đi lên, không được dùng để nâng
  kì vọng hiện tại lên cho đẹp số.
- **May rủi (luck = Points − xPts):** chỉ gắn cờ cảnh báo khi
  |luck| ≥ 5, không tự đảo verdict — luck lớn nghĩa là kết
  luận cần thêm mẫu, không nghĩa là chiến thuật đổi chiều.

## Bộ phân loại (code system-eval.ts)

- **ADDS_VALUE:** thực tế tốt hơn kì vọng sức mạnh.
- **AT_EXPECTATION:** thực tế đúng kì vọng.
- **GOOD_SYSTEM_WEAK_SQUAD:** creation hơn actualRank từ 3
  bậc trở lên VÀ execution hoặc GK âm → hệ thống tạo được
  quy trình, đội không đủ mạnh để chuyển hóa/giữ lưới.
- **MISFIT:** creation cũng kém như kết quả → hệ thống không
  tạo ra được quy trình nó hứa; HOẶC creation tốt nhưng rơi
  rớt ngoài execution/GK (luck, khối lượng bị dứt điểm, cố
  định) — trường hợp này reasoning ghi rõ, không khẳng định
  creation kém.
- **INCONCLUSIVE:** dưới 5 trận thì mẫu quá nhỏ.

Ngưỡng "hơn 3 bậc" và "luck ≥ 5" hiện là provisional, giống
N = 3 của file 56 — cần nhiều mẫu hơn để chốt, và file này
ghi rõ như vậy.

## Quy trình khi kênh tới

1. Video-decomp (file 56): trích claims của hệ thống từ
   video của kênh (phase, shape, cơ chế, action).
2. Lấy kết quả thật của đội dùng hệ thống đó (bảng điểm,
   xG, xPts, bàn thắng, thủng lưới) cùng kì.
3. Lấy sức mạnh đội (CA, xPts, strength file 22).
4. Chạy bộ phân loại → verdict + reasoning + luck flag.
5. Báo cáo theo từng hệ thống, không gộp nhiều hệ thống của
   một kênh thành một verdict chung.

## Kiểm chứng máy móc bằng số thật đã có

MU 2026/27 (file 46/47, KHÔNG phải đánh giá một hệ thống từ
kênh nào — chỉ chứng minh bộ phân loại chạy đúng): kì vọng
sức mạnh hạng 3, thực tế hạng 16, tạo cơ hội xG hạng 8,
execution xGoT−xG −3.22 (tổng G−xG −3.23 gồm execution −3.22
+ finishing −0.01), GK −3.43, luck −5.28, 8 vòng → verdict
GOOD_SYSTEM_WEAK_SQUAD kèm luck flag. Tức máy móc đã phân
biệt được "tạo được cơ hội nhưng không chuyển hóa/giữ lưới
được" với "không tạo được cơ hội" — đúng năng lực cần có
khi kênh tới.

## Gap mở

1. Chưa có kênh nào — mọi đánh giá kênh thật đều đang chờ
   ba gửi.
2. Ngưỡng 3 bậc và luck 5 là provisional.
3. Shape fidelity (shape trong video có xuất hiện trong trận
   không) chưa có số đo tự động — hiện chỉ đo qua creation
   và cờ action làm proxy.
