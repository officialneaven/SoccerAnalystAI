# Đặc tả chiến thuật: chuyển động không bóng xung quanh carrier — cho engine

Ngày: 2026-11-07. Nguồn gốc: ba giao ở chat Chiến thuật 2026-11-07 11:55 —
"1 cầu thủ carrier di chuyển thì các cầu thủ tham gia phải di chuyển xung quanh như thế nào" —
để đưa cho chat Hệ thống (engine) làm việc.

Trạng thái: ☐ Not done. PROVISIONAL. Chưa qua LAP-10X, chưa qua QC độc lập,
chưa được ba duyệt. Việc implement thuộc chat Hệ thống; chat Chiến thuật không sửa code.

Quy tắc đọc file này:
- Mọi claim đều ghi nguồn (file dossier / file luật / phân tích trận thật).
- Mọi con số đều là số đã đo hoặc số trong nguồn trích dẫn, hoặc ghi BLANK.
- Không bịa tên cầu thủ, tên đội, tên trận, tỉ số, phút trận.
- Pattern chỉ là PROVISIONAL, single-source trừ khi ghi rõ có thêm nguồn —
  không nâng thành luật chung chỉ vì xuất hiện một lần (file 86).
- Thiếu thì BLANK, engine không được bịa tham số để lấp BLANK (xem §7).

---

## 0. Chuỗi suy luận của file này

entities → definitions → conditions → actions → validation → status.

- **Entities:** carrier (người cầm bóng), các cầu thủ không bóng cùng đội
  (supporter / runner / pin / width / third man / rest defence), các cầu thủ
  không bóng đối phương (presser / cover / shape), bóng, phase, shape đội.
- **Thought:** chuyển động của carrier là tín hiệu, không phải nền.
  Carrier di chuyển thì toàn bộ cấu trúc xung quanh phải tái tổ chức —
  ai hỗ trợ, ai chạy chiều sâu, ai giữ width, ai giữ nhà, ai áp vào.
- **Definitions:** §1.
- **Conditions:** §2 (theo phase), §3 (từng cơ chế, kèm trigger), §4 (phía phòng ngự).
- **Actions:** §5 (dạng tính toán engine cần có).
- **Validation:** §6 (tiêu chí nghiệm thu đo được).
- **Status:** §8.

---

## 1. Định nghĩa

### 1.1 Carrier

- **Carrier** = cầu thủ đang kiểm soát bóng và đang di chuyển cùng bóng
  (carry), hoặc vừa nhận bóng và đang xử lý trong nhịp đầu tiên.
  Carrier không phải lúc nào cũng là người chuyền — carrier có thể giữ bóng,
  che bóng, xoay thoát, rồi mới chuyền (xem C4 dưới đây).
- Carrier có 3 hướng độc lập, không được gộp thành một hướng
  (nguồn: `analysis/movement-mu-bou.md`, OP-4 Dalot nhận bóng sau lưng):
  hướng thân (che bóng), hướng đầu (quan sát / scanning), hướng di chuyển.
  Engine hiện tại chưa tách 3 hướng này — đây là thiếu sót đã ghi trong
  file movement, không phải suy luận mới của file này.

### 1.2 Các vai trò không bóng xung quanh carrier

Mỗi vai trò dưới đây là một **role theo phase** (file 52: position ≠ role;
role đổi theo phase, file 55), không phải vị trí cố định trên sơ đồ.
Một cầu thủ đổi vai trò khi carrier đổi vị trí hoặc khi phase đổi.

| Vai trò | Định nghĩa |
|---|---|
| **Support gần (near support)** | Cầu thủ đứng gần carrier, tạo tam giác chuyền (nguồn: A4, file 76 — tam giác chuyền chống pressing cao). Nhiệm vụ: làm option nhận bóng ngắn an toàn, để carrier có đường thoát khi bị áp sát. |
| **Third man (người thứ ba)** | Cầu thủ không phải người nhận trực tiếp, chạy vượt tuyến sau khi bóng qua trung gian (nguồn: A5, file 85). Nhiệm vụ: nhận bóng ở phía sau tuyến pressing, nơi người nhận trực tiếp đang bị kèm. |
| **Runner in behind (chạy chiều sâu)** | Cầu thủ chạy sau lưng hàng thủ đối phương, thường chạy chéo (nguồn: C3, file 77). Nhiệm vụ: tạo option chuyền xuyên / chuyền chiều sâu, kéo giãn hàng thủ. |
| **Width (giữ biên)** | Cầu thủ giữ chiều rộng ở biên xa hoặc biên gần, làm đội hình đối phương giãn ra (nguồn: B1, file 73 + file 75; LB-1, file 87). Nhiệm vụ: giữ biên để trung lộ có khoảng trống, hoặc nhận bóng ở biên khi bóng đảo cánh. |
| **Pin (ghim / mồi)** | Cầu thủ đứng yên tương đối nhưng ghim một hậu vệ đối phương tại chỗ, mở khoảng trống phía sau cho đồng đội (nguồn: B3, file 80 — tiền đạo giữ chặt trung vệ thứ hai đối phương; B4, file 83 — false 9 lùi kéo CB ra). Nhiệm vụ: không cần nhận bóng, chỉ cần hậu vệ đối phương không rời khỏi mình. |
| **Late runner (vượt lên muộn)** | Cầu thủ từ tuyến dưới băng lên vào khoảng trống phía sau sau khi tiền đạo lùi giữ bóng (nguồn: B5, file 84). Nhiệm vụ: nhận bóng ở khoảng trống mà tiền đạo vừa tạo ra bằng cách lùi xuống. |
| **Rest defence (giữ nhà)** | Cầu thủ ở phía sau bóng, giữ màn chắn trước cầu môn mình để đề phòng phản công (nguồn: D5, file 79; P2-3). Nhiệm vụ: không tham gia tấn công, chỉ giữ goal-side + làn sút. Xem §4.3 và §2.6. |
| **Cover (bọc lót)** | Cầu thủ đứng sau presser đồng đội, sẵn sàng bọc khi presser bị vượt qua (nguồn: D1, file 81 — giữ shape nhờ vị trí hỗ trợ; P2-4 T2/T3). Nhiệm vụ: không lao vào bóng cùng lúc với presser. |
| **Decoy / overlap (mồi nhử / chồng biên)** | Cầu thủ chạy chồng biên để kéo hậu vệ biên đối phương ra, mở khe trong cho đồng đội (nguồn: LB-2, file 87). Nhiệm vụ: chạy để kéo người, không nhất thiết nhận bóng. |

### 1.3 Nguyên tắc chung (áp cho mọi phase)

1. **Carrier là tín hiệu.** Mọi cầu thủ không bóng di chuyển theo quan hệ
   với carrier + bóng + phase + role của mình. Không có cầu thủ nào di
   chuyển độc lập với carrier (không chạy theo lịch trình riêng, không đứng
   chờ bóng tới rồi mới tính — đó chính là lỗi gốc của hệ anchor-target
   mà ba đã chỉ ra: receiver đứng yên chờ bóng).
2. **Mỗi đội đọc state của chính mình.** Hai đội không bao giờ cùng một
   phase state (file 87 Luật 1). Khi carrier đội A di chuyển, đội A đọc
   state tấn công của chính mình; đội B đọc state phòng ngự của chính mình.
   Cấm suy "vì đội A đang tấn công nên đội B đang ở state X" — state của
   đội B chỉ ghi từ dữ liệu của đội B.
3. **Liberation là theo tình huống, không cộng dồn** (file 53). Carrier
   gánh được đồng đội khi anh ta một mình lo trọn một mảng (giữ pivot,
   thoát pressing, đọc phản công) thì đồng đội khỏi làm nhiệm vụ mặc định
   và làm việc khác. Gánh đo theo từng tình huống, không cộng thành một
   số duy nhất cho cả trận.
4. **Một đường chuyền = đúng một class** (file 61). Chuyển động không bóng
   chỉ có ý nghĩa khi nó tạo ra một đường chuyền thuộc class có tiến triển
   (build-up / progression / final-third / transition), hoặc một đường
   chuyền thoát pressing (escape). Chạy mà không tạo ra option chuyền nào
   thuộc các class đó thì là chạy vô ích — engine phải đo bằng class chuyền
   tạo ra, không đo bằng quãng đường chạy.
5. **Cờ chỉ gắn khi có kỳ vọng** (file 54). Một pha chạy chỗ thành công
   hay thất bại chỉ được ghi khi đã ghi rõ kỳ vọng của nó là gì (ví dụ:
   runner kỳ vọng nhận được chuyền xuyên tuyến; pin kỳ vọng hậu vệ đối
   phương không rời khỏi mình). Không có kỳ vọng ghi trước thì cờ = BLANK.
6. **Lý do chuyển phải ghi kèm mỗi switch** (file 87 §7). Khi một cầu thủ
   không bóng đổi mode di chuyển (ví dụ: từ support sang run in behind),
   phải ghi lý do: restart, đổi quyền, đổi vùng, press không nổ / thất bại,
   hoặc tỉ số + thời gian. Lý do không quan sát được thì BLANK, không suy ý đồ.
   Nhóm tỉ số + thời gian chỉ ghi khi có đồng thời (a) tỉ số dẫn đủ,
   (b) thời gian cuối trận, (c) hành vi quan sát được — thiếu (a) hoặc (b)
   thì BLANK. Ví dụ 4-0 hiệp hai / 3-0 phút 80 là ví dụ của ba, không phải
   ngưỡng cứng, và KHÔNG được gán vào trận City–Liverpool (tỉ số và phút
   trận UNKNOWN trong video đó).

### 1.4 Bối cảnh đo được — vì sao spec này tồn tại

Các số dưới đây là số đo đã có trước spec này (nguồn: đo từ tracking thật
và đo engine, do ba / chat Hệ thống cung cấp; spec này chỉ trích lại,
không trình bày như số đo mới của mình):

- Cầu thủ engine đứng yên 45,0% thời gian, so với trận thật 7,5%.
- Receiver engine đứng yên 59,4%, so với thật 17,1%.
- Sau L5c (receiver chạy đón lead): receiver đứng yên còn 24,6% —
  đã cải thiện nhưng vẫn trên số thật 17,1%.
- Pressing: thật 16,0 lần/phút, engine 17,8 lần/phút — tần suất gần nhau,
  nhưng cách pressing khác nhau (xem §4).
- Thật hay jockey: 41% episode hậu vệ lùi theo carrier (vận tốc đóng
  trung bình 0,16 m/s) — tức hậu vệ thật thường lùi theo, không lao vào.
- Engine hút hậu vệ về phía bóng gấp 2,6 lần thật: 38% quãng đường trong
  bán kính press, so với thật 14,8%.
- Thật giữ shape ngoài 25 m (khoảng cách đội hình giữ ngoài 25 m) —
  con số này là mô tả từ đo tracking, chưa phải ngưỡng chốt cho engine.

Kết luận từ các số trên: vấn đề của engine không phải "pressing quá ít"
hay "chạy quá ít" theo nghĩa tần suất, mà là **cách di chuyển sai**:
receiver chờ bóng thay vì chạy đón, hậu vệ lao vào bóng thay vì jockey
giữ shape. Spec này đặc tả cách di chuyển đúng, không đặc tả "chạy nhiều hơn".

---

## 2. Bản đồ theo phase — ai di chuyển quanh carrier, như thế nào

Shape chuẩn theo file 55 (mẫu chuẩn 4-2-3-1; đội cụ thể có mapping riêng):
build-up → 3-2-5; progression → 3-2-5; tấn công tổ chức → 2-2-6
(hàng 6 phân rã 2-2-2 / 3-3 / 4-2 / 2-4); chuyển đổi phòng ngự → 2-3-5;
phòng ngự tổ chức → 4-4-2. Vị trí tương đối dưới đây ghi theo hướng tấn
công của đội có bóng (trước = về phía cầu môn đối phương, sau = về phía
cầu môn mình, trong = về phía trung lộ, ngoài = về phía biên).

Mỗi vai trò trong mỗi phase ghi đủ 4 dòng: vị trí tương đối so với
carrier/bóng — nhiệm vụ — điều kiện kích hoạt (trigger) — điều kiện
dừng / đổi mode. Trigger nào chưa có bằng chứng thì ghi BLANK.

### 2.1 Build-up (từ thủ môn / phát bóng lên, qua tuyến pressing đầu tiên) — shape 3-2-5

State đầu tiên sau restart (ném biên, thủ môn phát bóng, kickoff) là
BUILD-UP, rồi mới switch (file 87 Luật 2). Trigger switch chính xác cho
từng loại restart vẫn BLANK (file 87 §3).

| Vai trò | Vị trí tương đối | Nhiệm vụ | Trigger kích hoạt | Dừng / đổi |
|---|---|---|---|---|
| No. 6 lùi làm CB thứ 4 (A2, file 73) | Sau carrier (thủ môn / CB có bóng), lùi xuống hàng thủ | Tạo hàng thủ 4 người khi đối thủ pressing 3 người; làm option nhận bóng ngắn đầu tiên | Đối thủ pressing 3 người lên hàng thủ | Khi bóng đã qua tuyến pressing đầu tiên → No. 6 dâng lên làm pivot, đổi sang support giữa sân |
| Thủ môn là người chơi thứ 11 (A1, file 74) | Sau cùng, trong vòng cấm mình | Hút pressing đối phương rồi chuyền xuyên, không hút được thì chuyền vượt tuyến | Đối phương dâng pressing lên thủ môn | Khi bóng đã rời vòng cấm → thủ môn về vị trí set, đổi sang GK shuffle (xem movement-mu-bou L2-3) |
| CB bước lên khi bị kèm người (A3, file 79) | Sau carrier, một CB trong bộ 3 CB | 3 CB luân chuyển, một CB bước lên khi đối thủ kèm người, tạo lợi thế số ở giữa sân | Đối thủ kèm người (man-marking) thay vì kèm khu vực | Khi đối thủ chuyển sang kèm khu vực → CB về hàng, đổi sang circulation |
| Tiền vệ lùi sâu + thủ môn dâng cao (A4, file 76) | Sau / ngang carrier, tuyến dưới | Tạo thêm người ở tuyến dưới chống pressing cao, kết hợp tam giác chuyền | Đối thủ pressing cao | Khi bóng qua tuyến pressing → tiền vệ lùi sâu dâng lên, đổi sang progression support |
| Third man vượt tuyến (A5, file 85) | Trước carrier, sau tuyến pressing đối phương | Không nhận bóng trực tiếp khi đang bị kèm; chạy vượt tuyến để nhận từ trung gian | Người nhận trực tiếp đang bị kèm chặt | Khi nhận được bóng → trở thành carrier mới; khi bóng mất → đổi sang defensive transition (§2.5) |
| Đảo cánh qua trung lộ (A6, file 75) | Biên yếu (biên đối diện với bóng) | Giữ width ở biên yếu, chờ bóng đảo qua trung lộ rồi mới tạt | Bóng đang ở biên mạnh, đối thủ dồn sang biên mạnh | Khi bóng đảo sang biên yếu → width trở thành carrier hoặc support gần |

**BLANK ở phase này:** rest defence cho shape 3-2-5 (file 86 lỗ hổng 1,
vẫn mở); cự ly mét của tam giác chuyền; ngưỡng "pressing 3 người" đếm
như thế nào (3 người trong bao nhiêu mét — BLANK).

### 2.2 Progression (giữa sân → final-third) — shape 3-2-5

| Vai trò | Vị trí tương đối | Nhiệm vụ | Trigger kích hoạt | Dừng / đổi |
|---|---|---|---|---|
| Chạm đầu tiên hướng vào trong (C1, file 77) | Carrier ở biên, bị áp sát | Carrier chạm bóng đầu tiên hướng vào trung tâm thay vì chuyền ngược ngay; đồng đội giữa sân phải di chuyển vào vị trí nhận bóng hướng vào trong đó | Carrier bị áp sát ở biên | Khi bóng đã vào trung lộ → C1 kết thúc, carrier mới là người nhận ở trung lộ |
| Chạy chiều sâu sau eye contact (C3, file 77) | Trước carrier, chạy chéo | Chạy chiều sâu sau tín hiệu giao tiếp bằng mắt với người chuyền, chạy chéo để tránh việt vị và tạo góc tăng tốc | Eye contact giữa người chuyền và runner (nhìn nhau) | Khi bóng được chuyền đi → runner trở thành receiver; khi carrier chọn chuyền khác → runner dừng, đổi sang recycle / giữ width |
| Hậu vệ phải bó vào trong (C6, file 80 + file 83) | Trong, hành lang trong (inside channel) | Hậu vệ biên bó vào chiếm hành lang trong thay vì bám biên, làm thêm người giữa sân | Bóng ở phía đối diện hoặc ở trung lộ | Khi bóng ra biên phía mình → RB dâng lên giữ width, đổi sang 2-2-2 biên |
| Tiền đạo mục tiêu ngồi lên số 6 (B2, file 84) | Trước carrier, ngồi lên số 6 đối phương | Tiền đạo ngồi lên số 6 đối phương để bù quân số trung lộ; bóng dài lên rồi tranh bóng hai | Carrier (CB / pivot) chuẩn bị bóng dài | Khi bóng hai được tranh → người tranh bóng hai trở thành carrier; khi bóng dài thất bại → đổi sang defensive transition |
| Tiền đạo lùi giữ bóng, tiền vệ vượt lên (B5, file 84) | Tiền đạo lùi về phía carrier; tiền vệ vượt lên trước | Tiền đạo lùi giữ bóng, tiền vệ vượt lên vào khoảng trống phía sau tiền đạo vừa bỏ lại | Tiền đạo lùi xuống nhận bóng | Khi tiền vệ nhận bóng phía sau → tiền vệ trở thành carrier; khi tiền đạo mất bóng → đổi sang counter-press (§2.5) |

**BLANK ở phase này:** cự ly eye contact (bao xa thì tính là đã giao tiếp
bằng mắt — BLANK); góc chạy chéo tránh việt vị (BLANK, chỉ có hướng chéo);
tốc độ chạy chiều sâu (BLANK).

### 2.3 Organised attack / Final-third (tấn công tổ chức, phá block) — shape 2-2-6

Hàng 6 phân rã thành 4 class (file 55): 2-2-2 (ba cặp theo kênh),
3-3 (hai bộ ba), 4-2 (bốn trên + hai dưới), 2-4 (hai trên + bốn dưới).
Class đổi trong cùng một đợt tấn công — engine phải đo class theo từng
đợt tấn công, không gán một class cố định cho cả phase.

| Vai trò | Vị trí tương đối | Nhiệm vụ | Trigger kích hoạt | Dừng / đổi |
|---|---|---|---|---|
| Chiếm vòng cấm cột gần / trả ngược / cột xa (B1, file 73 + file 75) | Trong vòng cấm, 4–5 người | Đánh biên xuống sát biên ngang rồi căng ngang tầm thấp; người ở cột gần, người chờ trả ngược, người ở cột xa | Bóng xuống biên sát biên ngang | Khi bóng ra khỏi vòng cấm → quay về recycle; khi bóng vào lưới / ra ngoài → restart |
| Tiền đạo ghim CB2 (B3, file 80) | Trong vòng cấm / trước hàng thủ, sát CB2 đối phương | Giữ chặt trung vệ thứ hai đối phương để mở khoảng trống phía sau cho đồng đội | Đồng đội chuẩn bị xâm nhập khoảng trống sau CB2 | Khi đồng đội đã vào khoảng trống → pin kết thúc, tiền đạo chuyển sang dứt điểm / làm tường |
| False 9 lùi kéo CB ra (B4, file 83) | Lùi từ hàng tiền đạo về giữa sân | Số 9 ảo lùi kéo trung vệ đối phương ra, mở khoảng cho tiền vệ cánh chạy vào | Hàng thủ đối phương kèm người theo false 9 | Khi CB đối phương không theo ra → false 9 trở thành carrier ở giữa sân; khi CB theo ra → winger chạy vào khoảng trống |
| Quyết định 1v1 (C2, file 77) | Carrier ở biên / half-space | Carrier quyết định 1v1 dựa trên 3 đầu vào: khoảng trống lớn hơn ở đâu, vị trí hỗ trợ của đối phương, tư thế cơ thể hậu vệ | Carrier đối mặt hậu vệ 1v1 | Khi carrier vượt qua → trở thành runner vào box; khi carrier thua → đổi sang defensive transition |
| Đứng điểm mù, ưu tiên cột xa (C4, file 77) | Trong vòng cấm, điểm mù hậu vệ | Đứng ở điểm mù hậu vệ, thu hẹp dần khi khả năng tạt/chọc khe tăng, ưu tiên cột xa, dự phòng khu vực 11 m và trước thủ môn | Khả năng tạt / chọc khe tăng (bóng sắp vào box) | Khi bóng vào box → dứt điểm; khi bóng không vào → giữ vị trí, chờ bóng hai |
| Tiền vệ phòng ngự thành người tạt (C5, file 75) | Từ tuyến dưới băng lên biên | Tiền vệ phòng ngự đổi role thành người tạt cuối cùng, băng lên từ tuyến dưới | Biên trống, không có winger / hậu vệ biên để tạt | Khi đã tạt xong → lùi về rest defence |
| Phá low block — LB-1 (file 87) | LB bám biên trái; hai số 10 bó trong | Hậu vệ trái bám biên + hai số 10 bó trong làm hẹp hàng thủ đối phương, tiền vệ trung tâm thấp đổi hướng ra biên | Đối phương xếp khối thấp, làm hẹp trung lộ | Khi block bị kéo giãn → chuyển sang B1 / LB-2 |
| Phá low block — LB-2 (file 87) | LB chồng biên; số 10 ở khe trong | Chồng biên làm mồi nhử kéo hậu vệ biên đối phương ra, mở khe trong cho số 10 dứt điểm / chuyền tiếp | Hậu vệ biên đối phương bị kéo ra bởi chồng biên | Khi khe trong mở → số 10 nhận bóng; khi hậu vệ không bị kéo → quay về LB-1 |
| Phá low block — LB-3 (file 97) | Số 10 / số 9 ở giữa hai tuyến | Phá lane sớm bằng chuyền tịnh tiến vào số 10 / số 9 + xoay vị trí lấp lane; người có bóng di chuyển sau chuyền, người không bóng lấp lane bị bỏ trống | Đối phương xếp low block zonal | Khi lane đã phá → progression trong block; khi chuyền bị cắt → defensive transition |
| Phá low block — LB-4 (file 119) | Tấn công biên, cả nhóm | Tấn công biên bằng thói quen lặp lại được, rèn qua tập luyện, để phá low block | Đối thủ tổ chức low block | Chưa có cơ chế cụ thể — xem §7: LB-4 là mức claim trong mô tả, chưa có di chuyển / chuyền / vị trí / thứ tự, engine KHÔNG được tự suy cơ chế cho LB-4 |
| Phá low block — LB-5 (file 120) | Build-up 3-1 làm nền; xoay vị trí + tấn công biên | Khi trung lộ bị chặn bởi khối 4-4-2 chặt chẽ, đổi sang xoay vị trí + tấn công biên tạo cơ hội tạt | Đối thủ chặn trung lộ bằng khối chặt chẽ (4-4-2) | Khi trung lộ mở lại → quay về tấn công trung lộ; khi tạt xong → vào box / recycle |
| Phá vỡ quy tắc vị trí, giữ compact (F1, file 78) | Toàn đội, compact thay vì width tối đa | Phá vỡ quy tắc vị trí và giữ compact thay vì giữ chiều rộng tối đa, đặc biệt trước đối thủ kèm người | Đối thủ kèm người | Chỉ ở mức nguyên tắc, chưa test được thành tham số (file 86) — engine ghi nhận là nguyên tắc, không code thành rule cứng |
| Lệch hàng tiền vệ sang một phía (F2, file 80) | Hàng tiền vệ lệch một phía; tiền vệ thứ ba tự do | Lệch hàng tiền vệ sang một phía, tiền vệ thứ ba tự do lấp khoảng trống và tạo áp đảo trung lộ | Đối thủ dồn về một phía | Khi bóng đổi phía → hàng tiền vệ dịch theo |

**BLANK ở phase này:** shape số theo phase của LB-3 (thiếu tên đối thủ /
kết quả trận cụ thể — file 86); cơ chế cụ thể của LB-4 (BLANK hoàn toàn);
hiệu quả của LB-5 (không tỉ số, không thông số — file 86); cự ly mét
của mọi vai trò trong box; số người tối thiểu vào box cho B1 (chỉ biết
"4–5 người" từ file 73 + file 75, không có số chốt cho từng tình huống).

### 2.4 Attacking transition (10 giây đầu sau đoạt bóng)

Cửa sổ transition theo file 61: 150 tick @ 30 Hz = 5 giây, PROVISIONAL —
chỉ mở khi possession đổi chủ bằng giành bóng open-play
(tackle / interception / clearance / GK parry); kickoff / throw-in /
corner / phạt không mở cửa sổ. Lưu ý: file 61 dùng cửa sổ 5 giây cho
class chuyền TRANSITION, trong khi lỗ hổng pattern số 5 nói về
"10 giây đầu sau đoạt bóng" — hai cửa sổ này khác nhau, engine phải ghi
rõ đang dùng cửa sổ nào khi đo, không gộp 5 giây và 10 giây thành một.

| Vai trò | Vị trí tương đối | Nhiệm vụ | Trigger kích hoạt | Dừng / đổi |
|---|---|---|---|---|
| Tấn công trực diện sau đoạt bóng cao (TR-1, file 89 — một phần) | Trước bóng, băng thẳng vào khung thành | Tấn công thẳng vào khung thành càng nhanh càng tốt, tiền vệ băng lên tạo khác biệt | Đoạt bóng cao (đặc biệt sau gegenpressing) | Khi hết cửa sổ transition hoặc khi đối phương đã tổ chức lại → chuyển sang organised attack (§2.3) |
| Săn bóng hai sau bóng dài (GP-2, file 89) | Tuyến giữa, sau khi đối thủ đánh đầu trả về | Săn bóng hai ở tuyến giữa sau khi trung vệ đối phương phát bóng dài lên, rồi pressing đoạt bóng cao và tấn công nhanh | Trung vệ đối phương phát bóng dài lên trên | Khi đoạt được bóng hai → trở thành carrier, chuyển sang TR-1; khi mất bóng hai → defensive transition |
| Phản công từ khối chặt chẽ (CA-1, file 116 — mức mô tả) | Khối phòng ngự chặt chẽ làm nền; nền 3-5-2, chuyển sang 4-3-3 tùy đối thủ | Đội phòng ngự chủ động mời đối thủ dâng lên, rồi phản công từ khối chặt chẽ | Đối thủ dâng lên | Khi đã phản công xong → về shape tổ chức; CA-1 chưa có số người / cự ly / trigger chính xác — xem §7 |

**BLANK ở phase này:** quy tắc 10 giây sau đoạt bóng (TR-1 chỉ có tỉ lệ
bàn thắng từ đợt cầm bóng dưới 10 giây, mẫu số là bàn thắng, không phải
số lần đoạt bóng — file 86); số người / cự ly của CA-1 (chưa có transcript);
cửa sổ thời gian đo được cho GP-1 / TR-1 (file 86 lỗ hổng 2 và 5, vẫn mở).

### 2.5 Defensive transition (sau mất bóng: counter-pressing, lùi về) — shape 2-3-5

Rest defence lúc này chỉ còn 2 CB + 3 tiền vệ (file 55).

| Vai trò | Vị trí tương đối | Nhiệm vụ | Trigger kích hoạt | Dừng / đổi |
|---|---|---|---|---|
| Gegenpressing (GP-1, file 89 — một phần) | Quanh bóng, 6 người định hướng theo khoảng trống | Pressing 6 người: tiền đạo theo tiền vệ phòng ngự đối phương, cánh theo hậu vệ biên, tiền vệ dâng cao, tiền vệ trung tâm bị kích hoạt ập vào | Đối thủ chuyền ngược về sau, hoặc tiền đạo gây sức ép buộc trung vệ chuyền ngang | Khi đoạt lại bóng → attacking transition (§2.4); khi đối thủ thoát pressing → lùi về kèm khu vực 4-4-2 (PR-4) |
| Lùi về kèm khu vực 4-4-2 khi bị vượt tuyến (PR-4, file 88) | Toàn đội về 4-4-2 | Đội pressing chuyển từ kèm người sang kèm khu vực 4-4-2 | Đối thủ triển khai thành công qua tuyến pressing | Khi đã về 4-4-2 ổn định → organised defence (§2.6) |
| Pressing kẹp 2 người ở biên (movement-mu-bou OP-3) | Một presser chắn hướng vào trong, một chắn dọc biên | Presser thứ hai KHÔNG chạy thẳng vào bóng mà chạy cắt hướng thoát, rồi cả hai cùng giảm tốc + hạ trọng tâm vào tư thế side-on containment | Carrier đối phương bị dồn ra biên, gần cột cờ góc | Khi bóng ra ngoài → restart; khi carrier thoát kẹp → lùi về shape |
| Tracking back (movement-mu-bou L2-5) | Hướng về sân nhà, thân hướng về phía bóng | Chạy chậm về giữ shape sau khi mất bóng, tốc độ vừa, mắt nhìn bóng — khác pressing (hướng về bóng, tốc độ cao) và khác chạy chỗ tấn công | Mất bóng, đội mình chưa tổ chức lại | Khi đã về shape → organised defence |

**BLANK ở phase này:** cự ly và cửa sổ thời gian đo được cho GP-1
(file 86 lỗ hổng 2, vẫn mở); số người chính thức cho counter-pressing
trong bài tập (file 94 chỉ có trigger trong bài tập, thiếu số người /
cự ly, không phải trận đấu); ngưỡng 5 m cho coordinated press
(file 34: 2+ presser trong 5 m) — ở 360p/1fps không đo được mét,
P2-4 giữ ở mức định tính "2 người cùng kẹp" cho tới khi có nguồn đo mét.

### 2.6 Organised defence (phòng ngự tổ chức, mid/low block, rest defence) — shape 4-4-2

| Vai trò | Vị trí tương đối | Nhiệm vụ | Trigger kích hoạt | Dừng / đổi |
|---|---|---|---|---|
| Khối giữa 4-4-1-1 kèm người nhưng giữ shape (D1, file 81) | Toàn đội, khối giữa | Kèm người nhưng giữ hình khối chung nhờ vị trí hỗ trợ | Đối thủ triển khai từ giữa sân | Khi đối thủ vào final-third → chuyển sang deep block |
| Bẫy biên thay vì ép trung lộ (D2, file 84) | Biên, ép đối phương ra biên | Bẫy biên thay vì ép trung lộ, vì đội có thể thua quân số ở giữa | Bóng ra biên | Khi bóng vào trung lộ → về kèm khu vực trung lộ |
| Giữ cố định 4-4-2 để tái tổ chức (D3, file 73 — đề xuất của video) | Toàn đội 4-4-2 | Giữ cố định 4-4-2 khi phòng ngự để dễ tái tổ chức, thay vì xoay shape liên tục | Sau mất bóng / sau khi bị vượt tuyến | Khi đoạt bóng → attacking transition |
| Pressing kèm người ở phát bóng lên (D4, file 79) | Tiền đạo lệch trong kèm số 10, tiền vệ trung tâm kèm tiền vệ đối thủ | Pressing kèm người ở pha phát bóng lên của đối thủ | Đối thủ phát bóng lên | Chỉ cho pha phát bóng lên, không phải pressing tầm cao liên tục (file 86 lỗ hổng 6) |
| Rest defence 3 CB (D5, file 79) | Sau bóng, 3 CB khi tấn công vòng cấm | 2 CB giữ vị trí + 1 CB tổ chức / bọc lót | Đội mình tấn công vòng cấm | Khi mất bóng → 3 CB trở thành hàng thủ đầu tiên chống phản công |
| Pressing cao kèm người từ phát bóng lên (PR-2, file 88) | Tiền đạo + CAM kèm 2 CB, 2 cánh kèm 2 FB, 2 trụ kèm nhau, CB dâng kèm số 10 | Pressing cao kèm người từ phát bóng lên, trung vệ dâng kèm tiền vệ tấn công đối phương | Đối thủ phát bóng lên / triển khai từ sân nhà | Khi đối thủ thoát pressing → PR-4 (lùi về 4-4-2) |
| Đường chạy cong ép bóng ra biên (PR-3, file 88) | Tiền đạo chạy cong | Tiền đạo chạy cong chặn đường chuyền về trung vệ, ép thủ môn chọn biên hoặc bóng dài | Đối thủ triển khai từ thủ môn / trung vệ | Khi thủ môn chọn biên → bẫy biên (D2); khi thủ môn phất dài → tranh bóng hai (GP-2) |
| Low block bảo vệ half-space (LD-1, file 111) | Hàng thủ 4 hoặc 5 người giữ chặt giữa các tuyến; 1 tiền đạo dịch chuyển chậm CB-này sang CB-kia | Bất kỳ cầu thủ đối phương nào ở half-space cũng lập tức bị nhân đôi thậm chí nhân ba; tiền đạo kèm bóng tiền vệ trụ đối phương để ép bóng ra biên | Đối phương chuyền ngược về trung vệ, hoặc đối phương bắt đầu dâng lên | Khi đối phương ra biên → giữ block, không lao ra biên |
| Trung vệ thành hậu vệ trái tình huống (C7, file 79) | CB dạt sang biên trái | Trung vệ đổi role thành hậu vệ trái tình huống khi đối thủ đổi hướng | Đối thủ đổi hướng tấn công sang biên trái | Khi bóng về trung lộ → CB về vị trí trung tâm |
| Cảnh báo W-1 (file 89) — KHÔNG phải vai trò để làm theo | Hậu vệ biên dâng cao + tiền vệ phòng ngự bị kéo về phía bóng | CẢNH BÁO: chỉ còn 1 tiền vệ phòng ngự trước hàng thủ, khoảng trống ở rìa vòng cấm cho pha trả ngược — đây là cấu trúc cần TRÁNH, không phải mẫu để engine sinh ra | Hậu vệ biên dâng cao + pivot bị kéo về phía bóng | Engine phải kiểm tra: khi rest defence mỏng như W-1 thì xác suất thủng lưới từ trả ngược tăng — W-1 là pattern cảnh báo, không phải giải pháp |

**BLANK ở phase này:** rest defence cho 3-2-5, 2-2-6, 4-4-2 (file 86
lỗ hổng 1, vẫn mở — chỉ D5 có số người cụ thể, cho 3 CB); pressing tầm
cao liên tục cả trận (file 86 lỗ hổng 6, vẫn mở — chỉ có D4 / PR-2 ở
pha phát bóng lên); số người chính thức và cự ly mét cho LD-1
(file 86: vẫn thiếu số người chính thức và cự ly bằng mét).

### 2.7 Set pieces (tình huống cố định) — shape riêng, chưa đưa vào hệ phase file 55

File 55 ghi rõ: set piece shapes chưa đưa vào hệ phase. Spec này chỉ ghi
những gì đã có, không tự vẽ shape phạt góc / phạt trực tiếp.

| Vai trò | Vị trí tương đối | Nhiệm vụ | Trigger kích hoạt | Dừng / đổi |
|---|---|---|---|---|
| Hai người chạy qua cùng khoảng trống (E1, file 82) | Đá phạt, cùng chạy qua một khoảng trống | Hai cầu thủ chạy qua cùng một khoảng trống để một người thoát kèm | Đá phạt trực tiếp / gián tiếp gần vòng cấm | Khi bóng được đưa vào → dứt điểm / tranh bóng hai |
| Chọn bài đánh theo bộ kỹ năng (E2, file 82) | Toàn đội set-piece | Bài đánh chỉ chọn khi đủ bộ kỹ năng: người đưa bóng + người đánh đầu phù hợp | Trước trận, khi chọn bài đánh | Không áp dụng trong trận — đây là quyết định chọn bài, không phải chuyển động |
| Trinh sát theo từng trận (E3, file 82) | Toàn đội set-piece | Xem điểm chạm bóng đầu tiên, người chạm bóng và xu hướng chạy của đối thủ trước mỗi trận, rồi điều chỉnh bài đánh | Trước trận, khi chuẩn bị set-piece | Không áp dụng trong trận |
| Wall shuffle + head turn (movement-mu-bou G1-B, L2-4) | Hàng rào, bước nhỏ ngang | Hàng rào di chuyển bằng bước nhỏ ngang để giữ hàng, quay đầu nhìn người đá, tay chống hông hoặc dang nhẹ | Trước quả đá phạt đối phương | Khi bóng được đá → nhảy tranh chấp / chặn |
| GK shuffle dọc vạch vôi (movement-mu-bou L2-3) | Thủ môn, dọc vạch vôi | Thủ môn di chuyển ngang dọc vạch vôi bằng bước nhỏ, thân luôn hướng về phía bóng, gối hơi gập, tay hơi dang | Bóng ở rìa vòng cấm, chưa sút | Khi đối phương sút → GK dive (chuỗi set → đạp trụ → bay ngang tay duỗi → tiếp đất nằm — movement-mu-bou G2-B) |

**BLANK ở phase này:** phạt góc tấn công / phòng ngự chi tiết, ném biên
tấn công, đá phạt trực tiếp sút (file 86 lỗ hổng 4, vẫn mở); shape số
cho mọi bài set-piece (BLANK).

---

## 3. Cơ chế đã có bằng chứng từ dossier — bảng tra cứu cho coder

Mỗi cơ chế ghi đủ: tên, nguồn file, trạng thái, trigger, shape/role,
và giới hạn bằng chứng. Coder chỉ implement cơ chế nào có đủ trigger +
shape/role; cơ chế nào thiếu thì ghi BLANK, không tự suy thêm.

| Mã | Cơ chế | Nguồn | Trạng thái | Trigger | Shape / role | Giới hạn bằng chứng |
|---|---|---|---|---|---|---|
| C1 | Chạm đầu tiên hướng vào trong khi bị áp sát ở biên | File 77 | PROVISIONAL, 1 nguồn | Carrier bị áp sát ở biên | Winger ở biên → chạm vào trung tâm | Chỉ có hướng, không có cự ly / tốc độ |
| C2 | Quyết định 1v1 theo 3 đầu vào | File 77 | PROVISIONAL, 1 nguồn | Carrier đối mặt hậu vệ 1v1 | Carrier: khoảng trống lớn hơn + hỗ trợ đối phương + tư thế hậu vệ | 3 đầu vào đều định tính, không có ngưỡng số |
| C3 | Chạy chiều sâu sau eye contact, chạy chéo tránh việt vị | File 77 | PROVISIONAL, 1 nguồn | Eye contact giữa người chuyền và runner | Runner chạy chéo, tạo góc tăng tốc | Cự ly eye contact BLANK; góc chéo BLANK |
| C4 | Đứng điểm mù, ưu tiên cột xa | File 77 | PROVISIONAL, 1 nguồn | Khả năng tạt / chọc khe tăng | Tiền đạo / winger trong box: điểm mù hậu vệ, cột xa, dự phòng 11 m và trước thủ môn | Không có cự ly mét trong box |
| LB-3 | Phá lane sớm + xoay vị trí lấp lane | File 97 | PROVISIONAL, một phần | Đối phương xếp low block zonal | Số 10 / số 9 giữa hai tuyến; 1–2 chạm trong không gian hẹp | Thiếu shape số theo phase, tên đối thủ, kết quả trận |
| LB-4 | Thói quen tấn công biên lặp lại, rèn qua tập luyện | File 119 | PROVISIONAL, mức claim trong mô tả | Đối thủ tổ chức low block | Tấn công biên, nhóm cầu thủ thực hiện thói quen đã rèn nhiều năm | CHƯA có cơ chế cụ thể (di chuyển / chuyền / vị trí / thứ tự đều BLANK) — KHÔNG implement thành rule |
| LB-5 | Đổi trục sang biên khi trung lộ bị chặn | File 120 | PROVISIONAL, mức mô tả | Đối thủ chặn trung lộ bằng khối 4-4-2 chặt chẽ | Build-up 3-1; xoay vị trí + tấn công biên; vai trò inverted của hậu vệ biên, di chuyển của tiền vệ tấn công, vị trí của tiền vệ trung tâm | Cần transcript xác minh (pha xoay nào, tạt từ đâu, hiệu quả ra sao) — chưa có |
| B4 | False 9 lùi kéo CB ra | File 83 | PROVISIONAL, mẫu khái quát | Hàng thủ đối phương kèm người theo false 9 | False 9 lùi; winger chạy vào khoảng trống | Mẫu khái quát, không phải đo một trận cụ thể |
| B5 | Tiền đạo lùi giữ bóng, tiền vệ vượt lên | File 84 | PROVISIONAL, 1 nguồn | Tiền đạo lùi xuống nhận bóng | Tiền đạo lùi; tiền vệ vượt lên phía sau | Không có cự ly / tốc độ vượt lên |
| CA-1 | Phản công từ khối chặt chẽ sau khi mời đối thủ dâng lên | File 116 | PROVISIONAL, mức mô tả | Đối thủ dâng lên (đội phòng ngự chủ động mời lên) | Khối chặt chẽ làm nền; nền 3-5-2 → 4-3-3 tùy đối thủ; pressing bật/tắt theo đối thủ | Cần transcript xác minh số người, cự ly, trigger chính xác; không có cửa sổ 10 giây |
| D5 | Rest defence 3 CB (2 giữ + 1 tổ chức / bọc lót) | File 79 | PROVISIONAL, 1 nguồn | Đội mình tấn công vòng cấm | 3 CB: 2 giữ vị trí + 1 tổ chức / bọc lót | Đây là rest defence DUY NHẤT có số người cụ thể trong toàn bộ dossier (file 86) |
| T1 | Single-side approach rồi lùi về goal-side | P2-4 | Hành vi quan sát được, 1 episode | BLANK (không thấy tín hiệu khởi phát) | 1 hậu vệ tiếp cận từ một phía, phần còn lại giữ shape | Chỉ có 1 episode (f1500–f1502 → f1504–f1508); approach là bước thăm dò, không phải cam kết press |
| T2 | Back-pressure pursuit | P2-4 + pass3-C4 | Hành vi quan sát được, 1 episode + 1 episode chi tiết 5fps | BLANK (chuỗi bắt đầu khi presser đã ở sau lưng) | 1 presser bám sau lưng / bên carrier ≥3 frame cận liên tiếp; dispossession = 0; presser thứ hai = 0 | Carrier #22 chuỗi cận, tên BLANK; presser KHÔNG gán Khusanov từ cutaway (FIXES-pass4 F3) |
| T3 | Goal-side approach trong cụm | P2-4 | Hành vi quan sát được, 3 episode | BLANK ("carrier tiến vào arc" chỉ là lãnh thổ) | Hậu vệ xuất phát từ goal-side, khép vào carrier trong khi cụm vẫn nén | Không có tắc bóng / sút nào sau đó trong cửa sổ |
| Jockey | Hậu vệ lùi theo carrier thay vì lao vào | Đo tracking thật (xem §1.4) | Số đo thật, không phải pattern video | Carrier tiến về phía hậu vệ | Hậu vệ lùi theo, vận tốc đóng trung bình 0,16 m/s; 41% episode | Đây là số đo từ tracking, chưa phải tham số chốt cho engine |

**Cơ chế KHÔNG có ca dương trong trận City–Liverpool (ghi rõ để engine
không sinh ra như phản ứng mặc định):**
- T4 transition chase đủ chuẩn = 0 ca (P2-4; W5 đã phân xử là chạy song
  song rồi phân kỳ, không phải chase — FIXES-pass4 F2).
- T5 coordinated press / clamp (2+ presser cùng kẹp một carrier) = 0 ca
  trong toàn bộ pass 1 + P2-4.
- T6 press-out / swarm (rời cụm lao lên press cao) = 0 ca trong 90 frame
  rộng P2-4 + mọi cửa sổ âm tính pass 1.
- Nếu engine cần T4 / T5 / T6 thì đó là hành vi GIẢ ĐỊNH (simulation),
  phải ghi rõ là giả định, không phải hành vi học từ trận thật (P2-4 §5.5).

**Cơ chế giữ bóng bằng thân người (bổ sung từ C4, pass3-C4):**
- Carrier #22 (chuỗi cận, tên BLANK) thắng nhịp 1v1 bằng thân người,
  không phải tốc độ: 2398.0–2401.0 mang bóng sát chân dưới back-pressure;
  2400.0–2401.0 xoay lưng che bóng bằng thân; 2401.2–2401.4 xoay thoát,
  presser chới với / mất thăng bằng và tụt lại sau; dispossession = 0
  tới frame live cuối 2403.0.
- Sau khi thoát press có một nhịp trống (2401.6–2402.2, carrier đứng thẳng
  giữ bóng, presser đã ở sau lưng) — nhưng cách dùng nhịp trống thì
  UNKNOWN (bóng tách khỏi chân khoảng 2402.0–2402.2, cú chạm tách bóng
  không lọt frame nào; không được kết luận thành progression / escape /
  chuyền / sút).
- Ý nghĩa cho spec này: carrier không nhất thiết phải chạy nhanh để thoát
  press — che bóng + xoay thoát cũng là một cách thoát, và sau khi thoát
  thì carrier có một nhịp trống để quan sát (đầu quay quét — movement-mu-bou
  OP-4: đầu quay độc lập với thân). Engine phải có mode "shield + turn"
  cho carrier, không chỉ mode "sprint past".
- Chuyển động liên quan từ movement-mu-bou: tì đè side-on (thân ngang,
  hông làm lá chắn, bước ngắn, bóng ở chân xa — OP-2); xoay thoát hip-led
  (hông xoay trước thân, plant rồi mới tăng tốc — OP-2); né xoạc bằng lách
  sang bên (OP-5) hoặc nhảy qua (hurdle — L2-1, L2-2); presser giảm tốc
  khi tới gần (OP-1 Maguire, OP-3 kẹp biên — presser giảm tốc + hạ trọng
  tâm thay vì lao thẳng vào người nhận).

---

## 4. Phía phòng ngự xung quanh carrier đối phương

### 4.1 Presser gần nhất làm gì

Presser gần nhất có 3 mode, chọn theo tình huống — không phải lúc nào
cũng lao vào bóng:

1. **Jockey (lùi theo):** hậu vệ lùi theo carrier, giữ khoảng cách,
   không lao vào tắc bóng. Đây là mode thường gặp nhất ở trận thật
   (41% episode, vận tốc đóng trung bình 0,16 m/s — số đo tracking,
   xem §1.4). Dùng khi: carrier chưa lộ bóng, carrier còn che bóng tốt
   (xem C4: presser chờ sai lầm thay vì tắc ngay khi carrier còn che
   bóng tốt), hoặc khi lao vào sẽ phá shape.
2. **Back-pressure pursuit (T2):** presser bám sau lưng / bên carrier,
   giữ carrier trong tầm kiểm soát, chờ carrier lộ bóng. Dùng khi:
   carrier đã quay lưng về phía cầu môn mình hoặc đang che bóng.
   Dispossession trong episode T2 = 0 — back-pressure KHÔNG tự thắng
   bóng, nó chỉ giữ carrier lại (P2-4 §5.2).
3. **Approach thăm dò rồi lùi (T1):** presser tiếp cận từ một phía rồi
   lùi về goal-side khi đối phương tiến lên. Đây là bước đo, không phải
   cam kết press — bước tiếp theo mà approach chuẩn bị là RETREAT về
   shape, không phải TACKLE (P2-4 §5.1).

**Deceleration khi áp sát** (movement-mu-bou OP-1, OP-3): presser giảm
tốc + hạ trọng tâm khi tới gần carrier, không giữ nguyên tốc độ tới lúc
chạm người. Engine hiện tại chưa có deceleration này — presser chạy thẳng
vào người nhận là sai so với trận thật.

**Lỡ đà / mất thăng bằng** (movement-mu-bou G2-A): hậu vệ plant sai thời
điểm → thân chúi trước, chân bước hụt → mất 1–2 nhịp hồi phục (quay hông
chậm) trước khi đuổi lại được. Engine hiện tại cho cầu thủ đổi hướng tức
thì — sai; cần trạng thái "mất thăng bằng / hồi phục" 1–2 nhịp.

**Xoạc trượt thất bại** (movement-mu-bou G1-A, OP-5): tackler trượt thêm
trên mặt sân, nằm nghiêng, ngồi dậy bằng tay chống, chưa đứng lên ngay —
trong thời gian đó đội thiếu người. Engine hiện tại cho cầu thủ đứng dậy
tức thì — sai; cần chuỗi slide → nằm → chống tay ngồi dậy → đứng lên.

### 4.2 Người thứ hai bọc lót ở đâu

- Người thứ hai KHÔNG chạy thẳng vào bóng cùng lúc với presser đầu tiên.
  Người thứ hai chạy cắt hướng thoát của carrier, rồi cùng giảm tốc +
  hạ trọng tâm vào tư thế side-on containment (movement-mu-bou OP-3:
  một presser chắn hướng vào trong, một chắn dọc biên).
- Người thứ hai đứng ở vị trí bọc lót: sau presser đầu tiên, giữa presser
  và cầu môn mình, sẵn sàng bọc khi presser bị vượt qua (D1, file 81 —
  giữ shape nhờ vị trí hỗ trợ).
- Coordinated press / clamp (2 người cùng kẹp một carrier) = 0 ca trong
  toàn bộ pass 1 + P2-4 của trận City–Liverpool. Vì vậy engine KHÔNG
  được sinh clamp như phản ứng mặc định khi mất bóng — clamp chỉ sinh
  khi có trigger đo được, và trigger đó hiện tại là BLANK.

### 4.3 Người còn lại giữ shape goal-side ra sao

- Đội không bóng phòng ngự chủ yếu bằng GIỮ SHAPE, không phải bằng LAO
  LÊN PRESS (P2-4 §1: 3 hành vi có ca đều là hành vi "giữ cự ly").
  Press-out / swarm = 0 ca trong 90 frame rộng P2-4 + mọi cửa sổ âm tính
  pass 1 — đây là mẫu âm tính lớn nhất cho T6, nhưng vẫn chỉ là "0 trong
  các cửa sổ đã xem", không phải "0 trong cả trận".
- Shape giữ goal-side: hậu vệ đứng giữa bóng và cầu môn mình, khép vào
  carrier từ phía goal-side trong khi cụm vẫn nén (T3) — bảo vệ cầu môn
  là ưu tiên trên cướp bóng (P2-4 §5.3).
- Containment giữ nguyên 11 giây không press-out: Liverpool containment
  ở f300–f310 (City BUILD-UP giữa sân, bóng dịch ngang / về giữa sân,
  cụm đỏ goal-side dịch thành khối theo bóng, press-jump = 0); City deep
  block ở f5395–f5405 (cụm xanh goal-side sát vòng cấm / arc suốt 11
  frame, press-out = 0). Đây là bằng chứng đội không bóng có thể giữ
  shape mà KHÔNG press suốt một window 6–11 giây (CLOSING 8h §2.1,
  mở rộng bởi P2-4 §4).
- **Gesture không phải trigger** (P2-4 N1): cầu thủ giơ tay ở f306 rồi
  không press nào theo sau; gesture t≈5110 là của City (áo xanh nhạt),
  không phải Liverpool, và cũng không dùng làm trigger.
- **Presence không phải press** (P2-4 N2): bóng ở vùng arc / final-third
  chỉ cho ra goal-side shape + T3 khép nhẹ, không cho ra press-out hay
  swarm. Ghi presence ở mức lãnh thổ, không nâng thành episode press.
- **Crowd-noise peak không phải trigger / sút** (P2-4 N3, kế thừa P2-3):
  cả 3 peak 1380 / 2180 / 4030 đều không phải cú sút đã chứng minh.

### 4.4 Rest defence — hai số bắt buộc

Theo bài học P2-1 / P2-3, rest defence phải ghi HAI số, không ghi một số:

- **RD-(a) — số người goal-side visible:** số cầu thủ VISIBLE nằm phía
  cầu môn mình so với bóng (giữa bóng và cầu môn mình).
- **RD-(b) — số người ở làn sút / bọc lót:** số cầu thủ VISIBLE nằm trong
  hành lang trực tiếp từ người có khả năng sút tới cầu môn mình, hoặc sát
  hành lang đó ở vị trí bọc lót.

Bằng chứng đo được (P2-3):
- RD-(a) / RD-(b) của City tại thời điểm sút của cả 4 bàn = BLANK
  (camera broadcast crop vào final-third trong ~5–15 s cuối mỗi pha,
  cầu thủ City phía sau bóng ngoài frame; ngoài frame = UNKNOWN).
- Cửa sổ đo được duy nhất ở mức chặt: peak 1380 (Liverpool tấn công cầu
  môn City), RD-(a) ~3–4, RD-(b) ~2–3 — nhưng đó là số ở thời điểm
  PRESENCE, không phải thời điểm sút, vì sau đó không có cú sút nào.
- Rest defence của City dưới áp lực sút thật = 0 ca đo được trong toàn
  hạng mục P2-3.
- Bài học phương pháp: số đông goal-side ≠ có cover ở làn sút.
  Liverpool ở bàn 1: ≥8 áo đỏ + GK nhưng 0 người ở làn sút tại thời
  điểm sút (vòng 02). City ở peak 1380: ~3–4 goal-side và ~2–3 người
  trong làn ở thời điểm presence. Hai số này khác mức đo (shot-instant
  vs presence) nên không xếp hạng hai đội — nhưng chúng cùng chứng minh
  một số duy nhất sẽ che giấu lỗi ở làn sút.
- Shape phòng ngự duy nhất đọc được của City là goal-side containment
  rải (dàn rải quanh arc / vùng cấm, có người trong làn sút, không có
  bước lao ra tắc bóng tập thể), không phải compact block kín, không
  phải pressing swarm (P2-3 §3, peak 1380).

### 4.5 Khi nào jockey, khi nào áp vào, khi nào lùi về giữ khối

| Tình huống | Mode | Nguồn |
|---|---|---|
| Carrier chưa lộ bóng, còn che bóng tốt | Jockey / back-pressure — chờ sai lầm | P2-4 §5.2 (T2); pass3-C4 |
| Carrier lộ bóng (chạm dài, quay lưng, hết đường) | Áp vào / tắc bóng | Suy từ T2: bước tiếp theo mà back-pressure chuẩn bị là TACKLE khi carrier lộ bóng — nhưng khoảnh khắc này chưa quan sát được trong C4 (cắt cảnh), nên trigger "lộ bóng" vẫn BLANK ở mức đo |
| Đối phương tiến lên, approach không thành press | Lùi về goal-side giữ shape | P2-4 T1 (f1504–f1508): lý do = đổi vùng + press không nổ |
| Đối thủ triển khai thành công qua tuyến pressing | Lùi về kèm khu vực 4-4-2 | PR-4, file 88 |
| Bóng ở final-third / gần arc, đối phương probing | Goal-side shape + T3 khép nhẹ, không press-out | P2-4 f638, f4712, f904–f905 |
| Bóng đổi vùng (phải → giữa) ở giữa sân | Vẫn containment, không bật press (trong ngữ cảnh W1) | P2-4 neg300 / vòng 05 — chỉ loại trừ cho ngữ cảnh đó, không loại trừ toàn trận |
| Người lùi sâu nhận bóng ở giữa sân | Vẫn containment, không bật press (trong ngữ cảnh W1) | P2-4 neg300 / vòng 05 — chỉ loại trừ cho ngữ cảnh đó |

**Số đo thật để hiệu chuẩn (không phải tham số chốt):** thật hay jockey
41% episode (vận tốc đóng 0,16 m/s); engine hút hậu vệ về phía bóng
gấp 2,6 lần (38% quãng đường trong bán kính press so với thật 14,8%);
thật giữ shape ngoài 25 m. Engine cần giảm tỉ lệ "lao vào bóng" và tăng
tỉ lệ jockey / giữ shape, nhưng ngưỡng chính xác (bao nhiêu % jockey là
đủ, bán kính press bao nhiêu mét) vẫn BLANK — cần đo từ tracking thật
trước khi khóa.

---

## 5. Dạng tính toán engine cần có (đặc tả, không viết code)

### 5.1 Target mỗi tick

Mỗi tick, mỗi cầu thủ không bóng có một target position, là hàm của:

```
target = f(
  vị trí carrier,
  vị trí bóng,
  phase của đội mình (file 87: mỗi đội đọc state của chính mình),
  role của cầu thủ trong phase đó (file 52: position × role),
  shape của đội trong phase đó (file 55: Shape(phase)),
  vị trí đối phương gần nhất (presser / marker),
  vị trí đồng đội gần nhất (để giữ khoảng cách tối thiểu),
  trạng thái tỉ số + thời gian còn lại (chỉ dùng khi đủ điều kiện file 87 §7 nhóm 5)
)
```

- Target phải được tính lại mỗi tick, không phải một lần khi nhận bóng
  rồi giữ nguyên — đó chính là lỗi anchor-target (chờ bóng tới rồi mới tính).
- Carrier di chuyển thì target của mọi cầu thủ không bóng phải cập nhật
  theo — carrier là tín hiệu, không phải nền.
- Khi carrier đổi (chuyền / mất bóng / đoạt bóng), mọi target phải tính
  lại từ carrier mới — không giữ target cũ của carrier cũ.

### 5.2 Các mode di chuyển

Mỗi cầu thủ không bóng ở mỗi tick mang đúng một mode (không mang hai
mode cùng lúc; mode đổi thì ghi lý do theo file 87 §7):

| Mode | Ý nghĩa | Khi nào dùng |
|---|---|---|
| SUPPORT | Di chuyển tới vị trí tạo tam giác chuyền quanh carrier | Build-up / progression, khi carrier bị áp sát |
| RUN_IN_BEHIND | Chạy chiều sâu sau lưng hàng thủ (thường chạy chéo) | Progression / final-third, sau eye contact (C3) |
| HOLD_WIDTH | Giữ biên, giãn đội hình đối phương | Mọi phase tấn công, khi bóng ở phía đối diện |
| PIN | Đứng ghim hậu vệ đối phương, mở khoảng trống sau lưng họ | Final-third (B3, B4) |
| LATE_RUN | Từ tuyến dưới băng lên vào khoảng trống phía sau | Final-third, sau khi tiền đạo lùi giữ bóng (B5) |
| THIRD_MAN | Chạy vượt tuyến sau khi bóng qua trung gian | Build-up, khi người nhận trực tiếp bị kèm (A5) |
| COVER | Đứng sau presser đồng đội, bọc lót | Mọi phase phòng ngự |
| JOCKEY | Lùi theo carrier đối phương, giữ khoảng cách | Phòng ngự 1v1, khi carrier chưa lộ bóng |
| BACK_PRESSURE | Bám sau lưng / bên carrier đối phương | Phòng ngự 1v1, khi carrier quay lưng / che bóng (T2) |
| CONTAIN | Giữ shape goal-side, dịch thành khối theo bóng | Phòng ngự tổ chức, khi đối phương giữ bóng ở giữa sân |
| TRACK_BACK | Chạy chậm về giữ shape, thân hướng về phía bóng | Sau mất bóng, khi chưa tổ chức lại (L2-5) |
| RECYCLE | Lùi / dạt ra để nhận bóng recycle khi đợt tấn công bế tắc | Final-third → giữa sân (vòng 06 W7: probing → POSSESSION RECYCLE khi vùng bóng về giữa sân — ứng viên, vẫn chờ ba quyết) |
| REST_DEFENCE | Giữ vị trí phía sau bóng, giữ RD-(a) + RD-(b) | Mọi phase tấn công (D5) |

### 5.3 Ràng buộc (constraints) — áp cho mọi mode

1. **Không việt vị.** Runner in behind chạy chéo để tránh việt vị (C3).
   Engine phải kiểm tra việt vị trước khi cho runner chạy — chạy vào
   vị trí việt vị thì mode đó vô hiệu.
2. **Giữ khoảng cách tối thiểu với đồng đội.** Hai cầu thủ không bóng
   không được chạy vào cùng một điểm / cùng một lane. Nếu hai target
   trùng nhau, một người đổi mode (ví dụ: một người RUN_IN_BEHIND,
   người kia HOLD_WIDTH).
3. **Rest defence tối thiểu phía sau bóng.** Mọi lúc tấn công, phải có
   đủ người phía sau bóng giữ RD-(a) + RD-(b). Số người tối thiểu cho
   từng shape vẫn BLANK, trừ D5 (3 CB khi tấn công vòng cấm). Engine
   không được dâng toàn đội lên mà không giữ rest defence — W-1 là
   cảnh báo cho cấu trúc này (chỉ còn 1 pivot trước hàng thủ → thủng
   lưới từ trả ngược).
4. **Không chạy vào lane sút của đồng đội.** Cầu thủ không bóng không
   được đứng trong hành lang sút của carrier / shooter — RD-(b) là của
   phía phòng ngự, nhưng phía tấn công cũng phải tránh chắn lane sút
   của chính mình. (Ràng buộc này là suy luận từ định nghĩa RD-(b),
   chưa có dossier nào đo trực tiếp — ghi rõ là suy luận, không phải
   bằng chứng.)
5. **Không chạy vào lane chuyền của third man.** Support gần không được
   đứng chắn đường chuyền từ carrier tới third man (A5).
6. **Presser không được rời shape để lao vào bóng khi chưa có trigger.**
   Press-out / swarm = 0 ca trong trận City–Liverpool — engine sinh
   press-out mà không có trigger đo được thì đó là hành vi giả định,
   phải ghi rõ (P2-4 §5.5).

### 5.4 Thứ tự ưu tiên khi hai nhu cầu xung đột

Khi một cầu thủ có hai nhu cầu di chuyển xung đột nhau, ưu tiên theo
thứ tự sau (thứ tự này là đề xuất của spec, chưa có dossier nào đo
thứ tự ưu tiên — ghi rõ là đề xuất, cần đo từ trận thật trước khi khóa):

1. Rest defence tối thiểu (không được phá rest defence để chạy lên).
2. Không việt vị (không được chạy vào vị trí việt vị).
3. Bọc lót cho presser đồng đội (cover trước khi lao lên).
4. Tạo option chuyền cho carrier (support / third man).
5. Chạy chiều sâu / pin / late run (tạo khoảng trống và cơ hội).
6. Giữ width (giãn đội hình đối phương).
7. Recycle (khi đợt tấn công bế tắc).

Ví dụ xung đột: một hậu vệ biên vừa có thể HOLD_WIDTH ở biên cao,
vừa phải về REST_DEFENCE — ưu tiên rest defence (1) thắng width (6).
Một tiền vệ vừa có thể LATE_RUN vào box, vừa phải COVER cho pivot —
ưu tiên cover (3) thắng late run (5).

### 5.5 Ba hướng độc lập và các trạng thái chuyển động còn thiếu

Engine hiện tại chưa có (theo movement-mu-bou):
- Hướng thân tách khỏi hướng di chuyển và hướng đầu (3 hướng độc lập).
- Trạng thái plant / đổ người / trượt / nằm / đứng dậy (chuỗi slide).
- Trạng thái mất thăng bằng + hồi phục 1–2 nhịp (G2-A).
- Deceleration khi áp sát (OP-1, OP-3).
- Backpedal (lùi, mặt hướng bóng, tốc độ chậm, không dive được ngay — G3-A).
- Lateral shuffle (bước ngang, mặt hướng bóng — L2-3 GK, L2-4 wall, OP-3 containment).
- GK dive / set / shuffle / retreat (G2-B, L2-3, G3-A).
- Biểu hiện fatigue qua locomotion (tỉ lệ đi bộ tăng cuối trận, shape giãn — L2-7).
- Va chạm vai-kề-vai / tì đè như một trạng thái tiếp xúc liên tục (OP-2).
- Quay đầu quét độc lập với thân — head scanning (OP-4, L2-4).

Spec này không đặc tả pose / animation cho các trạng thái trên (pose làm
sau, theo lệnh ba 2026-11-03: receiver movement trước, pose sau). Spec
này chỉ yêu cầu engine có các trạng thái đó ở mức logic di chuyển
(có/không, khi nào vào, khi nào ra, mất bao nhiêu tick) — pose là việc
của chat UI / model sau này.

---

## 6. Tiêu chí nghiệm thu đo được (validation)

Mọi tiêu chí dưới đây đều đo được từ event log / tracking, không đo bằng
cảm nhận. Mục tiêu số là mục tiêu đo, không phải cam kết — engine đạt
hay không đạt thì báo đúng số đo, không làm tròn lên mục tiêu.

| # | Tiêu chí | Cách đo | Mục tiêu (để đo, không phải cam kết) | Nguồn mục tiêu |
|---|---|---|---|---|
| V1 | % cầu thủ đứng yên theo phase | Số tick đứng yên / tổng tick, tách theo phase (build-up, progression, final-third, transition, defence) | Gần số thật 7,5% (hiện engine 45,0%) | Đo tracking thật vs engine (ba cung cấp) |
| V2 | % receiver đứng yên | Số tick receiver đứng yên / tổng tick receiver, tách theo phase | Gần số thật 17,1% (hiện engine 59,4%; sau L5c 24,6%) | Đo tracking thật vs engine; L5c |
| V3 | Tam giác hỗ trợ quanh carrier có tồn tại không | Mỗi tick carrier có bóng: đếm số đồng đội trong tam giác hỗ trợ (1 support gần + 1 option xa + 1 third man) — có / không, theo phase | Có tam giác ở đa số tick build-up / progression (tỉ lệ cụ thể BLANK — cần đo từ trận thật trước khi chốt ngưỡng) | A4 (file 76) — tam giác chuyền |
| V4 | Rest defence RD-(a) + RD-(b) tại thời điểm sút | Ghi 2 số RD-(a) goal-side visible + RD-(b) lane cover tại mỗi cú sút của đối phương (đo từ góc rộng / tactical cam) | RD-(a) ≥ 3 và RD-(b) ≥ 2 ở thời điểm presence (số duy nhất đo được: peak 1380, RD-(a) ~3–4, RD-(b) ~2–3) — ngưỡng chốt vẫn BLANK, cần đo thêm | P2-3 (peak 1380) |
| V5 | % episode jockey vs lao vào | Số episode hậu vệ jockey (lùi theo carrier) / tổng episode phòng ngự 1v1; số episode lao vào tắc ngay / tổng episode | Tỉ lệ jockey gần số thật 41% episode (vận tốc đóng 0,16 m/s) | Đo tracking thật |
| V6 | Tỉ lệ quãng đường trong bán kính press | Quãng đường hậu vệ di chuyển trong bán kính press / tổng quãng đường di chuyển | Gần số thật 14,8% (hiện engine 38%, gấp 2,6 lần) | Đo tracking thật vs engine |
| V7 | Số lần chạy chiều sâu sau eye contact | Đếm số lần runner chạy in behind trong vòng N tick sau eye contact với người chuyền (N = BLANK — cần đo) | Có chạy sau eye contact (hiện tại BLANK — chưa đo trong engine) | C3 (file 77) |
| V8 | Số lần pin thành công | Đếm số lần hậu vệ đối phương không rời khỏi pin trong suốt đợt tấn công (pin kỳ vọng: hậu vệ không rời — file 54: cờ chỉ gắn khi có kỳ vọng) | Có pin đo được (hiện tại BLANK) | B3 (file 80), B4 (file 83) |
| V9 | Số lần third man nhận bóng sau tuyến pressing | Đếm số lần third man nhận bóng ở phía sau tuyến pressing sau khi bóng qua trung gian | Có third man đo được (hiện tại BLANK) | A5 (file 85) |
| V10 | Số lần counter-press đoạt lại bóng trong cửa sổ transition | Đếm số lần đoạt lại bóng trong 5 giây (file 61) / 10 giây (lỗ hổng 5) sau mất bóng — ghi rõ đang dùng cửa sổ nào | Có counter-press đo được (hiện tại BLANK — GP-1 thiếu cự ly và cửa sổ thời gian) | GP-1 (file 89), file 61 |
| V11 | Số lần press-out / swarm sinh ra ngoài mẫu trận thật | Đếm số lần engine sinh T5 / T6 trong một trận; đối chiếu với 0 ca trong trận City–Liverpool | Engine phải ghi rõ T5 / T6 sinh ra là hành vi giả định, không phải học từ trận thật, cho tới khi có ca dương | P2-4 §5.5 |
| V12 | Shape giữ ngoài 25 m | Khoảng cách đội hình (spread) khi không bóng — đo từ tracking | Giữ shape ngoài 25 m như trận thật (ngưỡng chốt BLANK — cần đo thêm) | Đo tracking thật |

**Cách chạy validation (đề xuất, chưa phải quy trình chốt):**
- Chạy engine trên cùng một fixture (ví dụ MU–Arsenal, seed 42 / 1 / 2
  như các lần đo trước) và đo V1–V12 trên cùng một bộ tick.
- So sánh với số thật ở cột "Nguồn mục tiêu" — không so với số của một
  trận khác, không so với cảm nhận.
- Mỗi tiêu chí báo đúng số đo + phase + mẫu số (file 62: stat phải có
  mẫu số đúng, nguồn, kỳ vọng đối chiếu; thiếu thì BLANK).

---

## 7. Danh mục BLANK — những gì spec này KHÔNG chốt

Engine KHÔNG được bịa các mục dưới đây. Cần đo từ video thật / tracking
thật trước khi khóa tham số. Danh mục này là một phần của spec, không
phải phụ lục bỏ qua được.

### 7.1 Cự ly và tốc độ (mét, m/s)

- Mọi cự ly mét cho từng vai trò (support gần cách carrier bao xa, runner
  bắt đầu chạy từ bao xa, width đứng cách biên bao xa, cover đứng sau
  presser bao xa, rest defence đứng cách cầu môn bao xa) — BLANK.
- Mọi tốc độ m/s (tốc độ chạy chiều sâu, tốc độ jockey, tốc độ tracking
  back, tốc độ recycle) — BLANK. Ngoại trừ: vận tốc đóng khi jockey
  0,16 m/s là số đo tracking thật (§1.4), không phải tham số chốt.
- Bán kính press (bao nhiêu mét thì tính là "trong bán kính press") — BLANK.
  Chỉ biết tỉ lệ quãng đường trong bán kính press: thật 14,8%, engine 38%.
- Ngưỡng 5 m cho coordinated press (file 34) — ở 360p/1fps không đo được
  mét, P2-4 giữ ở mức định tính cho tới khi có nguồn đo mét.
- Khoảng cách giữ shape ngoài 25 m — là mô tả từ đo tracking, chưa phải
  ngưỡng chốt.

### 7.2 Ngưỡng trigger chính xác

- Ngưỡng trigger cho mọi loại pressing (T1–T6) — BLANK toàn bộ (P2-4 §9.1:
  không cửa sổ nào cho thấy một pha press BẮT ĐẦU).
- Trigger "lộ bóng" để presser chuyển từ jockey sang tắc bóng — BLANK
  ở mức đo (C4 cắt cảnh trước khi khoảnh khắc này xảy ra).
- Trigger switch sau restart (ném biên nhanh / dài, phát bóng ngắn / dài)
  — BLANK (file 87 §3).
- Trigger eye contact cho C3 (bao xa, bao lâu nhìn nhau thì tính) — BLANK.
- Trigger cho LB-4 (chỉ có claim "đối thủ tổ chức low block", không có
  cơ chế) — BLANK.
- Ngưỡng tỉ số + thời gian cho nhóm 5 file 87 §7 ("đủ số bàn" là bao
  nhiêu bàn + còn bao nhiêu phút) — BLANK; ví dụ 4-0 hiệp hai / 3-0
  phút 80 là ví dụ, không phải ngưỡng cứng.

### 7.3 Số người tối thiểu cho từng cơ chế

- Số người tối thiểu cho rest defence ở từng shape (3-2-5, 2-2-6, 4-4-2)
  — BLANK, trừ D5 (3 CB khi tấn công vòng cấm — file 79).
- Số người tối thiểu cho tam giác hỗ trợ (V3) — BLANK (chỉ biết "tam giác"
  là 3 người theo tên gọi, không có số đo).
- Số người tối thiểu cho counter-pressing (GP-1 có 6 người, nhưng cự ly
  và cửa sổ thời gian thiếu — file 86 lỗ hổng 2).
- Số người tối thiểu cho pressing cao liên tục cả trận — BLANK (file 86
  lỗ hổng 6; chỉ có D4 / PR-2 ở pha phát bóng lên).
- Số người vào box cho B1 ("4–5 người" từ file 73 + file 75, không có
  số chốt cho từng tình huống).

### 7.4 Mọi con số từ dossier mức mô tả / chưa có transcript

- CA-1 (file 116): số người, cự ly, trigger chính xác — BLANK (chưa đọc
  transcript; chỉ có mô tả + chương video).
- LB-4 (file 119): di chuyển / chuyền / vị trí / thứ tự — BLANK hoàn toàn
  (mức claim trong mô tả).
- LB-5 (file 120): pha xoay nào, tạt từ đâu, hiệu quả ra sao — BLANK
  (chưa có transcript; không tỉ số, không thông số).
- LB-3 (file 97): shape số theo phase, tên đối thủ, kết quả trận — BLANK.
- File 117: hai chương "Finding The Breakthrough" và "Nagelsmann's
  Tactical Fix" có thể chứa cơ chế phá low block, nhưng nội dung chi tiết
  BLANK vì chưa đọc transcript — không ghi thành pattern, không đưa vào spec.

### 7.5 Những gì spec này không bao gồm

- Pose / animation cho các trạng thái chuyển động (§5.5) — làm sau,
  theo lệnh ba 2026-11-03 (receiver movement trước, pose sau).
- Set piece shapes chi tiết (phạt góc tấn công / phòng ngự, đá phạt trực
  tiếp sút, ném biên tấn công) — BLANK (file 86 lỗ hổng 4).
- Duty layer (file 52: duty defend / support / attack cho từng role)
  — chưa build, spec này không đặc tả duty.
- Bảng chuyển state đầy đủ và danh sách state đối tác cho từng state
  (file 87 §2: BLANK).
- Thứ tự ưu tiên §5.4 là đề xuất của spec, chưa có dossier nào đo —
  cần đo từ trận thật trước khi khóa.

---

## 8. Trạng thái và bàn giao

- ☐ Not done.
- PROVISIONAL — mọi pattern trong spec này đều PROVISIONAL, single-source
  trừ khi ghi rõ có thêm nguồn (B1: file 73 + file 75; C6: file 80 +
  file 83; F3: file 83 + file 77 — các pattern này không nằm trong bảng
  §3 vì là khung mô tả / vai trò, không phải cơ chế chạy chỗ; ghi rõ ở
  đây để khỏi mất dấu).
- Chưa qua LAP-10X, chưa qua QC độc lập, chưa được ba duyệt.
- Việc implement thuộc chat Hệ thống (engine). Chat Chiến thuật không sửa
  code, không sửa dossier cũ, không sửa file 86.
- Khi chat Hệ thống implement, mỗi cơ chế phải ghi rõ trong code / test:
  nguồn file nào, trạng thái PROVISIONAL, và tham số nào là BLANK
  (chưa khóa) theo §7. Tham số BLANK không được thay bằng số bịa để
  cho test chạy qua — test thiếu tham số thì ghi BLANK, không ghi pass
  bằng số giả.
- Câu hỏi chuyển ba (không tự quyết trong spec này):
  1. Có mở clip liên tục để tìm nguyên nhân trigger pressing (T1–T6)
     không? (P2-4 §10 Q1 — 1fps/360p đủ đếm hành vi, không đủ thấy
     tín hiệu khởi phát.)
  2. T5 / T6 có đưa vào engine dưới dạng hành vi giả định không, hay chờ
     ca dương từ trận khác? (P2-4 §10 Q2.)
  3. Ngưỡng 5 m của file 34 có giữ không, hay đổi sang ngưỡng định tính
     (số frame + số người + hướng)? (P2-4 §10 Q3.)
  4. Thứ tự ưu tiên §5.4 có chốt như đề xuất không, hay cần đo từ trận
     thật trước?
  5. Cửa sổ transition dùng 5 giây (file 61) hay 10 giây (lỗ hổng 5) khi
     đo V10?

---

## Nguồn

- File 86-pattern-index.md (mục A–U; pattern A1–A6, B1–B5, C1–C7, D1–D5,
  E1–E3, F1–F3, LB-1–LB-5, PR-1–PR-4, GP-1–GP-2, TR-1, LD-1, CA-1, W-1;
  lỗ hổng 1–6 vẫn mở sau ngày 07/11).
- File 55-phase-shapes.md (Shape(phase), hàng 6 phân rã 2-2-2 / 3-3 / 4-2 / 2-4).
- File 52-position-vs-role.md (position ≠ role; expected = position base + role boost).
- File 53-liberation.md (gánh theo tình huống, không cộng dồn).
- File 54-action-flags.md (cờ chỉ có nghĩa khi có expectation + outcome).
- File 61-pass-classes.md (một chuyền = một class; cửa sổ transition 150 tick = 5 giây, PROVISIONAL).
- File 87-phase-state-law.md (Luật 1, Luật 2, §7 lý do chuyển phase).
- analysis/movement-mu-bou.md (OP-1–OP-5, G1-A–G3-A, L2-1–L2-8; 3 hướng độc lập; các trạng thái chuyển động còn thiếu).
- cycles/cycle-city-liv-pass2-2026-11-03/tactics/tactics-pass2-P2-3.md (RD-(a) / RD-(b), peak 1380).
- cycles/cycle-city-liv-pass2-2026-11-03/tactics/tactics-pass2-P2-4.md (catalog T1–T6, N1–N3, cửa sổ âm tính, §10 câu hỏi).
- cycles/cycle-city-liv-pass3-2026-11-04/tactics/tactics-pass3-C4.md (carrier #22 giữ bóng bằng thân người, nhịp trống UNKNOWN).
- Số đo bối cảnh §1.4: đo tracking thật và đo engine do ba / chat Hệ thống cung cấp (đứng yên 45,0% vs 7,5%; receiver 59,4% vs 17,1%; L5c 24,6%; pressing 16,0 vs 17,8 lần/phút; jockey 41%, 0,16 m/s; hút về bóng gấp 2,6 lần, 38% vs 14,8%; shape ngoài 25 m).
