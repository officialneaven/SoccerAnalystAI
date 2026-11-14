# EP37 — PASSING INTELLIGENCE & RECEIVER SYNCHRONIZATION (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ mười (chứa EP34–EP44, bắt đầu sau tin nhắn người dùng "Tiếp" 10:53), phần EP37 ngay sau EP36 và kết thúc ngay trước EP38. Trích bằng browser 2026-11-08 17:06–17:18 +07. Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP37 — PASSING INTELLIGENCE & RECEIVER SYNCHRONIZATION" — KHỚP với danh mục. Không có câu nào bị cắt [...]. Một điểm duy nhất: khối mã TypeScript interface PassingInteraction (37.2) hiện rõ tới dòng `| "CANCELLED";` và dấu đóng khối không hiện rõ trong khung xem đó — bản lưu giữ nguyên như đã thấy, không tự thêm dấu đóng khối. Nút cuộn nổi của giao diện có lúc che một phần chữ ở vài dòng (ví dụ "physical constraints" ở 37.5, "đến đúng thời điểm" ở 37.4) nhưng các cụm từ này đã được đọc rõ ở các khung xem khác nên không đánh dấu [...].

---

# EP37 — PASSING INTELLIGENCE & RECEIVER SYNCHRONIZATION

Ưu tiên tích hợp cao

EP37 là một trong những module quan trọng nhất của toàn bộ engine. Nó kết nối người chuyền, người nhận bóng, không gian, hậu vệ, thời điểm thực hiện và cấu trúc chiến thuật.

Đặc biệt, EP37 phải giải quyết được lỗi lead quá xa và NOT_REACHED bằng cơ chế nhân quả. Không được đơn giản giảm khoảng cách lead hoặc tăng tốc receiver để ép chỉ số đạt ngưỡng.

## 37.1. Phân rã hệ thống chuyền bóng

Một đường chuyền thành công cần đồng thời giải quyết sáu bài toán:
1. Passer có nhìn thấy và lựa chọn được receiver không?
2. Passer có thực hiện được đường chuyền trong điều kiện hiện tại không?
3. Bóng có đi theo quỹ đạo dự kiến không?
4. Receiver có dự đoán và chạy đến đúng khu vực không?
5. Receiver có đến đúng thời điểm bóng có thể tiếp xúc không?
6. Receiver có kiểm soát được bóng sau khi tiếp xúc không?

```
PASSER PERCEPTION
|
v
PASSING OPTION ANALYSIS
|
v
RECEIVER INTENT PREDICTION
|
v
LEAD / TARGET RESOLUTION
|
v
PASS EXECUTION
|
v
BALL TRAJECTORY
|
+------------------+
|                  |
v                  v
RECEIVER MOVEMENT   DEFENDER INTERCEPTION
|                  |
+------------------+
|
v
INTERCEPTION WINDOW
|
v
RECEPTION CONTACT
|
v
FIRST TOUCH / CONTROL
|
v
NEXT ACTION
```

Điểm cốt lõi: Passer không chuyền đến một tọa độ tĩnh. Passer chuyền đến một điểm tiếp xúc dự kiến trong tương lai, dựa trên dự đoán chuyển động của receiver và bóng.

## 37.2. Passer–Receiver Coordination Contract

Hai cầu thủ có hai hệ thống quyết định độc lập nhưng phải chia sẻ một interaction context.

```typescript
interface PassingInteraction {
  interactionId: string;
  passerId: string;
  receiverId: string;
  passIntentId: string;
  receiverMovementIntentId?: string;
  createdAtTick: number;
  passerStateVersion: number;
  receiverStateVersion: number;
  predictedBallArrivalTime: number;
  predictedReceiverArrivalTime: number;
  predictedContactPoint: Vector2;
  leadTarget: Vector2;
  leadDistance: number;
  receiverCommitment: string;
  interactionStatus:
    | "PROPOSED"
    | "COORDINATING"
    | "RELEASED"
    | "IN_FLIGHT"
    | "RECEIVABLE"
    | "RECEIVED"
    | "FAILED"
    | "INTERRUPTED"
    | "CANCELLED";
```

Không được để passer và receiver tự tạo hai dự đoán không liên quan rồi hy vọng chúng gặp nhau.

Cần có coordination contract để:
- Receiver có thể chủ động chạy trước khi bóng được chuyền.
- Passer dự đoán chuyển động thực tế của receiver.
- Receiver tiếp tục điều chỉnh sau khi bóng được release.
- Cả hai cùng cập nhật khi hậu vệ can thiệp.
- Hành động bị hủy nếu điều kiện đã thay đổi.

## 37.3. Receiver intent prediction

Phải phân biệt ba loại mục tiêu:

| Mục tiêu | Ý nghĩa |
| Current position | Vị trí hiện tại của receiver |
| Intended destination | Điểm receiver muốn chạy tới |
| Predicted reachable contact point | Điểm receiver có khả năng tiếp xúc bóng |

Không được dùng `intended destination` làm `predicted reachable contact point`.

Ví dụ: receiver muốn chạy vào khoảng trống phía sau hậu vệ. Nhưng đường chạy bị một defender chặn. Điểm đến chiến thuật vẫn đúng, nhưng điểm tiếp xúc bóng khả thi đã thay đổi.

```typescript
interface ReceiverPrediction {
  receiverId: string;
  currentPosition: Vector2;
  currentVelocity: Vector2;
  currentFacing: number;
  intendedDestination: Vector2;
  predictedPath: Vector2[];
  predictedPositionAtArrival: Vector2;
  predictedVelocityAtArrival: Vector2;
  predictedArrivalTime: number;
  pathAccessibility: number;
  physicalReachability: number;
  defensiveInterference: number;
  predictionConfidence: number;
}
```

Prediction phải dựa trên:
- Acceleration/deceleration.
- Turning ability.
- Body orientation.
- Current movement commitment.
- Path obstruction.
- Defensive pressure.
- Fatigue.
- Action execution delay.

## 37.4. Lead Point Resolution

Lead không phải một khoảng cách cố định đặt trước receiver.

Lead là kết quả của việc giải bài toán thời gian tiếp xúc giữa bóng và receiver.

Gọi:
- B(t): vị trí bóng theo thời gian.
- R(t): vị trí receiver theo thời gian.
- d_c: khoảng cách tiếp xúc khả thi.
- t: thời điểm tương lai.

Điểm tiếp xúc hợp lệ cần thỏa mãn:
‖B(t) − R(t)‖ ≤ d_c(t)

Đồng thời receiver phải có khả năng điều chỉnh cơ thể để tiếp xúc bóng.

Lead vector:
L⃗(t) = R(t) − R(0)

Lead distance:
L(t) = ‖L⃗(t)‖

Nhưng chỉ tính lead distance chưa đủ. Cần tính cả:
- Lead theo hướng chạy.
- Lead ngang.
- Lead theo hướng bóng.
- Lead do receiver đổi hướng.
- Lead do bóng đến chậm hoặc nhanh.
- Lead do defender làm thay đổi đường chạy.

Ví dụ hai receiver có cùng lead distance 6m:
- Receiver A chạy thẳng theo hướng bóng, đến đúng thời điểm.
- Receiver B phải đổi hướng 90 độ, bị hậu vệ ép và đến muộn.

Hai đường chuyền không thể được đánh giá như nhau.

## 37.5. Joint Arrival-Time Solver — module trung tâm

Đây là module trung tâm của EP37.

```typescript
interface JointArrivalSolution {
  passerId: string;
  receiverId: string;
  ballArrivalTime: number;
  receiverArrivalTime: number;
  contactTimeDifference: number;
  predictedBallPosition: Vector2;
  predictedReceiverPosition: Vector2;
  contactReachability: number;
  leadVector: Vector2;
  leadDistance: number;
  solutionStatus:
    | "FEASIBLE"
    | "MARGINAL"
    | "UNREACHABLE"
    | "INTERCEPTED"
    | "INVALIDATED";
}
```

Điều kiện:
- Bóng phải đến vùng tiếp xúc.
- Receiver phải có thể đến vùng đó.
- Thời điểm đến phải tương thích.
- Receiver phải có đủ thời gian chuẩn bị hành động.
- Defender không được kiểm soát vùng tiếp xúc trước.
- Đường chạy không được vi phạm physical constraints.

Không dùng một `receiverSpeed` đơn giản để giải bài toán.

Cần mô phỏng nhiều candidate arrival windows, vì receiver có thể đến sớm rồi giảm tốc, đến muộn rồi tăng tốc hoặc thay đổi hướng để phù hợp với đường bóng.

## 37.6. NOT_REACHED — Failure Decomposition

Không được gộp tất cả NOT_REACHED thành một lỗi duy nhất.

Cần phân loại:

| ID | Nguyên nhân | Dấu hiệu |
| NR01 | PASS_TARGET_TOO_FAR | Điểm chuyền vượt khả năng receiver |
| NR02 | LEAD_DIRECTION_ERROR | Lead sai hướng chạy |
| NR03 | RECEIVER_DECISION_LATE | Receiver bắt đầu chạy quá muộn |
| NR04 | RECEIVER_PATH_BLOCKED | Đường chạy bị cản |
| NR05 | RECEIVER_TURNING_COST | Receiver mất thời gian đổi hướng |
| NR06 | RECEIVER_ACCELERATION_LIMIT | Không tăng tốc đủ nhanh |
| NR07 | BALL_ARRIVAL_MISMATCH | Bóng đến trước hoặc sau receiver |
| NR08 | PASS_EXECUTION_DEVIATION | Bóng lệch so với quỹ đạo dự kiến |
| NR09 | RECEIVER_COMMITMENT_ERROR | Receiver giữ intent cũ dù context thay đổi |
| NR10 | DEFENSIVE_INTERFERENCE | Defender tác động đến receiver |
| NR11 | RECEPTION_WINDOW_TOO_SHORT | Không đủ thời gian tiếp xúc |
| NR12 | BALL_HEIGHT_MISMATCH | Bóng quá cao/thấp đối với kỹ thuật nhận |
| NR13 | BODY_ORIENTATION_MISMATCH | Receiver không thể tiếp xúc hợp lý |
| NR14 | PREDICTION_UNCERTAINTY | Dự đoán ban đầu thiếu thông tin |
| NR15 | CONTACT_REACHABILITY_ERROR | Vùng tiếp xúc bị tính sai |
| NR16 | RESOLVER_INVALIDATION | Intent bị hủy bởi interaction khác |
| NR17 | BALL_PHYSICS_DEVIATION | Quỹ đạo thực khác dự đoán |
| NR18 | METRIC_CLASSIFICATION_ERROR | Hệ thống đánh giá NOT_REACHED sai |

Một pha NOT_REACHED có thể có nhiều nguyên nhân nối tiếp. Phải lưu:
- Primary cause.
- Contributing causes.
- Trigger event.
- Causal chain.
- Counterfactual: nếu thay đổi đúng một điều kiện thì kết quả có thay đổi không?

## 37.7. Causal Diagnosis — không chỉnh số trước khi tìm cơ chế

Ví dụ một đường chuyền bị NOT_REACHED.

```
Passer chọn lead target
|
v
Receiver bắt đầu chạy
|
v
Receiver đổi hướng vì defender
|
v
Movement commitment chưa được cập nhật
|
v
Receiver tiếp tục đi theo đường cũ
|
v
Ball đến vùng mục tiêu
|
v
Receiver không còn trong contact envelope
|
v
NOT_REACHED
```

Trong trường hợp này, giảm lead distance không sửa nguyên nhân. Nó chỉ có thể khiến một số đường chuyền khác ngắn hơn, trong khi receiver vẫn chạy sai hướng.

Cơ chế chẩn đoán phải kiểm tra lần lượt:
1. Target có hợp lý tại thời điểm release không?
2. Receiver có nhận được thông tin về đường bóng không?
3. Receiver có tạo movement intent đúng không?
4. Path planner có phát hiện đường chạy bị chặn không?
5. Movement commitment có được điều chỉnh không?
6. Locomotion có thực hiện được đường chạy không?
7. Ball Physics có đi đúng trajectory không?
8. Contact solver có tính đúng vùng tiếp xúc không?
9. Metric có phân loại đúng kết quả không?

## 37.8. Adaptive Lead Policy

Không phải mọi tình huống đều nên sử dụng cùng một lead policy.

| Tình huống | Policy |
| Receiver chạy thẳng | Lead theo dự đoán vị trí |
| Receiver chạy chéo | Lead theo vector vận tốc và quỹ đạo |
| Receiver đổi hướng | Lead theo predicted path mới |
| Receiver bị áp sát | Lead vào vùng tránh pressure |
| Receiver chạy sau lưng hậu vệ | Lead theo blindside run |
| Receiver chạy vào vòng cấm | Lead theo timing và box lane |
| Receiver đang giảm tốc | Lead ngắn hơn theo arrival window |
| Receiver chưa bắt đầu chạy | Xét check-to-ball hoặc delay pass |
| Defender cắt đường | Tìm alternate target hoặc hủy pass |
| Không có target hợp lý | Giữ bóng hoặc chuyển phương án khác |

Policy lựa chọn từ cùng candidate system; không hardcode một công thức riêng cho từng tình huống.

## 37.9. Pass outcome taxonomy

Một đường chuyền không chỉ có SUCCESS hoặc FAILURE.

```typescript
type PassOutcome =
  | "SUCCESS_CONTROLLED"
  | "SUCCESS_ONE_TOUCH"
  | "SUCCESS_UNDER_PRESSURE"
  | "SUCCESS_BUT_LOST_PROGRESSION"
  | "RECEIVED_BUT_POOR_TOUCH"
  | "RECEIVER_NOT_REACHED"
  | "INTERCEPTED"
  | "BLOCKED"
  | "DEFLECTED"
  | "OUT_OF_PLAY"
  | "PASSER_EXECUTION_ERROR"
  | "RECEIVER_MOVEMENT_ERROR"
  | "CANCELLED_BEFORE_RELEASE";
```

Phải tách `ball arrived` khỏi `successful pass`. Một đường bóng đến receiver nhưng receiver chạm lỗi và mất quyền kiểm soát không được ghi nhận là một pha phối hợp thành công hoàn chỉnh.

## 37.10. EP37 Benchmark

Mỗi tình huống phải được phân tầng:
- Ground pass.
- Through-ball.
- Pass into space.
- Pass to feet.
- Switch.
- Cross.
- Cutback.
- One-touch combination.
- Third-man pass.
- Pass under high pressure.
- Pass against low block.
- Pass during transition.

Các metric:

| Metric | Ý nghĩa |
| Mean lead | Khoảng cách lead trung bình |
| Median lead | Lead trung vị |
| Lead p90/p95 | Đuôi phân phối lead |
| NOT_REACHED rate | Tỷ lệ receiver không tiếp cận được |
| Arrival-time error | Chênh lệch thời điểm bóng và receiver đến |
| Contact reachability | Khả năng tiếp xúc |
| Reception control rate | Tỷ lệ kiểm soát sau tiếp xúc |
| Interception rate | Tỷ lệ bị cắt |
| Path deviation | Độ lệch đường chạy |
| Pass execution deviation | Độ lệch quỹ đạo bóng |
| Post-reception progression | Khả năng tiếp tục phát triển bóng |

Bắt buộc phân tầng theo vị trí, vai trò, tốc độ receiver, pressure, loại chuyền, khu vực sân và fatigue.

Không lấy một mean tổng hợp để che khuất nhóm tình huống lỗi nặng.

## 37.11. EP37 Test Matrix

- P37-T01: Chuyền vào chân receiver đứng yên.
- P37-T02: Chuyền vào chân receiver đang chạy.
- P37-T03: Through-ball cho receiver chạy sau lưng.
- P37-T04: Lead khi receiver chạy chéo.
- P37-T05: Receiver đổi hướng sau khi bóng release.
- P37-T06: Defender chặn đường chạy.
- P37-T07: Defender đóng passing lane.
- P37-T08: Receiver đến sớm hơn bóng.
- P37-T09: Receiver đến muộn hơn bóng.
- P37-T10: Receiver bị pressing khi tiếp xúc.
- P37-T11: Passer chọn pass-to-feet thay vì lead.
- P37-T12: Receiver chủ động check-to-ball.
- P37-T13: Third-man combination.
- P37-T14: Ball trajectory lệch so với dự đoán.
- P37-T15: Cùng một tình huống với các receiver có acceleration khác nhau.
- P37-T16: Cùng một receiver với các mức fatigue khác nhau.
- P37-T17: Pass bị hủy trước release.
- P37-T18: Replay và causal diagnosis.
- P37-T19: A/B test lead policy.
- P37-T20: Full-match pass distribution regression.

G1: Có joint arrival solver, lead policy, receiver prediction và failure taxonomy.
G2: Mọi đường chuyền được đánh giá bằng trajectory + receiver reachability + contact + possession.
G3: Các metric đạt tiêu chuẩn calibration đã được xác lập; không chấp nhận cải thiện mean bằng cách làm hỏng những tình huống khác.
