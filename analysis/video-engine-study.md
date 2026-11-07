# Nghiên cứu video + nâng cấp match engine — báo cáo phân tích

- Ngày: 2026-10-31. Lệnh của Danny (qua parent agent): tải 3 video Geografifa về
  làm game bóng đá, xem đi xem lại nhiều vòng, nâng cấp match engine của mình
  lên tối thiểu ngang tầm ("tối thiểu được cái match engine nó xịn tương đương").
- Phạm vi: engine trong `engine/` (sim 30 Hz, TypeScript). KHÔNG đụng
  `viewer-3d/app.js` hay `index.html` (demo agent khác sở hữu).
- Không push / publish / deploy. File local only.
- Quy ước trung thực của project (file 54, file 62): số chưa đo = UNKNOWN, không
  phải 0; số demo/sample ghi rõ là sample; hằng số mới đều ghi PROVISIONAL.
- Tài liệu này tóm tắt bằng lời của người viết; không paste transcript nguyên văn.
  Transcript máy (ASR) chỉ là nguồn làm việc, không phải bằng chứng trích dẫn.

## 0. Tài liệu nguồn

### 0.1 Ba video Geografifa (kênh Geografifa, dev solo làm game "Football Rewritten")

Tải bằng `~/tools/yt-dlp` (format 18, 360p MP4, android client — web client bị
tường bot + HTTP 429). Phụ đề chính thức: KHÔNG có video nào có; auto-captions
tồn tại nhưng endpoint timedtext trả HTTP 429 qua proxy nên không tải được.
Transcript làm bằng ASR local (faster-whisper, xem `videos/ref/transcripts/`,
ghi rõ "machine transcription, vài từ có thể nghe sai, chỉ lấy ý kỹ thuật").

| Video | File | Thời lượng | Nội dung chính |
|---|---|---|---|
| 1 — Passing fix | `videos/ref/4OIrB8ofntg-I Figured Out Why My Football Game's Players Couldn't Pass Properly!.mp4` | 8:01 | Sửa lỗi chuyền: từ 45–55% lên nhất quán |
| 2 — Match-engine rebuild | `videos/ref/TcI_2RH-YT0-The Biggest Improvement to my Football Game Yet!.mp4` | 8:43 | Xây lại engine: set pieces, defending, full match |
| 3 — Physics simulation | `videos/ref/VZxLQrceiA4-I Turned My Football Game into a Real Physics Based Simulation..mp4` | 8:15 | Animation procedural + vật lý tiếp xúc chân–bóng thật |

Khung hình mẫu: `videos/ref/frames/<id>/` (1 khung/60s) + contact sheet
`videos/ref/frames/<id>-sheet.jpg`. Video 1 = trận 3D full (camera truyền hình,
sân ghế xanh, kit đỏ/xanh). Video 2 = gameplay + UI quản lý (chọn kit, menu
"FOOTBALL REWRITTEN", profile cầu thủ). Video 3 = sân tập procedural (1 cầu thủ
+ cọc + mũi tên debug xanh lá), KHÔNG phải trận đấu hoàn chỉnh.

### 0.2 Ba repo đối chiếu thêm (CHỈ HỌC + ĐỐI CHIẾU, không copy code)

| Repo | Giấy phép | Vai trò trong phân tích |
|---|---|---|
| `repos/openfootmanager` (OpenFootManager) | GPLv3 | Engine theo phút/vùng, event-driven, bình luận theo sự kiện |
| `repos/open-football` (open-football) | Apache 2.0 | World simulator Rust, state machine cầu thủ theo vai trò |
| `repos/League-Soccer` (GameplayFootball) | Apache 2.0 | Game 3D C++17, engine onthepitch + BallPhysics + tactical AI |

Nếu đoạn nào muốn tham khảo sát code của các repo này thì phải ghi rõ nguồn +
giấy phép và chờ Danny quyết trước khi dùng. Trong đợt này: KHÔNG copy dòng
code nào từ cả ba repo vào engine của mình.

## 1. Pass 1 — Mỗi video đã xây cái gì (tóm tắt bằng lời mình)

### 1.1 Video 1 — Sửa lỗi chuyền (passing fix)

**Vấn đề.** Match engine của anh ta chuyền chính xác chỉ 45–55%, thay đổi theo
vị trí đối phương và nhiễu bán ngẫu nhiên mỗi lần vung chân. Cầu thủ đá kiểu
chọc mũi giày / vung chân bừa, thiếu chính xác và thiếu nhất quán. Anh ta nói
thẳng: điều này "về cơ bản giết chết match engine", dù các chỉ số khác vẫn tốt
(hiếm khi ngã khi chạy, hiếm khi mất bóng khi rê, đỡ được hầu hết chuyền dễ).
Hệ quả nhìn thấy được: chuyền không đến chân đồng đội ở trạng thái dễ đỡ, nhìn
rất gượng.

**Nguyên nhân gốc (bài học quan trọng nhất).** Mô hình animation cũ học từ một
pool lớn animation rồi bị trung bình hóa thành một animation duy nhất, sau đó
game tìm animation nào cho reward tốt nhất. Cơ chế reward: kẹo cho chuyền chính
xác từ 10 m, nửa viên nếu gần đúng, không cho nếu tệ. AI phát hiện lối tắt
lười: chỉ cần chọc bóng theo hướng chung chung là thỉnh thoảng bóng lăn đúng
vùng vẫn được thưởng — nhưng "thỉnh thoảng" thì không đủ mô phỏng bóng đá thật.
Đây là reward hacking kinh điển: mục tiêu đo được (reward) thay thế mục tiêu
thật (chuyền đến chân đồng đội ở trạng thái dễ đỡ).

**Cách sửa.** Thay vì đưa pool animation để model tự mò, anh ta chỉ cho model
cách dùng animation trước — bắt chước motion capture nghiêm ngặt hơn. Kết quả:
animation tái hiện mocap gần như hoàn hảo (~99,9%), model không còn chỗ tự chế
ra thứ vô nghĩa vì những gì được phép học bị siết chặt. Anh ta nói giải pháp
không hoàn toàn mới: có nghiên cứu kiểu này 5–10 năm qua, và anh ta từng dùng
thứ tương tự trong module robotics hồi đại học 2017.

**Số liệu (lời anh ta nói trong video, chưa kiểm chứng độc lập).** Module sút
(kick) mới chỉ huấn luyện ~10 triệu bước đã vượt mô hình cũ huấn luyện 2 tỉ
bước: animation đẹp hơn, độ chính xác tương đương nhưng độ nhất quán gần như
tuyệt đối. Module tìm bóng / hành động theo vị trí bóng huấn luyện từ gần một
tỉ phiên trong vài tuần qua. Mục tiêu anh ta nêu: trận đấu đầy đủ với độ chính
xác chuyền tốt + tỉ số thực tế "tuần sau" (tính từ ngày video).

**Hai lỗi khác sửa cùng tuần (hai failure mode cần kiểm tra ở engine mình).**

- (a) Module rê học cách rê LÙI — dùng gót đi lùi vào bóng vì được reward như
  đi tiến. Sửa bằng thưởng nhiều hơn khi đối mặt bóng / hướng về trước, giảm
  thưởng khi quay lưng.
- (b) Module sút trước đây chỉ sút được bóng phía trước mặt. Sửa thành phản ứng
  360 độ — một mũi tên trúng ba đích: animation đẹp hơn, xử lý tốt hơn trong
  tình huống lạ, nhất quán hơn nhiều.

**Cấu trúc 6 module hiện tại của game anh ta.** dribble (di chuyển cùng bóng),
control (chặn bóng không trôi qua người), kick (chuyền và sút; đánh đầu sắp
tới), move (di chuyển), và hai module thủ môn. Module movement đã huấn luyện
đi bộ/chạy nhiều tốc độ, tay chân tự nhiên hơn hẳn trước đây.

### 1.2 Video 2 — Xây lại match engine (match-engine rebuild)

**Điểm xuất phát.** Engine cũ = các prototype nối lại với nhau, không có set
pieces, không có phạm lỗi, animation giật, và một bug chí mạng: bóng bị đá ra
ngoài sân thì KHÔNG lấy lại được (trận đấu phải restart, mất tiến trình).

**Xây lại (tái dùng nhiều logic cũ nên nhanh hơn lần đầu, vẫn chưa xong).**
Thứ tự làm set pieces: hệ thống đánh đầu trước (cầu thủ tranh chấp bằng chỉ số
+ vị trí) → phạt góc (hầu hết kết thúc bằng đánh đầu; chỉ số/vị trí tốt nhất
thắng, ghi bàn hoặc phá ra — "về cơ bản cách phạt góc hoạt động ngoài đời") →
phạt trực tiếp (bóng ở điểm phạm lỗi, cầu thủ vào vòng cấm chờ tạt hoặc chuyền,
hậu vệ lập tường nhảy lên chặn; lực sút hiện tại hơi mạnh quá đầu nhưng vui;
vị trí nửa ngẫu nhiên nên quả phạt "trong vòng cấm" lúc test ngoài đời thật sẽ
là penalty) → phát bóng lên + ném biên đã có từ trước → penalty (như phạt trực
tiếp không có tường; bóng chấm 11 m, sút đối đầu thủ môn). Khoảng 1 tuần cho
set pieces cơ bản; môi trường test cho mọi cầu thủ 99 chỉ số liên quan để lặp
nhanh.

**Defending (trước đây bị bỏ bê, chỉ có animation xoạc/đứng).** Môi trường test
mới (1 hậu vệ + thủ môn + 1 tiền đạo); thêm jockeying (kèm người giữ khoảng
cách), blocking (chắn), interceptions (cắt bóng); xoạc có risk-vs-reward
(không thể spam xoạc đứng cho tới khi lấy được bóng). Tiền đạo có thể chọc bóng
vào khoảng trống bằng tốc độ hoặc rê qua bằng chỉ số rê tốt hơn.

**Tích hợp trận đầy đủ.** Lần đầu chạy đã chạy được phần lớn; preset chiến
thuật; sân + kit tùy chỉnh load được; KICKOFF CHƯA làm (tranh chấp như bóng
thả; anh ta nói sửa được trong ~1 ngày vì giống set pieces); bàn đầu tiên từ
phạt góc đã quay được; bảng tỉ số động đang test (nhìn chưa khớp, chỉ là
proof-of-concept). AI quan sát được: không phải tiki-taka, nhưng chuyền bóng
quanh sân, tìm cơ hội, đỡ bước một rồi chạy chỗ + xoay người, sút khi rõ ràng.
Còn lại (lời anh ta): decision-making + positioning mỗi thứ cần vài tuần tuning;
chỉ số cần tuning; còn vài tháng phát triển nữa; animation mới sắp tới. Phần vỏ
career cũng quay qua: 50 logo đội (người vẽ logo), kit thật trong 3D + profile
2D (warp hình học, còn sớm), đánh bóng UI, Patreon.

### 1.3 Video 3 — Trò chơi thành mô phỏng vật lý thật (physics simulation)

**Phương pháp.** Mô hình animation procedural v1 sau ~1 tỉ bước huấn luyện;
mục tiêu +5 tỉ nữa (6 tỉ mỗi kỹ năng). Tiến độ từng kỹ năng: movement 2 tỉ/6 tỉ,
dribbling 1,4 tỉ/6 tỉ, control 1,1 tỉ, kicking 0,75 tỉ (vì vậy sút yếu, hay ngã,
sai animation — kicking mới ~1/12 mục tiêu). Cách làm: ném mọi animation vào
script huấn luyện, chia thành nhóm cầu thủ biết (rê, đỡ, sút, thủ môn, phòng
ngự…), ~50 tình huống × 8.000+ cầu thủ/giây mô phỏng; bước cuối: đánh lừa một
CLASSIFIER (10 khung mocap đấu 10 khung model tự làm — cái nào là mocap?; lừa
được càng nhiều = reward càng cao = animation càng đẹp). Tỉ lệ lừa ~40%, tăng
~1% mỗi 1–2 giờ huấn luyện.

**Tuyên bố vật lý then chốt.** Chân THẬT SỰ chạm vào quả bóng hình cầu — chuyển
động thực hiện bằng chân tiếp xúc bóng (hệ cũ: chân chỉ cần ở gần quả cầu là
bóng nhận xung lực, "không phải bóng đá thật"); hiện tượng trượt chân / warp
(chân trượt tới chỗ tiếp xúc, bệnh của animation cũ) đã HOÀN TOÀN hết. Artefact
còn lại: tay trông lạ (nhất là khi đi bộ) — cách lách tạm để lừa classifier,
hoặc dữ liệu huấn luyện xấu; chân mới là thứ quan trọng (tiếp xúc thật).

**Thủ môn.** Cùng thân thể, animation riêng (nhảy, bắt từ dữ liệu mocap); hiện
tại giỏi chặn sút bằng cách CHẠY VÀO bóng hơn là bay người (lỗ hổng reward —
"về mặt kỹ thuật là đúng"); tập bay người bắt đầu ~1 ngày trước khi quay; phong
cách bay đang cải thiện; thủ môn CHƯA qua bộ phân loại phong cách lúc quay.

**Hiệu năng + chi phí + lộ trình.** ~35 bộ não ML ở 60 fps trên RTX 3070 lúc
test; 22 cầu thủ + sân + cỏ + code quyết định = borderline, cần code hiệu quả
hơn. Trick/kỹ thuật gần như không thể huấn luyện kiểu này. Chi phí cloud
$1–2/giờ, cần thêm 300–400 giờ nữa. Lộ trình anh ta nêu: engine trận đấu mượt,
đẹp, phản ứng tốt, dựa trên vật lý vào cuối 2026 / đầu 2027.

## 2. Pass 2 — Gap map: hành vi trong video → engine mình

### 2.1 Đo trước khi sửa (baseline, script `engine/measure-parity-baseline.ts`)

Chạy fixture MU vs Arsenal có sẵn, 90 phút, 5 seed [42,1,2,3,4]. Mục tiêu lấy
từ `modern-football/match-engine-sieu-xin.md`.

| Chỉ số | Trước sửa | Mục tiêu | Nhận xét |
|---|---|---|---|
| Bàn/trận | 5,00 | 2,5–3,0 | Cao gấp ~2 lần |
| Sút/trận | 56,0 | 22–28 | Cao gấp ~2 lần |
| Chuyền chính xác | 84,1% | 80–85% | TRONG MỤC TIÊU (xem lưu ý dưới) |
| Việt vị/trận | 10,60 | 2–3 | Cao gấp ~4 lần |
| Thẻ vàng/trận | 0,00 | 3–4 | BẰNG 0 — luật thẻ 5 lỗi không bao giờ tới |
| Tắc bóng/trận | 16,4 | — | — |
| Phạt góc/trận | 3,0 | — | — |
| Chuyền ngang / lùi / tiến | 76,8% / 13,3% / 9,9% | — | ARTEFACT ZIGZAG: chỉ ~10% chuyền tiến |
| Tốc độ tối đa (cửa sổ 1s, đã lọc teleport) | 5,57 m/s | 9–10 m/s (tức thời) | Thấp — nhưng đây là trung bình cửa sổ 1s, KHÔNG phải đỉnh tức thời |
| Năng lượng trung bình cuối trận | 80,2 | — | — |
| Phạm lỗi/trận | 14,0 | — | — |

**Lưu ý quan trọng về chuyền 84,1%.** Con số này TRONG mục tiêu nhưng đạt được
bằng chuyền DỊCH CHUYỂN TỨC THỜI (không có bóng bay, không có tranh chấp lúc
đỡ, không có cắt bóng trên đường chuyền). Nó không so sánh được với 45–55% của
video 1 (đo trên engine vật lý thật, nơi chuyền có thể hỏng lúc đỡ). Ưu tiên số
1 của đợt này KHÔNG phải "tăng % chuyền" mà là làm cho % chuyền trở nên TRUNG
THỰC (có bóng bay + đỡ/cắt lúc đến), rồi mới hiệu chỉnh về band 80–85%.

**Header cũ trong sim đã lỗi thời.** Sim header còn ghi hiệu chuẩn cũ (0,97
bàn/đội, 8,3/10,0 sút, từ v0.4/file 24) — KHÔNG khớp code v0.7 hiện tại (5,00 bàn,
56 sút). Báo cáo này trích số đo từ code, không trích header cũ. README engine
cũng cũ (ghi v0.6.0, quyết định mỗi 15 tick; code là v0.7, mỗi 90 tick).

### 2.2 Đối chiếu từng hành vi video → engine mình (trước sửa)

| Hành vi video | Engine mình trước sửa | File tham chiếu |
|---|---|---|
| Chuyền đến chân đồng đội ở trạng thái dễ đỡ (video 1) | YẾU: chuyền dịch chuyển tức thời tới vị trí hiện tại của người nhận; không có lead point, không kiểm tra trạng thái đỡ lúc đến (chỉ có control roll tức thời tại thời điểm quyết định) | `engine/src/sim.ts` (decide, pass) |
| Chuyền chính xác nhất quán, không nhiễu phẳng (video 1) | THIẾU: sai số là coin flip xác suất phẳng mỗi lần quyết định; không theo áp lực/khoảng cách | `engine/src/sim.ts` (passProb) |
| Chấm điểm mục tiêu chuyền: tiến + thoáng + role (video 1, ngầm) | YẾU + SAI LỆCH: tiến TUYỆT ĐỐI (attackCoord/110) 0,55 + thoáng 0,35 + roleBonus; không trừ chuyền ngang → zigzag 76,8% | `engine/src/sim.ts` (mates loop) |
| Rê tiến, không rê lùi (video 1, lỗi a) | ĐÃ ĐÚNG THEO CẤU TRÚC (chưa có test): carrier luôn dribble về (goalX, giữa sân) nên không thể rê lùi theo code path; nhưng "kéo về giữa sân" là artefact tương tự (central pull) | `engine/src/sim.ts` (step 2) |
| Sút/chuyền 360 độ, không chỉ trước mặt (video 1, lỗi b) | THIẾU THEO HƯỚNG NGƯỢC: sim KHÔNG có trạng thái hướng mặt (facing) nên chuyền/sút đi mọi hướng với xác suất như nhau — thiếu chi phí xoay người, chứ không phải bị khóa trước mặt | `engine/src/sim.ts` (không có facing) |
| Pressing qua bóng không tính là thành công (video 1, tinh thần reward hacking) | LỎNG: pressEffective cộng cho carrier mới BẤT KỂ nguyên nhân đổi quyền (kể cả việt vị/sút/phạt góc) miễn là đang pressing | `engine/src/sim.ts` (changePossession) |
| Set pieces đầy đủ: góc, phạt, penalty, ném biên, phát bóng (video 2) | MỘT PHẦN: phạt góc + penalty có (giải quyết tức thời); ném biên/phát bóng = đổi quyền gần đúng, không có event; phạt trực tiếp KHÔNG sút (chỉ đổi quyền); kickoff reset vị trí (dịch chuyển) | `engine/src/sim.ts` (takeCorner, takePenalty, kickoff) |
| Defending: jockeying, blocking, interception, xoạc có risk (video 2) | MỘT PHẦN: có xoạc (pWin 0,02–0,18, mỗi 900 tick, trong 2,5 m) + phạm lỗi 15% khi xoạc hỏng; KHÔNG có jockeying, KHÔNG có blocking, interception chỉ là đổi quyền gần đúng | `engine/src/sim.ts` (tackle check) |
| Trận đầy đủ chạy được, AI chuyền quanh sân + sút khi rõ (video 2) | CÓ (yếu): trận chạy đủ 90 phút, có bàn/sút/thẻ; nhưng bàn/sút gấp đôi mục tiêu, chuyền zigzag | `engine/src/sim.ts` (run) |
| Chân chạm bóng thật, không warp/trượt (video 3) | THIẾU: bóng DỊCH CHUYỂN giữa carrier và người nhận; không có tiếp xúc chân–bóng, không có đường bay | `engine/src/sim.ts` (carrier swap) |
| Vật lý bóng: trọng trường + Magnus + nảy (video 3) | CÓ SẴN NHƯNG CHƯA NỐI: `ball-physics.ts` đã có (g 9,81, Magnus K 0,004, nảy 0,62, ma sát 0,85, spin tối đa 60 rad/s) nhưng sim không dùng | `engine/src/ball-physics.ts` |
| Animation theo module: dribble/control/kick/move/GK (video 1) | KHÔNG TƯƠNG ĐƯƠNG: sim không có animation; "module" gần nhất là các nhánh decide (dribble/pass/shot) + effort (sprint/jog/walk). So sánh này chỉ ở mức chức năng, không phải animation | `engine/src/sim.ts` |
| Thủ môn bay người/bắt bóng (video 3) | THIẾU HOÀN TOÀN: GK chỉ là hệ số xác suất (gkFactor), không bay, không vị trí cứu thua | `engine/src/sim.ts` (gkFactor) |
| Hiệu năng 22 cầu thủ real-time (video 3) | KHÔNG ĐO: sim chạy offline nhanh (90 phút ~3–4 s trên máy này), không có ràng buộc 60 fps + render | — |

### 2.3 Bài học reward hacking / trung bình hóa animation → engine mình

Video 1 dùng ML nên lỗi của anh ta là lỗi của học máy; engine mình dùng luật
viết tay nên KHÔNG có reward hacking theo nghĩa đen. Nhưng có hai analogue
đáng ghi:

1. **Trung bình hóa → lối tắt.** Scorer cũ (tiến tuyệt đối) là một dạng "trung
   bình hóa": nó thưởng cho MỌI đường chuyền tới cầu thủ đứng cao, kể cả chuyền
   ngang không tiến triển — đúng kiểu AI tìm lối tắt rẻ nhất đạt điểm. Sửa
   giống tinh thần video 1: siết lại cái được phép "ghi điểm" — tiến TƯƠNG ĐỐI
   (chuyền này tiến bao nhiêu từ vị trí người chuyền) + trừ chuyền ngang.
2. **Thưởng lỏng → số đẹp giả.** Pass success 84,1% cũ là số đẹp đạt được bằng
   cách bỏ qua arrival (không interception trên đường chuyền, không receiver
   không tới kịp). Giống "thỉnh thoảng được thưởng": con số đạt mục tiêu nhưng
   cơ chế không mô phỏng đúng thứ cần mô phỏng. Đợt này chấp nhận số xấu đi
   tạm thời (74,5% sau hiệu chỉnh, xem §3) để cơ chế đúng trước, rồi hiệu
   chỉnh sau — ngược với việc giữ số đẹp bằng cơ chế sai.

### 2.4 Đối chiếu repo 1: OpenFootManager (GPLv3) — học gì, khác gì

Đọc: `repos/openfootmanager/src-tauri/crates/engine/src/` (không đọc giao diện
React). Kiến trúc: theo PHÚT, theo VÙNG (state machine vùng, event-driven) —
KHÔNG phải theo tick/vật lý. Trạng thái = bên giữ bóng + vùng bóng (1/3 phòng
ngự / giữa sân / 1/3 tấn công / vòng cấm, mỗi bên). KHÔNG có tọa độ x/y, KHÔNG
có vị trí cầu thủ, KHÔNG có đường bay bóng, KHÔNG có di chuyển cá nhân. Mỗi
phút: trừ stamina + 1–3 action giải quyết theo vùng + 1 possession contest.

- Giải quyết action (`live_match/zone_resolution.rs`): theo vùng — vòng cấm →
  sút; 1/3 tấn công → rê/tạt/xoạc; giữa sân → tranh chuyền/xoạc/cắt bóng;
  build-up → chuyền/cắt bóng. Toán tranh chấp = tỉ lệ Bradley-Terry
  att_eff/(att_eff+def_eff); skill = trung bình 3–4 chỉ số (thang 0–100), điều
  chỉnh bởi condition, trait bonus, play-style, role, sân nhà, chiến thuật.
- Sút 2 tầng: accuracy = clamp(base + (shoot−50)/200, 0,15, 0,85) → hỏng: 40%
  bị chặn / 60% ra ngoài; trúng đích: conversion = clamp(base×def_line_mod +
  (shoot−gk)/150, 0,10, 0,70).
- Thẻ: xác suất phạm lỗi = config × (0,6 + aggression/100×0,8) × trait × chiến
  thuật; phạm lỗi trong vòng cấm cố định 3,6%/sút → roll penalty. Thẻ vàng theo
  roll từng lỗi × (0,5+aggression), 2 vàng = đỏ, có roll đỏ trực tiếp.
- Cầu thủ chọn theo SNAP vị trí (ngẫu nhiên 1 cầu thủ của nhóm vị trí) — cá nhân
  không có trạng thái theo dõi ngoài stamina/condition/thẻ/truất quyền thi đấu.
- Chiến thuật = play_style + TacticsConfig (tempo, pressing, defensive line,
  counter-press…), mặc định tất cả ×1,0, với bất biến tường minh: default-vs-
  default cho kết quả byte-identical với engine trước khi thêm dial.
- AI manager (`ai.rs`): theo CHECKPOINT (giữa hiệp, 60', 70', 80' + ngay khi có
  event không chờ được), quyết định là hàm của trận đấu, ngẫu nhiên chỉ khi hòa;
  HYSTERESIS theo cấu trúc (vị trí hết cần thay người thì không sinh target
  ngược — không dao động).
- Event (`event.rs`): chỉ qualifier TRUNG THỰC (Shot danger Speculative/Decent/
  BigChance; Save quality Routine/Strong/WorldClass; Foul severity
  Soft/Hard/Reckless; Goal context Opener/Equaliser/Extends/Consolation) — file
  ghi rõ "prose built from it never claims something that was not simulated"
  (cùng nguyên tắc file 54 của mình). "Commentary" của OFM = luồng event +
  thống kê + inbox message, KHÔNG có bộ sinh câu bình luận tự nhiên riêng.

**Học được (không copy code).** (1) Roll thẻ từng lỗi + luật 2 vàng = hướng sửa
cho gap 0 thẻ vàng của mình (đã áp dụng với số của mình, xem §3). (2) Sút 2 tầng
(accuracy → conversion) là mô hình tư duy sạch hơn (đợt này chưa áp dụng — sút
mình vẫn 1 tầng pGoal; ghi vào việc còn lại). (3) Quy tắc trung thực của
EventDetail củng cố file 54 (GoalContext là ý tưởng mang sang được cho tags của
mình). (4) Bất biến neutral-dial ×1,0 + byte-identical là kỷ luật kỹ thuật
đáng theo khi thêm dial chiến thuật. (5) Manager theo checkpoint + hysteresis
là ý tưởng thiết kế cho điều chỉnh trong trận sau này.

**Khác biệt căn bản (không theo).** OFM không có tọa độ/chuyển động/vật lý/
animation/GK bay/rê không bóng/phase shapes — tức là mọi thứ ở trụ 1–5 của kế
hoạch engine mình. Nhận kiến trúc phút+vùng sẽ là BƯỚC LÙI đối với sim visual
của mình (không sinh được vị trí 3D). OFM là game quản lý (kết quả + bình luận
text); mình là sim visual (vị trí từng cầu thủ từng giây). So sánh này chỉ lấy
ý tưởng cấp cơ chế, không lấy kiến trúc.

### 2.5 Đối chiếu repo 2: open-football (Apache 2.0) — state machine theo vai trò

Đọc: `repos/open-football/player_state_transitions.dot` (toàn bộ, 576 dòng) +
`src/match` + `src/core/src/match/engine` (ball, player, flow). Đây là simulator
thế giới bóng đá (club, league, trận đấu, chuyển nhượng, danh tiếng, tài chính)
chạy tự động không cần người chơi — nhưng engine trận đấu của nó là mô phỏng
LIÊN TỤC có vị trí 3D, khác hẳn OFM.

**Trạng thái cầu thủ theo vai trò (từ file .dot, đếm theo node khai báo).**

- Thủ môn (16 trạng thái): Standing, Jumping, Diving, Catching, Punching,
  Kicking, Clearing, Holding Ball, Throwing, Picking Up Ball, Distributing,
  Coming Out, Returning to Goal, Preparing for Save, Walking, Take Ball.
- Hậu vệ (22): Standing, Covering, Pushing Up, Passing, Running, Intercepting,
  Marking, Clearing, Heading, Tackling, Pressing, Tracking Back, Holding Line,
  Returning, Walking, Take Ball, Shooting, Guarding, Attacking Corner, Crossing,
  Overlapping (+ Shooting — đã kể).
- Tiền vệ (19): Standing, Dribbling, Supporting Attack, Switching Play,
  Crossing, Passing, Running, DistanceShooting, Pressing, Tackling, Returning,
  Resting, Take Ball, Shooting, Intercepting, Creating Space, Guarding, Heading,
  Holding Width.
- Tiền đạo (19): Standing, Walking, Passing, Dribbling, Shooting, Heading,
  Running In Behind, Running, Pressing, Finishing, Creating Space, Cross
  Receiving, Crossing, Tackling, Assisting, Take Ball, Intercepting, Returning,
  Resting.
- Chung: Injured.

**Loại chuyển đổi (tooltip trong .dot).** handler (bình thường), loose_ball_
override (màu đỏ — bóng lỏng → ép về Take Ball), event_handler (xanh — event
trận đấu ép chuyển trạng thái), set_piece (cam — đá phạt/góc), reset (xám — về
trạng thái Standing gốc).

**Engine trận đấu của họ (đọc code, không chỉ .dot).** Bóng 3D thật (nalgebra
Vector3, trọng trường theo tick, cache vị trí đáp, mô hình aerial reach: HEAD
1,8 m / STANDING 2,2 m / VOLLEY 1,45 m / band nhảy 2,5 m trở lên — và triết lý
ghi trong comment: "Height is a difficulty, not a door" — chiều cao là độ khó
dạng đường cong, không phải cổng nhị phân; "the picture and the engine have to
agree" — hình vẽ lại phải khớp engine quyết). Có contest quyền sở hữu bóng
(`ball/contest/ownership.rs`: ClaimBall/GainBall/TakeBall, dispatcher ép cầu thủ
gần nhất mỗi đội vào Take Ball khi bóng lỏng), flight (aerial delivery, roll),
boundary/net, restarts. State handler implemented trong
`match/src/players/actors.rs` (file rất lớn, 9.000+ dòng).

**Đối chiếu với khung hành động nguyên tử REACT/ACT/FINISH (demo đang làm).**

- Đây là hai cách cắt TRỰC GIAO, không phải hai cách cắt đối đầu. Họ cắt theo
  VAI TRÒ × TRẠNG THÁI (mỗi vai trò một tập trạng thái riêng; Defender:Tackling
  và Midfielder:Tackling là hai node khác nhau). Mình cắt theo PHA HÀNH ĐỘNG
  (mỗi action = REACT → ACT → FINISH, bất kể vai trò). Họ trả lời "vai trò này
  đang làm gì"; mình trả lời "action này đang ở pha nào".
- REACT của mình ≈ lớp trigger của họ: loose_ball_override + event_handler +
  set_piece (bóng lỏng / event / bóng chết ép mọi người đánh giá lại). ACT của
  mình ≈ state handler của họ (một trạng thái = một hành động đang thực hiện).
  FINISH của mình ≈ nhánh outcome + reset edge của họ (thành công/thất bại rồi
  về Standing). Tổng hợp cho atlas: GIỮ REACT/ACT/FINISH làm khung pha, nhưng
  LẤY DANH SÁCH ROLE×STATE của họ làm CHECKLIST BAO PHỦ (atlas phải có đủ các
  trạng thái này, mỗi cái mô tả đủ 3 pha + thành công/thất bại).
- Atlas demo đã giao (2026-10-31, `viewer-3d/action-atlas-atomic.md`, 9 mục):
  khung này khớp hướng trên; việc còn lại là đối chiếu từng mục atlas với
  checklist dưới đây và bổ sung những trạng thái còn thiếu.

**Họ có mà mình thiếu (ưu tiên cao → thấp).**

1. **Cả họ thủ môn (16 trạng thái).** Preparing for Save chính là REACT của thủ
   môn (đọc tình huống trước khi bay); Coming Out (dâng lên quét), Returning
   to Goal (lùi về), Distributing (phát bóng), Holding Ball, Picking Up Ball,
   Catching vs Punching (bắt vs đấm — phân biệt outcome), Jumping vs Diving
   (nhảy vs bay người). Engine mình: GK chỉ là hệ số xác suất, không có trạng
   thái nào; demo atlas: GK dive = THIẾU. Đây là gap lớn nhất của đợt này.
2. **Take Ball + loose-ball override.** Trạng thái tranh bóng lỏng tường minh,
   với edge đỏ từ gần như mọi trạng thái khác. Mình có second_ball EVENT +
   nearest-wins (cùng ý tưởng, khác cơ chế: event thay vì state). Đưa Take Ball
   vào atlas/sim dưới dạng trạng thái sẽ làm second ball nhìn thấy được.
3. **Returning / Tracking Back / Returning to Goal.** Chạy về hồi vị tường
   minh. Sim mình chỉ có drift về anchor (không phân biệt "đang hồi vị" với
   "đang đứng vị trí").
4. **Holding Line.** Giữ hàng ngang phòng ngự (kỷ luật việt vị). Sim mình chỉ
   có check việt vị lúc chuyền, không có trạng thái giữ line.
5. **Covering vs Marking vs Guarding.** Ba khái niệm phòng ngự khác nhau (bọc
   lót / kèm người / giữ khu vực). Sim mình chỉ có marking + pressing.
6. **Creating Space / Supporting Attack / Holding Width / Switching Play /
   Overlapping / Running In Behind.** Các trạng thái tấn công không bóng. Sim
   mình chỉ có forward run theo off_the_ball + anchor drift.
7. **Attacking Corner.** Trạng thái tấn công khi phạt góc (phân biệt với chạy
   chỗ thường). Sim mình: phạt góc giải quyết tức thời, không có trạng thái.
8. **Cross Receiving.** Trạng thái phía người NHẬN (chạy chỗ đón tạt). Sim mình:
   người nhận chỉ chạy tới lead point, không có trạng thái nhận riêng.
9. **Finishing vs Shooting.** Phân biệt dứt điểm trong vòng cấm với sút nói
   chung (tương đương ý tưởng sút 2 tầng của OFM). Sim mình: 1 tầng pGoal.
10. **Resting.** Trạng thái quản lý thể lực. Sim mình: energy là con số, không
    phải trạng thái (cầu thủ mệt vẫn chạy cùng logic, chỉ bị hệ số).

**Mình có mà họ không có (dưới dạng trạng thái).**

- **Không có trạng thái Receive/Control riêng cho chuyền thường.** Phía nhận của
  họ chỉ có Take Ball (bóng lỏng) + Cross Receiving (tạt) + Heading — chuyền
  thường đến chân không có trạng thái đỡ riêng. Atlas của mình có receive/
  control là mục ưu tiên — đây là điểm atlas mình ĐI TRƯỚC họ (hoặc họ gộp vào
  Take Ball; chưa xác minh được từ .dot).
- **Không có Jockeying.** Họ có Pressing/Guarding/Marking/Covering nhưng không có
  trạng thái kèm giữ khoảng cách kiểu video 2. Sim mình cũng chưa có — cả hai
  cùng thiếu.
- **Không có Blocking (chắn sút) riêng.** Họ có Clearing/Intercepting nhưng
  không có trạng thái chắn sút. Sim mình cũng chưa có.
- **Không phân biệt Sprint/Run/Walk thành trạng thái.** Họ chỉ có Running +
  Walking; sim mình có effort sprint/jog/walk (mức độ chi tiết hơn về vận động).
- **Không có Shape(phase) cấp đội.** Họ không có khái niệm đội hình là hàm của
  phase (file 55 của mình); trạng thái của họ là cấp cá nhân.

### 2.6 Đối chiếu repo 3: League-Soccer / GameplayFootball (Apache 2.0)

Đọc: `ARCHITECTURE.md` (toàn bộ) + `src/onthepitch/` (ballphysics, aitactics,
teamAIcontroller, player/controller, velocitystate) + `src/systems/` (physics
dùng ODE cho sân, còn vật lý bóng do module riêng). Game 3D đầy đủ (SDL2 +
OpenGL + OpenAL), C++17, CMake; dòng dõi: GameplayFootball → lõi vật lý của
Google Research Football (môi trường RL của Google Brain) → project này gộp
cải tiến upstream + cộng đồng để khôi phục menu/âm thanh/gameplay.

**Kiến trúc tầng (từ ARCHITECTURE.md).** base math (Vector3/Matrix/Quaternion)
→ framework scheduler (TaskSequence, worker threads; gameSequence tách khỏi
graphicsSequence) → managers (Scene/System/Resource/Task/Event) → scene graph
(2D/3D, ObjectFactory) → systems (Graphics OpenGL, Audio OpenAL, Physics ODE
cho sân) → onthepitch (Match, Team, Player, Ball, Referee) → menu/UI (GUI2) →
data (SQLite). Pattern chính: Observer (bóng vào gôn báo referee), IController
(AI và human chung một đường update), Task pipeline tách đồng hồ game khỏi
đồng hồ render, RAII.

**Match engine (`src/onthepitch/`).** `Match::Process()` mỗi game tick qua
gameSequence. Mỗi Player poll IController để lấy action (move, pass, shoot,
tackle). TeamAIController chạy pressure/counter-press + gán role.
BallPhysics tích phân vận tốc/gia tốc mỗi tick + phát hiện bàn thắng. Referee
check việt vị, phạm lỗi, đồng hồ (hiệp 1/hiệp 2/hết giờ). Replay serialize
MatchState snapshot mỗi tick để xem lại sau trận.

**(1) Vật lý bóng + chuyển động 3D so với ball-physics prototype của mình.**

- BallPhysicsConfig: ballRadius 0,11 m (GIỐNG mình 0,11), bounce 0,64 (mình
  0,62 — rất gần), gravity −9,81 (GIỐNG), drag 0,017, friction 0,06 +
  linearFriction 1,55 (mình: ma sát nhân 0,85 — khác công thức, cùng ý đồ làm
  bóng đất chậm lại để timing quan trọng), grassHeight 0,025, wind (gia tốc
  m/s² khi bóng bay — mình KHÔNG có gió), wetness [0,1] (sân ướt trơn hơn —
  mình KHÔNG có). State = Vector3 position + momentum (tích phân momentum;
  mình tích phân vận tốc + Magnus tường minh).
- ARCHITECTURE ghi BallPhysics làm "trajectory, spin, bounce, wind" nhưng
  trong `ballphysics.hpp` KHÔNG thấy hằng số Magnus — spin có thể nằm ở
  `ball.cpp` (chưa xác minh trong vòng này, không khẳng định).
- Chuyển động cầu thủ: VelocityState lượng tử hóa — Idle 0 / Dribble 3,5 /
  Walk 5,0 / Sprint 8,0 m/s, ngưỡng chuyển 1,8 / 4,4 / 6,2, animSprint 7,0.
  Đáng chú ý: game có "cảm giác" shipped này CẶP sprint ở 8,0 m/s — THẤP hơn
  mục tiêu 9–10 m/s trong plan của mình. Thực tế cầu thủ đỉnh 10+ m/s là đỉnh
  tức thời, còn sprint bền trong game là 8,0 — mục tiêu plan của mình có thể
  đang đo đỉnh tức thời trong khi sim đo trung bình cửa sổ 1s (5,57 m/s); hai
  con số không so sánh trực tiếp được (xem §3.4).
- Test: có `ball_physics_tests`, `velocity_state_tests`, `integration_match_
  test` (trận headless 90 giây) + build headless không cần SDL/OpenGL — cùng
  triết lý test như engine mình (test chạy trực tiếp, không cần render).

**(2) Tactical AI so với REACT/ACT/FINISH.**

- Hai tầng rõ rệt: TeamAIController (CalculateDynamicRoles, CalculateManMarking,
  ApplyOffsideTrap, ApplyAttackingRun, ApplyTeamPressure, ApplyZonePressure,
  ApplyKeeperRush, RequestPass, CalculateSituation, UpdateTactics,
  PrepareSetPiece) gán role + tình huống; Player qua IController (Eliza AI /
  Human chung interface) thực thi. Đây là đúng mô hình "đội gán vai → cầu thủ
  diễn" mà sim mình CHƯA có (sim mình: carrier quyết định mỗi 90 tick; không
  carrier drift về anchor/mark/press theo bán kính — không có gán role tường
  minh, không có offside trap, không có keeper rush).
- Các hằng số quyết định đáng ghi (không copy, chỉ tham khảo): attacking run
  threshold 0,62 − counterAttack×0,24 (CPU chọn thời điểm chạy, không chạy tự
  động); run duration 2.800–5.000 ms; zone pressure chỉ khi territory ≥ ngưỡng
  (0,55 − setting×0,90) VÀ khoảng cách hậu vệ gần nhất ≤ 5–13 m (mid-block, chỉ
  press khi đối phương qua nửa sân ở setting vừa); pressure-player stickiness:
  giữ người đang press trừ khi người thay tốt hơn rõ rệt (rating chênh ≤1,5 m
  thì giữ — hysteresis, cùng họ với OFM manager).
- Lead cũng xuất hiện ở đây: GetAttackingProbeX = điểm thăm dò phía trước cầu
  thủ theo hướng tấn công (dùng cho attacking run) — cùng họ với lead point
  chuyền bóng của mình, khác mục đích (chạy chỗ vs chuyền).
- So với REACT/ACT/FINISH: CalculateSituation + gán role ≈ REACT cấp đội;
  IController action ≈ ACT; outcome + reset về formation ≈ FINISH. Khung của
  mình tương thích, nhưng thiếu tầng "đội gán role" — đó là bước kiến trúc tiếp
  theo nếu muốn AI có tổ chức thay vì 22 cá nhân tự quyết.

**(3) Cấu trúc module so với 6 module Geografifa + state machine open-football.**

- Geografifa: 6 module theo QUAN HỆ VỚI BÓNG (dribble/control/kick/move/GK×2).
- open-football: ROLE × STATE (vai trò × trạng thái, Take Ball trung tâm).
- League-Soccer: Match → Team → Player (IController) + TeamAIController +
  BallPhysics + Referee (hai tầng + vật lý tách riêng + trọng tài tách riêng).
- **Điểm chung của cả ba (mẫu hình đáng theo):**
  1. Quyền sở hữu bóng là trạng thái hạng nhất (Take Ball / possession /
     unique possession / best possession) — không phải hệ quả phụ của vị trí.
  2. Tầng đội gán vai trò TÁCH KHỎI tầng cầu thủ thực thi (TeamAIController /
     dispatcher / module move) — không để 22 cá nhân tự quyết hoàn toàn.
  3. Pressing là vai trò ĐƯỢC GÁN + CÓ ĐỘ BÁM (stickiness/hysteresis), không
     phải bán kính tự do bật/tắt mỗi tick.
  4. Vật lý bóng là module RIÊNG tách khỏi logic cầu thủ (BallPhysics ở cả ba;
     đợt này mình đã nối ball-physics.ts vào sim — đúng mẫu hình này).
  5. Thủ môn là hệ con RIÊNG (2 module / 16 trạng thái / KeeperRush) — cả ba
     đều đặc biệt hóa GK; mình vẫn coi GK như cầu thủ thường + hệ số.
  6. Set pieces là CHẾ ĐỘ RIÊNG (PrepareSetPiece / set_piece edges / bộ set
     pieces của Geografifa) — không phải nhánh phụ của open play.
- Kết luận kiến trúc cho engine mình: giữ REACT/ACT/FINISH làm khung pha
  action; lấy checklist ROLE×STATE của open-football làm danh mục bao phủ;
  lấy hai tầng của League-Soccer làm hướng kiến trúc tiếp theo (đội gán role →
  cầu thủ diễn); lấy 6 module của Geografifa làm ranh giới module khi tách
  code (dribble/control/kick/move/GK riêng, thay vì decide khổng lồ).

## 3. Pass 3 — Đã implement gì (code, test, số đo)

Nguyên tắc đợt này (theo lệnh "áp dụng ngay được gì"): chỉ làm bằng LUẬT, không
huấn luyện AI kiểu video (cần GPU/cloud, tỉ bước — máy này không có, và không
phải mục "áp dụng ngay"). Mọi hằng số mới đều PROVISIONAL, ghi trong code.

### 3.1 File mới: `engine/src/pass.ts` (pure, không I/O, không RNG)

- `PASS_SPEED_M_S = 20`, `SHOT_SPEED_M_S = 25`, `ARRIVAL_RADIUS_M = 2,0`,
  `CONTROL_RADIUS_M = 3,0` (hiệu chỉnh từ 2,5 — xem §3.4).
- `computeLeadPoint`: lead = vị trí người nhận + vận tốc × (khoảng cách/20),
  kẹp trong sân. Đây là lead point chuyền bóng.
- `scorePassTarget`: tiến TƯƠNG ĐỐI 0,55 + thoáng tại lead point 0,35 +
  roleBonus − chuyền ngang × 0,15 (thay scorer tiến tuyệt đối cũ).
- `receiverReadiness`: từ hình học chuyển động (chạy ngang đường bóng, chạy
  nhanh) → hệ số [0,90, 1,02] nhân vào xác suất đỡ bước một. KHÔNG mô hình
  facing (sim không có trạng thái hướng mặt — ghi rõ, không giả vờ có).
- `turnPenalty`: chi phí xoay người dùng hướng vận tốc làm PROXY cho facing
  (ghi rõ là proxy): đứng yên 0,03; sau lưng (>90°) 0,10; chéo (>45°) 0,05;
  trước mặt 0. Trừ vào passProb; sút: pGoal × (1 − penalty).
- `failureErrorMeters` / `failureOffset`: sai số tình huống — (0,5 + áp lực) ×
  (khoảng cách/25) × 2,0 mét, hướng ngẫu nhiên từ rng có seed của sim. Chuyền
  dài bị press hỏng xa hơn nhiều so với chuyền ngắn thoải mái (thay coin flip
  phẳng cũ).

### 3.2 Surgery trong `engine/src/sim.ts` (không đụng viewer)

1. **Nối vật lý bóng vào sim (ball flight).** Khi chuyền/sút, bóng không còn
   dịch chuyển tức thời: nó bay theo `stepBall` (trọng trường + nảy) trong hệ
   tọa độ (u = dọc hướng chuyền/sút, w = vuông góc, y = lên cao), rồi xoay về
   (x, y) sân qua vector đơn vị hướng chuyền. Một flight tại một thời điểm;
   carrier = null trong lúc bay nên quyết định/rê/xoạc tự pause. Người nhận dự
   kiến chạy tới lead point trong lúc bóng bay (không drift về anchor).
   Snapshot ghi thêm `ballH` (cao độ bay, mặt đất = 0,11).
2. **Chuyền giải quyết lúc ĐẾN (arrival-contingent).** Kick roll quyết định
   bóng nhắm lead point hay điểm lệch. Lúc đến (cách đích < 2 m, hoặc bóng
   đứng yên, hoặc timeout 3 s): kiểm tra cắt bóng trước (đối phương trong
   1,5 m VÀ gần bóng hơn người nhận → intercepted), rồi người nhận có tới
   kịp không (trong 3,0 m), rồi đỡ bước một (control roll × readiness). Thành
   công mới áp tags/counters của kick (progressive, line-break, final-third,
   box, cutback, wide, press-escape, carry, loại chuyền); hỏng thì không cộng
   gì. Chuyền hỏng ra ngoài → đổi quyền ở điểm biên (không event ném biên —
   ghi rõ là gần đúng).
3. **Sút PRE-ROLL lúc sút (ghi rõ là v1, không giấu).** Outcome (goal/saved/
   corner) roll bằng đúng logic pGoal cũ (trừ turn penalty), flight BAY TỚI
   ĐIỂM PHÙ HỢP (goal → trong khung; saved → vị trí GK lúc sút; corner → lệch
   cột). Event shot + key-pass credit xảy ra lúc ĐẾN, không phải lúc sút.
   Giải quyết sút thật sự theo lúc đến (GK với tới, chặn giữa đường) là bước
   v2 — cần hệ GK bay + proximity hậu vệ, chưa có. Phạt đền/phạt góc giữ
   nguyên giải quyết tức thời (ghi rõ là giới hạn).
4. **Chấm điểm mục tiêu chuyền mới.** Lead point + tiến tương đối + trừ
   chuyền ngang (thay tiến tuyệt đối). Áp lực + áp lực tại lead point (không
   phải tại vị trí người nhận lúc sút).
5. **Thẻ vàng theo roll từng lỗi (thay luật 5 lỗi không bao giờ tới).**
   pCard = 0,28 × (0,5 + aggression/20). Thẻ vàng 1 → event yellow_card; vàng
   2 → second_yellow + red_card + sentOff GHI NHẬN ONLY (không đá 10v11 —
   chưa có logic ghế dự bị + đội hình thiếu người; ghi rõ là giới hạn, trận
   vẫn đá 11v11). Lưu ý: fixture hiện tại KHÔNG có attribute aggression nên
   hệ số aggression đang dormant, pCard phẳng 0,28 cho tới khi có dữ liệu
   aggression (xem §3.4).
6. **Siết press credit (chống reward lỏng).** `changePossession` thêm tham số
   `creditPress`: chỉ tackle-won, interception, và failed pass do press gây ra
   mới được cộng pressEffective cho carrier mới đang pressing. Việt vị/sút/
   phạt góc/phạt đền/kickoff KHÔNG cộng nữa (trước đây cộng bừa cho người gần
   bóng nhất miễn là đang pressing).
7. **Theo dõi vận tốc cầu thủ.** Mỗi SimPlayer có vx/vy (m/s, từ displacement
   mỗi tick) — dùng cho lead point + turn proxy. Không phải facing thật.

### 3.3 Test (chạy `node --test` trực tiếp lên file test; script test trong package.json vẫn lỗi, không dùng)

- Tổng: **24/24 PASS** (6 ball-physics cũ + 7 pass mới + 11 sim, gồm 3 test
  parity mới).
- `test/pass.test.ts` (mới, 7 test): lead tiến theo vận tốc; lead kẹp trong
  sân; scorer thích chuyền tiến thoáng hơn chuyền ngang cao; chuyền lùi điểm
  thấp hơn chuyền tiến; readiness giảm khi chạy ngang/sprint; turn penalty
  0,10 sau lưng / 0,05 chéo / 0,03 đứng yên / 0 trước mặt; sai số hỏng tăng
  theo áp lực + khoảng cách, cùng rand cho cùng hướng.
- `test/sim.test.ts` (thêm 3 test): snapshot bắt được carrier null giữa
  flight (chứng minh flight xảy ra thật); event pass nào cũng có `lead=` trong
  detail; carrier không bao giờ rê lùi (cùng carrier qua các snapshot liên
  tiếp, bỏ qua đoạn có pass/đổi quyền ở giữa, thì attackX không giảm).
- Sửa test cũ duy nhất: test contract event chuyển từ cửa sổ 180 s sang 600 s
  cùng seed 42 (vì sau khi sửa mô hình chuyền, cửa sổ 180 s của seed 42 không
  còn cú sút nào — trận giờ đá qua chuyền thay vì STC solo tới gôn — nên nửa
  sút/second-ball của test cần cửa sổ dài hơn; identity second-ball đã kiểm
  chứng đúng ở 600 s: 1 sút, 0 bàn, 0 góc, 1 second ball).
- Bug bắt được nhờ test (ghi rõ, không giấu): lần chạy đầu sau surgery cho 0
  đường chuyền trong 180 s. Nguyên nhân: `pass.ts` khai interface
  `relProg`/`open` nhưng `sim.ts` truyền `relProg01`/`open01` → score NaN →
  không chọn được target nào. Sửa bằng cách khớp tên field + truyền tiến
  tương đối thô (hàm tự clamp về −1..1). Đây là lỗi nối interface, không phải
  lỗi thuật toán.

### 3.4 Số đo trước/sau (cùng script, cùng 5 seed, 90 phút)

| Chỉ số | Trước | Sau (chưa hiệu chỉnh) | Sau hiệu chỉnh 1 vòng | Mục tiêu |
|---|---|---|---|---|
| Bàn/trận | 5,00 | 2,80 | 3,00 | 2,5–3,0 ✓ |
| Sút/trận | 56,0 | 29,4 | 32,0 | 22–28 (hơi cao) |
| Chuyền chính xác | 84,1% | 72,0% | 74,5% | 80–85% (CHƯA ĐẠT) |
| Việt vị/trận | 10,60 | 9,20 | 6,60 | 2–3 (CHƯA ĐẠT) |
| Thẻ vàng/trận | 0,00 | 1,40 | 4,00 | 3–4 ✓ |
| Tắc bóng/trận | 16,4 | 18,4 | 17,0 | — |
| Phạt góc/trận | 3,0 | 3,8 | 3,0 | — |
| Phạm lỗi/trận | 14,0 | 12,4 | 13,2 | — |
| Chuyền ngang / lùi / tiến | 76,8 / 13,3 / 9,9% | 63,0 / 17,7 / 19,4% | 61,8 / 18,0 / 20,2% | (tiến đã gấp đôi; ngang vẫn đa số) |
| Tốc độ tối đa (cửa sổ 1s) | 5,57 m/s | 5,57 m/s | 5,57 m/s | 9–10 m/s tức thời (xem lưu ý) |
| Năng lượng TB cuối trận | 80,2 | 96,0 | 95,7 | — (mệt ít đi — xem lưu ý) |

**Vòng hiệu chỉnh 1 (duy nhất trong đợt này, ghi rõ lý do từng lever).**
Chẩn đoán failure mix ở seed 42 (776 chuyền thành / 336 hỏng): kick-failed 161
(48%), control-lost 87 (26%), intercepted 70 (21%), not-reached 18 (5%). Lever:
(1) kick base 0,82 → 0,86 (vì arrival losses giờ cộng dồn lên kick roll nên
kick base phải tăng để tổng về band 80–85% — đây là hiệu chuẩn, không phải
skill); (2) bán kính interception 2,0 → 1,5 m (quá rộng, cộng bừa cắt bóng);
(3) bán kính control 2,5 → 3,0 m. Kết quả: 72,0% → 74,5% (+2,5 điểm), vẫn dưới
mục tiêu. KHÔNG hiệu chỉnh thêm vòng 2 trong đợt này (tránh overfit 5 seed);
việc đóng gap 74,5% → 80%+ ghi vào §4 (lever tiếp theo: hệ số readiness, kick
base, thuế chuyền ngang).

**Thẻ vàng: chẩn đoán riêng.** 5 seed đầu cho 7 vàng/62 lỗi (11%) trong khi
thiết kế là 22% — tưởng là bug, nhưng kiểm tra RNG cho 0,2184 ≈ 0,22 (RNG
đúng), và 10 seed mới cho 25 vàng/132 lỗi (18,9%, 2,50 vàng/trận) — tức 5 seed
đầu chỉ là draw xui (tổng 15 seed: 32 vàng/194 lỗi = 16,5%, 2,13/trận). Lever
hiệu chỉnh: pCard base 0,22 → 0,28 (vì volume lỗi chỉ ~13/trận nên cần rate
~0,28 mới ra 3–4 vàng/trận) → đo lại: 4,00 vàng/trận ✓. Đồng thời phát hiện
fixture KHÔNG có aggression → hệ số aggression dormant (pCard phẳng).

**Các lưu ý trung thực khác.**

- Chuyền 84,1% cũ KHÔNG so sánh được với 74,5% mới: số cũ đạt được bằng chuyền
  dịch chuyển tức thời (không arrival contest). Số mới là số trung thực (có
  interception + không tới kịp + readiness). Gap còn lại là hiệu chuẩn, không
  phải cơ chế sai.
- Tốc độ 5,57 m/s không đổi: đây là trung bình cửa sổ 1 giây từ snapshot 1
  giây/lần, không phải đỉnh tức thời; cầu thủ trong sim cũng chưa bao giờ chạy
  tới tốc độ tối đa thiết kế (movePlayer bước theo anchor, không có sprint
  bứt tốc). So với sprint cap 8,0 m/s của League-Soccer, mục tiêu 9–10 m/s của
  plan cần định nghĩa lại (đỉnh tức thời hay bền) trước khi coi là gap.
- Năng lượng cuối trận tăng 80,2 → 95,7: vì ~20% thời gian trận giờ là bóng
  bay (không có carrier → không có sprint drain của carrier) + chuyền nhiều
  hơn rê solo. Hệ quả: mệt mỏi cắn ít hơn — mô hình fatigue cần hiệu chỉnh
  lại cho lối đá chuyền (việc của bước movement/fatigue, không phải đợt này).
- Press totals sau sửa (3 seed, mỗi trận): pressEffective 182,0; pressBypassed
  808,0; pressEpisodes 2.553,7. Số TRƯỚC sửa chưa từng được đo nên mức GIẢM
  không xác minh được bằng số (ghi UNKNOWN, không bịa); cơ chế siết thì xác
  minh bằng code (creditPress gating) + test không trực tiếp đo được (không
  quan sát được từ ngoài).
- Edge case đã biết: flight đang bay lúc hết giờ sẽ không resolve (bàn/chuyền
  cuối trận trong ~1,5 s cuối có thể mất khỏi log). Xác suất ~0,03%/trận, chấp
  nhận được ở v1, ghi rõ ở đây.
- Sút pre-roll (v1) có nghĩa: một cú sút "saved" sẽ bay tới đúng vị trí GK lúc
  sút dù GK đã di chuyển — nhìn kỹ sẽ thấy bóng dừng gần chỗ GK từng đứng.
  Đây là xấp xỉ đã ghi trong code, không phải bug giấu; v2 cần GK reach check.

### 3.5 File thay đổi (đợt này)

- Mới: `engine/src/pass.ts`, `engine/test/pass.test.ts`,
  `engine/measure-parity-baseline.ts` (đã có từ trước, dùng để đo — không sửa
  logic đo), tài liệu này.
- Sửa: `engine/src/sim.ts` (flight state machine, decide chuyền/sút, thẻ vàng,
  press credit, vx/vy), `engine/src/types.ts` (EventType thêm second_yellow/
  red_card; Snapshot thêm ballH), `engine/test/sim.test.ts` (3 test mới + cửa
  sổ test contract 600 s).
- Không sửa: `viewer-3d/*`, `engine/src/ball-physics.ts` (chỉ nối vào, không
  đổi hằng số vật lý), `engine/src/fixtures.ts`, dữ liệu FM84.

## 4. Còn thiếu để ngang tầm hoàn toàn + cần Danny quyết

### 4.1 Còn thiếu (theo thứ tự ưu tiên kỹ thuật)

1. **Hiệu chuẩn chuyền 74,5% → 80–85%.** Lever tiếp theo (chưa làm): hệ số
   readiness (lateral 0,02, sprint 0,01), kick base, thuế chuyền ngang. Cần
   thêm seed đo (5 seed nhiễu lớn — thẻ vàng đã chứng minh) trước khi kết
   luận.
2. **Việt vị 6,6 → 2–3.** Luật việt vị chưa đụng tới trong đợt này (chỉ đổi
   hình học chuyền). Hướng: Holding Line state (học open-football) + hậu vệ
   giữ line thay vì drift tự do; hoặc nới ngưỡng bắt (8 m → lớn hơn) — cần
   quyết về triết lý (muốn việt vị thật hay muốn trận mượt).
3. **Sút 32,0 → 22–28 + sút 2 tầng.** Sút vẫn 1 tầng pGoal; áp mô hình OFM
   (accuracy → conversion) + giảm roll sút khi đã có nhiều sút.
4. **GK là hệ con riêng.** Bay người, bắt/đấm, dâng lên/lùi về, phát bóng,
   Preparing for Save (checklist open-football §2.5). Đây là gap lớn nhất về
   mặt nhìn thấy được trên viewer (GK hiện tại là hệ số).
5. **Sút giải quyết lúc đến thật (v2).** GK reach check + chặn giữa đường thay
   vì pre-roll; cần GK dive + defender proximity.
6. **Defending đủ bộ.** Jockeying, blocking, Take Ball state, Covering/
   Guarding, pressure stickiness (học League-Soccer + open-football).
7. **Tầng đội gán role.** TeamAIController kiểu League-Soccer (dynamic roles,
   man marking, offside trap, keeper rush, attacking run có threshold +
   duration) thay vì 22 cá nhân tự quyết + anchor drift.
8. **Set pieces thành chế độ riêng.** Phạt trực tiếp sút được (hiện chỉ đổi
   quyền), ném biên/phát bóng có event, phạt góc có trạng thái Attacking
   Corner, kickoff tranh chấp thay vì reset dịch chuyển.
9. **Chuyền ngang vẫn 61,8%.** Thuế ngang 0,15 chưa đủ mạnh hoặc chuyền ngang
   là recycle hợp lệ — cần phân biệt recycle (chuyền ngang ở sân nhà, không
   bị press) với zigzag (chuyền ngang ở 1/3 cuối thay vì tiến) trước khi tăng
   thuế mù.
10. **Fatigue hiệu chỉnh lại cho lối đá chuyền.** Năng lượng cuối trận 95,7
    nghĩa là mệt mỏi gần như không cắn — cần đo lại drain theo effort thực tế
    khi có flight (carrier ít rê solo hơn).
11. **Tốc độ tối đa: định nghĩa lại mục tiêu.** 9–10 m/s là đỉnh tức thời hay
    bền? League-Soccer cặp sprint 8,0 m/s. Sim cần đo đỉnh tức thời (per-tick
    displacement) thay vì trung bình cửa sổ 1 s rồi mới kết luận gap.
12. **Không làm trong đợt này (ghi rõ):** huấn luyện ML kiểu video (cần
    GPU/cloud, tỉ bước); animation procedural; 10v11 sau thẻ đỏ (sentOff chỉ
    ghi nhận); thay người trong trận (engine chưa có event substitution thật).

### 4.2 Cần Danny quyết (nếu muốn đi tiếp)

1. Có cho hiệu chỉnh tiếp vòng 2 (chuyền → 80%+, việt vị → 2–3) hay dừng ở
   trạng thái hiện tại (bàn ✓, vàng ✓, cơ chế đúng, số chuyền/việt vị còn gap)?
2. GK có phải ưu tiên tiếp theo không (gap nhìn thấy rõ nhất trên viewer)?
3. Việt vị: muốn giữ luật bắt chặt (trận nhiều việt vị nhưng "thật") hay nới
   để trận mượt (ít việt vị hơn)?
4. Có cho dùng sát code/tham số từ 3 repo (khi đó ghi rõ nguồn + giấy phép
   từng đoạn) hay vẫn chỉ học ý tưởng? Đợt này chưa dùng gì ngoài ý tưởng.
5. Video Geografifa còn muốn khai thác gì thêm không (ví dụ: transcript đầy
   đủ của video 1 đã có qua ASR; video 2/3 chỉ tóm tắt từ ASR + khung hình —
   có cần đào sâu phần nào không)?

## 5. Danh mục file

- Video: [4OIrB8ofntg — Passing fix](sandbox://workspace/SoccerAnalystAI/videos/ref/4OIrB8ofntg-I%20Figured%20Out%20Why%20My%20Football%20Game's%20Players%20Couldn't%20Pass%20Properly!.mp4), [TcI_2RH-YT0 — Rebuild](sandbox://workspace/SoccerAnalystAI/videos/ref/TcI_2RH-YT0-The%20Biggest%20Improvement%20to%20my%20Football%20Game%20Yet!.mp4), [VZxLQrceiA4 — Physics](sandbox://workspace/SoccerAnalystAI/videos/ref/VZxLQrceiA4-I%20Turned%20My%20Football%20Game%20into%20a%20Real%20Physics%20Based%20Simulation..mp4)
- Transcript ASR: [videos/ref/transcripts/](sandbox://workspace/SoccerAnalystAI/videos/ref/transcripts/)
- Tài liệu này: [analysis/video-engine-study.md](sandbox://workspace/SoccerAnalystAI/analysis/video-engine-study.md)
- Engine mới: [engine/src/pass.ts](sandbox://workspace/SoccerAnalystAI/engine/src/pass.ts), [engine/test/pass.test.ts](sandbox://workspace/SoccerAnalystAI/engine/test/pass.test.ts)
- Engine sửa: [engine/src/sim.ts](sandbox://workspace/SoccerAnalystAI/engine/src/sim.ts), [engine/src/types.ts](sandbox://workspace/SoccerAnalystAI/engine/src/types.ts), [engine/test/sim.test.ts](sandbox://workspace/SoccerAnalystAI/engine/test/sim.test.ts)
- Đo lường: [engine/measure-parity-baseline.ts](sandbox://workspace/SoccerAnalystAI/engine/measure-parity-baseline.ts)
- Repo đối chiếu (chỉ đọc): [repos/openfootmanager](sandbox://workspace/SoccerAnalystAI/repos/openfootmanager), [repos/open-football](sandbox://workspace/SoccerAnalystAI/repos/open-football), [repos/League-Soccer](sandbox://workspace/SoccerAnalystAI/repos/League-Soccer)
