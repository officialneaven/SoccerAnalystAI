# Vòng 4 — Third-man run, việt vị phía người chuyền và transition window (Q&A nguyên văn)

- Hỏi ngày 2026-11-08 ~08:32–08:35 +07, trong chat "Viết giả lập bóng đá 2D (1)" — https://chatgpt.com/c/6aefcc6b-33ec-83ec-abbf-f916ccc832b8 (tiếp mạch vòng 1–3). Tài khoản: Tran Anh Tu, gói Free. ChatGPT trả lời xong trong 57 giây, không báo đầy ngữ cảnh.
- Trạng thái: giả thuyết PROVISIONAL — chưa kiểm chứng bằng code/số đo thì không đưa vào engine. Nguồn luật: IFAB Law 11 — Offside, 2025/26.

---

## CÂU HỎI (nguyên văn đã gửi)

Vòng 4: third-man run + việt vị phía người chuyền. Engine tao đang kẹt ở đúng chỗ này, và tài liệu nội bộ của tao còn MÂU THUẪN chưa giải được:

- Việt vị 14,33/trận vs cổng ≤4,5. Cờ RETREAT_SLOW 19 + LINE_DROP 18: receiver đã ngoài vạch ~10m LÚC KICK và đang chạy lùi về, nhưng passer vẫn chọn họ làm target. Kẹp flight/backstop vô dụng vì lỗi ở phía người chuyền. Hướng sửa đã xếp hàng (L6): passer-side filter — passer không chọn receiver đang ngoài vạch, + việt vị deterministic (bỏ RNG 25% hiện tại, thổi 100% khi đủ điều kiện).
- Mâu thuẫn E-3 trong tài liệu của tao: một nguồn khẳng định "third-man bắt đầu chạy khi bóng tới chân người thứ hai" như một luật chắc chắn, nguồn còn lại ghi timing này là BLANK (chưa đo được). Mâu thuẫn E-1: chạy bắt đầu sau "eye contact" với người chuyền, hay khi "lane mở"? Mâu thuẫn E-2: late runner bắt đầu khi tiền đạo "đã nhận bóng" hay khi tiền đạo "giữ bóng chắc" (held firm)?
- Câu hỏi mở Q5: cửa sổ transition đo counter-press là 5s (file 61) hay 10s? Chưa có đáp án.
- Bối cảnh khác: đồng đội chạy chỗ nhưng chỉ 2/30 lượt chạy kết thúc thoáng (open); 13/30 chạy lên nhưng bị bám theo; 4/30 chạy theo bóng làm chật carrier. Engine không có model giữ bề rộng/cự ly/cover cho đội cầm bóng; `laneClear` chỉ dùng làm cổng cho/không cho sprint, không dùng để CHỌN vị trí hỗ trợ.

CÂU HỎI:
1. Third-man run: người thứ ba bắt đầu chạy KHI NÀO — tín hiệu khởi phát là gì (eye contact với người chuyền? lane mở? tư thế người thứ hai? bóng rời chân người đầu tiên?), và chạy ĐI ĐÂU (khoảng trống nào, tính từ cái gì)? Phân biệt third-man run với một pha chạy chỗ thông thường — có dấu hiệu nào đo được để nhận ra "đây là third-man" chứ không phải chạy tự do?
2. Mày giải quyết 3 mâu thuẫn trên của tao thế nào — E-1 (eye contact vs lane mở: AND hay OR?), E-2 (nhận bóng vs giữ chắc: mốc nào mới kích hoạt late run?), E-3 (timing third-man là luật hay BLANK — nếu là luật thì bằng chứng đo được là gì, nếu BLANK thì đo bằng cách nào mới xác lập được)?
3. Passer-side filter: trước khi chuyền, passer phải kiểm tra những điều kiện nào về receiver (onside lúc kick? còn bao nhiêu mét/tick nữa thì onside? hướng chạy của receiver — đang lùi về hay đang lao lên?)? Và khi MỌI receiver đều ngoài vạch hoặc không đạt, passer làm gì — chuyền ngược/chuyền ngang giữ bóng, hay vẫn chuyền và chấp nhận việt vị? Cho pseudocode hoặc cây quyết định cụ thể.
4. Cửa sổ transition 5s hay 10s: theo mày, counter-press / chuyển trạng thái sau mất bóng nên đo trong cửa sổ bao lâu, và điều gì trong dữ liệu thật sẽ phân biệt được 5s với 10s (tức là đo cái gì để chọn)?

---

## TRẢ LỜI (nguyên văn)

Vòng 4 — Third-man run, việt vị phía người chuyền và transition window

Có một nguyên tắc cần chốt trước: không biến các mô hình chiến thuật thường gặp thành luật thời gian cứng của engine. Third-man run không có một thời điểm khởi phát cố định cho mọi tình huống; late run cũng không thể chỉ dựa vào việc người thứ hai đã chạm bóng. Ta phải mô hình hóa tín hiệu, điều kiện không gian và quan hệ giữa các cầu thủ.

Tao sẽ giải quyết theo ba lớp:

Tactical intent: cầu thủ muốn tạo lợi thế gì?

Execution trigger: dấu hiệu nào khiến họ bắt đầu chạy?

Legality and outcome: đường chạy có hợp lệ, có mở ra lựa chọn chuyền và có tạo lợi thế thực tế không?

Với việt vị, L6 cần sửa ở đúng nơi: passer không được chọn receiver đang ở vị trí việt vị tại thời điểm đồng đội chơi/chạm bóng, chứ không thể trông chờ flight/backstop cứu một đường chuyền đã sai ngay từ lúc phát bóng.

### 1. Third-man run: chạy khi nào và chạy tới đâu?

#### 1.1. Định nghĩa theo quan hệ ba người

Đặt ba vai trò:

P1 — Initial passer: người chuyền đầu tiên.

P2 — Link player: người nhận và làm tường/giữ bóng/chuyển hướng.

P3 — Third man: người chạy khai thác khoảng trống sau hành động của P2.

Ví dụ:

        P3  ───────────────► Space behind line
       /
P1 ───► P2
       │
       └── one-touch layoff / bounce pass ───► P3

Third-man run không đơn giản là P3 chạy lên phía trước. Điểm nhận diện của nó là:

Đường chạy của P3 được tổ chức để khai thác hành động trung gian của P2 trong một chuỗi phối hợp P1 → P2 → P3.

P3 có thể chạy trước khi P2 chạm bóng, trong lúc bóng đang tới P2, hoặc sau khi P2 đã kiểm soát bóng. Không có một mốc thời gian bắt buộc áp dụng cho mọi third-man combination.

#### 1.2. Phân biệt ba thời điểm

Mốc | Ý nghĩa | Có thể kích hoạt run?
P1 chuẩn bị chuyền | P3 đọc body orientation, khoảng trống, ý đồ phối hợp | Có, nếu có cue đủ tin cậy
Bóng rời chân P1 | P3 xác nhận P2 là link player của chuỗi phối hợp | Có, thường là thời điểm tăng commitment
P2 nhận/chạm bóng | P3 quan sát touch, hướng xử lý, khả năng nhả bóng | Có, nhưng không phải lúc nào cũng phải chờ
P2 nhả bóng | P3 khai thác đường chuyền cuối | Có, nhưng nếu đợi đến đây thì có thể quá muộn

Tao đề xuất không chọn một mốc duy nhất. Thay vào đó, dùng progressive commitment:

ARMED: P3 nhận ra cấu trúc phối hợp tiềm năng, chưa chạy mạnh.

PRE_RUN: P3 bắt đầu dịch chuyển hoặc tăng tốc nhẹ khi P1 thực sự chuyền.

COMMITTED_RUN: P3 tăng tốc khi P2 có khả năng làm tường/chuyền tiếp.

RELEASED_RUN: P2 thực hiện hành động mở đường chuyền cho P3.

ABORTED: P2 không thể giữ/chuyền bóng hoặc đường chạy đã bị khóa.

Như vậy, engine không bắt P3 đứng im chờ P2 nhận bóng, nhưng cũng không cho P3 lao lên chỉ vì P1 đang cầm bóng.

#### 1.3. P3 chạy tới đâu?

Không nên chọn destination bằng cách lấy vị trí P2 cộng một vector hướng lên phía trước. P3 phải chọn không gian theo đường bóng dự kiến, cấu trúc hàng thủ và khả năng tiếp nhận đường chuyền thứ ba.

Tạo các candidate destination:

BEHIND_DEFENSIVE_LINE: khoảng trống sau lưng hàng thủ.

BETWEEN_LINES: khoảng giữa tuyến tiền vệ và hậu vệ.

BLIND_SIDE_CHANNEL: vùng ngoài tầm quan sát trực tiếp của hậu vệ gần nhất.

DIAGONAL_LANE: hành lang chéo giữa hai hậu vệ.

VACATED_SPACE: vị trí vừa được hậu vệ đối phương rời khỏi để áp sát P2.

SUPPORT_POCKET: khoảng trống trước P2 để tạo góc nhận bóng an toàn.

Mỗi candidate phải được chấm theo:

Score(x) = w1·Space(x) + w2·PassAccess(x) + w3·OffsideSafety(x) + w4·Separation(x) + w5·TacticalValue(x) − w6·Congestion(x)

Trong đó:

Space: diện tích và khả năng khai thác khoảng trống.

PassAccess: P2 có đường chuyền tới không.

OffsideSafety: vị trí dự kiến có thể onside khi P2 chơi bóng.

Separation: khả năng thoát khỏi người theo kèm.

TacticalValue: giá trị tiến bóng, tạo cơ hội hoặc kéo giãn tuyến.

Congestion: nguy cơ chạy vào vùng đồng đội đang chiếm.

Đây là scoring model để engine chọn vị trí, không phải công thức khoa học đã được xác thực.

#### 1.4. Nhận diện third-man run bằng dữ liệu

Đừng phân loại bằng tên intent do AI tự khai báo. Cần cả intent evidence và trajectory evidence.

Một run được phân loại THIRD_MAN_RUN nếu thỏa các điều kiện:

P1 đã chuyền hoặc chuẩn bị chuyền cho P2.

P2 là receiver hoặc link player trong chuỗi phối hợp.

P3 không phải receiver trực tiếp của đường chuyền P1 → P2.

P3 có một run intent liên kết với hành động dự kiến của P2.

Quỹ đạo của P3 hướng tới một candidate space có thể khai thác đường chuyền P2 → P3.

Run có quan hệ thời gian với hành động của P1/P2.

Điểm cuối cùng rất quan trọng: P3 chạy tự do cùng lúc P1 chuyền cho P2 không đủ để gọi là third-man run. Phải có bằng chứng rằng P3 đang khai thác link action của P2.

Schema:

```typescript
interface ThirdManRunIntent {
  runnerId: string;
  initialPasserId: string;
  linkPlayerId: string;

  initialPassId?: string;
  expectedFinalPassTargetId: string;

  activationCue:
    | "PASSER_PREPARATION"
    | "INITIAL_KICK"
    | "LINK_PLAYER_TOUCH"
    | "LINK_PLAYER_CONTROL"
    | "LINK_PLAYER_RELEASE";

  targetSpaceId: string;
  expectedReleaseWindow: number;

  confidence: number;
  lifecycle:
    | "ARMED"
    | "PRE_RUN"
    | "COMMITTED"
    | "RELEASED"
    | "ABORTED"
    | "COMPLETED";
}
```

### 2. Giải quyết E-1, E-2, E-3

Tao sẽ phân loại từng mâu thuẫn thành quy tắc có cơ sở, giả thuyết chiến thuật, hoặc BLANK cần đo. Không nên ép cả ba thành luật engine.

#### E-1 — Eye contact hay lane mở?
Không chọn AND hoặc OR tuyệt đối

Hai tín hiệu này có bản chất khác nhau:

Eye contact: tín hiệu giao tiếp giữa cầu thủ. Nhưng tracking vị trí và hướng thân không chứng minh được hai cầu thủ thực sự nhìn vào mắt nhau.

Lane opening: tín hiệu không gian. Có thể đo từ vị trí, vận tốc, hướng di chuyển và khả năng chuyền.

Tao đề xuất:

Lane opening là tín hiệu không gian chính; passer cue là tín hiệu xác nhận ý đồ.

Không dùng eye contact làm điều kiện bắt buộc. Thay nó bằng passerIntentCue, được suy ra từ:

Hướng thân và hướng chân trụ của passer.

Hướng nhìn ước lượng nếu engine có head orientation.

Hướng di chuyển và tư thế chuẩn bị chuyền.

Hành động chuyền trước đó trong cùng chuỗi phối hợp.

Cây quyết định:

Lane mở? | Passer cue? | Hành động của P3
Có | Có | Có thể arm và pre-run
Có | Không | Arm nhẹ, giữ vị trí, chưa commit
Không | Có | Chưa chạy vào lane bị khóa; tìm candidate space khác
Không | Không | Không kích hoạt third-man run

Đây là thiết kế an toàn hơn AND tuyệt đối hoặc OR tuyệt đối:

AND tuyệt đối sẽ bỏ lỡ nhiều tình huống P3 tự đọc được khoảng trống.

OR tuyệt đối sẽ khiến P3 chạy quá nhiều chỉ vì một đường chuyền có vẻ khả thi hoặc một passer xoay thân.

Tách arm và commit giải quyết được vấn đề này.

#### E-2 — Late runner kích hoạt lúc nhận bóng hay giữ bóng chắc?
Dùng control state, không dùng một timestamp cứng

Tao không chọn first touch làm điều kiện duy nhất, vì một cú chạm có thể:

Chạm bóng một lần để nhả ngay.

Chạm lỗi khiến bóng bật xa.

Chạm trong khi vẫn đang bị áp sát.

Khống chế bóng nhưng cơ thể chưa thể thực hiện hành động tiếp theo.

Cũng không nên đợi held firm theo nghĩa giữ bóng ổn định lâu, vì như vậy late runner có thể xuất phát quá muộn.

Tách các mốc:

```typescript
type LinkPlayerControl =
  | "BALL_APPROACHING"
  | "FIRST_CONTACT"
  | "CONTROL_ESTABLISHED"
  | "ACTION_READY"
  | "RELEASED"
  | "LOST_CONTROL";
```

Định nghĩa:

FIRST_CONTACT: có tiếp xúc với bóng.

CONTROL_ESTABLISHED: bóng nằm trong vùng kiểm soát có thể chơi tiếp.

ACTION_READY: cầu thủ đã có khả năng chuyền, nhả bóng hoặc xoay người có kiểm soát.

RELEASED: bóng đã rời chân.

Late runner nên có hai kiểu:

A. Early late-run preparation

P3 bắt đầu chạy nhẹ khi dự đoán P2 sắp có thể kiểm soát bóng. Đây là anticipatory movement, chưa commit.

B. Late-run commitment

P3 tăng tốc khi P2 đạt CONTROL_ESTABLISHED hoặc ACTION_READY, và có khả năng thực hiện đường chuyền tiếp theo.

Không cần đợi P2 giữ bóng lâu. Một pha one-touch layoff vẫn có thể kích hoạt third-man run; trong trường hợp này P3 đã phải chuẩn bị từ trước.

```typescript
if (linkPlayer.firstContact) {
  runner.armOrAdjust();
}

if (
  linkPlayer.controlEstablished ||
  linkPlayer.actionReady
) {
  runner.commitIfLaneAndOffsideSafe();
}

if (linkPlayer.lostControl) {
  runner.abortOrConvertToSupport();
}
```

#### E-3 — Third-man timing là luật hay BLANK?
BLANK — không được biến thành luật cứng

Không có cơ sở để tuyên bố third-man runner luôn bắt đầu chạy khi bóng tới chân P2.

Có ít nhất ba kiểu có thể quan sát:

Pre-reception run: P3 chạy trước khi P2 chạm bóng.

Reception-triggered run: P3 tăng tốc khi P2 chạm hoặc kiểm soát bóng.

Release-triggered run: P3 bắt đầu chạy khi P2 nhả bóng hoặc thực hiện động tác làm tường.

Cả ba có thể xuất hiện trong phối hợp ba người. Timing phụ thuộc:

P2 có thể làm tường một chạm hay phải giữ bóng.

P3 có bị theo kèm hay không.

Khoảng trống sau lưng hàng thủ.

P1 có thể chuyền trực tiếp tiếp theo hay không.

P3 có nguy cơ việt vị không.

Hướng di chuyển của hậu vệ đối phương.

Cách xác lập bằng chứng:

Không đo đơn giản P3 run start - P2 reception. Phải annotate chuỗi sự kiện.

Với từng tình huống nghi là third-man:

```typescript
interface ThirdManObservation {
  p1KickTime: number;
  p2FirstContactTime?: number;
  p2ControlTime?: number;
  p2ReleaseTime?: number;

  p3RunStartTime: number;
  p3AccelerationStartTime: number;

  p3PositionAtP1Kick: Vec2;
  p3PositionAtP2Contact?: Vec2;
  p3PositionAtP2Release?: Vec2;

  finalPassTime?: number;
  finalReceiverId?: string;

  outcome:
    | "RECEIVED"
    | "SPACE_CREATED"
    | "DEFENDER_DRAGGED"
    | "BLOCKED"
    | "ABORTED";
}
```

Sau đó tính:

Δt_contact = t_run − t_P2Contact
Δt_kick = t_run − t_P1Kick
Δt_release = t_run − t_P2Release

Phân nhóm:

PRE_CONTACT: Δt_contact < 0

POST_CONTACT: run sau tiếp xúc đầu tiên.

POST_CONTROL: run sau khi kiểm soát bóng.

POST_RELEASE: run sau khi P2 nhả bóng.

Cần phân biệt run start với acceleration start: một cầu thủ có thể đã dịch chuyển trước đó nhưng chỉ tăng tốc sau khi P2 kiểm soát bóng.

Thiết kế thí nghiệm: lấy tối thiểu một tập các chuỗi phối hợp ba người có video và tracking đồng bộ; hai người annotate độc lập P1, P2, P3, run onset, first contact, control, release và outcome. So sánh mức đồng thuận giữa người annotate. Nếu không thống nhất được một định nghĩa third-man, phải sửa annotation protocol trước khi thống kê timing.

Tập 30 lượt chạy mà mày cung cấp là dữ liệu hữu ích để phát hiện vấn đề spacing, nhưng chưa đủ để suy ra timing của third-man run nếu chưa xác định chính xác bao nhiêu lượt là phối hợp P1–P2–P3.

### 3. Passer-side filter: điều kiện trước khi chuyền

Đây là phần cần triển khai ngay trong L6. Nhưng phải sửa một điểm trong mô tả ban đầu:

Không được thổi việt vị chỉ vì cầu thủ đang ở vị trí việt vị. Theo Law 11, cầu thủ phải ở vị trí việt vị tại thời điểm đồng đội chơi/chạm bóng và sau đó tham gia tích cực vào tình huống theo một trong các điều kiện luật định.

Vì thế, engine phải có hai module tách biệt:

PassTargetLegalityFilter: giúp AI tránh chọn một receiver đang ở vị trí việt vị làm mục tiêu chuyền bóng.

OffsideOffenceResolver: quyết định có phạm lỗi việt vị hay không dựa trên thời điểm kick và hành vi tham gia tích cực.

#### 3.1. Tính offside position đúng cách

Tại thời điểm P1 chơi bóng:

Xác định nửa sân đối phương.

Xác định vị trí hợp lệ của các bộ phận cơ thể dùng để xét việt vị.

So sánh với bóng.

So sánh với cầu thủ đối phương thứ hai tính từ đường biên ngang.

Không tính tay và cánh tay.

Một cầu thủ ngang hàng với bóng hoặc cầu thủ đối phương thứ hai gần đường biên ngang nhất thì không ở vị trí việt vị.

Không dùng receiver.x > defensiveLine.x một cách đơn giản, vì đường việt vị phụ thuộc đồng thời vào bóng và cầu thủ đối phương thứ hai cuối cùng.

```typescript
interface OffsideSnapshot {
  kickTime: number;
  ballPosition: Vec2;
  secondLastOpponentLine: number;

  receiverOffsideCoordinate: number;
  receiverIsInOpponentsHalf: boolean;

  receiverIsOffsidePosition: boolean;
}
```

#### 3.2. Passer phải kiểm tra những gì?

Tao đề xuất 6 gate:

Gate | Câu hỏi
G1 — Legal at kick | Receiver có onside ở thời điểm dự kiến bóng rời chân không?
G2 — Predicted legal | Receiver có nguy cơ vượt vạch trước thời điểm kick không?
G3 — Movement direction | Receiver đang chạy lùi, chạy ngang hay lao lên?
G4 — Pass access | Có đường chuyền khả thi không?
G5 — Arrival feasibility | Receiver có thể đến điểm bóng trước hậu vệ không?
G6 — Tactical value | Đường chuyền có tiến triển hoặc tạo lợi thế không?

Lưu ý: hướng chạy không tự nó quyết định việt vị. Nó là biến dự đoán nguy cơ receiver vượt vạch trong lúc passer chuẩn bị chuyền.

#### 3.3. Thêm onside safety margin

Để tránh hiện tượng receiver sát vạch và vượt qua vạch do một tick chậm, dùng safety margin nội bộ.

Ví dụ khởi tạo:

SAFE: receiver còn cách ranh giới việt vị ít nhất 1,0m.

CAUTION: còn 0–1,0m.

OFFSIDE_POSITION: đã vượt qua ranh giới.

Khoảng 1,0m chỉ là safety buffer để AI lựa chọn, không phải luật việt vị.

Tốt hơn nữa, tính cả thời gian dự kiến tới kick:

```typescript
const predictedReceiverPosition =
  predictPosition(receiver, estimatedKickDelay);

const predictedOffsideRisk =
  evaluateOffsidePosition(
    predictedReceiverPosition,
    predictedBallPosition,
    predictedDefensiveLine
  );
```

Dùng dự báo để quyết định có chuyền hay không, nhưng trọng tài vẫn xét trạng thái thực tế tại kick, không xét trạng thái dự đoán.

#### 3.4. Cây quyết định khi mọi receiver đều không đạt

Không nên tự động chuyền cho receiver việt vị chỉ vì không còn ai khác. Nhưng cũng không được ép chuyền ngược trong mọi trường hợp.

```typescript
function choosePassTarget(ctx: PassContext) {
  const candidates = evaluateTeammates(ctx);

  const legal = candidates.filter(p =>
    p.isOnsideAtKick &&
    p.hasReachablePassLane &&
    p.arrivalFeasible
  );

  const safe = legal.filter(p =>
    p.offsideRisk < OFFSIDE_RISK_MAX
  );

  if (safe.length > 0) {
    return chooseHighestTacticalValue(safe);
  }

  const supportOptions = evaluateSupportPasses(ctx);

  if (supportOptions.backward.length > 0) {
    return chooseBest(supportOptions.backward);
  }

  if (supportOptions.lateral.length > 0) {
    return chooseBest(supportOptions.lateral);
  }

  if (ctx.canCarryBallSafely) {
    return "CARRY";
  }

  if (ctx.canShieldBall) {
    return "SHIELD_AND_WAIT";
  }

  if (ctx.safeClearanceAvailable) {
    return "CLEARANCE";
  }

  return "LOW_RISK_PASS";
}
```

Ưu tiên hành động:

Chuyền tới receiver onside có giá trị chiến thuật.

Chuyền ngang hoặc ngược để giữ quyền kiểm soát.

Dẫn bóng hoặc giữ bóng nếu có thể.

Chuyền giải nguy nếu chịu áp lực và không có lựa chọn an toàn.

Không cố tình chọn receiver việt vị làm mục tiêu chuyền thông thường.

Có một ngoại lệ chiến thuật quan trọng: một cầu thủ ở vị trí việt vị vẫn có thể tồn tại trong đội hình tấn công như một decoy nếu không tham gia tích cực vào tình huống. Vì vậy không cần cấm cầu thủ đó di chuyển hoặc cấm passer chuyền sang hướng khác. Nhưng không được coi anh ta là receiver hợp lệ cho đường chuyền đang xét.

#### 3.5. Deterministic offside — sửa 25% RNG

Tao đồng ý bỏ RNG 25% cho việc xác định luật.

Nhưng không đặt:

```typescript
if (receiver.isOffsidePosition) {
  whistle();
}
```

Đúng hơn là:

```typescript
function resolveOffside(
  snapshot: OffsideSnapshot,
  involvement: OffsideInvolvement
): boolean {
  if (!snapshot.receiverIsOffsidePosition) {
    return false;
  }

  return (
    involvement.interferesWithPlay ||
    involvement.interferesWithOpponent ||
    involvement.gainsAdvantage
  );
}
```

Với mỗi lần teammate chơi bóng, tạo snapshot việt vị mới. Không tái sử dụng snapshot cũ trong cả pha bóng.

Điều này cực kỳ quan trọng với third-man run: P3 có thể ở vị trí việt vị lúc P1 chuyền cho P2 nhưng không tham gia tích cực vào đường chuyền đó. Khi P2 chuyền tiếp cho P3, phải tính lại vị trí việt vị tại kick thứ hai. Nếu P3 đã onside ở thời điểm ấy, đường chuyền có thể hợp lệ.

Đó là lý do không thể dùng một cờ isOffside tồn tại suốt pha bóng.

### 4. Transition window: 5 giây hay 10 giây?
Khuyến nghị: dùng cả hai, nhưng đo hai khái niệm khác nhau

Không nên buộc chọn một cửa sổ duy nhất. 5s và 10s trả lời hai câu hỏi khác nhau:

0–5 giây: đội mất bóng có phản ứng counter-press tức thời và đoạt lại bóng nhanh không?

5–10 giây: đội còn tiếp tục gây áp lực sau phản ứng ban đầu, hay đã chuyển sang defensive transition/retreat?

Tao đề xuất:

Cửa sổ | Tên metric | Ý nghĩa
0–2s | Immediate reaction | Có cầu thủ phản ứng ngay sau turnover không?
0–5s | Counter-press window | Đoạt lại bóng, ép chuyền lỗi hoặc ngăn đối phương thoát áp lực
5–10s | Extended transition | Tiếp tục gây áp lực hay chuyển sang tổ chức phòng ngự
0–10s | Full transition outcome | Kết quả tổng thể của pha chuyển trạng thái

Không gọi mọi hoạt động trong 10 giây là counter-press. Sau 5 giây, đội có thể đã chuyển sang defensive block, pressing trap hoặc recovery.

#### 4.1. Khi nào transition kết thúc?

Không kết thúc chỉ vì đồng hồ đạt 5 hoặc 10 giây.

Một transition có thể kết thúc sớm khi:

Đội mất bóng giành lại quyền kiểm soát.

Đội đối phương thiết lập quyền kiểm soát ổn định và thoát được áp lực.

Bóng ra ngoài hoặc trọng tài dừng trận.

Đội mất bóng tổ chức lại thành defensive shape và không còn hành động counter-press.

Nên ghi hai mốc:

```typescript
interface TransitionEpisode {
  turnoverTime: number;
  regainTime?: number;

  immediateReactionTime?: number;
  firstPressTime?: number;

  opponentEscapeTime?: number;
  defensiveShapeRestoredTime?: number;

  counterPressOutcome:
    | "REGAIN"
    | "FORCED_LOOSE_BALL"
    | "FORCED_BACKWARD"
    | "FORCED_LONG_PASS"
    | "BYPASSED"
    | "NO_PRESS";

  phaseAt5s?: string;
  phaseAt10s?: string;
}
```

#### 4.2. Dữ liệu nào phân biệt được 5s với 10s?

Đừng chỉ đếm số lần regain trong mỗi cửa sổ. Hãy đo thời gian tới từng kết quả.

Ví dụ, với mỗi turnover, tính:

T_regain = t_regain − t_turnover
T_escape = t_escape − t_turnover

Sau đó phân tích tỷ lệ:

Regain trong 0–2s.

Regain trong 2–5s.

Regain trong 5–10s.

Đối phương thoát áp lực trong 0–5s.

Đối phương thoát áp lực trong 5–10s.

Không regain nhưng ép được đối phương chuyền ngược hoặc chuyền dài.

Dữ liệu quyết định:

Quan sát | Kết luận
Phần lớn regain và forced loose ball xảy ra trước 5s | 5s phù hợp cho metric counter-press chính
Từ 5–10s vẫn có nhiều regain do áp lực liên tục | Cần metric extended counter-press riêng
Sau 5s phần lớn đội đã retreat hoặc tổ chức block | 5s là ranh giới hợp lý cho immediate counter-press
Đối phương đã kiểm soát và thoát áp lực trước 5s | Transition kết thúc trước khi hết cửa sổ
Không regain nhưng vẫn ép được đường chuyền lùi trong 5–10s | Extended pressure có giá trị, không nên tính là counter-press regain

Dùng Kaplan–Meier hoặc cumulative incidence để xem xác suất regain và escape theo thời gian sẽ tốt hơn chỉ so sánh tỷ lệ ở mốc 5 và 10 giây. Nếu tracking chỉ có 10 phút, phải ghi rõ số lượng turnover và khoảng tin cậy; không kết luận từ vài pha bóng.

#### 4.3. Đề xuất contract

```typescript
type TransitionPhase =
  | "IMMEDIATE_COUNTERPRESS"  // 0–2s
  | "COUNTERPRESS"            // 2–5s
  | "EXTENDED_PRESSURE"       // 5–10s
  | "DEFENSIVE_RECOVERY"
  | "TRANSITION_ENDED";
```

Các mốc 2/5/10 giây là cửa sổ phân tích khởi tạo, không phải luật chiến thuật bất biến. Engine vẫn được phép tiếp tục counter-press sau 5 giây nếu tình huống thực sự cho phép.

### 5. Một vấn đề khác trong số liệu của mày: run không đồng nghĩa với tạo khoảng trống

Mày có:

2/30 lượt chạy kết thúc thoáng.

13/30 lượt chạy bị đối thủ bám theo.

4/30 lượt chạy theo bóng và làm chật carrier.

Điều này cho thấy engine hiện đang đánh giá run theo việc cầu thủ có thể chạy tới một điểm hay không, nhưng chưa đánh giá đầy đủ run đó làm thay đổi cấu trúc không gian của cả đội thế nào.

laneClear hiện tại chỉ là gate cho sprint. Nó chưa phải một hệ thống hỗ trợ vị trí.

Tao đề xuất bổ sung một module:

Attacking Space Occupancy & Support Coordinator

#### 5.1. Mỗi cầu thủ phải có một spatial responsibility

```typescript
type AttackingSpaceRole =
  | "WIDTH_HOLDER"
  | "DEPTH_THREAT"
  | "BETWEEN_LINES"
  | "BALL_SUPPORT"
  | "THIRD_MAN_RUNNER"
  | "SWITCH_OPTION"
  | "REST_DEFENSE"
  | "LANE_CLEARER";
```

Ví dụ trong một pha build-up:

Winger giữ chiều rộng.

Striker tạo depth threat.

Attacking midfielder chiếm between-lines pocket.

Một midfielder tạo góc hỗ trợ carrier.

Một hậu vệ giữ rest defense.

Một cầu thủ thực hiện third-man run.

Các vai trò phải được phân phối theo cấu trúc và tình huống, không cố định tuyệt đối theo vị trí danh nghĩa.

#### 5.2. Chọn destination dựa trên occupancy

Khi P3 muốn chạy, không chỉ kiểm tra laneClear. Phải đánh giá:

Đồng đội nào đang chiếm vùng đích?

Có cầu thủ khác đang chạy vào cùng vùng không?

Đường chạy có kéo hậu vệ khỏi carrier không?

Có tạo ra khoảng trống mới cho đồng đội khác không?

Nếu bị theo kèm, đường chạy có còn giá trị không?

Một run bị hậu vệ theo kèm không nhất thiết là run thất bại. Nếu nó kéo hậu vệ ra khỏi khu vực nguy hiểm và mở đường cho người khác, đó là một space-creating run.

Vì thế cần phân loại outcome:

```typescript
type OffBallRunOutcome =
  | "RECEIVED_IN_SPACE"
  | "SPACE_CREATED"
  | "DEFENDER_DRAGGED"
  | "LANE_BLOCKED"
  | "TEAMMATE_CONGESTION"
  | "TRACKED_AND_NEUTRALIZED"
  | "OFFSIDE_ABORT"
  | "NO_TACTICAL_EFFECT";
```

Đặc biệt, không ép mọi cầu thủ phải thoát người theo kèm. Mục tiêu là tạo lợi thế cho cả cấu trúc tấn công, không phải mỗi runner đều nhận bóng.

### 6. Kết luận quyết định vòng 4

Mã | Quyết định
THR-01 | Third-man run có progressive commitment, không có một mốc kick/receipt cố định
THR-02 | Lane opening là cue không gian chính; passer intent là cue xác nhận
THR-03 | Late runner commit khi link player có khả năng kiểm soát và thực hiện hành động tiếp theo, không cần đợi giữ bóng lâu
THR-04 | Timing third-man hiện là BLANK; cần tracking annotation để xác lập
OFF-01 | Passer-side filter loại receiver offside khỏi target thông thường
OFF-02 | Dự báo vị trí receiver tại thời điểm kick để giảm rủi ro sát vạch
OFF-03 | Offside resolver deterministic nhưng chỉ thổi khi có offside position và active involvement
OFF-04 | Mỗi lần teammate chơi bóng tạo một offside snapshot mới
TRN-01 | 0–5s là counter-press window chính
TRN-02 | 5–10s là extended transition/pressure window
ATT-01 | Bổ sung space occupancy và support positioning, không chỉ laneClear
ATT-02 | Đánh giá run bằng tác động lên cấu trúc đội, không chỉ việc runner có nhận bóng

Thứ tự triển khai

L6 — Passer-side offside filter + deterministic offside resolver. Đây là lỗi đã có bằng chứng và có thể kiểm chứng ngay.

Attacking Space Occupancy & Support Coordinator. Xử lý hiện tượng cầu thủ chạy chỗ nhưng làm chật carrier.

Third-man run intent lifecycle. Thêm ARMED → PRE_RUN → COMMITTED → RELEASED → ABORTED.

Link player control state. Phân biệt first contact, control established và action ready.

Third-man tracking annotation. Không tune timing khi chưa có dữ liệu.

Transition episode recorder. Ghi 0–2, 2–5 và 5–10 giây.

A/B replay. Giữ nguyên 3 seeds và cùng điều kiện trận đấu để so sánh trước/sau.

Một cảnh báo cuối về L6: mục tiêu ≤4,5 việt vị/trận không có nghĩa phải làm đội bóng sợ việt vị và ngừng chạy sau lưng hàng thủ. Nếu filter chỉ loại receiver sai vị trí mà không tìm đường chuyền thay thế, engine sẽ giảm việt vị bằng cách làm mất các pha tấn công xuyên tuyến. Benchmark phải đồng thời kiểm tra số lần chạy sau lưng, số đường chuyền xuyên tuyến, số cơ hội tạo ra và số lần việt vị.

Vòng 4 cần giữ đúng tinh thần đó: sửa hành vi sai nhưng không triệt tiêu hành vi bóng đá có giá trị.

Nguồn luật: IFAB Law 11 — Offside, 2025/26.

(Hết toàn văn câu trả lời.)
