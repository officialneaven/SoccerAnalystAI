# Vòng 2 — Perception / Scan Intelligence (Q&A nguyên văn)

- Hỏi ngày 2026-11-08 ~08:23–08:25 +07, trong chat mới "Viết giả lập bóng đá 2D (1)" — https://chatgpt.com/c/6aefcc6b-33ec-83ec-abbf-f916ccc832b8 (tiếp mạch vòng 1). Tài khoản: Tran Anh Tu, gói Free. ChatGPT trả lời xong trong 29 giây; đoạn chat không báo đầy ngữ cảnh.
- Trạng thái: giả thuyết PROVISIONAL — chưa kiểm chứng bằng code/số đo thì không đưa vào engine.

---

## CÂU HỎI (nguyên văn đã gửi)

Vòng 2: perception / scan. Engine tao hiện tại có 3 đặc điểm đo được, và tao nghi chúng là một phần nguyên nhân cầu thủ đứng yên:

- Decide chỉ chạy mỗi 90 tick = 3s; giữa 2 lần decide, cầu thủ không có run sống thì drift về điểm neo hoặc đứng yên. Run hết cap 10m là mất run. Đứng yên dài trung bình 18,2s; có lúc 21/22 cầu thủ đứng yên cùng lúc; ngay ở phase tấn công có tổ chức (organised_attack) vẫn 50,2% cầu thủ đứng yên.
- Receiver static 20,7% (tức 1/5 lần nhận bóng, người nhận đứng yên tại chỗ khi bóng tới — thật là 17,1%, nhưng engine còn tệ ở chỗ receiver displacement median ~5,2m trong khi thật ~2,3m: người nhận chạy quá xa so với thật).
- Không có model quét sân (scan): cầu thủ không có khái niệm "vừa nhìn thấy gì, nhớ được bao lâu". Hàng thủ + thủ môn thậm chí không có run model (đứng yên 57,5% / 71,1%).

CÂU HỎI:
1. Trong bóng đá thật, cầu thủ quét sân (scan) bao lâu một lần, tầm nhìn bao nhiêu độ, và "trí nhớ" về vị trí đồng đội/đối thủ/bóng kéo dài bao lâu sau một lần quét? Có khác nhau giữa vị trí (trung vệ vs tiền vệ vs tiền đạo) và giữa lúc có bóng/không bóng không?
2. Với số đo trên, mày thiết kế perception như thế nào cho engine 30Hz của tao: scan là event rời rạc (mỗi N tick quét 1 lần) hay continuous với FOV + occlusion? Memory decay ra sao — thông tin cũ bao lâu thì thành BLANK và cầu thủ phải quét lại?
3. Cơ chế nào nối perception với việc đứng yên: cầu thủ "không biết phải chạy đi đâu" thì đứng — vậy quyết định chạy chỗ nên dựa trên thông tin quét được gần nhất, hay dựa trên "bản đồ mental" đã lưu? Và làm sao để cầu thủ KHÔNG đứng chôn chân 18s chỉ vì chưa tới lượt decide — có cần decide bất đồng bộ theo từng cầu thủ (mỗi người có clock riêng) thay vì decide đồng loạt mỗi 3s không?
4. Receiver static: người nhận nên bắt đầu di chuyển TRƯỚC khi bóng rời chân (dựa trên dự đoán đường chuyền) hay CHỈ sau khi thấy bóng bay? Trong dữ liệu thật, receiver displacement median chỉ 2,3m — điều đó nói lên điều gì về thời điểm bắt đầu chạy của người nhận?

---

## TRẢ LỜI (nguyên văn)

Vòng 2 — Perception / Scan Intelligence

Tôi chốt trước một nhận định: đứng yên 18,2 giây không đơn thuần là lỗi Movement Engine. Đây có thể là lỗi kiến trúc giữa Perception → Decision → Intent → Movement.

Hiện tại engine của bạn có ba vấn đề liên kết với nhau:

Decision starvation: cầu thủ phải chờ tối đa gần 3 giây mới có quyết định chiến thuật mới; nếu run hết cap 10m trước đó thì không còn hành động tiếp theo.

Perception starvation: cầu thủ không có mô hình cập nhật nhận thức về đồng đội, đối thủ, bóng và không gian.

Intent starvation: khi không có run, engine không có cơ chế tự tìm hành động hỗ trợ tiếp theo, nên drift về anchor hoặc đứng yên.

Tôi không đề xuất chỉ tăng tần suất decide. Cần tạo một hệ thống perception độc lập, có trí nhớ, độ tin cậy, tầm nhìn và cơ chế kích hoạt quyết định.

Một nguyên tắc quan trọng: cầu thủ bóng đá không cần nhìn thấy toàn bộ sân liên tục mới có thể chơi tốt. Họ kết hợp quan sát trực tiếp, thông tin vừa quan sát, dự đoán chuyển động và kiến thức chiến thuật đã tích lũy.

### 1. Cầu thủ thật scan bao lâu một lần?

Có dữ liệu nghiên cứu thực nghiệm, nhưng phải phân biệt ba thứ: tần suất scan, thời lượng một lần scan và góc nhìn. Không có một con số duy nhất áp dụng cho mọi cầu thủ.

#### 1.1. Những con số có thể dùng làm benchmark

Một nghiên cứu trên 27 cầu thủ chuyên nghiệp thuộc một CLB Premier League, theo dõi 21 trận và 9.574 lần cầu thủ có bóng, ghi nhận:

Trung bình 3 lần scan trong 10 giây trước khi nhận bóng.

Tần suất trung bình 0,44 scan/giây, tương đương khoảng một lần mỗi 2,27 giây.

Tiền vệ trung tâm scan nhiều nhất; tiền đạo scan ít nhất.

Trung vệ cũng thuộc nhóm scan nhiều.

Scan giảm khi đối thủ gây áp lực rất sát, khi cầu thủ đứng ở biên hoặc ở gần khung thành đối phương.

Một nghiên cứu eye-tracking trong trận 11v11 trên bốn tiền vệ elite đo được:

Thời lượng scan trung bình 0,397 giây; Median 0,34 giây; 90,3% số lần scan 0,02–0,66 giây; Scan khi bóng đang bay 0,443 giây; Scan khi cầu thủ đang kiểm soát bóng 0,346 giây.

Điều thú vị là scan trong lúc bóng đang di chuyển giữa hai cầu thủ dài hơn scan khi cầu thủ đang kiểm soát bóng.

Nghiên cứu mới hơn năm 2026 trên các cầu thủ nữ U19 elite cho kết quả khác theo ngữ cảnh:

Trước khi nhận bóng: 0,27 scan/giây. Trong thời gian kiểm soát bóng: 0,61 scan/giây. Thời gian kiểm soát bóng trung bình trong mẫu: 1,62 giây.

Nghiên cứu này cũng tìm thấy mối liên hệ giữa scan trong lúc có bóng và xác suất chuyền thành công, nhưng không tìm thấy mối liên hệ có ý nghĩa thống kê tương tự cho scan trước khi nhận bóng. Đây là mẫu nữ U19, không nên áp nguyên xi vào cầu thủ nam chuyên nghiệp.

Kết luận cho engine: Một scan không phải hành động diễn ra mỗi 3 giây theo clock quyết định. Nó là một hoạt động perception ngắn, lặp lại theo nhu cầu thông tin và tình huống.

#### 1.2. Khác biệt theo vị trí

Tôi đề xuất dùng thứ tự ưu tiên scan sau, dựa trên xu hướng nghiên cứu và đặc điểm nhiệm vụ vị trí:

CM / DM: Rất cao — Bóng, áp lực từ nhiều hướng, tuyến chuyền, khoảng trống.
CB: Cao — Đọc tiền đạo, hàng thủ, bóng phía trước và sau lưng.
FB / WB: Trung bình–cao — Winger đối phương, bóng, khoảng trống phía sau, hỗ trợ biên.
Winger: Trung bình — Hậu vệ trực tiếp, khoảng trống phía trước, hỗ trợ gần.
ST: Trung bình–thấp về tần suất trung bình — Quan sát trung vệ, thủ môn, đường chuyền và thời điểm chạy.

Đây là mức ưu tiên tương đối, không phải định luật. Một tiền đạo chuẩn bị nhận bóng quay lưng với khung thành có thể cần scan nhiều hơn một tiền vệ đang không bị áp lực.

Đặc biệt, không được kết luận tiền đạo scan ít nghĩa là tiền đạo ít nhận thức. Họ có thể sử dụng nhiều thông tin từ quan sát trước đó, tư thế cơ thể và tầm nhìn ngoại vi.

#### 1.3. Khác biệt giữa có bóng và không bóng

Tôi chia thành bốn tình huống:

Không bóng, chuẩn bị nhận bóng: Scan trước để biết áp lực và hướng thoát.
Bóng đang bay đến mình: Scan/điều chỉnh nhanh, nhưng phải ưu tiên theo dõi bóng khi cần.
Đang giữ bóng: Scan nhanh, có thể xen giữa các lần chạm.
Không liên quan trực tiếp đến bóng: Scan theo nhiệm vụ chiến thuật, không phải liên tục nhìn bóng.

Một phát hiện đáng chú ý: trong nghiên cứu eye-tracking, điểm kết thúc của scan là phần thu thập thông tin phong phú nhất; người chơi thường thấy nhiều đối thủ hơn đồng đội trong khung hình scan.

Điều đó gợi ý rằng scan không chỉ là quay đầu ngẫu nhiên. Nó có mục tiêu: phát hiện áp lực, đối thủ, khoảng trống và phương án hành động.

#### 1.4. FOV và trí nhớ: đâu là dữ liệu thật, đâu là giả định mô phỏng?

Ở đây cần trung thực: các nghiên cứu trên đo head movement, scan duration và thông tin xuất hiện trong video frame; chúng không xác lập một con số phổ quát cho góc FOV hay thời gian trí nhớ vị trí của cầu thủ.

Vì vậy, tôi không muốn đưa ra kiểu khẳng định "cầu thủ nhìn 180° và nhớ đối thủ 5 giây" như thể đó là số đo khoa học.

Ta nên mô hình hóa ba tầng:

Foveal: vùng nhìn trực tiếp, độ chính xác cao.
Peripheral: vùng ngoại vi, phát hiện chuyển động và hiện diện nhưng định vị kém chính xác.
Mental map: thông tin đã quan sát và dự đoán, tiếp tục tồn tại sau khi đối tượng ra khỏi tầm nhìn.

Đề xuất khởi tạo cho simulator:

Foveal ±5°: Nhìn tập trung.
Functional vision ±60°: Định vị và nhận dạng tương đối.
Peripheral awareness mở rộng đến ±100°: Phát hiện hiện diện/chuyển động, độ chính xác thấp.

Các góc này là tham số mô phỏng đề xuất, không phải kết quả đo scanning của các nghiên cứu nói trên. Góc thực tế còn phụ thuộc hướng đầu, hướng mắt, tư thế thân người và việc cầu thủ đang theo dõi bóng.

### 2. Thiết kế Perception cho engine 30Hz

CHỐT: Event-driven scan + continuous peripheral perception + persistent mental map

Không chọn scan thuần rời rạc. Cũng không chọn perception toàn diện mỗi tick cho mọi cầu thủ.

Tôi chọn mô hình lai:

Scan là một event rời rạc.
Peripheral awareness được cập nhật liên tục ở mức nhẹ.
Mental map được duy trì và suy giảm độ tin cậy theo thời gian.
Các sự kiện quan trọng kích hoạt perception ngay lập tức.

#### 2.1. Phân biệt ba hệ thống

A. Active Scan: Quay đầu / thay đổi hướng nhìn để thu thập thông tin mới.
B. Peripheral Perception: Nhận biết sự hiện diện và chuyển động trong vùng ngoại vi mà không cần một lần scan mới.
C. Mental Map: Lưu thông tin đã biết, dự đoán vị trí tiếp theo và độ tin cậy của từng đối tượng.

Nếu chỉ có A, cầu thủ sẽ giống robot quay đầu theo chu kỳ.
Nếu chỉ có B, cầu thủ sẽ biết quá nhiều và gần như có tầm nhìn 360°.
Nếu chỉ có C, cầu thủ sẽ ra quyết định dựa trên dữ liệu cũ và không phát hiện được thay đổi bất ngờ.
Cần cả ba.

#### 2.2. Scan scheduler: mỗi cầu thủ có clock riêng

Tôi đề xuất các khoảng khởi tạo như sau. Đây là tuning range ban đầu cho engine, không phải số liệu đo trực tiếp từ nghiên cứu.

CM / DM: 1,2–2,2s
CB: 1,5–2,5s
FB / WB: 1,7–2,8s
Winger: 2,0–3,2s
ST: 2,2–3,5s
GK: 1,0–2,5s tùy pha bóng

Tại 30Hz: 1 giây = 30 ticks; 2 giây = 60 ticks; 3 giây = 90 ticks.

Như vậy, clock scan độc lập hoàn toàn với clock strategic decision 90 ticks.

Không được ép tất cả cầu thủ scan đúng một nhịp, vì sẽ tạo ra hiện tượng cả đội quay đầu đồng thời.

Điều chỉnh theo ngữ cảnh:
scanInterval = baseInterval * pressureModifier * roleModifier * fatigueModifier * taskModifier

Ví dụ:
Đối thủ áp sát: giảm khả năng thực hiện scan dài; tăng nhu cầu thông tin ngắn và quyết định trực tiếp.
Bóng đang bay: ưu tiên theo dõi bóng, không quay đầu liên tục.
Chuẩn bị nhận bóng: tăng scan trước reception.
Cầu thủ vừa scan một hướng: lần scan sau ưu tiên hướng còn thiếu thông tin.
Cầu thủ đang tranh chấp: hạn chế scan dài vì phải theo dõi tương tác trực tiếp.

Không phải cứ áp lực cao là tăng số lần quay đầu. Dữ liệu Premier League cho thấy scanning frequency thực tế giảm trong áp lực cực sát.

#### 2.3. Continuous perception không có nghĩa là biết toàn bộ World State

Đây là quy tắc quan trọng nhất.

World State là sự thật mà engine biết.
Perception State là những gì từng cầu thủ có thể biết.
Hai thứ này phải tách biệt.

Ví dụ:
World State biết CB đối phương đang ở tọa độ X=52, Y=24.
Cầu thủ đang quay lưng chưa nhìn thấy CB đó.
Mental Map của cầu thủ ghi nhận CB lần cuối ở X=50, Y=24 cách đây 1,8 giây.
Cầu thủ có thể dự đoán CB đã dịch chuyển nhưng không được biết chính xác tọa độ mới.

Không được truyền trực tiếp tọa độ hiện tại của 21 cầu thủ còn lại vào Decision Engine của mỗi agent.
Nếu làm thế, scan chỉ còn là hiệu ứng trang trí.

#### 2.4. Mental Map — cầu thủ nhớ những gì?

Mỗi entity được lưu thành một track:

```ts
interface PerceivedEntity {
  entityId: string;
  entityType: "BALL" | "TEAMMATE" | "OPPONENT" | "GOALKEEPER";
  lastObservedPosition: Vector2;
  estimatedPosition: Vector2;
  estimatedVelocity: Vector2;
  lastSeenAt: number;
  confidence: number;
  visibility: "DIRECT" | "PERIPHERAL" | "MEMORY";
  positionUncertainty: number;
}
```

Mental Map có ba trạng thái:
DIRECT: Vừa được quan sát trực tiếp.
PREDICTED: Không còn thấy nhưng dự đoán từ thông tin cũ.
BLANK: Không còn đủ thông tin để sử dụng vị trí đó.

Tôi không muốn dùng quy tắc cứng "sau 3 giây thì quên". Một cầu thủ không đột nhiên quên vị trí trung vệ vừa nhìn thấy chỉ vì đồng hồ chạm một mốc.

Thay vào đó, confidence suy giảm theo thời gian.
C(t) = C0 * e^(-λt)
Trong đó: C0 là confidence khi vừa quan sát; λ là hệ số suy giảm phụ thuộc loại đối tượng và tình huống; t là thời gian từ lần quan sát gần nhất.

Điểm quan trọng: position uncertainty tăng dần theo thời gian, kể cả khi confidence vẫn còn cao.
Một cầu thủ có thể nhớ rằng đối thủ đang ở hành lang trái, nhưng không thể khẳng định đối thủ vẫn đứng đúng tọa độ cũ.

Tham số khởi tạo đề xuất — đây là thông số tuning để bắt đầu kiểm thử, chưa phải ground truth:

Bóng đang bay: Half-life confidence 0,4s; BLANK tham khảo 1,2s.
Bóng trên mặt sân: 0,7s; 2,0s.
Đối thủ gần: 1,2s; 3,5s.
Đồng đội gần: 2,0s; 5,0s.
Đối thủ xa: 2,0s; 5,5s.
Đồng đội xa: 3,0s; 7,0s.
GK đối phương: 1,5s; 4,0s.

Tại BLANK, không nhất thiết xóa toàn bộ ký ức. Ta chỉ đánh dấu rằng vị trí chính xác không còn đáng tin để dùng trong hành động nhạy cảm.

Ví dụ:
Không biết chính xác CB đối phương ở đâu.
Nhưng vẫn biết khu vực đó thường có CB theo cấu trúc đội hình.
Có thể giữ một vùng xác suất thay vì một tọa độ.
Đây là sự khác biệt giữa UNKNOWN_POSITION và UNKNOWN_ROLE.

### 3. Perception phải nối với Movement như thế nào để hết đứng yên?

CHỐT: Asynchronous per-player decision + persistent intent + continuous movement

Tôi xác nhận: cần decide bất đồng bộ theo từng cầu thủ. Nhưng không được biến nó thành 22 AI chạy full decision tree mỗi tick.

#### 3.1. Không dùng chung một decision clock

Kiến trúc hiện tại: GLOBAL DECISION CLOCK → Player 1…22; Next decision: 3 seconds later.

Kiến trúc cần chuyển tới: WORLD SIMULATION: 30Hz → mỗi PLAYER AGENT có Perception clock, Tactical decision clock, Intent lifecycle riêng → SHARED INTERACTION RESOLVER → MOVEMENT / PHYSICS: 30Hz.

Strategic decision 3 giây vẫn được giữ lại. Nó không còn là cái đồng hồ bắt mọi cầu thủ phải chờ mới được hành động.

#### 3.2. Bốn cấp độ cập nhật

Physics / movement: 30Hz — Di chuyển theo intent.
Peripheral awareness: 10Hz — Phát hiện hiện diện, chuyển động gần.
Tactical micro-decision: 5Hz, lệch pha từng cầu thủ — Kiểm tra intent, target, hành động.
Strategic decision: 0,33Hz — Điều chỉnh cấu trúc và chiến thuật.
Critical event: Event-driven — Phản ứng với turnover, reception, kick, duel, lost target.

Tại 5Hz, mỗi cầu thủ có thể có một lần đánh giá chiến thuật khoảng mỗi 0,2 giây. Nhưng 22 cầu thủ không nhất thiết chạy cùng thời điểm.
Các event quan trọng có thể kích hoạt quyết định sớm hơn.

#### 3.3. Điều quan trọng hơn tần suất decide: Intent không được tự hết hạn vô lý

Hiện tại: Run có cap 10m. Run hoàn thành hoặc hết cap. Agent chưa đến chu kỳ decide. Cầu thủ drift về anchor hoặc đứng yên.
Đây là lỗi vòng đời intent.

Tôi muốn thay thế mô hình run kiểu: RUN → MOVE 10m → STOP → WAIT FOR DECIDE
Bằng: RUN INTENT → Progress → Re-evaluate target → Extend if still valid → Transform into another run → Receive new assignment → Complete and select next support behavior.

Run không nên bị giới hạn bởi một khoảng cách cứng 10m. Nó cần được giới hạn bởi mục tiêu, thời gian, sự kiện và tính hợp lệ chiến thuật.

Ví dụ, một tiền vệ không có bóng:
Chạy tới vị trí hỗ trợ. Khi đến nơi, kiểm tra bóng đang ở đâu. Nếu bóng vẫn ở cùng khu vực, đổi góc hỗ trợ. Nếu đồng đội bị pressing, tìm passing lane. Nếu bóng chuyển cánh, dịch chuyển theo cấu trúc đội. Nếu đội mất bóng, chuyển sang defensive transition.
Không có lý do gì cầu thủ phải đứng yên 18 giây chỉ vì run đã hết cap.

#### 3.4. Không có bóng vẫn phải có hành vi

Đây là phần cần bổ sung riêng cho Movement Engine.

Tôi đề xuất OffBall Behavior Controller với các trạng thái:
SUPPORT: Di chuyển tạo phương án chuyền.
OFFER: Tạo góc nhận bóng.
PENETRATE: Chạy khai thác khoảng trống.
ROTATE: Hoán đổi vị trí với đồng đội.
CLEAR_LANE: Rời khu vực bị chiếm.
SCREEN: Che chắn hoặc tạo khoảng trống cho đồng đội.
RECOVER: Khôi phục vị trí phòng ngự.
COVER: Bảo vệ khu vực và đồng đội.
HOLD_SHAPE: Giữ cấu trúc nhưng vẫn điều chỉnh vị trí.
PRESS: Áp sát theo trigger.
CONTAIN: Giữ khoảng cách và khóa hướng.
JOCKEY: Di chuyển điều chỉnh theo carrier.

HOLD_SHAPE không đồng nghĩa với đứng yên. Cầu thủ có thể giữ cấu trúc chiến thuật nhưng vẫn điều chỉnh vị trí theo bóng và đối thủ.

#### 3.5. Hàng thủ và thủ môn không được là ngoại lệ

Bạn đo được: Hậu vệ đứng yên 57,5%. Thủ môn đứng yên 71,1%. Cả hai nhóm không có run model đầy đủ.
Tôi sẽ không chữa bằng cách bắt họ chạy liên tục.

Defender Movement Model phải có: Line adjustment; Defensive shifting; Cover movement; Marking adjustment; Recovery movement; Interception positioning; Ball-side movement; Rest-defense positioning.

Goalkeeper Movement Model phải có: Set-position adjustment; Ball-line alignment; Angle reduction; Depth adjustment; Defensive line synchronization; Cross anticipation; Sweeper-keeper positioning; Reposition after pass / shot / cross.

Ví dụ, khi bóng ở cánh phải: GK điều chỉnh vị trí theo góc bóng và khung thành. CB gần bóng điều chỉnh vị trí cover. CB xa bóng điều chỉnh bảo vệ cột xa. FB phía xa thu hẹp. DM bảo vệ khu vực trước trung vệ.
Không ai cần chạy sprint, nhưng cũng không ai được bất động chỉ vì không có run.

### 4. Receiver static — Bắt đầu chạy trước hay sau khi bóng rời chân?

CHỐT: Pre-reception anticipation, nhưng chỉ khi có tín hiệu hợp lệ

Tôi chọn receiver có thể bắt đầu di chuyển trước khi bóng rời chân passer, nhưng không được mặc định receiver biết trước passer sẽ chuyền cho mình.

Phải phân biệt: Dự đoán khả năng chuyền. Nhận biết passer đang chuẩn bị chuyền. Cam kết chạy vào đường chuyền. Phản ứng sau khi bóng rời chân.

#### 4.1. Chuỗi hành vi nhận bóng

PASSER CONTEXT → RECEIVER PERCEPTION (Ball carrier orientation; Pressure on passer; Passing lane; Receiver's own space; Team tactical intent) → PASS PROBABILITY ESTIMATION → PRE-RECEPTION MOVEMENT → BALL RELEASE → TRAJECTORY CONFIRMATION → RECEIVING ADJUSTMENT → FIRST TOUCH.

Receiver có thể: Di chuyển nhẹ để mở góc nhận bóng. Điều chỉnh thân người. Tạo khoảng cách với hậu vệ. Di chuyển theo hướng bóng có thể đến. Thực hiện check-away rồi check-toward.
Nhưng chưa nên chạy sâu hết tốc lực khi chưa có tín hiệu đủ mạnh.

#### 4.2. Dữ liệu displacement median 2,3m nói lên điều gì?

Bạn có: Receiver static — Engine 20,7%, Real 17,1%. Receiver displacement median — Engine ~5,2m, Real ~2,3m.

Có hai vấn đề ngược chiều:

Vấn đề A — Receiver static quá nhiều: Engine thiếu phản ứng nhận thức và chuẩn bị trước reception. Có thể cầu thủ chỉ bắt đầu di chuyển sau khi bóng đã tới gần hoặc khi chu kỳ decide tiếp theo được kích hoạt.

Vấn đề B — Receiver di chuyển quá xa: Khi engine đã quyết định chạy, có thể nó chọn một target xa và chạy theo target đó quá lâu. Việc thiếu perception và intent refinement khiến cầu thủ chạy quá mức cần thiết.

Vì vậy, không được chỉ giảm displacement bằng cách giảm tốc độ chạy.

Tôi muốn kiểm tra thêm định nghĩa đo displacement của bạn: đó là khoảng cách từ vị trí lúc passer kick đến vị trí receiver khi bóng tới, hay tổng quãng đường receiver di chuyển trong cửa sổ reception? Hai phép đo có ý nghĩa rất khác nhau.

Tạm thời, nếu đây là độ dịch chuyển từ kick đến reception, median 2,3m gợi ý một mô hình hợp lý hơn:
Receiver chuẩn bị tư thế trước. Có thể dịch chuyển nhẹ trước khi bóng rời chân. Chỉ cam kết chạy sâu khi nhận biết bóng thực sự hướng tới mình. Phần lớn điều chỉnh cuối cùng là vài bước ngắn, không phải chạy 5m liên tục.

#### 4.3. Thiết kế ba giai đoạn cho receiver

Anticipation: Điều chỉnh vị trí và hướng thân — Mức dịch chuyển: Nhỏ.
Commitment: Xác nhận bóng hướng đến mình — Mức dịch chuyển: Vừa.
Ball tracking: Điều chỉnh theo quỹ đạo và áp lực — Mức dịch chuyển: Ngắn, chính xác.

Tham số khởi tạo đề xuất để thử nghiệm:
Anticipation: 0,1–0,4 giây trước kick, khi có tín hiệu đủ mạnh.
Commitment: ngay khi xác nhận đường bóng.
Ball tracking: cập nhật mỗi tick ở tầng movement, tactical correction theo sự kiện và micro-decision.
Đây là tham số mô phỏng cần hiệu chỉnh bằng video thật, không phải thời gian sinh lý cố định.

#### 4.4. Không cho receiver sử dụng thông tin mà họ không thể biết

Ví dụ:
Passer quay người về hướng winger. Winger nhìn thấy hướng thân người. Đường chuyền có thể được dự đoán với xác suất nhất định. Winger bắt đầu dịch chuyển nhẹ.
Nhưng nếu passer bất ngờ đổi ý chuyền về cho CB: Winger không được tiếp tục chạy sâu như thể đã biết bóng sẽ tới. Winger phải cập nhật intent. Nếu đang chạy, phải có cơ chế giảm tốc hoặc đổi hướng.
Đây là cách nối Perception với Interaction Resolver và Intent Persistence.

### 5. Kiến trúc Perception Engine v1.0 — Chốt để triển khai

Tôi đề xuất thêm module mới, không thay thế các module trước:

ScanScheduler: Lên lịch scan riêng từng cầu thủ.
HeadOrientationController: Điều chỉnh hướng nhìn.
FieldOfViewEvaluator: Kiểm tra vùng quan sát.
OcclusionResolver: Kiểm tra vật thể che khuất.
PeripheralAwareness: Phát hiện chuyển động ngoại vi.
EntityTracker: Theo dõi đối thủ, đồng đội, bóng.
MentalMap: Lưu thông tin đã quan sát.
MemoryDecay: Suy giảm confidence và tăng uncertainty.
ThreatPerception: Nhận biết áp lực và nguy cơ.
SpacePerception: Nhận biết khoảng trống và vùng có thể khai thác.
PassAnticipation: Dự đoán đường chuyền.
ReceptionAnticipation: Chuẩn bị nhận bóng.
PerceptionEventBus: Phát tín hiệu khi thông tin thay đổi.
PerceptionDebugger: Trực quan hóa và kiểm tra perception.

Luồng dữ liệu đầy đủ:
WORLD STATE — 30Hz (Sự thật toàn cục của trận đấu) → SCAN + FOV + OCCLUSION (Thông tin cầu thủ có thể quan sát) → ENTITY TRACKER + MENTAL MAP (Thông tin quan sát, dự đoán, confidence) → PERCEPTION → DECISION (Cầu thủ biết gì, hiểu gì, dự đoán gì?) → INTENT GENERATION + CONFLICT RESOLUTION (Tạo hành động, phân quyền, chọn phương án) → MOVEMENT / INTERACTION — 30Hz (Thực thi liên tục, không chờ strategic decision).

### 6. Benchmark A/B riêng cho vòng Perception

Không nên chỉ nhìn tỷ lệ đứng yên sau khi thêm scan. Có thể cầu thủ chạy nhiều hơn nhưng vẫn chạy sai.

Tôi đề xuất bộ test:
Standing time: Baseline 28,8% — Mục tiêu thử nghiệm: Giảm mạnh về phía 7,5% thực.
Long stationary spell: 18,2s — Loại bỏ các spell do chờ decide.
Receiver static: 20,7% — Tiến về 17,1%.
Receiver displacement median: 5,2m — Tiến về 2,3m.
GK stationary: 71,1% — Giảm nhờ positioning.
Defender stationary: 57,5% — Giảm nhờ line/cover adjustment.
Đây là mục tiêu định hướng, không phải cổng được phép ép bằng cách thêm chuyển động giả.

Các metric mới bắt buộc log:

Perception: Scans per player per minute; Scan duration; Scan direction; Entity visibility share; Occlusion rate; Memory age; Confidence distribution; Position uncertainty.
Decision: Decision interval per player; Event-triggered decision count; Intent lifetime; Intent expiry reason; Intent reselection count.
Movement: Distance moved after intent expiry; Time without active intent; Stationary spell duration; Movement without ball; Receiver pre-kick displacement; Receiver post-kick displacement; Receiver total displacement.
Memory quality: Predicted position error; Last-seen position error; False awareness rate; Missed threat rate; Stale information usage.
Đặc biệt, phải có metric False Awareness Rate: cầu thủ hành động như thể biết vị trí hiện tại của một đối thủ mà họ không hề quan sát được và không thể dự đoán hợp lý.

### 7. Thứ tự triển khai tôi chốt

Tôi sẽ không gộp mọi thứ vào một lần thay đổi vì sẽ không biết module nào tạo ra cải thiện hoặc regression.

P1 Per-player asynchronous clock: Loại bỏ chờ decide 3 giây.
P2 Persistent intent lifecycle: Không mất run sau cap 10m.
P3 ScanScheduler + MentalMap: Tạo nhận thức cá nhân.
P4 FOV + Occlusion + Peripheral: Không cho AI nhìn xuyên sân.
P5 OffBall Behavior Controller: Không bóng vẫn có hành vi.
P6 Receiver Anticipation: Giảm receiver static và displacement.
P7 Defender Movement Model: Hàng thủ chủ động điều chỉnh.
P8 Goalkeeper Positioning Model: Thủ môn có hành vi vị trí.
P9 Perception Replay / Debugger: Đối chiếu trực tiếp với video thật.

### 8. Bốn quyết định cuối cùng

PER-01 — Scan Architecture: CHỐT Event-driven scan + continuous peripheral awareness + mental map.
PER-02 — Memory: CHỐT Entity tracking + confidence decay + position uncertainty. Không xóa ký ức chỉ bằng một timer cứng.
PER-03 — Decision Scheduling: CHỐT Clock riêng từng cầu thủ + event-triggered decision. Strategic clock 3 giây vẫn được giữ.
PER-04 — Reception: CHỐT Anticipation trước kick khi có tín hiệu hợp lệ; commitment sau khi xác nhận bóng; điều chỉnh ngắn theo quỹ đạo.

Một kết luận quan trọng: Đừng đặt mục tiêu làm cầu thủ chạy liên tục. Hãy làm cho họ luôn có một trạng thái nhận thức và một mục tiêu hành vi hợp lý — đôi khi mục tiêu đó là chạy, đôi khi là dịch chuyển, che chắn, mở góc, giữ cự ly hoặc điều chỉnh vị trí.
Đó là cách giảm đứng yên mà không biến trận đấu thành 22 cầu thủ chạy loạn.

Nguồn nghiên cứu chính:
Jordet et al. — Scanning in Premier League Footballers
Aksum et al. — Eye-tracking Scanning in 11v11
2026 — Scanning Frequency and Timing in Elite Youth Football

Một câu hỏi kỹ thuật cần làm rõ trước khi khóa thông số receiver: Median displacement 2,3m trong video thật được tính từ thời điểm bóng rời chân passer đến lúc receiver chạm bóng, hay từ thời điểm receiver bắt đầu episode đến lúc chạm bóng? Hai cách đo sẽ dẫn tới hai bộ tham số anticipation khác nhau.

(Hết toàn văn câu trả lời.)

---

## Ghi chú của con sau vòng 2 (để trả lời câu hỏi cuối của ChatGPT)

- recvDisp median 2,3m đo từ vị trí lúc kick đến vị trí lúc reception (độ dời ròng trong cửa sổ bóng bay) — bằng chứng: `cycles/cycle-8h-video-compare-2026-11-02/vong-01.md` ("Người nhận di chuyển trong lúc bóng bay (recvDisp)"), vòng 05 (median 2,4m tích lũy; chuyền xuyên tuyến 22m là receiver sprint đón bóng trong flight). Engine đo cùng định nghĩa. Đã trả lời ChatGPT trong tin nhắn vòng 3 kèm câu hỏi phụ: phần lớn 2,3m rơi vào giai đoạn nào (anticipation trước kick hay commitment + ball tracking sau kick).
- Lưu ý: P4 trong mục 7 của ChatGPT ghi "Không cho AI nhìn xuyên sân" — giữ nguyên văn như trả lời (câu P4 là bản sao ý P3/P4, không tự sửa).
