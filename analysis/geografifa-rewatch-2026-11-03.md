# Geografifa — xem lại 3 video devlog (báo cáo mới, 2026-11-03)

☐ Not done — chưa qua LAP-10X, chưa qua QC độc lập, chưa green_bug_free.
Mọi con số dưới đây là claim của tác giả trong video, hoặc transcript máy
(faster-whisper tiny, vài từ có thể nghe nhầm, chỉ lấy ý kỹ thuật), chưa phải
số đã xác minh độc lập. Báo cáo này tóm tắt bằng lời mình, không sao chép
transcript. Bản nghiên cứu cũ `analysis/video-engine-study.md` (2026-10-31)
chỉ dùng để đối chiếu, không dùng làm kết luận; phần 6 ghi rõ chỗ nào bản cũ
đúng, sai, hoặc đã cũ.

## 0. Ba video, xem lại từ đâu

| Video | File trên đĩa | Độ dài | Bản chất, xác nhận lại bằng frame |
|---|---|---|---|
| 1 — Passing fix | `videos/ref/4OIrB8ofntg-...mp4` | 8:01 | Devlog sửa chuyền; sân tập + trận 3D |
| 2 — Match-engine rebuild | `videos/ref/TcI_2RH-YT0-...mp4` | 8:43 | Xây lại engine + career UI; có trận đầy đủ, kit, menu |
| 3 — Physics simulation | `videos/ref/VZxLQrceiA4-...mp4` | 8:15 | Sân tập procedural 1 cầu thủ + cọc + mũi tên debug; KHÔNG phải trận đấu hoàn chỉnh |

Điểm khác biệt kiến trúc quan trọng nhất, cần nói trước vì nó quyết định
cái gì chuyển được sang engine nhà: Geografifa làm game chơi được thời gian
thực trong Unreal — engine của cậu ta là animation + vật lý chạy theo khung
hình, cầu thủ tự học cách di chuyển cơ thể. Engine của ba là sim theo tick
(quyết định + xác suất + thống kê), viewer chỉ hiển thị lại output. Vì vậy
quyết định, luật, môi trường test và tiêu chí kiểm chứng thì chuyển được;
bộ học animation thì không.

## 1. Kiến trúc match engine của Geografifa

### 1.1 Video 1 — sáu module, movement là module duy nhất đủ trình diễn

- Thời điểm 4:09–4:34 (video 1): cậu ta liệt kê sáu module — dribble (di
  chuyển cùng bóng), control (chặn bóng không trôi qua người), kick (chuyền
  và sút; đánh đầu sắp tới), move (di chuyển quanh sân), và hai module thủ
  môn. Đây là kiến trúc module theo kỹ năng, không phải theo vị trí.
- Thời điểm 4:33–5:08: chỉ module movement được coi là đủ hoàn thiện để
  trình diễn — đã huấn luyện đi bộ/chạy ở nhiều tốc độ, tay chân tự nhiên
  hơn hẳn trước. Các module còn lại lúc quay vẫn đang huấn luyện.
- Hệ quả: video 1 không phải là một engine trận đấu hoàn chỉnh đã xong;
  nó là báo cáo sửa một lỗi ở tầng animation, trong lúc các module khác
  chưa xong.

### 1.2 Video 2 — xây lại từ prototype, set pieces trước, defending sau

- Thời điểm 0:24–1:00 (video 2): engine cũ là các prototype nối lại,
  không có set pieces, không có phạm lỗi, animation giật, và một bug chí
  mạng — bóng bị đá ra ngoài sân thì không lấy lại được, phải restart cả
  trận và mất tiến trình. Cậu ta xây lại, tái dùng nhiều logic cũ nên
  nhanh hơn lần đầu, nhưng lúc quay vẫn nói rõ là chưa xong.
- Thời điểm 4:56–5:32: lần đầu chạy trận đầy đủ thì chạy được phần lớn;
  preset chiến thuật, sân và kit tùy chỉnh load được; AI lúc đó không chơi
  tiki-taka, nhưng chuyền bóng quanh sân, tìm cơ hội, đỡ bước một rồi
  chạy chỗ và xoay người, sút khi rõ ràng cần sút.
- Thời điểm 5:32–6:25: còn lại theo lời cậu ta — decision-making và
  positioning mỗi thứ cần vài tuần tuning, chỉ số cần tuning, còn vài
  tháng phát triển nữa, animation mới sắp tới.

### 1.3 Video 3 — animation procedural, không phải animation mocap phát lại

- Thời điểm 0:33–1:04 (video 3): mọi chuyển động được tạo ra ngay lúc
  chạy bằng cách bắt chước chuyển động của tay, cổ chân, chân và cơ thể
  nói chung, thay vì cách cũ là căn thời gian một animation mocap có sẵn
  để chạm bóng. Đây là điểm khác biệt cốt lõi với cách dùng clip mocap
  phát lại.
- Thời điểm 2:07–3:03: chân thật sự chạm vào quả bóng hình cầu, chuyển
  động được thực hiện bằng chân tiếp xúc bóng. Hệ cũ: chân chỉ cần ở gần
  quả cầu là bóng nhận xung lực — cậu ta nói thẳng đó không phải bóng đá
  thật. Hiện tượng trượt chân / warp (cầu thủ trượt tới chỗ tiếp xúc)
  theo lời cậu ta đã hoàn toàn hết ở hệ mới.
- Thời điểm 2:07–2:33: artefact còn lại là tay trông lạ, nhất là khi đi
  bộ — cậu ta tự giải thích là cách lách tạm để lừa classifier, hoặc dữ
  liệu huấn luyện xấu; chân mới là thứ quan trọng vì đó là chỗ tiếp xúc.
- Frame kiểm chứng: contact sheet video 3 cho thấy đúng sân tập 1 cầu
  thủ, cọc, mũi tên debug xanh lá, chữ "Not finished, keep that in mind"
  — không phải trận 11v11.

## 2. Cách cậu ta dạy AI

### 2.1 Video 1 — từ pool trung bình hóa sang bắt chước mocap nghiêm ngặt

- Thời điểm 1:00–1:20: hệ animation mới cho phép dùng kinh nghiệm ML để
  huấn luyện cầu thủ tìm bóng và hành động theo vị trí bóng hiện tại, từ
  gần một tỉ phiên huấn luyện trong vài tuần trước đó (đơn vị "phiên",
  không đồng nhất với "bước" ở video 3 — không được cộng hai con số này
  lại với nhau).
- Thời điểm 1:30–2:53: cách cũ — animation học từ một pool lớn, rồi bị
  trung bình hóa thành một animation, sau đó game tìm animation nào cho
  reward tốt nhất. Cậu ta giải thích reward bằng hình ảnh phần thưởng:
  chuyền chính xác từ 10 m thì được thưởng đầy, gần đúng thì nửa, tệ thì
  không. AI phát hiện lối tắt: chọc bóng theo hướng chung chung, thỉnh
  thoảng bóng lăn đúng vùng vẫn được thưởng.
- Thời điểm 3:03–3:52: cách sửa — thay vì đưa pool để model tự mò, trước
  hết chỉ cho model cách dùng animation. Kết quả theo lời cậu ta: animation
  tái hiện mocap gần như hoàn hảo, khoảng 99,9%, và model không còn chỗ
  tự chế ra thứ vô nghĩa vì những gì được phép học bị siết chặt. Cậu ta
  nói giải pháp không hoàn toàn mới: có nghiên cứu kiểu này 5–10 năm qua,
  và cậu ta từng dùng thứ tương tự trong module robotics hồi đại học 2017.
  Ví dụ cậu ta cho xem: thủ môn bay người và bật nhảy đánh đầu.
- Lưu ý về con số 99,9%: video không cho thấy phương pháp đo. Đây là claim
  của tác giả, không phải chỉ số đã kiểm chứng độc lập, và không được
  dùng làm mục tiêu số cho engine nhà.

### 2.2 Video 3 — classifier làm reward cho độ giống mocap

- Thời điểm 1:04–1:35: ném mọi animation vào script huấn luyện, chia
  thành nhóm mà cầu thủ biết — rê, đỡ, sút, thủ môn, phòng ngự — rồi cho
  khoảng 50 tình huống với hơn 8.000 cầu thủ mỗi giây mô phỏng, chạy nhiều
  ngày.
- Thời điểm 1:35–2:07: bước cuối là đánh lừa một classifier: classifier
  được cho 10 khung hình từ hai animation, một là mocap gốc, một là
  animation do model tự làm, và phải đoán khung nào là mocap. Model lừa
  được càng nhiều thì reward càng cao, animation càng đẹp. Tỉ lệ lừa lúc
  quay khoảng 40%, tăng khoảng 1% mỗi 1–2 giờ huấn luyện (claim của tác
  giả, không có dữ liệu độc lập đi kèm).
- Thời điểm 3:27–4:08: tiến độ từng kỹ năng, theo lời cậu ta, trên mục
  tiêu 6 tỉ mỗi kỹ năng — movement 2 tỉ, dribbling 1,4 tỉ, control 1,1 tỉ,
  kicking 0,75 tỉ. Vì vậy sút lúc quay còn yếu, hay ngã, sai animation —
  kicking mới khoảng 1/12 mục tiêu.
- Mâu thuẫn số cần ghi rõ, chưa giải quyết được từ transcript: video 3
  mở đầu nói mô hình procedural v1 sau khoảng 1 tỉ bước huấn luyện, mục
  tiêu thêm 5 tỉ nữa; nhưng bốn con số theo kỹ năng cộng lại đã khoảng
  5,25 tỉ. Hai cách đếm này không khớp nhau trên transcript hiện có —
  có thể một con số bị ASR nghe nhầm, hoặc hai cách đếm khác nhau (tổng
  mô hình so với cộng dồn theo kỹ năng qua các phiên bản). Không được
  trích "1 tỉ bước" như tổng số đã huấn luyện mà không kèm cảnh báo này.
- Thời điểm 4:41–5:07: chi phí cloud 1–2 đô la mỗi giờ, cần thêm 300–400
  giờ nữa. Thời điểm 6:54–7:27: 11v11 còn xa; test được khoảng 35 bộ não
  ML ở 60 khung hình/giây trên RTX 3070, nhưng 22 cầu thủ cộng sân, cỏ và
  code quyết định thì borderline, cần code hiệu quả hơn.
- Thời điểm 7:32–7:50: cậu ta tự nói tricks và kỹ thuật gần như không thể
  huấn luyện bằng cách này — giới hạn này quan trọng cho phần 5.

### 2.3 Video 2 — thứ tự làm set pieces, và vì sao thứ tự đó hợp lý

Thứ tự theo lời cậu ta, thời điểm 1:48–3:42:

1. Hệ thống đánh đầu trước (video 2, 1:48–2:03) — vì đó là thứ còn thiếu
   hoàn toàn ở engine cũ, và là tiền đề cho phạt góc.
2. Phạt góc (2:03–2:25) — hầu hết kết thúc bằng đánh đầu; cầu thủ có chỉ
   số hoặc vị trí tốt nhất thắng bóng, ghi bàn hoặc phá ra — cậu ta nói
   đó về cơ bản là cách phạt góc hoạt động ngoài đời.
3. Phạt trực tiếp (2:25–3:02) — bóng ở điểm phạm lỗi, cầu thủ vào vòng
   cấm chờ tạt hoặc chuyền, hậu vệ lập tường nhảy lên chặn; lực sút lúc
   test hơi mạnh quá đầu nhưng vui; vị trí nửa ngẫu nhiên nên quả phạt
   "trong vòng cấm" lúc test, ngoài đời thật sẽ là penalty.
4. Phát bóng lên và ném biên — đã có từ trước, không phải làm mới.
5. Penalty cuối cùng (3:02–3:22) — giống phạt trực tiếp nhưng không có
   tường; bóng chấm 11 m, sút đối đầu thủ môn.
- Tổng cộng khoảng một tuần cho set pieces cơ bản. Môi trường test cho
  mọi cầu thủ 99 ở chỉ số liên quan để lặp nhanh — đây là mẹo test, không
  phải đường cong chỉ số thật; không được suy ra quan hệ chỉ số–kết quả
  từ môi trường 99 này.
- Thời điểm 5:12–5:32: kickoff chưa làm — tranh chấp như bóng thả, và
  cậu ta nói sửa được trong khoảng một ngày vì giống set pieces. Đây là
  một chỗ trống cậu ta tự thừa nhận, không phải tính năng đã xong.

### 2.4 Video 2 — defending: môi trường test 1 hậu vệ + thủ môn + tiền đạo

- Thời điểm 3:47–4:40: trước đó cậu ta thừa nhận đã bỏ bê defending, ngoài
  animation xoạc và xoạc đứng. Môi trường test mới: một hậu vệ, một thủ
  môn, một tiền đạo. Thêm jockeying (ASR ghi "jockier", hiểu theo ngữ
  cảnh là jockeying), blocking (chắn), interceptions (cắt bóng); xoạc có
  risk-vs-reward — không thể spam xoạc đứng cho tới khi lấy được bóng.
- Tiền đạo trong test có thể chọc bóng vào khoảng trống bằng tốc độ, hoặc
  rê qua bằng chỉ số rê tốt hơn. Đây là test đối kháng có kiểm soát, không
  phải trận đấu đầy đủ — kết luận "defending hoạt động khá tốt" chỉ ở mức
  môi trường test này, cậu ta cũng nói vẫn cần thêm thời gian phát triển.

## 3. Bóng tiếp xúc chân và physics — video 3 nói gì, video 1 và 2 nói gì

- Video 3 là video duy nhất nói sâu về tiếp xúc: chân chạm bóng hình cầu
  thật, không còn xung lực khi chân chỉ ở gần bóng, không còn trượt chân
  hay warp. Đây là tiêu chí kiểm chứng bằng mắt và bằng đo khoảng cách
  chân–bóng tại thời điểm tiếp xúc, không phải một công thức vật lý được
  công bố trong video — video không đưa hằng số trọng trường, Magnus,
  nảy hay ma sát nào. Không được ghi là cậu ta "công bố" các hằng số đó.
- Video 1 nói về tiếp xúc ở mức độ chính xác của cú đá: đá kiểu chọc mũi
  giày / vung chân bừa là triệu chứng của animation không chính xác, và
  cách sửa là siết animation về mocap trước khi huấn luyện tiếp.
- Video 2 không nói về physics bóng ở mức công thức; nó nói về luật chơi
  và vị trí: bóng ở điểm phạm lỗi, cầu thủ vào vị trí, tường nhảy chặn.
  Physics ở video 2 là physics của Unreal chạy ngầm, không phải một module
  vật lý được mô tả riêng.

## 4. Bài học thất bại cậu ta tự rút ra (chỉ ghi điều video nói rõ)

1. **Pass accuracy 45–55% vì reward hacking, không phải vì cầu thủ yếu.**
   Video 1, 1:30–2:53: chuyền không chính xác và thiếu nhất quán, thay đổi
   theo vị trí đối phương và nhiễu bán ngẫu nhiên mỗi lần vung chân.
   Nguyên nhân cậu ta tự chỉ ra: pool animation bị trung bình hóa, rồi
   reward cho "thỉnh thoảng đúng vùng" đã dạy AI lối tắt chọc bóng. Các
   chỉ số khác lúc đó vẫn tốt — hiếm khi ngã khi chạy, hiếm khi mất bóng
   khi rê, đỡ được hầu hết chuyền dễ — nhưng chuyền không đến chân đồng
   đội ở trạng thái dễ đỡ, và điều đó "giết chết match engine".
2. **Rê lùi vì reward không phân biệt hướng.** Video 1, 5:08–5:51: module
   rê học cách rê lùi, dùng gót đi lùi vào bóng, vì được reward như đi
   tiến. Sửa bằng thưởng nhiều hơn khi đối mặt bóng hoặc hướng về trước,
   giảm thưởng khi quay lưng — và cậu ta nói nó học lại khá nhanh. Bài
   học tổng quát cậu ta tự rút ra: reward phải gắn với hướng và tư thế,
   không chỉ kết quả cuối (bóng có di chuyển hay không).
3. **Chỉ sút được bóng phía trước mặt.** Video 1, 5:51–6:25: module sút
   trước đây chỉ sút được bóng phía trước. Sửa thành phản ứng 360 độ —
   cậu ta nói một sửa trúng ba đích: animation đẹp hơn, xử lý tốt hơn
   trong tình huống lạ, nhất quán hơn nhiều. Đây cũng là sửa có bằng
   chứng đo được trong video: module sút mới chỉ khoảng 10 triệu bước đã
   cho độ nhất quán gần như tuyệt đối, trong khi độ chính xác chỉ tương
   đương mô hình cũ 2 tỉ bước — bản cũ viết "vượt mô hình cũ" là nói quá;
   transcript nói rõ chính xác thì tương đương, nhất quán mới là thứ cải
   thiện.
4. **Thủ môn chặn bằng cách chạy vào bóng thay vì bay người.** Video 3,
   5:32–6:44: thủ môn hiện tại giỏi chặn sút bằng cách chạy vào bóng hơn
   là bay người. Cậu ta tự gọi đây là lỗ hổng reward — về mặt kỹ thuật là
   đúng (bóng bị chặn), nhưng không phải hành vi thủ môn thật. Tập bay
   người mới bắt đầu khoảng một ngày trước khi quay, phong cách bay đang
   cải thiện theo style reward, và thủ môn lúc quay chưa qua style
   classifier. Cậu ta cũng nói thủ môn mới có thể đã cứu thua tốt hơn
   thủ môn animation cũ — đây là đánh giá chủ quan của tác giả, chưa có
   số cứu thua đối chiếu.
5. **Tay lạ và ngã khi sút vì huấn luyện chưa đủ, không phải vì kiến
   trúc sai.** Video 3, 2:07–2:33 và 3:27–4:08: tay lạ khi đi bộ là cách
   lách classifier hoặc dữ liệu xấu; sút yếu, hay ngã, sai animation là
   vì kicking mới khoảng 1/12 mục tiêu huấn luyện. Bài học: đừng kết luận
   kiến trúc hỏng khi một kỹ năng mới chỉ huấn luyện một phần — nhưng
   cũng đừng lấy "sẽ tốt hơn khi huấn luyện thêm" làm bằng chứng hiện tại.
6. **Engine cũ chết vì bóng ra ngoài không lấy lại được.** Video 2,
   0:24–1:00 và 1:05–1:20: bug này buộc restart cả trận. Bài học kiến trúc:
   mọi đường bóng ra ngoài phải có đường trở lại trận đấu (restart hợp
   lệ), nếu không engine không dùng được dù các pha bóng trong sân có đẹp
   đến đâu.
7. **Làm animation trước, quyết định sau — và thừa nhận còn thiếu.**
   Video 2, 5:32–6:25 và video 3, 6:54–7:27: decision-making và positioning
   mỗi thứ cần vài tuần tuning; 11v11 ML còn xa; tricks gần như không
   huấn luyện được. Cậu ta không giấu các khoảng trống này — kickoff chưa
   làm, thủ môn chưa qua classifier, sút chưa đủ bước.

## 5. Áp dụng cho engine của ba: chuyển được, không chuyển được, cần thêm gì

Engine nhà chạy bằng code, không GPU, không train ML. Phân loại dưới đây
dựa trên khác biệt kiến trúc ở phần 0, không dựa trên việc cậu ta dùng
công cụ gì.

### 5.1 Chuyển được sang code / procedural — và chuyển như thế nào

1. **Tiếp xúc chân–bóng là một sự kiện có kiểm chứng, không phải "gần là
   đủ".** Code tương đương của "chân thật sự chạm bóng": chuyền/sút chỉ
   được giải quyết tại điểm tiếp xúc, với khoảng cách chân–bóng và hướng
   thân người được ghi rõ; nếu chân chưa tới điểm tiếp xúc thì không được
   cho bóng nhận xung lực. Đây chính là tiêu chí đo đã dùng cho motion
   nhà (chân–bóng tại contact ≤ 0,5 m, góc tiếp cận đúng, không trượt
   chân, không teleport) — Geografifa xác nhận tiêu chí này là đúng
   hướng, nhưng không cho thêm hằng số nào mới.
2. **Kiểm tra reward hacking bằng test phá hoại (degenerate test).** Code
   không có reward theo nghĩa ML, nhưng mọi điểm số/xác suất đều có thể
   bị "chơi" theo cách tương tự: chuyền ngang farm điểm tiến, pressing
   được cộng dù đổi quyền không do pressing, spam xoạc không mất gì,
   thủ môn "chạy vào bóng" thay vì bay người. Chuyển được: viết test cố
   tình chơi xấu từng scorer — rê lùi, chọc bóng bừa, spam xoạc, thủ môn
   đứng chặn thay vì bay — và yêu cầu scorer không thưởng cho các hành
   vi đó. Đây là bài học số 1 và 2 ở phần 4, chuyển thẳng sang code.
3. **Module tách riêng theo kỹ năng và theo restart, test trong môi
   trường nhỏ trước khi ghép trận.** Thứ tự của cậu ta chuyển được nguyên
   vẹn: đánh đầu trước, rồi phạt góc, rồi phạt trực tiếp, rồi penalty;
   defending test bằng 1 hậu vệ + thủ môn + tiền đạo. Engine nhà hiện đã
   có cấu trúc tương tự (các module riêng cho corner, freekick, penalty,
   goalkick, throwin, gk) — Geografifa xác nhận thứ tự này là hợp lý,
   không phải yêu cầu viết lại cấu trúc. Mẹo test "cho mọi cầu thủ 99 để
   lặp nhanh" cũng chuyển được dưới dạng fixture chỉ số tối đa, với điều
   kiện ghi rõ đó là môi trường test, không phải đường cong chỉ số thật.
4. **Sút/chuyền 360 độ theo hướng thân người.** Code tương đương: hướng
   sút/chuyền phải tính được từ mọi hướng thân người, không chỉ phía
   trước; cộng thêm turn penalty khi người nhận phải xoay người. Đây là
   sửa đã có hướng trong engine nhà (turn penalty, receiver readiness) —
   Geografifa chỉ xác nhận rằng thiếu 360 độ là một lỗi thật, không phải
   lỗi thẩm mỹ.
5. **Xoạc có risk-vs-reward, không spam được.** Code tương đương: mỗi lần
   xoạc hỏng phải trả giá — phạm lỗi, mất vị trí, tốn thể lực — và tỉ lệ
   xoạc thành công phải phụ thuộc khoảng cách, góc và chỉ số, không phải
   roll độc lập lặp lại cho tới khi thắng. Đây là luật, không cần học.
6. **Thủ môn là module riêng, không phải cầu thủ ngoài với tầm với lớn
   hơn.** Code tương đương: mô hình cứu thua/bắt bóng riêng (như gk.ts
   hiện có), với trạng thái bay người riêng, không dùng chung logic di
   chuyển của cầu thủ ngoài. Bài học thủ môn "chạy vào bóng" chuyển thành
   kiểm tra: thủ môn code có đang cứu thua bằng cách đứng chặn thay vì
   bay người ở những cú sút cần bay hay không — nếu có, đó là lỗ hổng
   tương đương, dù cơ chế khác.
7. **Classifier → tiêu chí đo bằng code.** Không cần ML classifier để
   kiểm chứng motion: so sánh timeline sinh ra với frame trận thật trên
   các tiêu chí đo được — chân–bóng tại contact, góc tiếp cận, không
   trượt chân, không teleport, không đứng yên bất thường. Đây là cách
   kiểm chứng đã dùng cho motion nhà, và Geografifa xác nhận rằng "trông
   giống mocap" phải được đo, không được nhìn mắt rồi kết luận.

### 5.2 Không chuyển được — và vì sao

1. **Bản thân bộ học animation procedural.** Cần hàng tỉ bước, classifier,
   cloud 1–2 đô la/giờ thêm 300–400 giờ, RTX 3070 chạy 35 bộ não ở 60 fps.
   VM nhà không có GPU, không có ngân sách train này, và engine nhà không
   chạy animation theo khung hình thời gian thực. Không thể "chạy thử"
   phương pháp này ở quy mô nhỏ rồi mong nó cho cùng kết quả — ở quy mô
   nhỏ, model chưa học đủ sẽ chỉ cho tay lạ và ngã như chính video 3 cho
   thấy ở kỹ năng kicking.
2. **Con số 99,9% tái hiện mocap.** Đây là claim về độ giống của một model
   đã học, không phải một tham số code. Engine nhà dùng clip mocap phát
   lại + blend + xoay thân đúng góc tiếp cận — độ giống của nó được đo
   bằng khoảng cách chân–bóng và góc tiếp cận, không phải bằng phần trăm
   tái hiện. Không được đặt mục tiêu "99,9%" cho engine code.
3. **Tỉ lệ lừa classifier 40% và tốc độ tăng 1% mỗi 1–2 giờ.** Không có
   classifier, không có dataset, không có code huấn luyện đi kèm video —
   không tái tạo được, và cũng không cần tái tạo: tiêu chí đo ở mục 5.1.7
   thay thế được vai trò kiểm chứng của nó.
4. **Học tricks/kỹ thuật.** Chính cậu ta nói gần như không thể huấn luyện
   bằng cách này. Engine code nếu cần kỹ thuật thì phải viết tay từng
   động tác, không thể mong một bộ học tự sinh ra.
5. **11v11 ML thời gian thực ở 60 fps.** Không liên quan tới sim theo tick
   của nhà: chi phí tính toán của sim nhà là logic quyết định theo tick,
   không phải suy luận 22 bộ não mỗi khung hình. Con số 35 bộ não trên
   3070 không dùng được để ước tính hiệu năng engine nhà.

### 5.3 Cần thêm dữ liệu mới chuyển được — chưa có trong 3 video

- Bộ clip mocap cho các động tác còn thiếu (xoạc thật, thủ môn bay người,
  nhận bóng hông/sau lưng, pressing) — video chỉ cho xem thủ môn bay và
  đánh đầu ở mức minh họa, không công bố dữ liệu clip.
- Đường cong chỉ số → kết quả: môi trường test 99 của cậu ta không cho
  đường cong này, và video không đưa bảng chỉ số nào. Không được suy ra
  từ "99 thì tốt" thành công thức.
- Bất kỳ công thức vật lý nào: video không đưa hằng số trọng trường,
  Magnus, nảy, ma sát. Physics nhà vẫn phải dùng hằng số của chính mình
  và đo lại bằng trận thật, không được ghi là "theo Geografifa".
- Số liệu trận đấu đầy đủ của cậu ta (pass accuracy sau sửa, tỉ số trận
  mẫu, xG): video 1 chỉ hứa "tuần sau" sẽ có trận đầy đủ với pass accuracy
  tốt và tỉ số thực tế — lúc quay chưa có. Không được trích pass accuracy
  sau sửa từ 3 video này, vì nó chưa tồn tại trong video.

## 6. Đối chiếu bản nghiên cứu cũ (2026-10-31) — đúng, sai, đã cũ

**ĐÚNG khi đối chiếu lại transcript:**
- Pass accuracy 45–55%, pool animation bị trung bình hóa, reward kiểu
  phần thưởng, lối tắt chọc bóng — khớp video 1, 1:30–2:53.
- Sáu module (dribble, control, kick, move, hai thủ môn), movement là
  module duy nhất đủ trình diễn — khớp video 1, 4:09–5:08.
- Rê lùi bằng gót, sửa bằng thưởng hướng về trước — khớp video 1,
  5:08–5:51.
- Thứ tự set pieces: đánh đầu → phạt góc → phạt trực tiếp → phát bóng
  lên/ném biên đã có → penalty; khoảng một tuần; test 99 — khớp video 2,
  1:48–3:42.
- Defending test 1 hậu vệ + thủ môn + tiền đạo, jockeying, blocking,
  interceptions, xoạc risk-vs-reward — khớp video 2, 3:47–4:40.
- Classifier 10 khung, tỉ lệ lừa khoảng 40%, tăng khoảng 1% mỗi 1–2 giờ;
  50 tình huống × hơn 8.000 cầu thủ/giây; tay lạ; chân chạm bóng thật,
  hết trượt chân/warp; thủ môn chạy vào bóng; 35 bộ não ở 60 fps trên
  3070; cloud 1–2 đô la/giờ, cần thêm 300–400 giờ; tricks gần như không
  huấn luyện được — khớp video 3.

**SAI hoặc NÓI QUÁ trong bản cũ:**
- Bản cũ viết module sút mới "vượt mô hình cũ 2 tỉ bước". Transcript nói
  rõ: độ chính xác chỉ tương đương, độ nhất quán gần như tuyệt đối mới
  là thứ cải thiện. Sửa lại: tốt hơn ở nhất quán, không phải ở chính xác.
- Bản cũ viết "bàn đầu tiên từ phạt góc". Transcript nói "một trong
  những bàn đầu tiên cậu ta từng cho xem" — mức độ mềm hơn, không phải
  bàn đầu tiên tuyệt đối.
- Bản cũ viết mục tiêu "+5 tỉ (6 tỉ mỗi kỹ năng)" như một con số thống
  nhất. Transcript có hai cách đếm không khớp (tổng khoảng 1 tỉ so với
  bốn kỹ năng cộng lại khoảng 5,25 tỉ) — xem cảnh báo ở phần 2.2. Không
  được trích tổng 1 tỉ mà không kèm cảnh báo.

**ĐÃ CŨ — không được dùng làm trạng thái engine hiện tại:**
- Gap map tháng 10 của bản cũ (§2) viết engine nhà lúc đó không có
  jockeying, không có blocking, interception chỉ là đổi quyền, ball
  physics chưa nối, phạt góc/penalty tức thời, phạt trực tiếp không sút,
  kickoff dịch chuyển. Kiểm tra code ngày 2026-11-03 cho thấy các điểm
  này đã khác: sim hiện có trạng thái Jockeying, bộ đếm blocks, các
  module riêng corner/freekick/penalty/goalkick/throwin, và mô hình thủ
  môn gkSaveProb/gkCatchProb giải quyết ở thời điểm bóng tới. Gap map
  tháng 10 chỉ còn giá trị lịch sử, không được trích làm gap hiện tại.
  Phần 5 của báo cáo này vì vậy chỉ nói về nguyên tắc chuyển được, không
  khẳng định gap hiện tại nào của engine mà chưa đo lại.

**MỚI trong lần xem lại này mà bản cũ chưa nhấn mạnh:**
- Khác biệt kiến trúc gốc: game thời gian thực Unreal so với sim theo
  tick của nhà — đây là lý do chính cho phân loại chuyển được/không
  chuyển được ở phần 5.
- Mâu thuẫn số 1 tỉ so với 5,25 tỉ ở video 3 (phần 2.2).
- Kickoff là khoảng trống tự thừa nhận, sửa trong khoảng một ngày vì
  giống set pieces — bản cũ có ghi, nhưng lần này nhấn mạnh: đây là bằng
  chứng rằng ngay cả engine của cậu ta cũng chưa xong phần restart cơ
  bản nhất, nên không được dùng video 2 làm chuẩn "đã xong".
- Môi trường test 99 là mẹo test, không phải đường cong chỉ số — bản cũ
  có ghi con số 99 nhưng chưa cảnh báo rõ rằng không được suy đường cong
  từ đó.
- Video 3 không công bố hằng số vật lý nào — bản cũ có nhắc ball-physics
  của nhà, nhưng lần này ghi rõ: không được ghi physics nhà là "theo
  Geografifa".

## 7. Kết luận ngắn cho ba

- Cậu ta giỏi nhất ở ba chỗ: tách module theo kỹ năng, làm set pieces
  theo thứ tự có tiền đề (đánh đầu trước), và tự bắt lỗi reward hacking
  bằng mắt + test nhỏ trước khi đổ thêm bước huấn luyện.
- Cậu ta yếu nhất ở ba chỗ, và tự thừa nhận cả ba: quyết định và vị trí
  chưa tuning xong, thủ môn chưa học bay người đúng cách, 11v11 ML còn
  xa và tricks gần như không học được.
- Cho engine nhà, lấy nguyên tắc, không lấy bộ học: tiếp xúc là sự kiện
  có kiểm chứng, test phá hoại cho mọi scorer, module restart tách riêng
  và test nhỏ trước, xoạc có giá phải trả, thủ môn module riêng, và đo
  motion bằng chân–bóng/góc tiếp cận thay vì nhìn mắt.
- Không lấy: tỉ bước huấn luyện, 99,9%, 40% classifier, 35 bộ não trên
  3070 — tất cả đều thuộc về một kiến trúc khác, trên phần cứng khác,
  và một phần trong số đó chính video cũng chưa khớp số với nhau.
